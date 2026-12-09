import React, { useState, useEffect, useMemo } from "react";
import {
  Activity,
  Database,
  HardDrive,
  RefreshCw,
  CloudUpload,
  CloudDownload,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Zap,
  ShieldCheck,
  Users,
  Building,
  Receipt,
  Layers,
  Lock,
  Copy,
  Check,
  Download,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  FileCode,
} from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useLanguage } from "../i18n";
import { Transaction, PlayFitBranch, PlayFitSubscriber } from "../types";

export interface DiagnosticAuditViewProps {
  transactions: Transaction[];
  playfitBranches: PlayFitBranch[];
  playfitSubscribers: PlayFitSubscriber[];
  salesDeals?: any[];
  employees?: any[];
  customers?: any[];
  inventory?: any[];
  invoices?: any[];
  contracts?: any[];
  subscriptions?: any[];
  workSessions?: any[];
  tabLocks: Record<string, any>;
  systemAuth: { username: string; password: string };
  adminAuth?: { username: string; password: string };
  brands?: any[];
  debts?: any[];
  targets?: any;
  lastSyncTimestamp?: number | null;
  syncStatus?: "idle" | "saving" | "saved" | "error" | "offline" | "synced" | string;
  onForcePushLocalToCloud: () => Promise<void>;
  onPullCloudToLocal: () => Promise<void>;
}

interface CollectionAuditItem {
  id: string;
  nameAr: string;
  nameEn: string;
  nameFr: string;
  nameEs: string;
  icon: any;
  localKey: string;
  remoteKey: string;
  localCount: number;
  remoteCount: number;
  hasMismatch: boolean;
  mismatchType?: "count" | "data" | "credentials" | "missing_remote" | "missing_local";
  discrepancies: string[];
  localDataSnippet?: any;
  remoteDataSnippet?: any;
  meta?: Record<string, any>;
}

export default function DiagnosticAuditView({
  transactions,
  playfitBranches,
  playfitSubscribers,
  salesDeals = [],
  employees = [],
  inventory = [],
  tabLocks,
  systemAuth,
  onForcePushLocalToCloud,
  onPullCloudToLocal,
}: DiagnosticAuditViewProps) {
  const { language, t, L, locale, formatNumber, formatCurrency } = useLanguage();

  const [isLoadingFirestore, setIsLoadingFirestore] = useState(false);
  const [firestoreData, setFirestoreData] = useState<any | null>(null);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [lastAuditRunTime, setLastAuditRunTime] = useState<Date | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [serverLagSeconds, setServerLagSeconds] = useState<number | null>(null);
  const [expandedCollections, setExpandedCollections] = useState<Record<string, boolean>>({});
  const [onlyShowDiscrepancies, setOnlyShowDiscrepancies] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [isCopiedReport, setIsCopiedReport] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [actionErrorMsg, setActionErrorMsg] = useState<string | null>(null);

  const [localStorageStats, setLocalStorageStats] = useState<{
    totalBytes: number;
    keysCount: number;
  }>({
    totalBytes: 0,
    keysCount: 0,
  });

  const calculateLocalStorageUsage = () => {
    try {
      let total = 0;
      let count = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith("pfbd_") || key.startsWith("playfit_"))) {
          const val = localStorage.getItem(key) || "";
          total += (key.length + val.length) * 2;
          count++;
        }
      }
      setLocalStorageStats({ totalBytes: total, keysCount: count });
    } catch (e) {
      console.warn("Storage check failed:", e);
    }
  };

  const runDiagnosticAudit = async () => {
    setIsLoadingFirestore(true);
    setFirestoreError(null);
    setActionSuccessMsg(null);
    setActionErrorMsg(null);
    const startTime = performance.now();

    try {
      const docRef = doc(db, "appData", "main");
      const snap = await getDoc(docRef);
      const endTime = performance.now();
      const rtt = Math.round(endTime - startTime);
      setLatencyMs(rtt);

      if (snap.exists()) {
        const remote = snap.data();
        setFirestoreData(remote);

        if (remote.lastUpdated) {
          const now = Date.now();
          const lagSec = Math.abs(Math.round((now - remote.lastUpdated) / 1000));
          setServerLagSeconds(lagSec);
        }
      } else {
        setFirestoreData(null);
        setFirestoreError(
          L({
            en: "Remote document appData/main not found in Firestore.",
            ar: "لم يتم العثور على وثيقة البيانات الرئيسية (appData/main) في فايربيس بعد.",
            fr: "Document distant appData/main introuvable dans Firestore.",
            es: "Documento remoto appData/main no encontrado en Firestore.",
          })
        );
      }
      setLastAuditRunTime(new Date());
    } catch (err: any) {
      console.error("Diagnostic Firestore fetch error:", err);
      setFirestoreError(
        err?.message ||
          L({
            en: "Failed to communicate with Firestore database.",
            ar: "تعذر الاتصال بقاعدة بيانات فايربيس السحابية.",
            fr: "Échec de communication avec Cloud Firestore.",
            es: "Error al comunicarse con Cloud Firestore.",
          })
      );
    } finally {
      setIsLoadingFirestore(false);
      calculateLocalStorageUsage();
    }
  };

  useEffect(() => {
    runDiagnosticAudit();
  }, []);

  const auditItems: CollectionAuditItem[] = useMemo(() => {
    const items: CollectionAuditItem[] = [];
    const remote = firestoreData || {};

    // 1. Play Fit Subscribers
    {
      const remoteSubs: any[] = Array.isArray(remote.playfitSubscribers)
        ? remote.playfitSubscribers
        : [];
      const localSubs = playfitSubscribers || [];
      const discrepancies: string[] = [];

      if (localSubs.length !== remoteSubs.length) {
        discrepancies.push(
          L({
            en: `Subscriber count mismatch: Local (${localSubs.length}) vs Remote (${remoteSubs.length})`,
            ar: `اختلاف عدد المشتركين: محلي (${localSubs.length}) مقابل سحابي (${remoteSubs.length})`,
            fr: `Écart d'abonnés : Local (${localSubs.length}) vs Cloud (${remoteSubs.length})`,
            es: `Diferencia en suscriptores: Local (${localSubs.length}) vs Nube (${remoteSubs.length})`,
          })
        );
      }

      const localIds = new Set(localSubs.map((s) => String(s.id)));
      const remoteIds = new Set(remoteSubs.map((s) => String(s.id)));

      const missingInRemote = localSubs.filter((s) => !remoteIds.has(String(s.id)));
      const missingInLocal = remoteSubs.filter((s) => !localIds.has(String(s.id)));

      if (missingInRemote.length > 0) {
        const sample = missingInRemote
          .slice(0, 2)
          .map((s) => s.name)
          .join(", ");
        discrepancies.push(
          L({
            en: `${missingInRemote.length} subscribers exist locally but missing in Firestore (${sample})`,
            ar: `${missingInRemote.length} مشترك مسجل محلياً وغير موجود في فايربيس (${sample})`,
            fr: `${missingInRemote.length} abonnés présents en local absents de Firestore (${sample})`,
            es: `${missingInRemote.length} suscriptores locales faltantes en Firestore (${sample})`,
          })
        );
      }

      if (missingInLocal.length > 0) {
        discrepancies.push(
          L({
            en: `${missingInLocal.length} subscribers exist in Firestore but missing locally`,
            ar: `${missingInLocal.length} مشترك موجود في فايربيس ومفقود محلياً`,
            fr: `${missingInLocal.length} abonnés présents dans Firestore absents en local`,
            es: `${missingInLocal.length} suscriptores en Firestore faltantes localmente`,
          })
        );
      }

      items.push({
        id: "playfitSubscribers",
        nameAr: "اللاعبين والمشتركين (Play Fit)",
        nameEn: "Athletes & Subscribers",
        nameFr: "Athlètes & Abonnés",
        nameEs: "Atletas y Suscriptores",
        icon: Users,
        localKey: "pfbd_playfit_subscribers",
        remoteKey: "playfitSubscribers",
        localCount: localSubs.length,
        remoteCount: remoteSubs.length,
        hasMismatch: discrepancies.length > 0,
        discrepancies,
        localDataSnippet: localSubs.slice(0, 3),
        remoteDataSnippet: remoteSubs.slice(0, 3),
      });
    }

    // 2. Play Fit Branches
    {
      const remoteBranches: any[] = Array.isArray(remote.playfitBranches)
        ? remote.playfitBranches
        : [];
      const localBranches = playfitBranches || [];
      const discrepancies: string[] = [];

      if (localBranches.length !== remoteBranches.length) {
        discrepancies.push(
          L({
            en: `Branches count mismatch: Local (${localBranches.length}) vs Remote (${remoteBranches.length})`,
            ar: `اختلاف عدد الفروع: محلي (${localBranches.length}) مقابل سحابي (${remoteBranches.length})`,
            fr: `Écart d'agences : Local (${localBranches.length}) vs Cloud (${remoteBranches.length})`,
            es: `Diferencia de sedes: Local (${localBranches.length}) vs Nube (${remoteBranches.length})`,
          })
        );
      }

      items.push({
        id: "playfitBranches",
        nameAr: "فروع وعمليات بلاي فيت",
        nameEn: "Play Fit Branches",
        nameFr: "Agences Play Fit",
        nameEs: "Sedes Play Fit",
        icon: Building,
        localKey: "pfbd_playfit_branches",
        remoteKey: "playfitBranches",
        localCount: localBranches.length,
        remoteCount: remoteBranches.length,
        hasMismatch: discrepancies.length > 0,
        discrepancies,
        localDataSnippet: localBranches.map((b) => ({ id: b.id, name: b.name })),
        remoteDataSnippet: remoteBranches.map((b) => ({ id: b.id, name: b.name })),
      });
    }

    // 3. Transactions (Ledger)
    {
      const remoteTx: any[] = Array.isArray(remote.transactions) ? remote.transactions : [];
      const localTx = transactions || [];
      const discrepancies: string[] = [];

      if (localTx.length !== remoteTx.length) {
        discrepancies.push(
          L({
            en: `Transactions count mismatch: Local (${localTx.length}) vs Remote (${remoteTx.length})`,
            ar: `اختلاف عدد المعاملات المالية: محلي (${localTx.length}) مقابل سحابي (${remoteTx.length})`,
            fr: `Écart d'opérations : Local (${localTx.length}) vs Cloud (${remoteTx.length})`,
            es: `Diferencia de transacciones: Local (${localTx.length}) vs Nube (${remoteTx.length})`,
          })
        );
      }

      const localIncome = localTx
        .filter((tx) => String(tx.type).toLowerCase() === "income")
        .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
      const remoteIncome = remoteTx
        .filter((tx) => String(tx.type).toLowerCase() === "income")
        .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
      const localExpense = localTx
        .filter((tx) => String(tx.type).toLowerCase() === "expense")
        .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
      const remoteExpense = remoteTx
        .filter((tx) => String(tx.type).toLowerCase() === "expense")
        .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);

      if (Math.abs(localIncome - remoteIncome) > 0.01) {
        discrepancies.push(
          L({
            en: `Income sum mismatch: Local (${formatCurrency(localIncome)}) vs Remote (${formatCurrency(remoteIncome)})`,
            ar: `فارق في إجمالي الإيرادات: محلي (${formatCurrency(localIncome)}) مقابل سحابي (${formatCurrency(remoteIncome)})`,
            fr: `Écart des revenus : Local (${formatCurrency(localIncome)}) vs Cloud (${formatCurrency(remoteIncome)})`,
            es: `Diferencia de ingresos: Local (${formatCurrency(localIncome)}) vs Nube (${formatCurrency(remoteIncome)})`,
          })
        );
      }

      if (Math.abs(localExpense - remoteExpense) > 0.01) {
        discrepancies.push(
          L({
            en: `Expense sum mismatch: Local (${formatCurrency(localExpense)}) vs Remote (${formatCurrency(remoteExpense)})`,
            ar: `فارق في إجمالي المصروفات: محلي (${formatCurrency(localExpense)}) مقابل سحابي (${formatCurrency(remoteExpense)})`,
            fr: `Écart des dépenses : Local (${formatCurrency(localExpense)}) vs Cloud (${formatCurrency(remoteExpense)})`,
            es: `Diferencia de gastos: Local (${formatCurrency(localExpense)}) vs Nube (${formatCurrency(remoteExpense)})`,
          })
        );
      }

      items.push({
        id: "transactions",
        nameAr: "الدفتر المالي العام (Transactions)",
        nameEn: "Financial Ledger Transactions",
        nameFr: "Grand Livre Financier",
        nameEs: "Libro Financiero",
        icon: Receipt,
        localKey: "pfbd_transactions",
        remoteKey: "transactions",
        localCount: localTx.length,
        remoteCount: remoteTx.length,
        hasMismatch: discrepancies.length > 0,
        discrepancies,
        meta: { localIncome, remoteIncome, localExpense, remoteExpense },
      });
    }

    // 4. Department Passwords & Tab Locks
    {
      const remoteLocks: Record<string, any> = remote.tabLocks || {};
      const localLocks = tabLocks || {};
      const discrepancies: string[] = [];

      const allKeys = Array.from(
        new Set([...Object.keys(localLocks), ...Object.keys(remoteLocks)])
      );
      allKeys.forEach((k) => {
        const l = localLocks[k];
        const r = remoteLocks[k];
        const deptTitle = l
          ? language === "ar"
            ? l.labelAr || k
            : language === "fr"
            ? l.labelFr || l.labelEn || k
            : language === "es"
            ? l.labelEs || l.labelEn || k
            : l.labelEn || k
          : k;

        if (!r && l) {
          discrepancies.push(
            L({
              en: `Department credentials for (${deptTitle}) missing in Firestore`,
              ar: `قفل وبيانات قسم (${deptTitle}) موجود محلياً وغير محفوظ في فايربيس`,
              fr: `Identifiants du département (${deptTitle}) absents de Firestore`,
              es: `Credenciales del departamento (${deptTitle}) faltantes en Firestore`,
            })
          );
        } else if (l && r) {
          if (l.username !== r.username) {
            discrepancies.push(
              L({
                en: `Username mismatch for (${deptTitle}): Local (${l.username}) vs Remote (${r.username})`,
                ar: `اسم مستخدم قسم (${deptTitle}) مختلف: محلي (${l.username}) مقابل سحابي (${r.username})`,
                fr: `Identifiant divergent (${deptTitle}) : Local (${l.username}) vs Cloud (${r.username})`,
                es: `Usuario distinto en (${deptTitle}): Local (${l.username}) vs Nube (${r.username})`,
              })
            );
          }
          if (l.password !== r.password) {
            discrepancies.push(
              L({
                en: `Password mismatch for (${deptTitle}) between local and cloud`,
                ar: `كلمة مرور قسم (${deptTitle}) مختلفة بين المتصفح والسحابة`,
                fr: `Mot de passe divergent pour (${deptTitle}) entre local et cloud`,
                es: `Contraseña distinta en (${deptTitle}) entre local y nube`,
              })
            );
          }
          if (Boolean(l.enabled) !== Boolean(r.enabled)) {
            discrepancies.push(
              L({
                en: `Lock status mismatch for (${deptTitle})`,
                ar: `حالة تفعيل القفل لقسم (${deptTitle}) غير متطابقة`,
                fr: `Statut de verrouillage divergent pour (${deptTitle})`,
                es: `Estado de bloqueo distinto para (${deptTitle})`,
              })
            );
          }
        }
      });

      items.push({
        id: "tabLocks",
        nameAr: "بيانات دخول وصلاحيات الأقسام",
        nameEn: "Department Access & Passwords",
        nameFr: "Accès & Mots de passe Départements",
        nameEs: "Accesos y Contraseñas por Departamento",
        icon: Lock,
        localKey: "pfbd_tab_locks",
        remoteKey: "tabLocks",
        localCount: Object.keys(localLocks).length,
        remoteCount: Object.keys(remoteLocks).length,
        hasMismatch: discrepancies.length > 0,
        discrepancies,
        localDataSnippet: localLocks,
        remoteDataSnippet: remoteLocks,
      });
    }

    // 5. System Authentication (Master Admin)
    {
      const remoteAuth = remote.systemAuth || {};
      const localAuth = systemAuth || { username: "", password: "" };
      const discrepancies: string[] = [];

      if (localAuth.username !== remoteAuth.username) {
        discrepancies.push(
          L({
            en: `Master admin username mismatch: Local (${localAuth.username}) vs Remote (${remoteAuth.username || "-"})`,
            ar: `اسم المشرف العام: محلي (${localAuth.username}) مقابل سحابي (${remoteAuth.username || "-"})`,
            fr: `Nom d'administrateur divergent : Local (${localAuth.username}) vs Cloud (${remoteAuth.username || "-"})`,
            es: `Usuario Admin distinto: Local (${localAuth.username}) vs Nube (${remoteAuth.username || "-"})`,
          })
        );
      }
      if (localAuth.password !== remoteAuth.password) {
        discrepancies.push(
          L({
            en: `Master admin password mismatch between local browser and Cloud Firestore`,
            ar: `كلمة مرور المشرف العام غير متطابقة بين المتصفح والسحابة`,
            fr: `Mot de passe administrateur divergent entre local et Cloud Firestore`,
            es: `Contraseña de Admin distinta entre navegador y Cloud Firestore`,
          })
        );
      }

      items.push({
        id: "systemAuth",
        nameAr: "حساب المشرف العام (Master Admin)",
        nameEn: "Master Admin System Auth",
        nameFr: "Compte Administrateur Principal",
        nameEs: "Cuenta Administrador Maestro",
        icon: ShieldCheck,
        localKey: "playfit_system_auth",
        remoteKey: "systemAuth",
        localCount: 1,
        remoteCount: remoteAuth.username ? 1 : 0,
        hasMismatch: discrepancies.length > 0,
        discrepancies,
        localDataSnippet: { username: localAuth.username },
        remoteDataSnippet: { username: remoteAuth.username },
      });
    }

    // 6. Enterprise ERP Employees
    {
      const remoteEmp: any[] = Array.isArray(remote.employees) ? remote.employees : [];
      const localEmp = employees || [];
      const discrepancies: string[] = [];

      if (localEmp.length !== remoteEmp.length) {
        discrepancies.push(
          L({
            en: `Employees count mismatch: Local (${localEmp.length}) vs Remote (${remoteEmp.length})`,
            ar: `اختلاف عدد الموظفين: محلي (${localEmp.length}) مقابل سحابي (${remoteEmp.length})`,
            fr: `Écart d'employés : Local (${localEmp.length}) vs Cloud (${remoteEmp.length})`,
            es: `Diferencia de empleados: Local (${localEmp.length}) vs Nube (${remoteEmp.length})`,
          })
        );
      }

      items.push({
        id: "employees",
        nameAr: "فريق العمل والموظفين",
        nameEn: "Staff & Employees",
        nameFr: "Personnel & Coachs",
        nameEs: "Personal y Empleados",
        icon: Users,
        localKey: "pfbd_employees",
        remoteKey: "employees",
        localCount: localEmp.length,
        remoteCount: remoteEmp.length,
        hasMismatch: discrepancies.length > 0,
        discrepancies,
      });
    }

    // 7. Inventory & Equipment
    {
      const remoteInv: any[] = Array.isArray(remote.inventory) ? remote.inventory : [];
      const localInv = inventory || [];
      const discrepancies: string[] = [];

      if (localInv.length !== remoteInv.length) {
        discrepancies.push(
          L({
            en: `Inventory items count mismatch: Local (${localInv.length}) vs Remote (${remoteInv.length})`,
            ar: `اختلاف عدد أصناف المخزن: محلي (${localInv.length}) مقابل سحابي (${remoteInv.length})`,
            fr: `Écart d'inventaire : Local (${localInv.length}) vs Cloud (${remoteInv.length})`,
            es: `Diferencia de inventario: Local (${localInv.length}) vs Nube (${remoteInv.length})`,
          })
        );
      }

      items.push({
        id: "inventory",
        nameAr: "المخازن والعهد الرياضية",
        nameEn: "Inventory & Assets",
        nameFr: "Inventaire & Équipements",
        nameEs: "Inventario y Activos",
        icon: Layers,
        localKey: "pfbd_inventory",
        remoteKey: "inventory",
        localCount: localInv.length,
        remoteCount: remoteInv.length,
        hasMismatch: discrepancies.length > 0,
        discrepancies,
      });
    }

    // 8. Sales Deals & Leads
    {
      const remoteDeals: any[] = Array.isArray(remote.salesDeals) ? remote.salesDeals : [];
      const localDeals = salesDeals || [];
      const discrepancies: string[] = [];

      if (localDeals.length !== remoteDeals.length) {
        discrepancies.push(
          L({
            en: `Sales deals count mismatch: Local (${localDeals.length}) vs Remote (${remoteDeals.length})`,
            ar: `اختلاف عدد صفقات المبيعات: محلي (${localDeals.length}) مقابل سحابي (${remoteDeals.length})`,
            fr: `Écart de contrats : Local (${localDeals.length}) vs Cloud (${remoteDeals.length})`,
            es: `Diferencia de acuerdos comerciales: Local (${localDeals.length}) vs Nube (${remoteDeals.length})`,
          })
        );
      }

      items.push({
        id: "salesDeals",
        nameAr: "صفقات ومبيعات الاشتراكات",
        nameEn: "Sales Deals & Leads",
        nameFr: "Ventes & Prospects",
        nameEs: "Acuerdos Comerciales y Leads",
        icon: Activity,
        localKey: "pfbd_sales_deals",
        remoteKey: "salesDeals",
        localCount: localDeals.length,
        remoteCount: remoteDeals.length,
        hasMismatch: discrepancies.length > 0,
        discrepancies,
      });
    }

    return items;
  }, [
    firestoreData,
    playfitSubscribers,
    playfitBranches,
    transactions,
    tabLocks,
    systemAuth,
    employees,
    inventory,
    salesDeals,
    language,
    L,
    formatCurrency,
  ]);

  const itemTitle = (item: CollectionAuditItem) =>
    L({ en: item.nameEn, ar: item.nameAr, fr: item.nameFr, es: item.nameEs });

  const totalCollections = auditItems.length;
  const mismatchedCollections = auditItems.filter((i) => i.hasMismatch).length;
  const matchedCollections = totalCollections - mismatchedCollections;
  const syncHealthScore = Math.round((matchedCollections / totalCollections) * 100);

  const filteredAuditItems = useMemo(() => {
    return auditItems.filter((item) => {
      if (onlyShowDiscrepancies && !item.hasMismatch) return false;
      if (searchFilter.trim()) {
        const query = searchFilter.toLowerCase();
        const matchTitle =
          item.nameAr.toLowerCase().includes(query) ||
          item.nameEn.toLowerCase().includes(query) ||
          item.nameFr.toLowerCase().includes(query) ||
          item.nameEs.toLowerCase().includes(query);
        const matchKey =
          item.localKey.toLowerCase().includes(query) ||
          item.remoteKey.toLowerCase().includes(query);
        return matchTitle || matchKey;
      }
      return true;
    });
  }, [auditItems, onlyShowDiscrepancies, searchFilter]);

  const handleCopyReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      latencyMs,
      serverLagSeconds,
      syncHealthScore: `${syncHealthScore}%`,
      localStorage: {
        totalEstimatedBytes: localStorageStats.totalBytes,
        totalKeysTracked: localStorageStats.keysCount,
      },
      auditSummary: {
        totalCollections,
        matchedCollections,
        mismatchedCollections,
      },
      collectionsAudit: auditItems.map((item) => ({
        id: item.id,
        nameEn: item.nameEn,
        localKey: item.localKey,
        remoteKey: item.remoteKey,
        localCount: item.localCount,
        remoteCount: item.remoteCount,
        status: item.hasMismatch ? "MISMATCH" : "MATCHED",
        discrepancies: item.discrepancies,
      })),
    };

    if (navigator.clipboard) {
      navigator.clipboard.writeText(JSON.stringify(report, null, 2));
      setIsCopiedReport(true);
      setTimeout(() => setIsCopiedReport(false), 2500);
      setActionSuccessMsg(
        L({
          en: "Diagnostic report copied to clipboard",
          ar: "تم نسخ تقرير الفحص والتدقيق الفني إلى الحافظة",
          fr: "Rapport diagnostique copié dans le presse-papiers",
          es: "Informe de diagnóstico copiado al portapapeles",
        })
      );
    }
  };

  const handleDownloadReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      clientEnvironment: {
        userAgent: navigator.userAgent,
        online: navigator.onLine,
        language: navigator.language,
      },
      latencyMs,
      serverLagSeconds,
      syncHealthScore: `${syncHealthScore}%`,
      collectionsAudit: auditItems,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `playfit-audit-diagnostic-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleForcePush = async () => {
    try {
      setActionSuccessMsg(null);
      setActionErrorMsg(null);
      await onForcePushLocalToCloud();
      setActionSuccessMsg(
        L({
          en: "Local state successfully pushed to Cloud Firestore",
          ar: "تم فرض رفع ومزامنة كافة السجلات المحلية إلى السحابة بنجاح",
          fr: "État local poussé vers Cloud Firestore avec succès",
          es: "Estado local subido a Cloud Firestore con éxito",
        })
      );
      setTimeout(() => runDiagnosticAudit(), 800);
    } catch (err: any) {
      setActionErrorMsg(
        err?.message ||
          L({
            en: "Failed to push to cloud",
            ar: "فشل رفع السجلات إلى السحابة",
            fr: "Échec de l'envoi vers le cloud",
            es: "Error al subir a la nube",
          })
      );
    }
  };

  const handlePullCloud = async () => {
    if (
      !window.confirm(
        L({
          en: "Confirm: This will pull the latest Firestore cloud snapshot and apply it locally. Continue?",
          ar: "تأكيد: سيتم سحب وتطبيق أحدث نسخة من السحابة إلى المتصفح المحلي. هل تود المتابعة؟",
          fr: "Confirmation : Télécharger et appliquer le dernier instantané Firestore localement. Continuer ?",
          es: "Confirmar: Se descargará y aplicará la última instantánea de Firestore localmente. ¿Continuar?",
        })
      )
    ) {
      return;
    }

    try {
      setActionSuccessMsg(null);
      setActionErrorMsg(null);
      await onPullCloudToLocal();
      setActionSuccessMsg(
        L({
          en: "Successfully pulled and reconciled from Firestore cloud",
          ar: "تم استعادة وتطبيق أحدث بيانات السحابة على المتصفح المحلي بنجاح",
          fr: "Données récupérées et réconciliées depuis Firestore",
          es: "Datos recuperados y conciliados desde Firestore con éxito",
        })
      );
      setTimeout(() => runDiagnosticAudit(), 800);
    } catch (err: any) {
      setActionErrorMsg(
        err?.message ||
          L({
            en: "Failed to pull from cloud",
            ar: "فشل الاستعادة من السحابة",
            fr: "Échec de la récupération depuis le cloud",
            es: "Error al recuperar desde la nube",
          })
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. HEADER & MISSION CONTROL */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 end-0 w-96 h-96 bg-gradient-to-br from-emerald-100/40 via-teal-50/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              <Activity className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>{t("diagBadge")}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>{t("diagnosticTitle")}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-3xl leading-relaxed">
              {t("diagnosticSubtitle")}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={runDiagnosticAudit}
              disabled={isLoadingFirestore}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingFirestore ? "animate-spin" : ""}`}
              />
              <span>{isLoadingFirestore ? t("diagAuditing") : t("diagnosticRefresh")}</span>
            </button>

            <button
              onClick={handleForcePush}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              title={t("diagForcePushTitle")}
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>{t("diagnosticForcePush")}</span>
            </button>

            <button
              onClick={handlePullCloud}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              title={t("diagPullCloudTitle")}
            >
              <CloudDownload className="w-3.5 h-3.5" />
              <span>{t("diagnosticPullCloud")}</span>
            </button>

            <button
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
              title={t("diagCopyJsonTitle")}
            >
              {isCopiedReport ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{isCopiedReport ? t("diagCopiedBtn") : t("diagCopyReportBtn")}</span>
            </button>

            <button
              onClick={handleDownloadReport}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
              title={t("diagDownloadJsonTitle")}
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {actionSuccessMsg && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccessMsg}</span>
          </div>
        )}

        {actionErrorMsg && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{actionErrorMsg}</span>
          </div>
        )}

        {firestoreError && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{firestoreError}</span>
          </div>
        )}
      </div>

      {/* 2. LIVE DIAGNOSTIC METRICS TILES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className={`p-5 rounded-2xl border transition-all ${
            syncHealthScore === 100
              ? "bg-emerald-500/5 border-emerald-200/90 text-emerald-950"
              : syncHealthScore >= 70
              ? "bg-amber-500/5 border-amber-200/90 text-amber-950"
              : "bg-rose-500/5 border-rose-200/90 text-rose-950"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">{t("diagHealthScoreLabel")}</span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                syncHealthScore === 100
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black tracking-tight">
              {syncHealthScore}%
            </span>
            <span className="text-[11px] font-bold text-slate-500">
              ({formatNumber(matchedCollections)}/{formatNumber(totalCollections)}{" "}
              {t("diagCollectionsWord")})
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold">
            {mismatchedCollections === 0 ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t("diagnosticStatusSynced")}
              </span>
            ) : (
              <span className="text-amber-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                {t("diagCollectionsFlagged", { count: mismatchedCollections })}
              </span>
            )}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">{t("diagLatencyLabel")}</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-mono">
              {latencyMs !== null ? `${latencyMs}ms` : "--"}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                (latencyMs || 0) < 150
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {(latencyMs || 0) < 150 ? t("diagUltraFast") : t("diagStandard")}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">{t("diagDirectRoundtrip")}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">{t("diagSyncLagLabel")}</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-mono">
              {serverLagSeconds !== null ? `${serverLagSeconds}s` : "0s"}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                (serverLagSeconds || 0) <= 5
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {(serverLagSeconds || 0) <= 5 ? t("diagRealtimeBadge") : t("diagLagBadge")}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 truncate">
            {firestoreData?.lastUpdated
              ? t("diagLastRemoteWrite", {
                  time: new Date(firestoreData.lastUpdated).toLocaleTimeString(locale),
                })
              : t("diagCalculatingLag")}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">{t("diagLocalCacheLabel")}</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <HardDrive className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-mono">
              {(localStorageStats.totalBytes / 1024).toFixed(1)} KB
            </span>
            <span className="text-[11px] font-bold text-slate-500">
              ({formatNumber(localStorageStats.keysCount)} {t("diagKeysWord")})
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">{t("diagOfflineMirrorDesc")}</p>
        </div>
      </div>

      {/* 3. COLLECTION AUDIT & DETAILED DISCREPANCY COMPARISON TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Database className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {t("diagTableTitle")}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setOnlyShowDiscrepancies(!onlyShowDiscrepancies)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                onlyShowDiscrepancies
                  ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>{t("diagOnlyDiscrepancies")}</span>
              {mismatchedCollections > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    onlyShowDiscrepancies
                      ? "bg-amber-600 text-white"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {mismatchedCollections}
                </span>
              )}
            </button>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-2.5" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder={t("diagSearchCollectionsPh")}
                className="text-xs ps-8 pe-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:border-emerald-500 w-44 sm:w-56"
              />
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredAuditItems.length === 0 ? (
            <div className="p-8 text-center text-slate-500 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-sm font-bold">{t("diagNoDiscrepanciesTitle")}</p>
              <p className="text-xs text-slate-400">{t("diagNoDiscrepanciesSub")}</p>
            </div>
          ) : (
            filteredAuditItems.map((item) => {
              const Icon = item.icon || Database;
              const isExpanded = Boolean(expandedCollections[item.id]);

              return (
                <div key={item.id} className="p-4 sm:p-5 hover:bg-slate-50/50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          item.hasMismatch
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                            {itemTitle(item)}
                          </h4>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                              item.hasMismatch
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-emerald-50 text-emerald-800 border-emerald-200"
                            }`}
                          >
                            {item.hasMismatch ? t("diagMismatchBadge") : t("diagSyncedBadge")}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400">
                          <span>
                            Local:{" "}
                            <code className="text-slate-600 bg-slate-100 px-1 py-0.5 rounded">
                              {item.localKey}
                            </code>
                          </span>
                          <span>•</span>
                          <span>
                            Cloud:{" "}
                            <code className="text-slate-600 bg-slate-100 px-1 py-0.5 rounded">
                              {item.remoteKey}
                            </code>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono">
                      <div className="bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl text-center">
                        <div className="text-[10px] text-slate-400 font-sans font-bold">
                          {t("diagLocalCountLabel")}
                        </div>
                        <div className="text-sm font-black text-slate-800">
                          {formatNumber(item.localCount)}
                        </div>
                      </div>

                      <div className="text-slate-300 font-bold">vs</div>

                      <div className="bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl text-center">
                        <div className="text-[10px] text-slate-400 font-sans font-bold">
                          {t("diagCloudCountLabel")}
                        </div>
                        <div className="text-sm font-black text-emerald-700">
                          {formatNumber(item.remoteCount)}
                        </div>
                      </div>

                      <div className="w-16 text-center">
                        <div className="text-[10px] text-slate-400 font-sans font-bold">
                          {t("diagDeltaLabel")}
                        </div>
                        <div
                          className={`text-xs font-black ${
                            item.localCount - item.remoteCount === 0
                              ? "text-slate-400"
                              : "text-amber-600"
                          }`}
                        >
                          {item.localCount - item.remoteCount > 0
                            ? `+${item.localCount - item.remoteCount}`
                            : `${item.localCount - item.remoteCount}`}
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          setExpandedCollections((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        className="p-2 hover:bg-slate-100 text-slate-500 rounded-xl transition-all cursor-pointer"
                        title={isExpanded ? t("diagCollapse") : t("diagExpand")}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {item.discrepancies.length > 0 && (
                    <div className="mt-3 p-3 bg-amber-50/80 border border-amber-200/90 rounded-xl text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-amber-900">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{t("diagDetectedDiscrepancies")}</span>
                      </div>
                      <ul className="list-disc list-inside text-amber-800 text-[11px] space-y-0.5 pe-2">
                        {item.discrepancies.map((disc, idx) => (
                          <li key={idx}>{disc}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <FileCode className="w-3.5 h-3.5 text-slate-500" />
                          {t("diagRawSnapshot")}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-mono" dir="ltr">
                        <div className="bg-slate-900 text-slate-200 p-3 rounded-xl overflow-x-auto max-h-48 scrollbar-thin">
                          <div className="text-[10px] text-emerald-400 font-bold mb-1 border-b border-slate-800 pb-1">
                            Local State ({item.localKey})
                          </div>
                          <pre>
                            {JSON.stringify(item.localDataSnippet || item.localCount, null, 2)}
                          </pre>
                        </div>

                        <div className="bg-slate-900 text-slate-200 p-3 rounded-xl overflow-x-auto max-h-48 scrollbar-thin">
                          <div className="text-[10px] text-blue-400 font-bold mb-1 border-b border-slate-800 pb-1">
                            Cloud Firestore ({item.remoteKey})
                          </div>
                          <pre>
                            {JSON.stringify(item.remoteDataSnippet || item.remoteCount, null, 2)}
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>
              {t("diagLastRun")}{" "}
              <strong className="text-slate-700 font-bold">
                {lastAuditRunTime ? lastAuditRunTime.toLocaleTimeString(locale) : "--"}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-medium">{t("diagEngineActive")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
