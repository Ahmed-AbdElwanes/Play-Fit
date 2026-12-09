import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  serverTimestamp,
  query,
  orderBy,
  where,
  limit
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { isFirestoreQuotaExhausted, markFirestoreQuotaExhausted } from "./firestoreSync";
import { 
  SportsScienceAthlete, 
  SportsScienceAssessment, 
  SportsScienceGoal, 
  SportsScienceTestTemplate,
  SportsScienceVideoAnalysis,
  SportsScienceEndorsement,
  SportsScienceSettings,
  SportsScienceAuditLog,
  SportsScienceRole
} from "../types/sportsScience";
import { 
  INITIAL_ATHLETES, 
  INITIAL_ASSESSMENTS, 
  INITIAL_GOALS, 
  DEFAULT_TEST_TEMPLATES,
  INITIAL_VIDEO_ANALYSES,
  INITIAL_ENDORSEMENTS,
  DEFAULT_SPORTS_SCIENCE_SETTINGS,
  PRIMARY_PLAYFIT_ADMIN_EMAIL
} from "../data/sportsScienceDefaults";

// Namespaced collection references
export const COLLECTIONS = {
  ATHLETES: "playfit_athletes",
  ASSESSMENTS: "playfit_assessments",
  GOALS: "playfit_goals",
  TEST_TEMPLATES: "playfit_test_templates",
  VIDEO_ANALYSES: "playfit_video_analyses",
  ENDORSEMENTS: "playfit_endorsements",
  AUDIT_LOGS: "playfit_audit_logs",
  SETTINGS: "playfit_settings"
} as const;

export interface SportsScienceDataState {
  athletes: SportsScienceAthlete[];
  assessments: SportsScienceAssessment[];
  goals: SportsScienceGoal[];
  testTemplates: SportsScienceTestTemplate[];
  videoAnalyses: SportsScienceVideoAnalysis[];
  endorsements: SportsScienceEndorsement[];
  settings: SportsScienceSettings;
  auditLogs: SportsScienceAuditLog[];
}

export type SyncStatusType = "idle" | "saving" | "saved" | "error" | "offline";

const LOCAL_STORAGE_KEY = "playfit_sports_science_state_v1";

/**
 * Determine user role inside PlayFit Sports Science
 */
export function getPlayFitUserRole(userEmail?: string | null): SportsScienceRole {
  if (!userEmail) return "super_admin"; // fallback for master local session
  const cleanEmail = userEmail.toLowerCase().trim();
  if (
    cleanEmail === PRIMARY_PLAYFIT_ADMIN_EMAIL.toLowerCase() ||
    cleanEmail === "playfiteg2024@gmail.com"
  ) {
    return "super_admin";
  }
  return "coach";
}

/**
 * Load cached state from LocalStorage
 */
export function getInitialLocalState(): SportsScienceDataState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.athletes && parsed.assessments) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Failed to parse cached PlayFit Sports Science state", e);
  }
  return {
    athletes: INITIAL_ATHLETES,
    assessments: INITIAL_ASSESSMENTS,
    goals: INITIAL_GOALS,
    testTemplates: DEFAULT_TEST_TEMPLATES,
    videoAnalyses: INITIAL_VIDEO_ANALYSES,
    endorsements: INITIAL_ENDORSEMENTS,
    settings: DEFAULT_SPORTS_SCIENCE_SETTINGS,
    auditLogs: []
  };
}

/**
 * Persist cached state to LocalStorage
 */
export function cacheStateLocally(state: SportsScienceDataState) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Failed to cache PlayFit state locally", e);
  }
}

/**
 * Set up real-time onSnapshot listeners for all isolated PlayFit collections
 */
export function subscribeToSportsScienceData(
  onUpdate: (state: Partial<SportsScienceDataState>) => void,
  onStatusChange?: (status: SyncStatusType) => void
): () => void {
  const unsubscribers: Array<() => void> = [];

  const attachListener = (
    colName: string,
    key: keyof SportsScienceDataState
  ) => {
    try {
      const colRef = collection(db, colName);
      const unsub = onSnapshot(
        colRef,
        (snapshot) => {
          if (!snapshot.empty) {
            const items = snapshot.docs.map((docSnap) => ({
              id: docSnap.id,
              ...docSnap.data()
            }));
            onUpdate({ [key]: items } as any);
            if (onStatusChange) onStatusChange("saved");
          }
        },
        (error) => {
          if (error?.code === "resource-exhausted" || error?.message?.includes("Quota")) {
            markFirestoreQuotaExhausted();
          }
          if (onStatusChange) {
            onStatusChange(!navigator.onLine ? "offline" : "error");
          }
        }
      );
      unsubscribers.push(unsub);
    } catch (err) {
      console.warn(`Notice attaching snapshot to ${colName}:`, err);
    }
  };

  attachListener(COLLECTIONS.ATHLETES, "athletes");
  attachListener(COLLECTIONS.ASSESSMENTS, "assessments");
  attachListener(COLLECTIONS.GOALS, "goals");
  attachListener(COLLECTIONS.TEST_TEMPLATES, "testTemplates");
  attachListener(COLLECTIONS.VIDEO_ANALYSES, "videoAnalyses");
  attachListener(COLLECTIONS.ENDORSEMENTS, "endorsements");

  // Settings single document listener (read-only, zero background writes)
  try {
    const settingsDoc = doc(db, COLLECTIONS.SETTINGS, "global_settings");
    const unsubSettings = onSnapshot(settingsDoc, (snap) => {
      if (snap.exists()) {
        onUpdate({ settings: snap.data() as SportsScienceSettings });
      }
    });
    unsubscribers.push(unsubSettings);
  } catch (e) {}

  return () => {
    unsubscribers.forEach((fn) => {
      try { fn(); } catch (_) {}
    });
  };
}

/**
 * Save / Update a single document in a designated PlayFit collection
 */
export async function savePlayFitDocument<T extends { id: string }>(
  collectionName: string,
  data: T
): Promise<{ success: boolean; offline?: boolean; error?: string }> {
  if (isFirestoreQuotaExhausted()) {
    return { success: true, offline: true };
  }
  try {
    const docRef = doc(db, collectionName, data.id);
    const payload = {
      ...data,
      updatedAtServer: serverTimestamp(),
      updatedBy: auth.currentUser?.email || "playfit_coach"
    };
    await setDoc(docRef, payload, { merge: true });
    return { success: true };
  } catch (error: any) {
    const isQuota = 
      error?.code === "resource-exhausted" || 
      error?.message?.includes("Quota limit exceeded") || 
      error?.message?.includes("resource-exhausted") ||
      error?.message?.includes("Quota exceeded");

    if (isQuota) {
      console.warn(`Firestore daily quota limit reached on ${collectionName}. Data preserved securely in local cache.`);
      markFirestoreQuotaExhausted();
      return { success: true, offline: true };
    }

    console.warn(`Write to ${collectionName} error:`, error?.message || error);
    if (!navigator.onLine || error?.message?.includes("offline")) {
      return { success: true, offline: true };
    }
    return { success: false, error: error?.message || "Write failed" };
  }
}

/**
 * Delete a single document in a designated PlayFit collection
 */
export async function deletePlayFitDocument(
  collectionName: string,
  id: string
): Promise<{ success: boolean; error?: string }> {
  if (isFirestoreQuotaExhausted()) {
    return { success: true };
  }
  try {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error: any) {
    const isQuota = 
      error?.code === "resource-exhausted" || 
      error?.message?.includes("Quota limit exceeded") || 
      error?.message?.includes("resource-exhausted");

    if (isQuota) {
      markFirestoreQuotaExhausted();
      return { success: true };
    }
    console.warn(`Delete in ${collectionName} error:`, error?.message || error);
    return { success: false, error: error?.message };
  }
}

/**
 * Record an audit log entry in playfit_audit_logs
 */
export async function recordPlayFitAuditLog(
  action: string,
  entityType: string,
  entityId: string,
  details?: string
) {
  if (isFirestoreQuotaExhausted()) return;
  try {
    const logId = `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const logRef = doc(db, COLLECTIONS.AUDIT_LOGS, logId);
    const logData: SportsScienceAuditLog = {
      id: logId,
      action,
      performedBy: auth.currentUser?.email || PRIMARY_PLAYFIT_ADMIN_EMAIL,
      entityType,
      entityId,
      timestamp: new Date().toISOString(),
      details
    };
    await setDoc(logRef, logData);
  } catch (e: any) {
    if (e?.code === "resource-exhausted" || e?.message?.includes("Quota")) {
      markFirestoreQuotaExhausted();
    }
    console.warn("Audit log notice:", e);
  }
}

/**
 * Complete Safe JSON Export of PlayFit Data
 */
export function exportPlayFitDataToJson(state: SportsScienceDataState) {
  const exportPayload = {
    schemaVersion: "1.0.0",
    platform: "PlayFit Sports Science & Athlete Development Platform",
    exportTimestamp: new Date().toISOString(),
    primaryAdminEmail: PRIMARY_PLAYFIT_ADMIN_EMAIL,
    exportedBy: auth.currentUser?.email || PRIMARY_PLAYFIT_ADMIN_EMAIL,
    counts: {
      athletes: state.athletes.length,
      assessments: state.assessments.length,
      goals: state.goals.length,
      testTemplates: state.testTemplates.length,
      videoAnalyses: state.videoAnalyses.length,
      endorsements: state.endorsements.length
    },
    data: {
      athletes: state.athletes,
      assessments: state.assessments,
      goals: state.goals,
      testTemplates: state.testTemplates,
      videoAnalyses: state.videoAnalyses,
      endorsements: state.endorsements,
      settings: state.settings
    }
  };

  const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
  const dlAnchorElem = document.createElement("a");
  dlAnchorElem.setAttribute("href", jsonStr);
  dlAnchorElem.setAttribute("download", `playfit_sports_science_backup_${new Date().toISOString().slice(0, 10)}.json`);
  dlAnchorElem.click();
}

/**
 * Validate imported PlayFit JSON backup
 */
export function validatePlayFitBackup(jsonObj: any): { valid: boolean; error?: string; counts?: any } {
  if (!jsonObj || typeof jsonObj !== "object") {
    return { valid: false, error: "الملف ليس كائن JSON صالح." };
  }
  if (!jsonObj.data || typeof jsonObj.data !== "object") {
    return { valid: false, error: "الملف لا يحتوي على كتلة البيانات data المطلوبة." };
  }
  const { athletes, assessments, goals, testTemplates } = jsonObj.data;
  if (!Array.isArray(athletes) || !Array.isArray(assessments)) {
    return { valid: false, error: "بيانات الرياضيين أو التقييمات غير صالحة أو مفقودة." };
  }
  return {
    valid: true,
    counts: {
      athletes: athletes.length,
      assessments: assessments.length,
      goals: Array.isArray(goals) ? goals.length : 0,
      testTemplates: Array.isArray(testTemplates) ? testTemplates.length : 0
    }
  };
}

/**
 * Fetch only the requested public athlete profile, published assessments,
 * and approved coach/scout endorsements for standalone public sharing.
 */
export async function fetchPublicAthleteShowcaseData(athleteCode: string): Promise<{
  athlete: SportsScienceAthlete | null;
  assessments: SportsScienceAssessment[];
  endorsements: SportsScienceEndorsement[];
  offline?: boolean;
}> {
  const cleanCode = athleteCode.trim().toLowerCase();
  if (!cleanCode) {
    return { athlete: null, assessments: [], endorsements: [] };
  }

  const localFallback = getInitialLocalState();
  const findLocalAthlete = () =>
    localFallback.athletes.find(
      (a) => a.athleteCode?.toLowerCase() === cleanCode && a.isPublic !== false
    ) || null;

  if (isFirestoreQuotaExhausted() || (typeof navigator !== "undefined" && !navigator.onLine)) {
    const localAth = findLocalAthlete();
    if (!localAth) return { athlete: null, assessments: [], endorsements: [], offline: true };
    return {
      athlete: localAth,
      assessments: localFallback.assessments.filter(
        (a) => a.athleteId === localAth.id && a.isPublishedToProfile
      ),
      endorsements: localFallback.endorsements.filter(
        (e) => e.athleteId === localAth.id && e.isApproved !== false
      ),
      offline: true
    };
  }

  try {
    const athletesSnap = await getDocs(query(collection(db, COLLECTIONS.ATHLETES), limit(100)));
    const remoteAthletes = athletesSnap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<SportsScienceAthlete, "id">)
    })) as SportsScienceAthlete[];

    const matchedRemote = remoteAthletes.find(
      (a) => a.athleteCode?.toLowerCase() === cleanCode
    );

    if (matchedRemote && matchedRemote.isPublic === false) {
      return { athlete: null, assessments: [], endorsements: [] };
    }

    const athlete = matchedRemote || findLocalAthlete();
    if (!athlete) {
      return { athlete: null, assessments: [], endorsements: [] };
    }

    const [assessSnap, endorseSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, COLLECTIONS.ASSESSMENTS),
          where("athleteId", "==", athlete.id),
          limit(40)
        )
      ),
      getDocs(
        query(
          collection(db, COLLECTIONS.ENDORSEMENTS),
          where("athleteId", "==", athlete.id),
          limit(50)
        )
      )
    ]);

    const remoteAssessments = assessSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SportsScienceAssessment, "id">) }) as SportsScienceAssessment)
      .filter((a) => a.isPublishedToProfile);

    const remoteEndorsements = endorseSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SportsScienceEndorsement, "id">) }) as SportsScienceEndorsement)
      .filter((e) => e.isApproved !== false)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const assessments =
      remoteAssessments.length > 0
        ? remoteAssessments
        : localFallback.assessments.filter(
            (a) => a.athleteId === athlete.id && a.isPublishedToProfile
          );

    const endorsements =
      remoteEndorsements.length > 0
        ? remoteEndorsements
        : localFallback.endorsements.filter(
            (e) => e.athleteId === athlete.id && e.isApproved !== false
          );

    return { athlete, assessments, endorsements };
  } catch (error: any) {
    if (error?.code === "resource-exhausted" || error?.message?.includes("Quota")) {
      markFirestoreQuotaExhausted();
    }
    const localAth = findLocalAthlete();
    if (!localAth) return { athlete: null, assessments: [], endorsements: [], offline: true };
    return {
      athlete: localAth,
      assessments: localFallback.assessments.filter(
        (a) => a.athleteId === localAth.id && a.isPublishedToProfile
      ),
      endorsements: localFallback.endorsements.filter(
        (e) => e.athleteId === localAth.id && e.isApproved !== false
      ),
      offline: true
    };
  }
}

/**
 * Persist a coach or scout comment/endorsement from a public athlete link.
 */
export async function savePublicCoachEndorsement(
  endorsement: SportsScienceEndorsement
): Promise<{ success: boolean; offline?: boolean; error?: string }> {
  return savePlayFitDocument(COLLECTIONS.ENDORSEMENTS, endorsement);
}
