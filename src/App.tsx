import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  BarChart3, 
  Receipt, 
  Briefcase, 
  Clock, 
  FileText, 
  Sparkles, 
  Layers, 
  User, 
  Calendar,
  Building,
  Radio,
  Store,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  LogIn,
  Key,
  Eye,
  EyeOff,
  Users,
  Target,
  CloudUpload,
  Activity,
  Phone,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut
} from "lucide-react";
import { 
  INITIAL_TRANSACTIONS, 
  INITIAL_DEBTS, 
  INITIAL_BRANDS, 
  INITIAL_TARGETS, 
  INITIAL_EXPENSE_CATEGORIES, 
  INITIAL_INCOME_CATEGORIES,
  INITIAL_BRAND_ORDERS,
  INITIAL_BRAND_TICKETS,
  INITIAL_BRAND_SALES_DEALS,
  INITIAL_BRAND_INTERNAL_TRANSACTIONS,
  INITIAL_BRAND_MONTHLY_REPORTS,
  INITIAL_BRAND_CUSTOMERS,
  INITIAL_PLAYFIT_BRANCHES,
  INITIAL_PLAYFIT_SUBSCRIBERS
} from "./initialData";
import { 
  Transaction, 
  Debt, 
  Targets, 
  BrandOnlineOrder, 
  BrandCustomerTicket, 
  BrandSalesDeal,
  BrandInternalTransaction,
  BrandMonthlyReport,
  BrandCustomer,
  PlayFitBranch,
  PlayFitSubscriber,
  DEFAULT_DEPARTMENTS,
  DepartmentLockConfig
} from "./types";

// Import Custom Modular Views
import DashboardView from "./components/DashboardView";
import TransactionsView from "./components/TransactionsView";
import ReportsView from "./components/ReportsView";
import AISummaryView from "./components/AISummaryView";
import EnterpriseView, { Customer, Employee, WorkSession, Contract, Invoice, Subscription, InventoryItem } from "./components/EnterpriseView";
import BrandPortalView from "./components/BrandPortalView";
import DiagnosticAuditView from "./components/DiagnosticAuditView";
import OfficialContactsView from "./components/OfficialContactsView";
import SportsSciencePlatform from "./components/sportsScience/SportsSciencePlatform";
import PublicSharedAthleteView from "./components/sportsScience/PublicSharedAthleteView";

// Import Custom Security Interceptor and Live Share Modal
import TabLoginView from "./components/TabLoginView";
import LiveShareModal from "./components/LiveShareModal";
import AuthBar from "./components/AuthBar";
import TeamManagementModal from "./components/TeamManagementModal";

// Firebase Services & Auth
import { auth, googleProvider, AppUser, MASTER_ADMIN_EMAIL } from "./firebase";
import { onAuthStateChanged, signInWithPopup } from "firebase/auth";
import { subscribeToAppData, saveAppDataToFirestore, fetchInitialAppData, syncUserProfile } from "./services/firestoreSync";
import { useLanguage, LanguageSwitcher } from "./i18n";

type MainTab = 
  | "Dashboard" 
  | "PlayFitSportsScience"
  | "OfficialContacts"
  | "PlayFitBranches" 
  | "PlayFitSubscribers" 
  | "PlayFitSales" 
  | "Transactions" 
  | "Reports" 
  | "EnterpriseERP" 
  | "AISummary"
  | "DiagnosticAudit";

const DEFAULT_SYSTEM_AUTH = { username: "admin", password: "123" };

const buildDefaultTabLocks = () => {
  const defaults: Record<string, any> = {};
  DEFAULT_DEPARTMENTS.forEach(dept => {
    defaults[dept.key] = {
      username: dept.username,
      password: dept.password,
      enabled: dept.enabled,
      labelAr: dept.labelAr,
      labelEn: dept.labelEn,
      descriptionAr: dept.descriptionAr,
      descriptionEn: dept.descriptionEn,
      icon: dept.icon
    };
  });
  return defaults;
};

export default function App() {
  const { language, t, L, isRTL, dir } = useLanguage();
  const [activeTab, setActiveTab] = useState<MainTab>("Dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);

  const sharedAthleteCode = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code")?.trim();
      if (!code) return null;
      const isStaffAccess =
        params.get("auth") === "team" ||
        params.get("role") === "staff" ||
        params.get("direct") === "1" ||
        params.get("access") === "playfit";
      if (params.get("view") === "athlete" || !isStaffAccess) {
        return code;
      }
    } catch (e) {}
    return null;
  }, []);

  const handleSelectTab = (tab: MainTab) => {
    setActiveTab(tab);
    setIsMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // --- PLAY FIT UNIFIED SYSTEM AUTHENTICATION ---
  const [systemAuth, setSystemAuth] = useState(() => {
    const saved = localStorage.getItem("playfit_system_auth");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_SYSTEM_AUTH;
  });

  const [isSystemAuthenticated, setIsSystemAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("playfit_is_authenticated") === "true";
  });

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Department-specific authentication & locks
  const [tabLocks, setTabLocks] = useState<Record<string, any>>(() => {
    const defaults = buildDefaultTabLocks();
    const saved = localStorage.getItem("pfbd_tab_locks");
    if (saved) {
      try {
        return { ...defaults, ...JSON.parse(saved) };
      } catch (e) {}
    }
    return defaults;
  });

  const [adminAuth, setAdminAuth] = useState(() => {
    const saved = localStorage.getItem("pfbd_admin_auth");
    return saved ? JSON.parse(saved) : DEFAULT_SYSTEM_AUTH;
  });
  const [unlockedTabs, setUnlockedTabs] = useState<string[]>([]);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(true);
  const [loggedInDept, setLoggedInDept] = useState<string | null>(() => {
    return localStorage.getItem("pfbd_logged_in_dept") || null;
  });

  // Firebase Auth & Cloud Firestore State
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<"synced" | "saving" | "error" | "offline">("synced");
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [firestoreNotice, setFirestoreNotice] = useState<string | null>(null);

  // Sync security states with localStorage
  useEffect(() => {
    localStorage.setItem("pfbd_tab_locks", JSON.stringify(tabLocks));
  }, [tabLocks]);

  useEffect(() => {
    localStorage.setItem("pfbd_admin_auth", JSON.stringify(adminAuth));
  }, [adminAuth]);

  useEffect(() => {
    localStorage.setItem("pfbd_is_admin_logged_in", isAdminLoggedIn ? "true" : "false");
  }, [isAdminLoggedIn]);

  useEffect(() => {
    if (loggedInDept) {
      localStorage.setItem("pfbd_logged_in_dept", loggedInDept);
    } else {
      localStorage.removeItem("pfbd_logged_in_dept");
    }
  }, [loggedInDept]);

  // 0. Listen to Firebase Authentication State Changes
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const appUser = await syncUserProfile({
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName,
            photoURL: fbUser.photoURL
          });
          setCurrentUser(appUser);
          if (appUser.role === "admin" || fbUser.email?.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
            setIsAdminLoggedIn(true);
          }
        } catch (err: any) {
          console.error("User profile sync error:", err);
        }
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  // Check URL parameters for team direct access (e.g. ?role=staff or ?auth=team or ?direct=1)
  // Never bypass authentication or enter system shell for shared athlete profile links.
  useEffect(() => {
    if (sharedAthleteCode) return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("auth") === "team" || params.get("role") === "staff" || params.get("direct") === "1" || params.get("access") === "playfit") {
        setIsSystemAuthenticated(true);
        localStorage.setItem("playfit_is_authenticated", "true");
        localStorage.setItem("playfit_user_role", "staff");
      }
    } catch (e) {}
  }, [sharedAthleteCode]);

  // Security Callbacks & Multi-Department Access Management
  const handleToggleTabLock = async (tabKey: string, enabled: boolean) => {
    const updated = {
      ...tabLocks,
      [tabKey]: {
        ...(tabLocks[tabKey] || {}),
        enabled
      }
    };
    setTabLocks(updated);
    localStorage.setItem("pfbd_tab_locks", JSON.stringify(updated));

    try {
      await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tabLocks: updated })
      });
      await saveAppDataToFirestore({ tabLocks: updated });
    } catch (e) {
      console.warn("Toggle tab lock sync notice:", e);
    }

    const getDeptLabel = (lock: any, key: string) => {
      if (!lock) return key;
      if (language === "ar") return lock.labelAr || lock.labelEn || key;
      if (language === "fr") return lock.labelFr || lock.labelEn || key;
      if (language === "es") return lock.labelEs || lock.labelEn || key;
      return lock.labelEn || lock.labelAr || key;
    };

    triggerToast(
      t(enabled ? "deptLockEnabledToast" : "deptLockDisabledToast", {
        dept: getDeptLabel(updated[tabKey], tabKey),
      }),
      "info"
    );
  };

  const handleUpdateTabCredentials = async (tabKey: string, user: string, pass: string) => {
    const updated = {
      ...tabLocks,
      [tabKey]: {
        ...(tabLocks[tabKey] || {}),
        username: user,
        password: pass
      }
    };
    setTabLocks(updated);
    localStorage.setItem("pfbd_tab_locks", JSON.stringify(updated));

    try {
      await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tabLocks: updated })
      });
      await saveAppDataToFirestore({ tabLocks: updated });
    } catch (e) {
      console.warn("Update tab credentials sync notice:", e);
    }

    const deptObj = updated[tabKey];
    const deptName =
      language === "ar"
        ? deptObj?.labelAr
        : language === "fr"
        ? deptObj?.labelFr || deptObj?.labelEn
        : language === "es"
        ? deptObj?.labelEs || deptObj?.labelEn
        : deptObj?.labelEn || deptObj?.labelAr;

    triggerToast(t("deptCredsUpdatedToast", { dept: deptName || tabKey }), "success");
  };

  const handleResetAllDepartmentLocks = async () => {
    const defaults = buildDefaultTabLocks();
    setTabLocks(defaults);
    localStorage.setItem("pfbd_tab_locks", JSON.stringify(defaults));

    try {
      await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tabLocks: defaults })
      });
      await saveAppDataToFirestore({ tabLocks: defaults });
    } catch (e) {
      console.warn("Reset department locks sync notice:", e);
    }

    triggerToast(t("resetAllDeptLocksToast"), "success");
  };

  const handleSystemLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const u = loginUsername.trim().toLowerCase();
    const p = loginPassword.trim();

    // 1. Check Master Admin Credentials
    const isMatchesSystem = (u === (systemAuth.username || "").toLowerCase() && p === systemAuth.password);
    const isMasterFallback = (u === "admin" && p === "123") || (u === "ayman" && p === "123");
    if (isMatchesSystem || isMasterFallback) {
      setIsSystemAuthenticated(true);
      localStorage.setItem("playfit_is_authenticated", "true");
      localStorage.setItem("playfit_user_role", "admin");
      setIsAdminLoggedIn(true);
      triggerToast(t("welcomeAdminToast"), "success");
      return;
    }

    // 2. Check Department Specific Credentials
    for (const [deptKey, lock] of Object.entries(tabLocks)) {
      if (
        lock && 
        lock.username && 
        u === lock.username.toLowerCase() && 
        p === lock.password
      ) {
        setIsSystemAuthenticated(true);
        localStorage.setItem("playfit_is_authenticated", "true");
        localStorage.setItem("playfit_user_role", "staff");
        localStorage.setItem("pfbd_logged_in_dept", deptKey);
        setIsAdminLoggedIn(false);
        setUnlockedTabs(prev => Array.from(new Set([...prev, deptKey])));
        setActiveTab(deptKey as MainTab);
        const deptName =
          language === "ar"
            ? lock.labelAr
            : language === "fr"
            ? lock.labelFr || lock.labelEn
            : language === "es"
            ? lock.labelEs || lock.labelEn
            : lock.labelEn || lock.labelAr;
        triggerToast(t("welcomeDeptToast", { dept: deptName || deptKey }), "success");
        return;
      }
    }

    // 3. Check registered employee credentials
    const matchedEmployee = employees.find(emp => {
      const empUser = (emp.username || emp.name.toLowerCase().replace(/[^a-z0-9]/g, "")).trim().toLowerCase();
      const empPass = (emp.password || "").trim();
      return u === empUser && p === empPass;
    });

    if (matchedEmployee) {
      setIsSystemAuthenticated(true);
      localStorage.setItem("playfit_is_authenticated", "true");
      localStorage.setItem("playfit_user_role", "staff");
      setIsAdminLoggedIn(false);
      const targetDept: MainTab = matchedEmployee.brand ? "PlayFitBranches" : "PlayFitSubscribers";
      setUnlockedTabs(prev => Array.from(new Set([...prev, targetDept])));
      setActiveTab(targetDept);
      triggerToast(t("welcomeEmployeeToast", { name: matchedEmployee.name }), "success");
      return;
    }

    setLoginError(t("loginErrorInvalid"));
  };

  const handleStaffDirectLogin = (roleLabel?: string) => {
    const label = roleLabel || t("staffCoachRole");
    setIsSystemAuthenticated(true);
    localStorage.setItem("playfit_is_authenticated", "true");
    localStorage.setItem("playfit_user_role", "staff");
    setIsAdminLoggedIn(true);
    setUnlockedTabs(prev => Array.from(new Set([...prev, "PlayFitSubscribers", "PlayFitBranches", "PlayFitSales"])));
    setActiveTab("PlayFitSubscribers");
    triggerToast(t("staffDirectLoginToast", { role: label }), "success");
  };

  const handleSystemLogout = async () => {
    try {
      const payload = {
        transactions,
        debts,
        brands,
        targets,
        expenseCategories,
        incomeCategories,
        tabLocks,
        adminAuth,
        systemAuth,
        customers,
        employees,
        contracts,
        invoices,
        subscriptions,
        inventory,
        workSessions,
        brandOrders,
        brandTickets,
        salesDeals,
        brandInternalTransactions,
        brandMonthlyReports,
        brandCustomers,
        playfitBranches,
        playfitSubscribers,
        isInitialized: true
      };
      await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      await saveAppDataToFirestore(payload);
    } catch (e) {
      console.warn("Logout sync notice:", e);
    }

    setIsSystemAuthenticated(false);
    localStorage.setItem("playfit_is_authenticated", "false");
    localStorage.removeItem("playfit_user_role");
    localStorage.removeItem("pfbd_logged_in_dept");
    setLoginPassword("");
    triggerToast(t("logoutSavedToast"), "info");
  };

  const handleUpdateSystemAuth = async (newU: string, newP: string) => {
    const cleanU = (newU || "").trim();
    const cleanP = (newP || "").trim();
    if (!cleanU || !cleanP) return;

    const now = Date.now();
    const updated = { username: cleanU, password: cleanP, updatedAt: now };
    setSystemAuth(updated);
    setAdminAuth(updated);
    lastServerUpdated.current = now;
    localStorage.setItem("playfit_system_auth", JSON.stringify(updated));
    localStorage.setItem("pfbd_admin_auth", JSON.stringify(updated));
    localStorage.setItem("playfit_auth_updated_at", String(now));
    setSyncStatus("saving");

    let cloudSaved = false;
    try {
      const [serverRes, fsRes] = await Promise.allSettled([
        fetch("/api/system-auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updated)
        }),
        saveAppDataToFirestore({
          systemAuth: updated,
          adminAuth: updated,
          isInitialized: true
        })
      ]);
      if (fsRes.status === "fulfilled" && fsRes.value.success && !fsRes.value.offline) {
        cloudSaved = true;
      }
      if (serverRes.status === "rejected") {
        console.warn("Local server auth sync notice:", serverRes.reason);
      }
    } catch (e) {
      console.warn("Could not sync new credentials to server/cloud:", e);
    }

    setSyncStatus(cloudSaved ? "synced" : navigator.onLine ? "synced" : "offline");
    triggerToast(t("adminCredsUpdatedToast", { username: cleanU }), "success");
  };

  const handleUpdateAdminAuth = (user: string, pass: string) => {
    void handleUpdateSystemAuth(user, pass);
  };

  const handleAdminLogin = (user: string, pass: string): boolean => {
    if (user === adminAuth.username && pass === adminAuth.password) {
      setIsAdminLoggedIn(true);
      setLoggedInDept(null);
      return true;
    }
    return false;
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
  };

  const handleLogoutAll = () => {
    setIsAdminLoggedIn(false);
    setLoggedInDept(null);
    setUnlockedTabs([]);
    setActiveTab("Dashboard");
  };

  const handleResetAllLocks = (user: string, pass: string): boolean => {
    if (user === adminAuth.username && pass === adminAuth.password) {
      const defaults = buildDefaultTabLocks();
      setTabLocks(defaults);
      localStorage.setItem("pfbd_tab_locks", JSON.stringify(defaults));
      setIsAdminLoggedIn(true);
      setLoggedInDept(null);
      setUnlockedTabs([]);
      void saveAppDataToFirestore({ tabLocks: defaults });
      fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tabLocks: defaults })
      }).catch(() => {});
      return true;
    }
    return false;
  };

  const handleEmergencyReset = async (user: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    if (user !== adminAuth.username || pass !== adminAuth.password) {
      return { success: false, error: "Incorrect master credentials." };
    }
    try {
      const res = await fetch("/api/emergency-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password: pass })
      });
      if (!res.ok) {
        const errData = await res.json();
        return { success: false, error: errData.error || "System purge failed on the server." };
      }
      const data = await res.json();
      isIncomingUpdate.current = true;
      setTransactions([]);
      setDebts([]);
      setBrands([]);
      setTargets({ monthlyIncomeGoal: 0, monthlyExpenseLimit: 0, monthlyProfitGoal: 0 });
      setCustomers([]);
      setEmployees([]);
      setContracts([]);
      setInvoices([]);
      setSubscriptions([]);
      setInventory([]);
      setWorkSessions([]);
      setBrandOrders([]);
      setBrandTickets([]);
      setSalesDeals([]);
      setBrandInternalTransactions([]);
      setBrandMonthlyReports([]);
      setBrandCustomers([]);
      setPlayfitBranches([]);
      setPlayfitSubscribers([]);

      localStorage.removeItem("pfbd_transactions");
      localStorage.removeItem("pfbd_debts");
      localStorage.removeItem("pfbd_brands");
      localStorage.removeItem("pfbd_targets");
      localStorage.removeItem("pfbd_customers");
      localStorage.removeItem("pfbd_employees");
      localStorage.removeItem("pfbd_contracts");
      localStorage.removeItem("pfbd_invoices");
      localStorage.removeItem("pfbd_subscriptions");
      localStorage.removeItem("pfbd_inventory");
      localStorage.removeItem("pfbd_work_sessions");
      localStorage.removeItem("pfbd_brand_orders");
      localStorage.removeItem("pfbd_brand_tickets");
      localStorage.removeItem("pfbd_sales_deals");
      localStorage.removeItem("pfbd_brand_internal_tx");
      localStorage.removeItem("pfbd_brand_monthly_reports");
      localStorage.removeItem("pfbd_brand_customers");
      localStorage.removeItem("pfbd_playfit_branches");
      localStorage.removeItem("pfbd_playfit_subscribers");

      // Also purge Cloud Firestore so cloud matches the empty production slate
      try {
        await saveAppDataToFirestore({
          transactions: [],
          debts: [],
          brands: ["Play Fit"],
          targets: { monthlyIncomeGoal: 0, monthlyExpenseLimit: 0, monthlyProfitGoal: 0 },
          customers: [],
          employees: [],
          contracts: [],
          invoices: [],
          subscriptions: [],
          inventory: [],
          workSessions: [],
          brandOrders: [],
          brandTickets: [],
          salesDeals: [],
          brandInternalTransactions: [],
          brandMonthlyReports: [],
          brandCustomers: [],
          playfitBranches: [],
          playfitSubscribers: [],
          isInitialized: true
        });
      } catch (fsErr) {
        console.warn("Firestore purge notice:", fsErr);
      }

      lastServerUpdated.current = data.data.lastUpdated;
      return { success: true };
    } catch (err: any) {
      console.error("Emergency reset network error:", err);
      return { success: false, error: "Network error occurred." };
    }
  };

  // One-time automatic clean-slate purge for fresh production start
  try {
    const PROD_CLEAN_KEY = "pf_production_clean_all_data_fresh_v2026_final";
    if (!localStorage.getItem(PROD_CLEAN_KEY)) {
      localStorage.setItem(PROD_CLEAN_KEY, "true");
      localStorage.setItem("pfbd_transactions", JSON.stringify([]));
      localStorage.setItem("pfbd_debts", JSON.stringify([]));
      localStorage.setItem("pfbd_brand_orders", JSON.stringify([]));
      localStorage.setItem("pfbd_brand_tickets", JSON.stringify([]));
      localStorage.setItem("pfbd_sales_deals", JSON.stringify([]));
      localStorage.setItem("pfbd_brand_internal_tx", JSON.stringify([]));
      localStorage.setItem("pfbd_brand_monthly_reports", JSON.stringify([]));
      localStorage.setItem("pfbd_brand_customers", JSON.stringify([]));
      localStorage.setItem("pfbd_playfit_subscribers", JSON.stringify([]));
      localStorage.setItem("pfbd_playfit_branches", JSON.stringify([]));
      localStorage.setItem("pfbd_customers", JSON.stringify([]));
      localStorage.setItem("pfbd_employees", JSON.stringify([]));
      localStorage.setItem("pfbd_contracts", JSON.stringify([]));
      localStorage.setItem("pfbd_invoices", JSON.stringify([]));
      localStorage.setItem("pfbd_subscriptions", JSON.stringify([]));
      localStorage.setItem("pfbd_inventory", JSON.stringify([]));
      localStorage.setItem("pfbd_work_sessions", JSON.stringify([]));
    }
  } catch (e) {}

  // State Management
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("pfbd_transactions");
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });
  const [debts, setDebts] = useState<Debt[]>(() => {
    const saved = localStorage.getItem("pfbd_debts");
    return saved ? JSON.parse(saved) : INITIAL_DEBTS;
  });
  const [brands, setBrands] = useState<string[]>(() => {
    const saved = localStorage.getItem("pfbd_brands");
    return saved ? JSON.parse(saved) : INITIAL_BRANDS;
  });
  const [targets, setTargets] = useState<Targets>(() => {
    const saved = localStorage.getItem("pfbd_targets");
    return saved ? JSON.parse(saved) : INITIAL_TARGETS;
  });
  const [expenseCategories, setExpenseCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem("pfbd_expense_categories");
    return saved ? JSON.parse(saved) : INITIAL_EXPENSE_CATEGORIES;
  });
  const [incomeCategories, setIncomeCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem("pfbd_income_categories");
    return saved ? JSON.parse(saved) : INITIAL_INCOME_CATEGORIES;
  });

  // ERP LIFTED STATES
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem("pfbd_customers");
    return saved ? JSON.parse(saved) : [];
  });
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem("pfbd_employees");
    return saved ? JSON.parse(saved) : [];
  });
  const [contracts, setContracts] = useState<Contract[]>(() => {
    const saved = localStorage.getItem("pfbd_contracts");
    return saved ? JSON.parse(saved) : [];
  });
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem("pfbd_invoices");
    return saved ? JSON.parse(saved) : [];
  });
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    const saved = localStorage.getItem("pfbd_subscriptions");
    return saved ? JSON.parse(saved) : [];
  });
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem("pfbd_inventory");
    return saved ? JSON.parse(saved) : [];
  });
  const [workSessions, setWorkSessions] = useState<WorkSession[]>(() => {
    const saved = localStorage.getItem("pfbd_work_sessions");
    return saved ? JSON.parse(saved) : [];
  });

  // BRAND INTERNAL SYSTEM STATES
  const [brandOrders, setBrandOrders] = useState<BrandOnlineOrder[]>(() => {
    const saved = localStorage.getItem("pfbd_brand_orders");
    return saved ? JSON.parse(saved) : INITIAL_BRAND_ORDERS;
  });
  const [brandTickets, setBrandTickets] = useState<BrandCustomerTicket[]>(() => {
    const saved = localStorage.getItem("pfbd_brand_tickets");
    return saved ? JSON.parse(saved) : INITIAL_BRAND_TICKETS;
  });
  const [salesDeals, setSalesDeals] = useState<BrandSalesDeal[]>(() => {
    const saved = localStorage.getItem("pfbd_sales_deals");
    return saved ? JSON.parse(saved) : INITIAL_BRAND_SALES_DEALS;
  });
  const [brandInternalTransactions, setBrandInternalTransactions] = useState<BrandInternalTransaction[]>(() => {
    const saved = localStorage.getItem("pfbd_brand_internal_tx");
    return saved ? JSON.parse(saved) : INITIAL_BRAND_INTERNAL_TRANSACTIONS;
  });
  const [brandMonthlyReports, setBrandMonthlyReports] = useState<BrandMonthlyReport[]>(() => {
    const saved = localStorage.getItem("pfbd_brand_monthly_reports");
    return saved ? JSON.parse(saved) : INITIAL_BRAND_MONTHLY_REPORTS;
  });
  const [brandCustomers, setBrandCustomers] = useState<BrandCustomer[]>(() => {
    const saved = localStorage.getItem("pfbd_brand_customers");
    return saved ? JSON.parse(saved) : INITIAL_BRAND_CUSTOMERS;
  });
  const [playfitBranches, setPlayfitBranches] = useState<PlayFitBranch[]>(() => {
    const saved = localStorage.getItem("pfbd_playfit_branches");
    return saved ? JSON.parse(saved) : INITIAL_PLAYFIT_BRANCHES;
  });
  const [playfitSubscribers, setPlayfitSubscribers] = useState<PlayFitSubscriber[]>(() => {
    const saved = localStorage.getItem("pfbd_playfit_subscribers");
    return saved ? JSON.parse(saved) : INITIAL_PLAYFIT_SUBSCRIBERS;
  });

  const handleApproveMonthlyReport = (reportId: string) => {
    const report = brandMonthlyReports.find(r => r.id === reportId);
    if (!report || report.status === "Approved") return;

    const incomeTxId = `tx-cons-inc-${Date.now()}`;
    const expenseTxId = `tx-cons-exp-${Date.now() + 1}`;
    const newTxList: Transaction[] = [];

    if (report.totalIncome > 0) {
      newTxList.push({
        id: incomeTxId,
        date: new Date().toISOString().split("T")[0],
        time: "12:00",
        brand: report.brand,
        category: "Consolidated Revenue",
        type: "Income",
        amount: report.totalIncome,
        paymentMethod: "Bank",
        description: `تقرير إيرادات معتمد (${report.month}) - براند ${report.brand}`,
        status: "Paid"
      });
    }

    if (report.totalExpense > 0) {
      newTxList.push({
        id: expenseTxId,
        date: new Date().toISOString().split("T")[0],
        time: "12:01",
        brand: report.brand,
        category: "Consolidated Operating Expenses",
        type: "Expense",
        amount: report.totalExpense,
        paymentMethod: "Bank",
        description: `تقرير مصروفات معتمد (${report.month}) - براند ${report.brand}`,
        status: "Paid"
      });
    }

    if (newTxList.length > 0) {
      setTransactions(prev => [...newTxList, ...prev]);
    }

    setBrandMonthlyReports(prev => prev.map(r => {
      if (r.id === reportId) {
        return {
          ...r,
          status: "Approved",
          approvedDate: new Date().toISOString().split("T")[0],
          postedTransactionIds: [incomeTxId, expenseTxId]
        };
      }
      return r;
    }));
  };

  useEffect(() => {
    setTabLocks((prev: any) => {
      let updated = false;
      const next = { ...prev };
      brands.forEach(b => {
        const key = `Brand_${b}`;
        if (!next[key]) {
          const slug = b.toLowerCase().replace(/[^a-z0-9]/g, "_");
          next[key] = {
            enabled: true,
            username: slug,
            password: "123",
            labelAr: `نظام براند ${b}`,
            labelEn: `${b} Brand System`
          };
          updated = true;
        }
      });
      return updated ? next : prev;
    });
  }, [brands]);

  const [isLiveShareOpen, setIsLiveShareOpen] = useState(false);
  const [isConnectedWS, setIsConnectedWS] = useState(false);
  const [connectedClientsCount, setConnectedClientsCount] = useState(1);
  const wsRef = useRef<WebSocket | null>(null);
  const isIncomingUpdate = useRef(false);
  const lastServerUpdated = useRef(0);
  const hasInitialLoaded = useRef(false);
  const lastSyncedPayloadRef = useRef<string>("");

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);
  const triggerToast = (text: string, type: "success" | "error" | "info" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleGoogleSignIn = async () => {
    try {
      setAuthLoading(true);
      await signInWithPopup(auth, googleProvider);
      triggerToast(t("googleLoginSuccessToast"), "success");
    } catch (err: any) {
      console.error("Google sign in error:", err);
      setAuthLoading(false);
      triggerToast(t("googleLoginFailToast", { msg: err.message || t("checkInternetNotice") }), "error");
    }
  };

  // Centralized State Update Helper
  const applyStateUpdate = (data: any) => {
    if (!data) return;
    if (Array.isArray(data.transactions)) setTransactions(data.transactions);
    if (Array.isArray(data.debts)) setDebts(data.debts);
    if (Array.isArray(data.brands) && data.brands.length > 0) setBrands(data.brands);
    if (data.targets) setTargets(data.targets);
    if (Array.isArray(data.expenseCategories) && data.expenseCategories.length > 0) setExpenseCategories(data.expenseCategories);
    if (data.tabLocks) {
      setTabLocks(prev => ({
        ...buildDefaultTabLocks(),
        ...prev,
        ...data.tabLocks
      }));
    }
    const incomingAuth =
      (data.systemAuth && data.systemAuth.username && data.systemAuth.password && data.systemAuth) ||
      (data.adminAuth && data.adminAuth.username && data.adminAuth.password && data.adminAuth) ||
      null;
    if (incomingAuth) {
      const localAuthTs = Number(localStorage.getItem("playfit_auth_updated_at") || "0");
      const incomingAuthTs = Number(incomingAuth.updatedAt || data.lastUpdated || 0);
      const isIncomingNewer = incomingAuthTs >= localAuthTs || localAuthTs === 0;
      const isIncomingDefault =
        incomingAuth.username === DEFAULT_SYSTEM_AUTH.username &&
        incomingAuth.password === DEFAULT_SYSTEM_AUTH.password;
      // Never overwrite a user-customized local credential with an older snapshot or untouched default
      if (isIncomingNewer && !(isIncomingDefault && localAuthTs > 0 && !incomingAuth.updatedAt)) {
        setSystemAuth(incomingAuth);
        setAdminAuth(incomingAuth);
        localStorage.setItem("playfit_system_auth", JSON.stringify(incomingAuth));
        localStorage.setItem("pfbd_admin_auth", JSON.stringify(incomingAuth));
        if (incomingAuth.updatedAt) {
          localStorage.setItem("playfit_auth_updated_at", String(incomingAuth.updatedAt));
        }
      }
    }
    if (Array.isArray(data.customers)) setCustomers(data.customers);
    if (Array.isArray(data.employees)) setEmployees(data.employees);
    if (Array.isArray(data.contracts)) setContracts(data.contracts);
    if (Array.isArray(data.invoices)) setInvoices(data.invoices);
    if (Array.isArray(data.subscriptions)) setSubscriptions(data.subscriptions);
    if (Array.isArray(data.inventory)) setInventory(data.inventory);
    if (Array.isArray(data.workSessions)) setWorkSessions(data.workSessions);
    if (Array.isArray(data.brandOrders)) setBrandOrders(data.brandOrders);
    if (Array.isArray(data.brandTickets)) setBrandTickets(data.brandTickets);
    if (Array.isArray(data.salesDeals)) setSalesDeals(data.salesDeals);
    if (Array.isArray(data.brandInternalTransactions)) setBrandInternalTransactions(data.brandInternalTransactions);
    if (Array.isArray(data.brandMonthlyReports)) setBrandMonthlyReports(data.brandMonthlyReports);
    if (Array.isArray(data.brandCustomers)) setBrandCustomers(data.brandCustomers);
    if (Array.isArray(data.playfitBranches)) setPlayfitBranches(data.playfitBranches);
    if (Array.isArray(data.playfitSubscribers)) setPlayfitSubscribers(data.playfitSubscribers);
  };

  // 0. Initial HTTP Fetch from local server database on boot
  useEffect(() => {
    fetch("/api/sync")
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) {
          hasInitialLoaded.current = true;
          isIncomingUpdate.current = true;
          applyStateUpdate(data);
          lastServerUpdated.current = data.lastUpdated || Date.now();
          lastSyncedPayloadRef.current = JSON.stringify(data);
          if (typeof data.connectedClients === "number") {
            setConnectedClientsCount(data.connectedClients);
          }
        }
      })
      .catch(err => {
        console.warn("HTTP initial sync fallback notice:", err);
      });
  }, []);

  // 1. WebSocket Live Synchronization for instantaneous multi-client broadcast
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: any = null;

    function connectWS() {
      try {
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/ws`;
        ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          setIsConnectedWS(true);
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "get_state" }));
          }
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === "presence") {
              if (typeof msg.connectedClients === "number") {
                setConnectedClientsCount(msg.connectedClients);
              }
            } else if (msg.type === "state_update") {
              if (typeof msg.connectedClients === "number") {
                setConnectedClientsCount(msg.connectedClients);
              }
              const data = msg.data;
              if (data) {
                const serverLastUpdated = data.lastUpdated || 0;
                if (serverLastUpdated > lastServerUpdated.current || !hasInitialLoaded.current) {
                  hasInitialLoaded.current = true;
                  isIncomingUpdate.current = true;
                  applyStateUpdate(data);
                  lastServerUpdated.current = serverLastUpdated;
                  lastSyncedPayloadRef.current = JSON.stringify(data);
                }
              }
            }
          } catch (err) {
            console.warn("WebSocket parse notice:", err);
          }
        };

        ws.onclose = () => {
          setIsConnectedWS(false);
          reconnectTimer = setTimeout(connectWS, 2500);
        };

        ws.onerror = (err) => {
          console.warn("WebSocket notice:", err);
          ws?.close();
        };
      } catch (e) {
        console.warn("WebSocket connection notice:", e);
      }
    }

    connectWS();
    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, []);

  // 2. Real-time Cloud Firestore onSnapshot Listener
  useEffect(() => {
    const unsubscribe = subscribeToAppData(
      (remoteData) => {
        if (!remoteData) return;
        const remoteUpdated = remoteData.lastUpdated || 0;
        if (remoteUpdated > lastServerUpdated.current || !hasInitialLoaded.current) {
          hasInitialLoaded.current = true;
          isIncomingUpdate.current = true;
          applyStateUpdate(remoteData);
          lastServerUpdated.current = remoteUpdated;
          lastSyncedPayloadRef.current = JSON.stringify(remoteData);
          setSyncStatus("synced");
        }
      },
      (err) => {
        console.warn("Firestore subscription notice:", err);
        setSyncStatus(navigator.onLine ? "error" : "offline");
      }
    );

    return () => unsubscribe();
  }, []);

  // 3. Initial Cloud Firestore Check - never destructive, preserves real database data
  useEffect(() => {
    async function verifyFirestoreSync() {
      try {
        const remoteData = await fetchInitialAppData();
        if (
          remoteData &&
          (remoteData.isInitialized ||
            remoteData.transactions?.length ||
            remoteData.playfitBranches?.length ||
            remoteData.systemAuth ||
            remoteData.adminAuth ||
            remoteData.tabLocks)
        ) {
          const remoteUpdated = remoteData.lastUpdated || 0;
          if (remoteUpdated > lastServerUpdated.current) {
            hasInitialLoaded.current = true;
            isIncomingUpdate.current = true;
            applyStateUpdate(remoteData);
            lastServerUpdated.current = remoteUpdated;
            lastSyncedPayloadRef.current = JSON.stringify(remoteData);
            setSyncStatus("synced");
          }
        }
      } catch (err) {
        console.warn("Firestore check notice:", err);
      }
    }

    verifyFirestoreSync();
  }, []);

  // 4. Online/Offline Network Listener
  useEffect(() => {
    const handleOnline = () => {
      setSyncStatus("synced");
      triggerToast(t("networkRestoredToast"), "success");
    };
    const handleOffline = () => {
      setSyncStatus("offline");
      triggerToast(t("offlineModeToast"), "info");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // 4.5 Flush on Tab Close / Unload to prevent any data loss on exit
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (!hasInitialLoaded.current) return;
      const payload = {
        transactions,
        debts,
        brands,
        targets,
        expenseCategories,
        incomeCategories,
        tabLocks,
        adminAuth,
        systemAuth,
        customers,
        employees,
        contracts,
        invoices,
        subscriptions,
        inventory,
        workSessions,
        brandOrders,
        brandTickets,
        salesDeals,
        brandInternalTransactions,
        brandMonthlyReports,
        brandCustomers,
        playfitBranches,
        playfitSubscribers,
        isInitialized: true
      };
      try {
        const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
        navigator.sendBeacon("/api/sync", blob);
      } catch (e) {}
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [
    transactions, debts, brands, targets, expenseCategories, incomeCategories,
    tabLocks, adminAuth, systemAuth, customers, employees, contracts, invoices,
    subscriptions, inventory, workSessions, brandOrders, brandTickets, salesDeals,
    brandInternalTransactions, brandMonthlyReports, brandCustomers, playfitBranches,
    playfitSubscribers
  ]);

  // 5. Debounced Cloud Persistence (Cloud Firestore + WebSocket Broadcast + Server Redundancy + LocalStorage)
  useEffect(() => {
    if (!hasInitialLoaded.current) return;
    if (isIncomingUpdate.current) {
      isIncomingUpdate.current = false;
      return;
    }

    const payload = {
      transactions,
      debts,
      brands,
      targets,
      expenseCategories,
      incomeCategories,
      tabLocks,
      adminAuth,
      systemAuth,
      customers,
      employees,
      contracts,
      invoices,
      subscriptions,
      inventory,
      workSessions,
      brandOrders,
      brandTickets,
      salesDeals,
      brandInternalTransactions,
      brandMonthlyReports,
      brandCustomers,
      playfitBranches,
      playfitSubscribers,
      isInitialized: true
    };

    // Immediate synchronous local storage mirror for zero data loss
    try {
      localStorage.setItem("pfbd_transactions", JSON.stringify(transactions));
      localStorage.setItem("pfbd_debts", JSON.stringify(debts));
      localStorage.setItem("pfbd_brands", JSON.stringify(brands));
      localStorage.setItem("pfbd_targets", JSON.stringify(targets));
      localStorage.setItem("pfbd_expense_categories", JSON.stringify(expenseCategories));
      localStorage.setItem("pfbd_income_categories", JSON.stringify(incomeCategories));
      localStorage.setItem("pfbd_customers", JSON.stringify(customers));
      localStorage.setItem("pfbd_employees", JSON.stringify(employees));
      localStorage.setItem("pfbd_contracts", JSON.stringify(contracts));
      localStorage.setItem("pfbd_invoices", JSON.stringify(invoices));
      localStorage.setItem("pfbd_subscriptions", JSON.stringify(subscriptions));
      localStorage.setItem("pfbd_inventory", JSON.stringify(inventory));
      localStorage.setItem("pfbd_work_sessions", JSON.stringify(workSessions));
      localStorage.setItem("pfbd_brand_orders", JSON.stringify(brandOrders));
      localStorage.setItem("pfbd_brand_tickets", JSON.stringify(brandTickets));
      localStorage.setItem("pfbd_sales_deals", JSON.stringify(salesDeals));
      localStorage.setItem("pfbd_brand_internal_tx", JSON.stringify(brandInternalTransactions));
      localStorage.setItem("pfbd_brand_monthly_reports", JSON.stringify(brandMonthlyReports));
      localStorage.setItem("pfbd_brand_customers", JSON.stringify(brandCustomers));
      localStorage.setItem("pfbd_playfit_branches", JSON.stringify(playfitBranches));
      localStorage.setItem("pfbd_playfit_subscribers", JSON.stringify(playfitSubscribers));
      localStorage.setItem("playfit_system_auth", JSON.stringify(systemAuth));
    } catch (e) {
      console.warn("LocalStorage caching notice:", e);
    }

    const currentPayloadStr = JSON.stringify(payload);
    if (currentPayloadStr === lastSyncedPayloadRef.current) {
      return;
    }

    // Mark current payload as queued to prevent rapid repeated executions
    lastSyncedPayloadRef.current = currentPayloadStr;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "update_state",
        payload
      }));
    }

    async function sendUpdate() {
      try {
        setSyncStatus("saving");
        // 1. Direct Cloud Firestore Persistence
        const fsResult = await saveAppDataToFirestore(payload);
        if (fsResult.offline || fsResult.quotaExceeded) {
          setSyncStatus("offline");
        } else if (fsResult.success) {
          setSyncStatus("synced");
          lastServerUpdated.current = fsResult.lastUpdated;
        }

        // 2. HTTP Server Sync for instant WS multi-client broadcast
        const res = await fetch("/api/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.connectedClients === "number") {
            setConnectedClientsCount(data.connectedClients);
          }
          if (data.lastUpdated) {
            lastServerUpdated.current = data.lastUpdated;
          }
        }
      } catch (err) {
        console.warn("Push update notice:", err);
        setSyncStatus(navigator.onLine ? "error" : "offline");
      }
    }

    const timer = setTimeout(sendUpdate, 1500);
    return () => clearTimeout(timer);
  }, [
    systemAuth,
    transactions,
    debts,
    brands,
    targets,
    expenseCategories,
    incomeCategories,
    tabLocks,
    adminAuth,
    customers,
    employees,
    contracts,
    invoices,
    subscriptions,
    inventory,
    workSessions,
    brandOrders,
    brandTickets,
    salesDeals,
    brandInternalTransactions,
    brandMonthlyReports,
    brandCustomers,
    playfitBranches,
    playfitSubscribers
  ]);

  // Force Manual Cloud Sync Helper
  const handleForceSync = async () => {
    try {
      setSyncStatus("saving");
      const payload = {
        transactions,
        debts,
        brands,
        targets,
        expenseCategories,
        incomeCategories,
        tabLocks,
        adminAuth,
        systemAuth,
        customers,
        employees,
        contracts,
        invoices,
        subscriptions,
        inventory,
        workSessions,
        brandOrders,
        brandTickets,
        salesDeals,
        brandInternalTransactions,
        brandMonthlyReports,
        brandCustomers,
        playfitBranches,
        playfitSubscribers,
        isInitialized: true
      };
      await saveAppDataToFirestore(payload);
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.lastUpdated) lastServerUpdated.current = data.lastUpdated;
      }
      setSyncStatus("synced");
      triggerToast(t("forceSyncSuccessToast"), "success");
    } catch (e) {
      console.error("Force sync failed:", e);
      triggerToast(t("forceSyncErrorToast"), "error");
    }
  };

  // Pull latest Firestore cloud snapshot directly into local browser state
  const handlePullCloudToLocal = async () => {
    try {
      setSyncStatus("saving");
      const remote = await fetchInitialAppData();
      if (remote) {
        applyStateUpdate(remote);
        setSyncStatus("synced");
        triggerToast(t("pullCloudSuccessToast"), "success");
      } else {
        triggerToast(t("pullCloudNotFoundToast"), "error");
      }
    } catch (e: any) {
      console.error("Pull from cloud failed:", e);
      triggerToast(t("pullCloudFailToast"), "error");
    }
  };

  // RBAC Permission Checks - system authenticated users have full operating rights
  const isMasterAdmin = isSystemAuthenticated || currentUser?.role === "admin" || currentUser?.email?.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();
  const canAdd = true;
  const canEdit = true;
  const canDelete = isMasterAdmin || currentUser?.permissions?.canDelete === true;

  const handleAddTransaction = (tTx: Transaction) => {
    if (!canAdd) {
      alert(t("noPermAddTxAlert"));
      return;
    }
    setTransactions(prev => [tTx, ...prev]);
    triggerToast(t("txAddedToast"), "success");
  };

  const handleUpdateTransaction = (updatedT: Transaction) => {
    if (!canEdit) {
      alert(t("noPermEditTxAlert"));
      return;
    }
    setTransactions(prev => prev.map(tx => tx.id === updatedT.id ? updatedT : tx));
    triggerToast(t("txUpdatedToast"), "success");
  };

  const handleDeleteTransaction = (id: string) => {
    if (!canDelete) {
      alert(t("noPermDeleteAlert"));
      return;
    }
    setTransactions(prev => prev.filter(tx => tx.id !== id));
    triggerToast(t("txDeletedToast"), "success");
  };

  const handleUpdateTargets = (newTargets: Targets) => {
    if (!canEdit) {
      alert(t("noPermEditTargetsAlert"));
      return;
    }
    setTargets(newTargets);
    triggerToast(t("targetsSavedToast"), "success");
  };

  const handleAddBrand = (brandName: string) => {
    if (!canAdd) {
      alert(t("noPermAddBrandAlert"));
      return;
    }
    setBrands(prev => [...prev, brandName]);
    triggerToast(t("brandAddedToast", { name: brandName }), "success");
  };

  const handleEditBrand = (oldName: string, newName: string) => {
    if (!canEdit) {
      alert(t("noPermEditBrandAlert"));
      return;
    }
    setBrands(prev => prev.map(b => b === oldName ? newName : b));
    setTransactions(prev => prev.map(tx => tx.brand === oldName ? { ...tx, brand: newName } : tx));
    setCustomers(prev => prev.map(c => c.brand === oldName ? { ...c, brand: newName } : c));
    setEmployees(prev => prev.map(e => e.brand === oldName ? { ...e, brand: newName } : e));
    setInvoices(prev => prev.map(i => i.brand === oldName ? { ...i, brand: newName } : i));
    setSubscriptions(prev => prev.map(s => s.brand === oldName ? { ...s, brand: newName } : s));
    setInventory(prev => prev.map(iv => iv.brand === oldName ? { ...iv, brand: newName } : iv));
    triggerToast(t("brandEditedToast", { oldName, newName }), "success");
  };

  const handleDeleteBrand = (brandName: string) => {
    if (!canDelete) {
      alert(t("noPermDeleteBrandAlert"));
      return;
    }
    setBrands(prev => prev.filter(b => b !== brandName));
    setTransactions(prev => prev.map(tx => tx.brand === brandName ? { ...tx, brand: "Unassigned" } : tx));
    setCustomers(prev => prev.map(c => c.brand === brandName ? { ...c, brand: "Unassigned" } : c));
    setEmployees(prev => prev.map(e => e.brand === brandName ? { ...e, brand: "Unassigned" } : e));
    setInvoices(prev => prev.map(i => i.brand === brandName ? { ...i, brand: "Unassigned" } : i));
    setSubscriptions(prev => prev.map(s => s.brand === brandName ? { ...s, brand: "Unassigned" } : s));
    setInventory(prev => prev.map(iv => iv.brand === brandName ? { ...iv, brand: "Unassigned" } : iv));
    triggerToast(t("brandDeletedToast", { name: brandName }), "success");
  };

  const handleAddDebt = (newDebt: Debt) => {
    if (!canAdd) {
      alert(t("noPermAddDebtAlert"));
      return;
    }
    setDebts(prev => [newDebt, ...prev]);
    triggerToast(t("debtAddedToast"), "success");
  };

  const handleUpdateDebt = (updatedDebt: Debt) => {
    if (!canEdit) {
      alert(t("noPermEditDebtAlert"));
      return;
    }
    setDebts(prev => prev.map(d => d.id === updatedDebt.id ? updatedDebt : d));
    triggerToast(t("debtUpdatedToast"), "success");
  };

  const handleDeleteDebt = (id: string) => {
    if (!canDelete) {
      alert(t("noPermDeleteDebtAlert"));
      return;
    }
    setDebts(prev => prev.filter(d => d.id !== id));
    triggerToast(t("debtDeletedToast"), "success");
  };

  const isTabLocked = (tabKey: MainTab): boolean => {
    if (isAdminLoggedIn) return false;
    if (tabKey === "Dashboard") return false;
    const lock = tabLocks[tabKey];
    if (!lock || lock.enabled === false) return false;
    return !unlockedTabs.includes(tabKey);
  };

  if (sharedAthleteCode) {
    return <PublicSharedAthleteView athleteCode={sharedAthleteCode} />;
  }

  if (!isSystemAuthenticated) {
    return (
      <div className={`min-h-dvh bg-[#03190f] text-white flex flex-col justify-between selection:bg-emerald-600 ${isRTL ? "font-cairo" : "font-inter"}`} dir={dir}>
        {/* Header */}
        <header className="border-b border-emerald-900/60 bg-[#03190f]/95 backdrop-blur-md px-4 sm:px-6 py-3.5 pt-safe sticky top-0 z-50">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#064e3b] to-[#059669] border border-[#bef264]/30 flex items-center justify-center text-[#bef264] shadow-lg shadow-emerald-950/40 shrink-0">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-black tracking-tight">{t("systemTitle")}</h1>
                <p className="text-[11px] text-slate-300">{t("systemSubtitle")}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <LanguageSwitcher />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 hidden sm:inline-flex">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Play Fit Enterprise
              </span>
            </div>
          </div>
        </header>

        {/* Main Auth Gate */}
        <div className="max-w-md mx-auto px-4 py-10 flex-1 flex flex-col items-center justify-center w-full">
          <div className="w-16 h-16 rounded-3xl bg-emerald-600/20 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-4 shadow-2xl shadow-emerald-600/30">
            <Lock className="w-8 h-8" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t("loginGateBadge")}</span>
          </div>

          <h2 className="text-2xl font-black text-white text-center mb-1">
            {t("systemTitle")}
          </h2>
          <p className="text-xs text-slate-300 text-center mb-5">
            {t("loginGateSubtitle")}
          </p>

          {/* Form Card */}
          <div className="w-full bg-[#0B1F3A] border border-slate-700/80 rounded-2xl p-6 sm:p-7 shadow-2xl space-y-4 text-start">
            {loginError && (
              <div className="p-3 bg-rose-950/80 border border-rose-800 text-rose-200 text-xs rounded-xl font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            {/* Quick Staff / Coach Direct Login Button */}
            <div className="bg-emerald-950/70 border border-emerald-500/40 rounded-xl p-3.5 space-y-2 text-center">
              <div className="text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>{t("staffQuickAccessTitle")}</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {t("staffQuickAccessDesc")}
              </p>
              <button
                type="button"
                onClick={() => handleStaffDirectLogin(t("staffCoachRole"))}
                className="w-full py-2.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:from-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-950/40 transition-all flex items-center justify-center gap-2 cursor-pointer border border-emerald-400/30"
              >
                <LogIn className="w-4 h-4" />
                <span>{t("staffQuickAccessBtn")}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 my-2 text-slate-500 text-[10px] font-bold">
              <div className="flex-1 h-px bg-slate-800" />
              <span>{t("orLoginWithCredentials")}</span>
              <div className="flex-1 h-px bg-slate-800" />
            </div>

            <form onSubmit={handleSystemLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  {t("usernameLabel")}
                </label>
                <div className="relative">
                  <User className="absolute start-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder={t("usernamePlaceholder")}
                    className="w-full text-xs py-3 ps-10 pe-3 text-start rounded-xl border border-slate-700 bg-slate-900/90 placeholder-slate-500 text-white font-bold focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  {t("passwordLabel")}
                </label>
                <div className="relative">
                  <Key className="absolute start-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs py-3 ps-10 pe-10 text-start rounded-xl border border-slate-700 bg-slate-900/90 placeholder-slate-500 text-white font-bold focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    aria-label={showLoginPassword ? "Hide password" : "Show password"}
                    className="absolute end-3.5 top-3 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-black text-sm rounded-xl shadow-lg shadow-emerald-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <Lock className="w-4 h-4" />
                <span>{t("loginSubmitBtn")}</span>
              </button>
            </form>

            {/* Security notice (credentials hidden) */}
            <div className="pt-3 border-t border-slate-800/80">
              <p className="text-[10px] text-slate-400 text-center leading-relaxed flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{t("loginCredsChangeNotice")}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 px-6 py-4 text-center text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between max-w-6xl mx-auto w-full gap-2">
          <p>{t("copyrightText")}</p>
          <LanguageSwitcher />
        </footer>

        {/* Toast */}
        {toastMessage && (
          <div className={`fixed bottom-6 left-6 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-bold animate-in slide-in-from-bottom-5 duration-200 ${
            toastMessage.type === "success" 
              ? "bg-emerald-900/90 text-emerald-100 border-emerald-500/50 backdrop-blur-md"
              : toastMessage.type === "error"
              ? "bg-rose-900/90 text-rose-100 border-rose-500/50 backdrop-blur-md"
              : "bg-slate-900/90 text-slate-100 border-slate-700 backdrop-blur-md"
          }`}>
            <span className={`w-2 h-2 rounded-full ${toastMessage.type === "success" ? "bg-emerald-400" : "bg-rose-400"}`} />
            <span>{toastMessage.text}</span>
          </div>
        )}
      </div>
    );
  }

  const navGroups: Array<{
    groupLabel: string;
    items: Array<{
      id: MainTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
      featured?: boolean;
    }>;
  }> = [
    {
      groupLabel: L({
        en: "Academies & Performance",
        ar: "الأكاديميات والأداء الرياضي",
        fr: "Académies & Performance",
        es: "Academias y Rendimiento",
      }),
      items: [
        { id: "Dashboard", label: t("tabDashboard"), icon: BarChart3 },
        {
          id: "PlayFitSportsScience",
          label: t("tabPlayFitSportsScience"),
          icon: Activity,
          featured: true,
        },
        { id: "PlayFitBranches", label: t("tabBranches"), icon: Building, badge: playfitBranches.length },
        { id: "PlayFitSubscribers", label: t("tabSubscribers"), icon: Users, badge: playfitSubscribers.length },
        { id: "PlayFitSales", label: t("tabSales"), icon: Target },
        { id: "OfficialContacts", label: t("tabOfficialContacts"), icon: Phone },
      ],
    },
    {
      groupLabel: L({
        en: "Operations & Finance",
        ar: "الإدارة والماليات والتقارير",
        fr: "Opérations & Finance",
        es: "Operaciones y Finanzas",
      }),
      items: [
        { id: "Transactions", label: t("tabTransactions"), icon: Receipt },
        { id: "Reports", label: t("tabReports"), icon: FileText },
        { id: "EnterpriseERP", label: t("tabEnterprise"), icon: Layers },
        { id: "AISummary", label: t("tabAISummary"), icon: Sparkles },
        { id: "DiagnosticAudit", label: t("tabDiagnosticAudit"), icon: ShieldCheck },
      ],
    },
  ];

  const activeNavItem = navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab);

  return (
    <div
      className={`min-h-dvh bg-[#f8faf9] flex text-slate-800 ${isRTL ? "font-cairo" : "font-inter"}`}
      id="app-viewport"
      dir={dir}
    >
      {/* 1. DESKTOP & TABLET COLLAPSIBLE SIDEBAR (hidden on mobile < md) */}
      <aside
        className={`hidden md:flex flex-col bg-[#03190f] text-white border-e border-emerald-950 sticky top-0 h-dvh shrink-0 transition-all duration-200 z-40 no-print ${
          isSidebarCollapsed ? "w-[76px]" : "w-64 lg:w-[272px]"
        }`}
        id="app-sidebar"
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-emerald-900/50 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#064e3b] to-[#059669] border border-[#bef264]/35 flex items-center justify-center text-[#bef264] shadow-md shrink-0">
              <Building className="w-5 h-5" />
            </div>
            {!isSidebarCollapsed && (
              <div className="min-w-0">
                <h1 className="text-sm font-extrabold tracking-tight text-white truncate">
                  {t("systemTitle")}
                </h1>
                <p className="text-[10px] text-emerald-200/70 truncate">
                  {t("systemSubtitle")}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            className="p-2 rounded-lg text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            title={
              isSidebarCollapsed
                ? L({ en: "Expand menu", ar: "توسيع القائمة", fr: "Déplier", es: "Expandir" })
                : L({ en: "Collapse menu", ar: "تصغير القائمة", fr: "Réduire", es: "Contraer" })
            }
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
            ) : (
              <PanelLeftClose className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" id="main-navigation-tabs">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-1">
              {!isSidebarCollapsed && (
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300/60">
                  {group.groupLabel}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    title={item.label}
                    className={`w-full flex items-center ${
                      isSidebarCollapsed ? "justify-center px-2" : "justify-between px-3"
                    } py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer min-h-[42px] ${
                      isActive
                        ? "bg-[#bef264] text-[#03190f] shadow-md shadow-black/20"
                        : item.featured
                        ? "bg-emerald-900/45 text-[#bef264] hover:bg-emerald-800/60 border border-emerald-700/40"
                        : "text-emerald-100/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isSidebarCollapsed && typeof item.badge === "number" && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] tabular-nums shrink-0 ${
                          isActive
                            ? "bg-[#03190f]/15 text-[#03190f]"
                            : "bg-white/10 text-emerald-200"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom User & Logout Footer */}
        <div className="p-3 border-t border-emerald-900/50 space-y-2 shrink-0">
          {!isSidebarCollapsed ? (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/5 border border-emerald-800/40 text-xs">
              <span className="flex items-center gap-2 min-w-0">
                <User className="w-3.5 h-3.5 text-[#bef264] shrink-0" />
                <span className="truncate font-semibold text-emerald-100">{systemAuth.username}</span>
              </span>
              <button
                type="button"
                onClick={handleSystemLogout}
                className="px-2 py-1 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-[10px] font-bold cursor-pointer shrink-0"
                title={t("logout")}
              >
                {t("logout")}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSystemLogout}
              className="w-full py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              title={t("logout")}
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* 2. MOBILE NAVIGATION DRAWER (Hamburger Menu for Smartphones) */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#03190f]/70 backdrop-blur-xs"
            onClick={() => setIsMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[84vw] max-w-xs bg-[#03190f] text-white h-dvh flex flex-col shadow-2xl border-e border-emerald-900/60">
            <div className="px-4 py-3.5 pt-safe border-b border-emerald-900/50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#064e3b] to-[#059669] border border-[#bef264]/35 flex items-center justify-center text-[#bef264] shrink-0">
                  <Building className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-white truncate">{t("systemTitle")}</p>
                  <p className="text-[10px] text-emerald-200/70 truncate">
                    {t("userLabel")}: {systemAuth.username}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {navGroups.map((group) => (
                <div key={group.groupLabel} className="space-y-1">
                  <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300/60">
                    {group.groupLabel}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTab(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer min-h-[46px] ${
                          isActive
                            ? "bg-[#bef264] text-[#03190f]"
                            : item.featured
                            ? "bg-emerald-900/45 text-[#bef264] border border-emerald-700/40"
                            : "text-emerald-100/85 hover:bg-white/10"
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {typeof item.badge === "number" && (
                          <span
                            className={`px-2 py-0.5 rounded-md font-mono text-xs tabular-nums ${
                              isActive
                                ? "bg-[#03190f]/15 text-[#03190f]"
                                : "bg-white/10 text-emerald-200"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Mobile Drawer Quick Actions */}
            <div className="p-3.5 pb-safe border-t border-emerald-900/50 space-y-2.5 bg-[#02120b]">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileDrawerOpen(false);
                    setIsLiveShareOpen(true);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-emerald-800/60 border border-emerald-700/50 text-white text-xs font-bold flex items-center justify-center gap-1.5 min-h-[44px] cursor-pointer"
                >
                  <Radio className="w-4 h-4 text-[#bef264]" />
                  <span>{t("liveShare")} ({connectedClientsCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileDrawerOpen(false);
                    handleForceSync();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-emerald-800/60 border border-emerald-700/50 text-white text-xs font-bold flex items-center justify-center gap-1.5 min-h-[44px] cursor-pointer"
                >
                  <CloudUpload className="w-4 h-4 text-[#bef264]" />
                  <span>{t("cloudSync")}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  handleSystemLogout();
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t("logout")}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 3. RIGHT CONTENT COLUMN (Top Utility Header + Workspace + Footer + Mobile Bottom Bar) */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header
          className="bg-[#03190f] md:bg-white text-white md:text-slate-900 border-b border-emerald-950 md:border-slate-200/90 sticky top-0 z-30 pt-safe no-print"
          id="app-top-header"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
            {/* Left: Hamburger (Mobile) + Active Section Title */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(true)}
                className="md:hidden w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold truncate flex items-center gap-2">
                  <span className="truncate">{activeNavItem?.label || t("systemTitle")}</span>
                </p>
                <p className="text-[10px] text-emerald-200/75 md:text-slate-500 truncate hidden sm:block">
                  {t("systemTitle")} · {t("systemSubtitle")}
                </p>
              </div>
            </div>

            {/* Right: Language Switcher + Live Sync Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <LanguageSwitcher />

              <button
                type="button"
                onClick={() => setIsLiveShareOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 bg-[#03190f] hover:bg-[#064e3b] text-[#bef264] font-bold text-xs px-3 py-2 rounded-xl transition-all cursor-pointer border border-emerald-800/60 min-h-[38px]"
                id="btn-open-live-share"
                title={t("liveShareTooltip")}
              >
                <Radio className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{t("liveShare")}</span>
                <span className="font-mono text-[11px] opacity-90">{connectedClientsCount}</span>
              </button>

              <button
                type="button"
                onClick={handleForceSync}
                className="inline-flex items-center gap-1.5 bg-emerald-600/20 md:bg-emerald-50 hover:bg-emerald-100 text-white md:text-emerald-800 font-bold text-xs px-2.5 sm:px-3 py-2 rounded-xl transition-all cursor-pointer border border-emerald-400/30 md:border-emerald-200 min-h-[38px]"
                title={t("cloudSyncTooltip")}
              >
                <CloudUpload className="w-4 h-4 md:text-emerald-600" />
                <span className="hidden lg:inline">{t("cloudSync")}</span>
              </button>

              <div className="hidden md:flex">
                <AuthBar
                  currentUser={currentUser}
                  authLoading={authLoading}
                  syncStatus={syncStatus}
                  onOpenTeamModal={() => setIsTeamModalOpen(true)}
                />
              </div>
            </div>
          </div>
        </header>

        {/* MAIN PORTFOLIO CLIENT WORKSPACE */}
        <main
          className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-8 min-w-0"
          id="app-workspace-canvas"
        >
          <div className="focus-within:outline-hidden min-w-0" id="workspace-viewport">
          {isTabLocked(activeTab) ? (
            <TabLoginView
              tabKey={activeTab}
              tabLabelAr={tabLocks[activeTab]?.labelAr || activeTab}
              tabLabelEn={tabLocks[activeTab]?.labelEn || activeTab}
              tabLabelFr={tabLocks[activeTab]?.labelFr}
              tabLabelEs={tabLocks[activeTab]?.labelEs}
              requiredUser={tabLocks[activeTab]?.username}
              requiredPass={tabLocks[activeTab]?.password}
              adminAuth={systemAuth}
              allTabLocks={tabLocks}
              employees={employees}
              onUnlockSuccess={(isAdmin, matchedKey) => {
                if (isAdmin) {
                  setIsAdminLoggedIn(true);
                  localStorage.setItem("playfit_user_role", "admin");
                }
                setUnlockedTabs(prev => Array.from(new Set([...prev, matchedKey || activeTab])));
                triggerToast(t("deptUnlockedSuccess"), "success");
              }}
              onBackToDashboard={() => setActiveTab("Dashboard")}
            />
          ) : (
            <>
              {activeTab === "Dashboard" && (
                <DashboardView 
                  transactions={transactions}
                  debts={debts}
                  targets={targets}
                  brands={brands}
                  expenseCategories={expenseCategories}
                  incomeCategories={incomeCategories}
                  onUpdateTargets={handleUpdateTargets}
                  systemAuth={systemAuth}
                  onUpdateSystemAuth={handleUpdateSystemAuth}
                  tabLocks={tabLocks}
                  onToggleTabLock={handleToggleTabLock}
                  onUpdateTabCredentials={handleUpdateTabCredentials}
                  onResetAllDepartmentLocks={handleResetAllDepartmentLocks}
                  adminAuth={adminAuth}
                  onUpdateAdminAuth={handleUpdateAdminAuth}
                  isAdminLoggedIn={isAdminLoggedIn}
                  onAdminLogin={handleAdminLogin}
                  onAdminLogout={handleAdminLogout}
                  onResetAllLocks={handleResetAllLocks}
                  onEmergencyReset={handleEmergencyReset}
                  playfitBranches={playfitBranches}
                  playfitSubscribers={playfitSubscribers}
                  brandInternalTransactions={brandInternalTransactions}
                  brandMonthlyReports={brandMonthlyReports}
                  salesDeals={salesDeals}
                  brandCustomers={brandCustomers}
                  onNavigateToDept={(dept) => {
                    if (dept === "OfficialContacts") setActiveTab("OfficialContacts");
                    else if (dept === "PlayFitSportsScience" || dept === "SportsScience") setActiveTab("PlayFitSportsScience");
                    else if (dept === "DiagnosticAudit") setActiveTab("DiagnosticAudit");
                    else if (dept === "Branches" || dept === "playfit_branches" || dept === "BrandSystems") setActiveTab("PlayFitBranches");
                    else if (dept === "Subscribers" || dept === "playfit_subscribers") setActiveTab("PlayFitSubscribers");
                    else if (dept === "Sales" || dept === "playfit_sales") setActiveTab("PlayFitSales");
                    else if (dept === "Transactions") setActiveTab("Transactions");
                    else if (dept === "Reports") setActiveTab("Reports");
                    else setActiveTab("PlayFitBranches");
                  }}
                />
              )}

              {activeTab === "PlayFitSportsScience" && (
                <SportsSciencePlatform 
                  currentUserEmail={currentUser?.email || (isSystemAuthenticated ? "playfiteg2024@gmail.com" : null)}
                  onBackToMainSystem={() => setActiveTab("Dashboard")}
                />
              )}

              {activeTab === "OfficialContacts" && (
                <OfficialContactsView 
                  currentCredentials={tabLocks["OfficialContacts"]}
                  onUpdateCredentials={(u, p) => handleUpdateTabCredentials("OfficialContacts", u, p)}
                  onNavigateToDashboard={() => setActiveTab("Dashboard")}
                />
              )}

              {activeTab === "PlayFitBranches" && (
                <BrandPortalView 
                  brands={brands}
                  initialDept="playfit_dashboard"
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  employees={employees}
                  setEmployees={setEmployees}
                  inventory={inventory}
                  setInventory={setInventory}
                  brandOrders={brandOrders}
                  setBrandOrders={setBrandOrders}
                  brandTickets={brandTickets}
                  setBrandTickets={setBrandTickets}
                  salesDeals={salesDeals}
                  setSalesDeals={setSalesDeals}
                  brandInternalTransactions={brandInternalTransactions}
                  setBrandInternalTransactions={setBrandInternalTransactions}
                  brandMonthlyReports={brandMonthlyReports}
                  setBrandMonthlyReports={setBrandMonthlyReports}
                  onApproveMonthlyReport={handleApproveMonthlyReport}
                  brandCustomers={brandCustomers}
                  setBrandCustomers={setBrandCustomers}
                  expenseCategories={expenseCategories}
                  incomeCategories={incomeCategories}
                  tabLocks={tabLocks}
                  adminAuth={adminAuth}
                  isAdminLoggedIn={isAdminLoggedIn}
                  playfitBranches={playfitBranches}
                  setPlayfitBranches={setPlayfitBranches}
                  playfitSubscribers={playfitSubscribers}
                  setPlayfitSubscribers={setPlayfitSubscribers}
                />
              )}

              {activeTab === "PlayFitSubscribers" && (
                <BrandPortalView 
                  brands={brands}
                  initialDept="playfit_subscribers"
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  employees={employees}
                  setEmployees={setEmployees}
                  inventory={inventory}
                  setInventory={setInventory}
                  brandOrders={brandOrders}
                  setBrandOrders={setBrandOrders}
                  brandTickets={brandTickets}
                  setBrandTickets={setBrandTickets}
                  salesDeals={salesDeals}
                  setSalesDeals={setSalesDeals}
                  brandInternalTransactions={brandInternalTransactions}
                  setBrandInternalTransactions={setBrandInternalTransactions}
                  brandMonthlyReports={brandMonthlyReports}
                  setBrandMonthlyReports={setBrandMonthlyReports}
                  onApproveMonthlyReport={handleApproveMonthlyReport}
                  brandCustomers={brandCustomers}
                  setBrandCustomers={setBrandCustomers}
                  expenseCategories={expenseCategories}
                  incomeCategories={incomeCategories}
                  tabLocks={tabLocks}
                  adminAuth={adminAuth}
                  isAdminLoggedIn={isAdminLoggedIn}
                  playfitBranches={playfitBranches}
                  setPlayfitBranches={setPlayfitBranches}
                  playfitSubscribers={playfitSubscribers}
                  setPlayfitSubscribers={setPlayfitSubscribers}
                />
              )}

              {activeTab === "PlayFitSales" && (
                <BrandPortalView 
                  brands={brands}
                  initialDept="sales"
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  employees={employees}
                  setEmployees={setEmployees}
                  inventory={inventory}
                  setInventory={setInventory}
                  brandOrders={brandOrders}
                  setBrandOrders={setBrandOrders}
                  brandTickets={brandTickets}
                  setBrandTickets={setBrandTickets}
                  salesDeals={salesDeals}
                  setSalesDeals={setSalesDeals}
                  brandInternalTransactions={brandInternalTransactions}
                  setBrandInternalTransactions={setBrandInternalTransactions}
                  brandMonthlyReports={brandMonthlyReports}
                  setBrandMonthlyReports={setBrandMonthlyReports}
                  onApproveMonthlyReport={handleApproveMonthlyReport}
                  brandCustomers={brandCustomers}
                  setBrandCustomers={setBrandCustomers}
                  expenseCategories={expenseCategories}
                  incomeCategories={incomeCategories}
                  tabLocks={tabLocks}
                  adminAuth={adminAuth}
                  isAdminLoggedIn={isAdminLoggedIn}
                  playfitBranches={playfitBranches}
                  setPlayfitBranches={setPlayfitBranches}
                  playfitSubscribers={playfitSubscribers}
                  setPlayfitSubscribers={setPlayfitSubscribers}
                />
              )}

              {activeTab === "Transactions" && (
                <TransactionsView 
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  onUpdateTransaction={handleUpdateTransaction}
                  onDeleteTransaction={handleDeleteTransaction}
                  brands={brands}
                  expenseCategories={expenseCategories}
                  incomeCategories={incomeCategories}
                  playfitBranches={playfitBranches}
                  playfitSubscribers={playfitSubscribers}
                  salesDeals={salesDeals}
                />
              )}

              {activeTab === "Reports" && (
                <ReportsView 
                  transactions={transactions}
                  debts={debts}
                  brands={brands}
                  expenseCategories={expenseCategories}
                  incomeCategories={incomeCategories}
                  playfitBranches={playfitBranches}
                  playfitSubscribers={playfitSubscribers}
                  brandInternalTransactions={brandInternalTransactions}
                  brandMonthlyReports={brandMonthlyReports}
                />
              )}

              {activeTab === "AISummary" && (
                <AISummaryView 
                  transactions={transactions}
                  debts={debts}
                  brands={brands}
                  targets={targets}
                />
              )}

              {activeTab === "EnterpriseERP" && (
                <EnterpriseView 
                  brands={brands}
                  customers={customers}
                  setCustomers={setCustomers}
                  employees={employees}
                  setEmployees={setEmployees}
                  contracts={contracts}
                  setContracts={setContracts}
                  invoices={invoices}
                  setInvoices={setInvoices}
                  subscriptions={subscriptions}
                  setSubscriptions={setSubscriptions}
                  inventory={inventory}
                  setInventory={setInventory}
                  workSessions={workSessions}
                  setWorkSessions={setWorkSessions}
                />
              )}

              {activeTab === "DiagnosticAudit" && (
                <DiagnosticAuditView 
                  transactions={transactions}
                  playfitBranches={playfitBranches}
                  playfitSubscribers={playfitSubscribers}
                  salesDeals={salesDeals}
                  employees={employees}
                  customers={customers}
                  inventory={inventory}
                  invoices={invoices}
                  contracts={contracts}
                  subscriptions={subscriptions}
                  workSessions={workSessions}
                  tabLocks={tabLocks}
                  systemAuth={systemAuth}
                  adminAuth={adminAuth}
                  brands={brands}
                  debts={debts}
                  targets={targets}
                  lastSyncTimestamp={lastServerUpdated.current}
                  syncStatus={syncStatus}
                  onForcePushLocalToCloud={handleForceSync}
                  onPullCloudToLocal={handlePullCloudToLocal}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* 4. EXECUTIVE FOOTER */}
      <footer className="hidden md:block bg-white border-t border-slate-100 mt-auto py-5 no-print" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400">
          <p>{t("copyrightText")}</p>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="font-semibold text-slate-500">{t("footerIdentity")}</span>
            <span>{t("footerLocale")}</span>
          </div>
        </div>
      </footer>
      </div>

      {/* ONE-HANDED MOBILE BOTTOM NAVIGATION BAR (iOS & Android smartphones) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#03190f]/95 backdrop-blur-md border-t border-emerald-900/70 pb-safe no-print"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 h-15 px-1">
          <button
            type="button"
            onClick={() => handleSelectTab("Dashboard")}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold cursor-pointer ${
              activeTab === "Dashboard" ? "text-[#bef264]" : "text-emerald-100/70"
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="truncate max-w-full px-1">{t("tabDashboard")}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab("PlayFitSportsScience")}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold cursor-pointer ${
              activeTab === "PlayFitSportsScience" ? "text-[#bef264]" : "text-emerald-100/70"
            }`}
          >
            <Activity className="w-5 h-5" />
            <span className="truncate max-w-full px-1">
              {L({ en: "Lab & Tests", ar: "العلوم والأداء", fr: "Labo Sport", es: "Ciencia" })}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab("PlayFitSubscribers")}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold cursor-pointer ${
              activeTab === "PlayFitSubscribers" ? "text-[#bef264]" : "text-emerald-100/70"
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="truncate max-w-full px-1">{t("tabSubscribers")}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold cursor-pointer ${
              isMobileDrawerOpen ? "text-[#bef264]" : "text-emerald-100/70"
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className="truncate max-w-full px-1">
              {L({ en: "Menu", ar: "القائمة", fr: "Menu", es: "Menú" })}
            </span>
          </button>
        </div>
      </nav>

      {/* Live Share Integrated Dialog */}
      <LiveShareModal 
        isOpen={isLiveShareOpen}
        onClose={() => setIsLiveShareOpen(false)}
        connectedClients={connectedClientsCount}
        isConnected={isConnectedWS}
        onForceSync={() => {
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: "get_state" }));
          }
        }}
      />

      {/* Team Management & RBAC Modal for Admin */}
      <TeamManagementModal 
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        currentUser={currentUser}
        brands={brands}
      />

      {/* Floating Save/Status Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-20 md:bottom-6 start-4 md:start-6 end-4 md:end-auto z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-bold animate-in slide-in-from-bottom-5 duration-200 ${
          toastMessage.type === "success" 
            ? "bg-emerald-900/95 text-emerald-100 border-emerald-500/50 backdrop-blur-md"
            : toastMessage.type === "error"
            ? "bg-rose-900/95 text-rose-100 border-rose-500/50 backdrop-blur-md"
            : "bg-[#03190f]/95 text-slate-100 border-emerald-800 backdrop-blur-md"
        }`}>
          <span className={`w-2 h-2 rounded-full shrink-0 ${toastMessage.type === "success" ? "bg-[#bef264]" : "bg-rose-400"}`} />
          <span>{toastMessage.text}</span>
        </div>
      )}
    </div>
  );
}
