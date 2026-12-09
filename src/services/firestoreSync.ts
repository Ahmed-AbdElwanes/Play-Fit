import { 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  collection, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  serverTimestamp 
} from "firebase/firestore";
import { 
  db, 
  auth, 
  handleFirestoreError, 
  OperationType, 
  MASTER_ADMIN_EMAIL, 
  AppUser, 
  UserRole, 
  UserPermissions 
} from "../firebase";

const MAIN_DOC_PATH = "appData/main";

export interface SyncStateCallbacks {
  onData: (data: any) => void;
  onError: (err: any) => void;
  onStatusChange?: (status: "idle" | "saving" | "saved" | "error" | "offline") => void;
}

/**
 * Set up real-time onSnapshot listener for consolidated application data
 */
export function subscribeToAppData(
  onData: (data: any) => void,
  onError: (err: any) => void
) {
  const docRef = doc(db, "appData", "main");
  
  const unsubscribe = onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        onData(data);
      } else {
        console.log("No remote appData/main found yet, awaiting initialization...");
      }
    },
    (error) => {
      console.error("Firestore onSnapshot error:", error);
      try {
        handleFirestoreError(error, OperationType.GET, MAIN_DOC_PATH);
      } catch (e) {
        onError(e);
      }
    }
  );

  return unsubscribe;
}

const QUOTA_STORAGE_KEY = "firestore_quota_pause_until_v2";
const LEGACY_QUOTA_KEY = "firestore_quota_exhausted_until";
const QUOTA_BACKOFF_MS = 30 * 60 * 1000; // 30-minute cooldown only when a real quota error occurs

// Clear any stale permanent lockout left by previous builds
try {
  if (typeof window !== "undefined" && window.localStorage) {
    window.localStorage.removeItem(LEGACY_QUOTA_KEY);
  }
} catch (e) {}

let firestoreQuotaExceededUntil = 0;

export function isFirestoreQuotaExhausted(): boolean {
  if (firestoreQuotaExceededUntil > 0 && Date.now() < firestoreQuotaExceededUntil) return true;
  try {
    const raw = localStorage.getItem(QUOTA_STORAGE_KEY);
    if (raw) {
      const until = Number(raw);
      if (Number.isFinite(until) && Date.now() < until) {
        firestoreQuotaExceededUntil = until;
        return true;
      }
      localStorage.removeItem(QUOTA_STORAGE_KEY);
    }
  } catch (e) {}
  return false;
}

export function markFirestoreQuotaExhausted() {
  firestoreQuotaExceededUntil = Date.now() + QUOTA_BACKOFF_MS;
  try {
    localStorage.setItem(QUOTA_STORAGE_KEY, String(firestoreQuotaExceededUntil));
  } catch (e) {}
}

export function clearFirestoreQuotaPause() {
  firestoreQuotaExceededUntil = 0;
  try {
    localStorage.removeItem(QUOTA_STORAGE_KEY);
    localStorage.removeItem(LEGACY_QUOTA_KEY);
  } catch (e) {}
}

/**
 * Persist application state directly to Cloud Firestore (non-destructive merge)
 */
export async function saveAppDataToFirestore(data: any): Promise<{ success: boolean; lastUpdated: number; offline?: boolean; quotaExceeded?: boolean }> {
  const now = Date.now();
  
  // If quota cooldown is active after a genuine resource-exhausted error, buffer safely locally
  if (isFirestoreQuotaExhausted()) {
    return { success: true, lastUpdated: now, offline: true, quotaExceeded: true };
  }

  const docRef = doc(db, "appData", "main");
  
  // Sanitize data to remove any `undefined` properties which Firestore rejects
  const cleanData = JSON.parse(JSON.stringify(data));
  const payload = {
    ...cleanData,
    lastUpdated: now,
    updatedAtServer: serverTimestamp(),
    updatedBy: auth.currentUser?.email || "anonymous"
  };

  try {
    await setDoc(docRef, payload, { merge: true });
    return { success: true, lastUpdated: now };
  } catch (error: any) {
    const isQuota = 
      error?.code === "resource-exhausted" || 
      error?.message?.includes("Quota limit exceeded") || 
      error?.message?.includes("resource-exhausted") ||
      error?.message?.includes("Quota exceeded");

    if (isQuota) {
      console.warn("Firestore daily free tier write quota reached. Pausing remote writes for 30 minutes while keeping local resilience mirror.");
      markFirestoreQuotaExhausted();
      return { success: true, lastUpdated: now, offline: true, quotaExceeded: true };
    }

    if (error?.message?.includes("offline") || !navigator.onLine) {
      console.warn("Firestore client is offline; write queued locally for synchronization.");
      return { success: true, lastUpdated: now, offline: true };
    }
    console.warn("Firestore save notice:", error?.message || error);
    return { success: false, lastUpdated: now };
  }
}

/**
 * Fetch initial application data once from Cloud Firestore
 */
export async function fetchInitialAppData(): Promise<any | null> {
  try {
    const docRef = doc(db, "appData", "main");
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data();
    }
    return null;
  } catch (error: any) {
    console.warn("Failed to fetch initial app data from Firestore directly:", error);
    return null;
  }
}

/**
 * Register or fetch user profile upon login
 */
export async function syncUserProfile(firebaseUser: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}): Promise<AppUser> {
  const isMasterAdmin = firebaseUser.email?.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();

  // If quota is exhausted, create profile in-memory without remote writes
  if (isFirestoreQuotaExhausted()) {
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: firebaseUser.displayName,
      photoURL: firebaseUser.photoURL,
      role: isMasterAdmin ? "admin" : "staff",
      permissions: {
        canView: true,
        canAdd: true,
        canEdit: true,
        canDelete: isMasterAdmin
      },
      createdAt: new Date().toISOString()
    };
  }

  const userRef = doc(db, "users", firebaseUser.uid);
  let userSnap = null;
  try {
    userSnap = await getDoc(userRef);
  } catch (e) {
    console.warn("Notice checking user doc:", e);
  }

  if (isMasterAdmin) {
    try {
      await setDoc(doc(db, "admins", firebaseUser.uid), {
        email: firebaseUser.email,
        role: "admin",
        createdAt: new Date().toISOString()
      }, { merge: true });
    } catch (e: any) {
      if (e?.code === "resource-exhausted" || e?.message?.includes("Quota")) {
        markFirestoreQuotaExhausted();
      }
      console.warn("Notice writing admin doc:", e);
    }
  }

  if (userSnap && userSnap.exists()) {
    const existing = userSnap.data() as AppUser;
    if (isMasterAdmin && (existing.role !== "admin" || !existing.permissions.canDelete)) {
      const updatedAdminUser: AppUser = {
        ...existing,
        role: "admin",
        permissions: {
          canView: true,
          canAdd: true,
          canEdit: true,
          canDelete: true
        },
        updatedAt: new Date().toISOString()
      };
      try {
        await setDoc(userRef, updatedAdminUser, { merge: true });
      } catch (e: any) {
        if (e?.code === "resource-exhausted" || e?.message?.includes("Quota")) {
          markFirestoreQuotaExhausted();
        }
      }
      return updatedAdminUser;
    }
    return existing;
  }

  // Create new profile
  const role: UserRole = isMasterAdmin ? "admin" : "staff";
  const defaultPermissions: UserPermissions = isMasterAdmin
    ? { canView: true, canAdd: true, canEdit: true, canDelete: true }
    : { canView: true, canAdd: true, canEdit: true, canDelete: false };

  const newUser: AppUser = {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
    photoURL: firebaseUser.photoURL,
    role,
    permissions: defaultPermissions,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  try {
    await setDoc(userRef, newUser);
  } catch (e) {
    console.warn("Error creating user profile in Firestore:", e);
  }

  return newUser;
}

/**
 * Real-time listener for team members
 */
export function subscribeToTeamMembers(
  onUsers: (users: AppUser[]) => void,
  onError: (err: any) => void
) {
  const usersCol = collection(db, "users");
  return onSnapshot(
    usersCol,
    (snapshot) => {
      const users: AppUser[] = [];
      snapshot.forEach(docSnap => {
        users.push(docSnap.data() as AppUser);
      });
      onUsers(users);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, "users");
      } catch (e) {
        onError(e);
      }
    }
  );
}

/**
 * Update member permissions by Admin
 */
export async function updateMemberPermissions(
  targetUid: string,
  role: UserRole,
  permissions: UserPermissions,
  assignedBrand?: string
): Promise<void> {
  if (isFirestoreQuotaExhausted()) return;
  const userRef = doc(db, "users", targetUid);
  try {
    await updateDoc(userRef, {
      role,
      permissions,
      assignedBrand: assignedBrand || "",
      updatedAt: new Date().toISOString()
    });

    if (role === "admin") {
      await setDoc(doc(db, "admins", targetUid), {
        role: "admin",
        createdAt: new Date().toISOString()
      }, { merge: true });
    } else {
      try {
        await deleteDoc(doc(db, "admins", targetUid));
      } catch (e) {}
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}
