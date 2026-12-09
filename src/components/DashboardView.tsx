import React, { useState, useMemo, useEffect } from "react";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Search, 
  Filter, 
  Calendar, 
  Briefcase, 
  PieChart as PieIcon, 
  Percent, 
  Activity, 
  Clock, 
  Wallet,
  Lock,
  Unlock,
  Shield,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  User,
  Key,
  Eye,
  EyeOff,
  Sliders,
  Dumbbell,
  Building2,
  Users,
  Target,
  Headphones,
  CheckCircle2,
  UserPlus,
  Copy,
  Check,
  Sparkles,
  FileText,
  Receipt,
  Layers,
  Trash2,
  Phone
} from "lucide-react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";
import { 
  Transaction, 
  Debt, 
  Targets, 
  PlayFitBranch, 
  PlayFitSubscriber, 
  BrandInternalTransaction, 
  BrandMonthlyReport, 
  BrandSalesDeal, 
  BrandCustomer,
  DEFAULT_DEPARTMENTS,
  DepartmentLockConfig
} from "../types";
import { useLanguage } from "../i18n";

interface DashboardViewProps {
  transactions: Transaction[];
  debts: Debt[];
  targets: Targets;
  brands: string[];
  expenseCategories: string[];
  incomeCategories: string[];
  onUpdateTargets?: (targets: Targets) => void;
  // System Authentication & Credentials Control
  systemAuth?: { username: string; password: string };
  onUpdateSystemAuth?: (newUser: string, newPass: string) => void;
  // Security Access Control Props
  tabLocks?: Record<string, any>;
  onToggleTabLock?: (tabKey: string, enabled: boolean) => void;
  onUpdateTabCredentials?: (tabKey: string, user: string, pass: string) => void;
  adminAuth?: { username: string; password: string };
  onUpdateAdminAuth?: (user: string, pass: string) => void;
  isAdminLoggedIn?: boolean;
  onAdminLogin?: (user: string, pass: string) => boolean;
  onAdminLogout?: () => void;
  onResetAllLocks?: (user: string, pass: string) => boolean;
  onResetAllDepartmentLocks?: () => void;
  onEmergencyReset?: (user: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  // Play Fit Integrated Data Props
  playfitBranches?: PlayFitBranch[];
  playfitSubscribers?: PlayFitSubscriber[];
  brandInternalTransactions?: BrandInternalTransaction[];
  brandMonthlyReports?: BrandMonthlyReport[];
  salesDeals?: BrandSalesDeal[];
  brandCustomers?: BrandCustomer[];
  onNavigateToDept?: (dept: string) => void;
}

export default function DashboardView({
  transactions,
  debts,
  targets,
  brands,
  expenseCategories,
  incomeCategories,
  onUpdateTargets,
  systemAuth = { username: "admin", password: "123" },
  onUpdateSystemAuth,
  tabLocks = {},
  onToggleTabLock,
  onUpdateTabCredentials,
  adminAuth = { username: "admin", password: "123" },
  onUpdateAdminAuth,
  isAdminLoggedIn = true,
  onAdminLogin,
  onAdminLogout,
  onResetAllLocks,
  onResetAllDepartmentLocks,
  onEmergencyReset,
  playfitBranches = [],
  playfitSubscribers = [],
  brandInternalTransactions = [],
  brandMonthlyReports = [],
  salesDeals = [],
  brandCustomers = [],
  onNavigateToDept
}: DashboardViewProps) {
  const { language, t, L, dir, locale, formatNumber, formatCurrency } = useLanguage();
  // Filters State
  const [filterDate, setFilterDate] = useState("");
  const [filterBrand, setFilterBrand] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterMethod, setFilterMethod] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterYear, setFilterYear] = useState(new Date().toLocaleDateString('en-CA').substring(0, 4));
  const [filterMonth, setFilterMonth] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [dashboardBranchFilter, setDashboardBranchFilter] = useState<string>("All");

  const todayStr = new Date().toLocaleDateString('en-CA');

  // --- SYSTEM AUTHENTICATION & CREDENTIALS STATES ---
  const [newSysUser, setNewSysUser] = useState(systemAuth?.username || "admin");
  const [newSysPass, setNewSysPass] = useState("");
  const [confirmSysPass, setConfirmSysPass] = useState("");
  const [showSysPass, setShowSysPass] = useState(false);

  useEffect(() => {
    if (systemAuth?.username) {
      setNewSysUser(systemAuth.username);
    }
  }, [systemAuth?.username]);

  // --- DEPARTMENT CREDENTIALS & PASSWORDS STATE ---
  const [deptUserInputs, setDeptUserInputs] = useState<Record<string, string>>({});
  const [deptPassInputs, setDeptPassInputs] = useState<Record<string, string>>({});
  const [deptShowPass, setDeptShowPass] = useState<Record<string, boolean>>({});
  const [copiedDeptKey, setCopiedDeptKey] = useState<string | null>(null);

  useEffect(() => {
    const uMap: Record<string, string> = {};
    const pMap: Record<string, string> = {};
    DEFAULT_DEPARTMENTS.forEach(dept => {
      const saved = tabLocks[dept.key];
      uMap[dept.key] = saved?.username || dept.username;
      pMap[dept.key] = saved?.password || dept.password;
    });
    setDeptUserInputs(uMap);
    setDeptPassInputs(pMap);
  }, [tabLocks]);

  // --- SECURITY ACCESS CONTROL HUB STATES ---
  const [adminUsernameInput, setAdminUsernameInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminLoginError, setAdminLoginError] = useState("");
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  const [editingTabKey, setEditingTabKey] = useState<string | null>(null);
  const [tempUser, setTempUser] = useState("");
  const [tempPass, setTempPass] = useState("");
  const [showPassMap, setShowPassMap] = useState<Record<string, boolean>>({});

  const [isEditingAdminAuth, setIsEditingAdminAuth] = useState(false);
  const [tempAdminUser, setTempAdminUser] = useState("");
  const [tempAdminPass, setTempAdminPass] = useState("");

  // Toasts
  const [successToast, setSuccessToast] = useState("");
  const [errorToast, setErrorToast] = useState("");

  // Master Reset Modal / Pop-up
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetUsername, setResetUsername] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetError, setResetError] = useState("");

  // Emergency System Purge Modal
  const [showPurgeConfirm, setShowPurgeConfirm] = useState(false);
  const [purgeUsername, setPurgeUsername] = useState("");
  const [purgePassword, setPurgePassword] = useState("");
  const [purgeError, setPurgeError] = useState("");
  const [isPurging, setIsPurging] = useState(false);

  // Targets & Expense Limit Modal States
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [targetIncomeInput, setTargetIncomeInput] = useState(targets.monthlyIncomeGoal?.toString() || "300000");
  const [targetExpenseInput, setTargetExpenseInput] = useState(targets.monthlyExpenseLimit?.toString() || "120000");
  const [targetProfitInput, setTargetProfitInput] = useState(targets.monthlyProfitGoal?.toString() || "180000");

  const handleOpenTargetModal = () => {
    setTargetIncomeInput(targets.monthlyIncomeGoal?.toString() || "0");
    setTargetExpenseInput(targets.monthlyExpenseLimit?.toString() || "0");
    setTargetProfitInput(targets.monthlyProfitGoal?.toString() || "0");
    setShowTargetModal(true);
  };

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateTargets) {
      onUpdateTargets({
        monthlyIncomeGoal: Math.max(0, Number(targetIncomeInput) || 0),
        monthlyExpenseLimit: Math.max(0, Number(targetExpenseInput) || 0),
        monthlyProfitGoal: Math.max(0, Number(targetProfitInput) || 0)
      });
      triggerSuccess(L({
        en: "Monthly targets & expense limit updated successfully!",
        ar: "تم تحديث الأهداف والحدود الشهرية بنجاح",
        fr: "Objectifs mensuels et plafond de dépenses mis à jour !",
        es: "¡Objetivos mensuales y límite de gastos actualizados!"
      }));
    }
    setShowTargetModal(false);
  };

  const handlePurgeClick = () => {
    setShowPurgeConfirm(true);
    setPurgeUsername("");
    setPurgePassword("");
    setPurgeError("");
  };

  const handleConfirmPurge = async (e: React.FormEvent) => {
    e.preventDefault();
    setPurgeError("");
    setIsPurging(true);
    
    if (onEmergencyReset) {
      const result = await onEmergencyReset(purgeUsername.trim(), purgePassword.trim());
      setIsPurging(false);
      if (result.success) {
        setShowPurgeConfirm(false);
        triggerSuccess(L({
          en: "Database fully purged! System is 100% clean and ready for real operations.",
          ar: "تم تفريغ كافة البيانات التجريبية بنجاح! النظام الآن نظيف 100% وجاهز لبدء العمل الفعلي",
          fr: "Base de données purgée ! Le système est prêt pour la production.",
          es: "¡Base de datos purgada! El sistema está 100% limpio y listo."
        }));
      } else {
        setPurgeError(result.error || L({
          en: "Invalid master credentials.",
          ar: "بيانات المشرف العام غير صحيحة",
          fr: "Identifiants principaux invalides.",
          es: "Credenciales de administrador inválidas."
        }));
      }
    } else {
      setIsPurging(false);
      setPurgeError(L({
        en: "Emergency wipe feature is not connected.",
        ar: "خاصية التفريغ غير متصلة",
        fr: "La fonction de réinitialisation d'urgence n'est pas connectée.",
        es: "La función de borrado de emergencia no está conectada."
      }));
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError("");
    if (onAdminLogin) {
      const success = onAdminLogin(adminUsernameInput.trim(), adminPasswordInput.trim());
      if (success) {
        setAdminUsernameInput("");
        setAdminPasswordInput("");
        triggerSuccess(L({
          en: "Admin login successful!",
          ar: "تم تسجيل دخول المشرف بنجاح!",
          fr: "Connexion administrateur réussie !",
          es: "¡Inicio de sesión de administrador exitoso!"
        }));
      } else {
        setAdminLoginError(L({
          en: "Invalid Admin credentials.",
          ar: "بيانات المشرف غير صحيحة.",
          fr: "Identifiants administrateur invalides.",
          es: "Credenciales de administrador no válidas."
        }));
      }
    }
  };

  const triggerSuccess = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(""), 4000);
  };

  const triggerError = (msg: string) => {
    setErrorToast(msg);
    setTimeout(() => setErrorToast(""), 4000);
  };

  const handleStartEditing = (tabKey: string, currentVal: any) => {
    setEditingTabKey(tabKey);
    setTempUser(currentVal.username || "");
    setTempPass(currentVal.password || "");
  };

  const handleSaveTabCredentials = (tabKey: string) => {
    if (!tempUser.trim() || !tempPass.trim()) {
      triggerError(L({
        en: "Username and password fields cannot be empty.",
        ar: "حقول اسم المستخدم وكلمة المرور لا يمكن أن تكون فارغة.",
        fr: "Les champs nom d'utilisateur et mot de passe sont requis.",
        es: "Los campos de usuario y contraseña no pueden estar vacíos."
      }));
      return;
    }
    if (onUpdateTabCredentials) {
      onUpdateTabCredentials(tabKey, tempUser.trim(), tempPass.trim());
      setEditingTabKey(null);
      triggerSuccess(L({
        en: "Credentials updated successfully!",
        ar: "تم تحديث بيانات الدخول بنجاح!",
        fr: "Identifiants mis à jour avec succès !",
        es: "¡Credenciales actualizadas con éxito!"
      }));
    }
  };

  const handleTogglePassVisibility = (tabKey: string) => {
    setShowPassMap(prev => ({ ...prev, [tabKey]: !prev[tabKey] }));
  };

  const handleResetClick = () => {
    if (isAdminLoggedIn) {
      if (window.confirm(L({
        en: "Are you sure you want to reset all passwords and disable locks for all departments?",
        ar: "هل أنت متأكد من إعادة ضبط كافة كلمات المرور وتعطيل الأقفال لجميع الأقسام؟",
        fr: "Voulez-vous vraiment réinitialiser tous les mots de passe et désactiver les verrous ?",
        es: "¿Seguro que desea restablecer todas las contraseñas y desactivar los bloqueos?"
      }))) {
        if (onResetAllLocks) {
          onResetAllLocks(adminAuth.username, adminAuth.password);
          triggerSuccess(L({
            en: "Reset to defaults successful!",
            ar: "تمت استعادة الإعدادات الافتراضية بنجاح!",
            fr: "Réinitialisation par défaut réussie !",
            es: "¡Restablecimiento a valores predeterminados exitoso!"
          }));
        }
      }
    } else {
      setShowResetConfirm(true);
      setResetUsername("");
      setResetPassword("");
      setResetError("");
    }
  };

  const handleConfirmResetWithCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");
    
    if (onResetAllLocks) {
      const success = onResetAllLocks(resetUsername.trim(), resetPassword.trim());
      if (success) {
        setShowResetConfirm(false);
        triggerSuccess(L({
          en: "Reset to defaults successful!",
          ar: "تمت استعادة الإعدادات الافتراضية بنجاح!",
          fr: "Réinitialisation par défaut réussie !",
          es: "¡Restablecimiento a valores predeterminados exitoso!"
        }));
      } else {
        setResetError(L({
          en: "Incorrect master credentials.",
          ar: "بيانات المشرف العام غير صحيحة.",
          fr: "Identifiants principaux incorrects.",
          es: "Credenciales principales incorrectas."
        }));
      }
    }
  };

  // Filtered Transactions for custom searches
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (filterDate && t.date !== filterDate) return false;
      if (filterBrand !== "All" && t.brand !== filterBrand) return false;
      if (filterCategory !== "All" && t.category !== filterCategory) return false;
      if (filterMethod !== "All" && t.paymentMethod !== filterMethod) return false;
      if (filterStatus !== "All" && t.status !== filterStatus) return false;
      if (filterYear !== "All" && !t.date.startsWith(filterYear)) return false;
      if (filterMonth !== "All") {
        const monthNum = t.date.split("-")[1];
        if (monthNum !== filterMonth) return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesSearch = 
          t.brand.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.amount.toString().includes(q);
        if (!matchesSearch) return false;
      }
      return true;
    });
  }, [transactions, filterDate, filterBrand, filterCategory, filterMethod, filterStatus, filterYear, filterMonth, searchQuery]);

  // Compute stats on transactions (honoring dashboardBranchFilter when a specific branch or general HQ is selected)
  const stats = useMemo(() => {
    const scopedT = dashboardBranchFilter === "All"
      ? transactions
      : dashboardBranchFilter === "general"
      ? transactions.filter(t => !t.branchId || t.branchId === "general")
      : transactions.filter(t => t.branchId === dashboardBranchFilter);
    const paidT = scopedT.filter(t => t.status === "Paid");
    const currentMonthStr = todayStr.substring(0, 7);
    const currentYearStr = todayStr.substring(0, 4);

    let totalPaidIncome = 0;
    let totalPaidExpense = 0;
    let incomeToday = 0;
    let expenseToday = 0;
    let incomeMonth = 0;
    let expenseMonth = 0;
    let incomeYear = 0;
    let expenseYear = 0;

    let totalPendingIncome = 0;
    let totalPendingExpense = 0;
    let totalCancelledIncome = 0;
    let totalCancelledExpense = 0;

    scopedT.forEach(t => {
      if (t.status === "Pending") {
        if (t.type === "Income") totalPendingIncome += t.amount;
        else totalPendingExpense += t.amount;
      } else if (t.status === "Cancelled") {
        if (t.type === "Income") totalCancelledIncome += t.amount;
        else totalCancelledExpense += t.amount;
      }
    });

    const expenseCatMap: Record<string, number> = {};
    const incomeCatMap: Record<string, number> = {};
    expenseCategories.forEach(c => { expenseCatMap[c] = 0; });
    incomeCategories.forEach(c => { incomeCatMap[c] = 0; });

    const brandMap: Record<string, { income: number; expenses: number }> = {};
    brands.forEach(b => { brandMap[b] = { income: 0, expenses: 0 }; });

    const activeDays = new Set<string>();
    paidT.forEach(t => {
      activeDays.add(t.date);
      const amt = t.amount;
      const isCurrentMonth = t.date.startsWith(currentMonthStr);
      const isCurrentYear = t.date.startsWith(currentYearStr);

      if (t.brand && !brandMap[t.brand]) {
        brandMap[t.brand] = { income: 0, expenses: 0 };
      }

      if (t.type === "Income") {
        totalPaidIncome += amt;
        incomeCatMap[t.category] = (incomeCatMap[t.category] || 0) + amt;
        if (brandMap[t.brand]) brandMap[t.brand].income += amt;
        if (t.date === todayStr) incomeToday += amt;
        if (isCurrentMonth) incomeMonth += amt;
        if (isCurrentYear) incomeYear += amt;
      } else {
        totalPaidExpense += amt;
        expenseCatMap[t.category] = (expenseCatMap[t.category] || 0) + amt;
        if (brandMap[t.brand]) brandMap[t.brand].expenses += amt;
        if (t.date === todayStr) expenseToday += amt;
        if (isCurrentMonth) expenseMonth += amt;
        if (isCurrentYear) expenseYear += amt;
      }
    });

    const personalBalance = totalPaidIncome - totalPaidExpense;
    const profitToday = incomeToday - expenseToday;
    const profitMonth = incomeMonth - expenseMonth;
    const profitYear = incomeYear - expenseYear;

    let totalOutstandingDebts = 0;
    let totalPaidDebts = 0;
    let totalRemainingDebts = 0;
    debts.forEach(d => {
      if (d.status === "Paid") {
        totalPaidDebts += d.amount;
      } else {
        totalOutstandingDebts += d.remaining;
        totalRemainingDebts += d.remaining;
        const paidTowardsCurrent = d.paymentHistory.reduce((sum, p) => sum + p.amount, 0);
        totalPaidDebts += paidTowardsCurrent;
      }
    });

    let topBrand = "N/A";
    let maxBrandRevenue = 0;
    Object.entries(brandMap).forEach(([b, data]) => {
      if (data.income > maxBrandRevenue) {
        maxBrandRevenue = data.income;
        topBrand = b;
      }
    });

    let highestIncome = 0;
    let highestExpense = 0;
    paidT.forEach(t => {
      if (t.type === "Income" && t.amount > highestIncome) highestIncome = t.amount;
      if (t.type === "Expense" && t.amount > highestExpense) highestExpense = t.amount;
    });

    const avgDailyProfit = profitYear / 365;
    const avgMonthlyProfit = profitYear / 12;

    return {
      personalBalance,
      cashAvailable: personalBalance,
      incomeToday,
      expenseToday,
      profitToday,
      profitMonth,
      profitYear,
      incomeMonth,
      expenseMonth,
      incomeYear,
      expenseYear,
      totalOutstandingDebts,
      totalPaidDebts,
      totalRemainingDebts,
      totalPaidIncome,
      totalPaidExpense,
      profitMargin: totalPaidIncome > 0 ? (personalBalance / totalPaidIncome) * 100 : 0,
      avgDailyProfit,
      avgMonthlyProfit,
      highestIncome,
      highestExpense,
      topBrand,
      expenseCatMap,
      incomeCatMap,
      brandMap,
      totalPendingIncome,
      totalPendingExpense,
      totalCancelledIncome,
      totalCancelledExpense
    };
  }, [transactions, debts, brands, expenseCategories, incomeCategories, dashboardBranchFilter, todayStr]);

  // Chart data preparations
  const monthlyTrendData = useMemo(() => {
    const fmtMonth = (mIdx: number) => new Intl.DateTimeFormat(locale, { month: "short" }).format(new Date(2026, mIdx, 1));
    const monthlyData: Record<string, { name: string; Income: number; Expense: number; Profit: number }> = {
      "2026-05": { name: fmtMonth(4), Income: 0, Expense: 0, Profit: 0 },
      "2026-06": { name: fmtMonth(5), Income: 0, Expense: 0, Profit: 0 },
      "2026-07": { name: fmtMonth(6), Income: 0, Expense: 0, Profit: 0 }
    };

    transactions.forEach(t => {
      if (t.status === "Paid") {
        const monthKey = t.date.substring(0, 7);
        if (monthlyData[monthKey]) {
          if (t.type === "Income") {
            monthlyData[monthKey].Income += t.amount;
          } else {
            monthlyData[monthKey].Expense += t.amount;
          }
        }
      }
    });

    Object.keys(monthlyData).forEach(key => {
      monthlyData[key].Profit = monthlyData[key].Income - monthlyData[key].Expense;
    });

    return Object.values(monthlyData);
  }, [transactions, locale]);

  const brandChartData = useMemo(() => {
    const brandMap = stats.brandMap as Record<string, { income: number; expenses: number }>;
    return Object.entries(brandMap).map(([brandName, data]) => ({
      name: brandName,
      Income: data.income,
      Expense: data.expenses,
      Profit: data.income - data.expenses
    })).sort((a, b) => b.Profit - a.Profit);
  }, [stats.brandMap]);

  const expensePieData = useMemo(() => {
    const expenseCatMap = stats.expenseCatMap as Record<string, number>;
    return Object.entries(expenseCatMap)
      .filter(([_, val]) => val > 0)
      .map(([name, value]) => ({ name, value }));
  }, [stats.expenseCatMap]);

  const incomePieData = useMemo(() => {
    const incomeCatMap = stats.incomeCatMap as Record<string, number>;
    return Object.entries(incomeCatMap)
      .filter(([_, val]) => val > 0)
      .map(([name, value]) => ({ name, value }));
  }, [stats.incomeCatMap]);

  // Alert calculations
  const alerts = useMemo(() => {
    const list: Array<{ type: "red" | "green" | "yellow"; title: string; message: string }> = [];

    if (targets.monthlyExpenseLimit > 0 && stats.expenseMonth > targets.monthlyExpenseLimit) {
      const overspentAmount = stats.expenseMonth - targets.monthlyExpenseLimit;
      const overspentPct = Math.round((stats.expenseMonth / targets.monthlyExpenseLimit) * 100);
      list.push({
        type: "red",
        title: L({
          en: "Monthly Expense Limit Exceeded",
          ar: "تجاوز الحد الأقصى للمصروفات الشهرية",
          fr: "Plafond mensuel de dépenses dépassé",
          es: "Límite mensual de gastos superado"
        }),
        message: L({
          en: `Warning: Monthly expenses (${formatCurrency(stats.expenseMonth)}) exceeded the limit of ${formatCurrency(targets.monthlyExpenseLimit)} by ${formatCurrency(overspentAmount)} (${overspentPct}%).`,
          ar: `تنبيه: إجمالي المصروفات (${formatCurrency(stats.expenseMonth)}) تجاوز الحد المحدد ${formatCurrency(targets.monthlyExpenseLimit)} بمقدار ${formatCurrency(overspentAmount)} (${overspentPct}%).`,
          fr: `Attention : les dépenses mensuelles (${formatCurrency(stats.expenseMonth)}) dépassent le plafond de ${formatCurrency(targets.monthlyExpenseLimit)} de ${formatCurrency(overspentAmount)} (${overspentPct}%).`,
          es: `Aviso: los gastos mensuales (${formatCurrency(stats.expenseMonth)}) superaron el límite de ${formatCurrency(targets.monthlyExpenseLimit)} por ${formatCurrency(overspentAmount)} (${overspentPct}%).`
        })
      });
    } else if (targets.monthlyExpenseLimit > 0 && stats.expenseMonth >= targets.monthlyExpenseLimit * 0.9) {
      const remainingBudget = targets.monthlyExpenseLimit - stats.expenseMonth;
      const pct = Math.round((stats.expenseMonth / targets.monthlyExpenseLimit) * 100);
      list.push({
        type: "yellow",
        title: L({
          en: "Approaching Monthly Expense Limit",
          ar: "اقتراب من سقف المصروفات الشهرية",
          fr: "Approche du plafond mensuel de dépenses",
          es: "Acercándose al límite mensual de gastos"
        }),
        message: L({
          en: `Monthly expenses (${formatCurrency(stats.expenseMonth)}) reached ${pct}% of ${formatCurrency(targets.monthlyExpenseLimit)}. Remaining: ${formatCurrency(remainingBudget)}.`,
          ar: `بلغت المصروفات الشهرية (${formatCurrency(stats.expenseMonth)}) نسبة ${pct}% من الحد ${formatCurrency(targets.monthlyExpenseLimit)}. المتبقي: ${formatCurrency(remainingBudget)}.`,
          fr: `Les dépenses (${formatCurrency(stats.expenseMonth)}) atteignent ${pct}% du plafond de ${formatCurrency(targets.monthlyExpenseLimit)}. Restant : ${formatCurrency(remainingBudget)}.`,
          es: `Los gastos mensuales (${formatCurrency(stats.expenseMonth)}) alcanzaron ${pct}% del límite de ${formatCurrency(targets.monthlyExpenseLimit)}. Restante: ${formatCurrency(remainingBudget)}.`
        })
      });
    }

    if (stats.expenseToday > 20000) {
      list.push({
        type: "red",
        title: L({
          en: "High Daily Spend Alert",
          ar: "تنبيه ارتفاع المصروفات اليومية",
          fr: "Alerte dépenses quotidiennes élevées",
          es: "Alerta de gasto diario elevado"
        }),
        message: L({
          en: `Today's expenses are high: ${formatCurrency(stats.expenseToday)} recorded today.`,
          ar: `مصروفات اليوم مرتفعة: تم تسجيل ${formatCurrency(stats.expenseToday)} اليوم.`,
          fr: `Les dépenses du jour sont élevées : ${formatCurrency(stats.expenseToday)} enregistrés.`,
          es: `Los gastos de hoy son altos: ${formatCurrency(stats.expenseToday)} registrados hoy.`
        })
      });
    }

    if (stats.profitMonth < 0) {
      list.push({
        type: "red",
        title: L({
          en: "Negative Monthly Net Profit",
          ar: "صافي الربح الشهري بالسالب",
          fr: "Bénéfice net mensuel négatif",
          es: "Beneficio neto mensual negativo"
        }),
        message: L({
          en: `This month's expenses exceed income. Net Loss: ${formatCurrency(Math.abs(stats.profitMonth))}.`,
          ar: `مصروفات هذا الشهر تتجاوز الإيرادات. صافي الخسارة: ${formatCurrency(Math.abs(stats.profitMonth))}.`,
          fr: `Les dépenses dépassent les revenus ce mois-ci. Perte nette : ${formatCurrency(Math.abs(stats.profitMonth))}.`,
          es: `Los gastos superan los ingresos este mes. Pérdida neta: ${formatCurrency(Math.abs(stats.profitMonth))}.`
        })
      });
    }

    if (stats.profitToday > 15000) {
      list.push({
        type: "green",
        title: L({
          en: "Excellent Profit Today!",
          ar: "ربح ممتاز اليوم!",
          fr: "Excellent bénéfice aujourd'hui !",
          es: "¡Excelente beneficio hoy!"
        }),
        message: L({
          en: `Outstanding business day! Net profit recorded today is ${formatCurrency(stats.profitToday)}.`,
          ar: `أداء تشغيلي متميز! صافي الربح المسجل اليوم ${formatCurrency(stats.profitToday)}.`,
          fr: `Excellente journée ! Bénéfice net du jour : ${formatCurrency(stats.profitToday)}.`,
          es: `¡Excelente jornada! El beneficio neto registrado hoy es ${formatCurrency(stats.profitToday)}.`
        })
      });
    }

    if (stats.profitMonth >= targets.monthlyProfitGoal && targets.monthlyProfitGoal > 0) {
      list.push({
        type: "green",
        title: L({
          en: "Monthly Profit Goal Achieved!",
          ar: "تم تحقيق هدف الأرباح الشهري!",
          fr: "Objectif de profit mensuel atteint !",
          es: "¡Meta de beneficio mensual alcanzada!"
        }),
        message: L({
          en: `Congratulations! Monthly profit of ${formatCurrency(stats.profitMonth)} surpassed the ${formatCurrency(targets.monthlyProfitGoal)} goal.`,
          ar: `تهانينا! حققت أرباح الشهر ${formatCurrency(stats.profitMonth)} متجاوزة الهدف المحدد ${formatCurrency(targets.monthlyProfitGoal)}.`,
          fr: `Félicitations ! Le profit mensuel (${formatCurrency(stats.profitMonth)}) dépasse l'objectif de ${formatCurrency(targets.monthlyProfitGoal)}.`,
          es: `¡Felicidades! El beneficio mensual (${formatCurrency(stats.profitMonth)}) superó la meta de ${formatCurrency(targets.monthlyProfitGoal)}.`
        })
      });
    }

    debts.forEach(d => {
      if (d.status !== "Paid") {
        const dueDateObj = new Date(d.dueDate);
        const todayObj = new Date(todayStr);
        const diffTime = dueDateObj.getTime() - todayObj.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays <= 3) {
          list.push({
            type: "yellow",
            title: L({
              en: "Upcoming Debt Deadline",
              ar: "اقتراب موعد سداد التزام",
              fr: "Échéance de dette imminente",
              es: "Vencimiento de deuda próximo"
            }),
            message: L({
              en: `${formatCurrency(d.remaining)} is due to ${d.personName} in ${diffDays} day(s) (${d.dueDate}).`,
              ar: `يستحق سداد ${formatCurrency(d.remaining)} لصالح ${d.personName} خلال ${diffDays} يوم (${d.dueDate}).`,
              fr: `${formatCurrency(d.remaining)} dus à ${d.personName} dans ${diffDays} jour(s) (${d.dueDate}).`,
              es: `${formatCurrency(d.remaining)} vencen a favor de ${d.personName} en ${diffDays} día(s) (${d.dueDate}).`
            })
          });
        } else if (diffDays < 0) {
          list.push({
            type: "red",
            title: L({
              en: "Overdue Outstanding Debt",
              ar: "تأخر في موعد سداد التزام",
              fr: "Dette en retard de paiement",
              es: "Deuda vencida pendiente"
            }),
            message: L({
              en: `${formatCurrency(d.remaining)} payable to ${d.personName} is overdue (Due: ${d.dueDate}).`,
              ar: `تأخر سداد ${formatCurrency(d.remaining)} لصالح ${d.personName} (تاريخ الاستحقاق: ${d.dueDate}).`,
              fr: `${formatCurrency(d.remaining)} dus à ${d.personName} en retard (Échéance : ${d.dueDate}).`,
              es: `${formatCurrency(d.remaining)} pagaderos a ${d.personName} están vencidos (Vencimiento: ${d.dueDate}).`
            })
          });
        }
      }
    });

    return list;
  }, [stats, debts, targets, todayStr, language, formatCurrency]);

  const COLORS = ["#1565C0", "#2E7D32", "#F9A825", "#D32F2F", "#0B1F3A", "#8E24AA", "#00ACC1", "#D81B60", "#43A047", "#5E35B1"];

  const monthlyExpenseTotal = stats.expenseMonth;
  const isExpenseLimitExceeded = targets.monthlyExpenseLimit > 0 && monthlyExpenseTotal > targets.monthlyExpenseLimit;
  const expenseTargetPct = targets.monthlyExpenseLimit > 0 
    ? Math.round(monthlyExpenseTotal / targets.monthlyExpenseLimit * 100) 
    : 0;
  const incomeTargetPct = Math.min(Math.round((stats.profitMonth > 0 ? stats.profitMonth : 0) / (targets.monthlyIncomeGoal || 1) * 100), 100);
  const profitTargetPct = Math.min(Math.round((stats.profitMonth > 0 ? stats.profitMonth : 0) / (targets.monthlyProfitGoal || 1) * 100), 100);

  // Play Fit Unified Metrics Calculation for General Dashboard
  const playfitSummary = useMemo(() => {
    const totalSubs = playfitSubscribers.length;
    const activeSubs = playfitSubscribers.filter(s => s.status === "نشط").length;
    const frozenSubs = playfitSubscribers.filter(s => s.status === "مجمد").length;
    const expiredSubs = playfitSubscribers.filter(s => s.status === "منتهي الصلاحية").length;
    const totalFees = playfitSubscribers.reduce((sum, s) => sum + (s.fee || 0), 0);
    const totalCollected = playfitSubscribers.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
    const totalRemaining = playfitSubscribers.reduce((sum, s) => sum + (s.remainingAmount || 0), 0);
    
    // PlayFit Internal transactions
    const playfitTx = brandInternalTransactions.filter(t => (t.brand || "").toLowerCase().includes("play") || (t.brand || "").toLowerCase().includes("fit"));
    const playfitInc = playfitTx.filter(t => t.type === "Income" && t.status === "Paid").reduce((s, t) => s + (t.amount || 0), 0);
    const playfitExp = playfitTx.filter(t => t.type === "Expense" && t.status === "Paid").reduce((s, t) => s + (t.amount || 0), 0);
    
    // PlayFit Sales Deals & Customers
    const playfitDeals = salesDeals.filter(d => (d.brand || "").toLowerCase().includes("play") || (d.brand || "").toLowerCase().includes("fit"));
    const dealsWon = playfitDeals.filter(d => d.stage === "Closed Won").reduce((s, d) => s + (d.value || 0), 0);
    const playfitCust = brandCustomers.filter(c => (c.brand || "").toLowerCase().includes("play") || (c.brand || "").toLowerCase().includes("fit"));
    
    // Enhanced Branches Financial Breakdown
    const branchesMetrics = playfitBranches.map(br => {
      const brSubs = playfitSubscribers.filter(s => s.branchId === br.id);
      const brTx = transactions.filter(t => t.branchId === br.id && t.status === "Paid");
      const brIncome = brTx.filter(t => t.type === "Income").reduce((sum, t) => sum + (t.amount || 0), 0);
      const brExpense = brTx.filter(t => t.type === "Expense").reduce((sum, t) => sum + (t.amount || 0), 0);
      const subCollected = brSubs.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
      const subRemaining = brSubs.reduce((sum, s) => sum + (s.remainingAmount || 0), 0);

      return {
        ...br,
        subCount: brSubs.length,
        activeCount: brSubs.filter(s => s.status === "نشط").length,
        collected: subCollected,
        remaining: subRemaining,
        brIncome,
        brExpense,
        brNet: brIncome - brExpense
      };
    });

    const generalTx = transactions.filter(t => (!t.branchId || t.branchId === "general") && t.status === "Paid");
    const generalIncome = generalTx.filter(t => t.type === "Income").reduce((sum, t) => sum + (t.amount || 0), 0);
    const generalExpense = generalTx.filter(t => t.type === "Expense").reduce((sum, t) => sum + (t.amount || 0), 0);
    const generalNet = generalIncome - generalExpense;

    return {
      totalSubs,
      activeSubs,
      frozenSubs,
      expiredSubs,
      totalFees,
      totalCollected,
      totalRemaining,
      playfitInc,
      playfitExp,
      playfitNet: playfitInc - playfitExp,
      dealsWon,
      dealsCount: playfitDeals.length,
      leadsCount: playfitCust.length,
      branchesMetrics,
      generalIncome,
      generalExpense,
      generalNet
    };
  }, [playfitBranches, playfitSubscribers, brandInternalTransactions, salesDeals, brandCustomers, transactions]);

  const BRANCH_COLORS = ["#10B981", "#6366F1", "#F59E0B", "#EC4899", "#3B82F6", "#8B5CF6", "#14B8A6", "#F97316", "#06B6D4", "#64748B"];

  const [selectedBranchDetail, setSelectedBranchDetail] = useState<{
    id: string;
    name: string;
    displayName: string;
    value: number;
    city: string;
    subCount: number;
    activeCount: number;
    collected: number;
    remaining: number;
    brExpense: number;
    brNet: number;
    manager?: string;
    phone?: string;
    address?: string;
  } | null>(null);

  // Branch Revenue Distribution Pie Data (Recharts)
  const branchRevenuePieData = useMemo(() => {
    const list: Array<{ 
      id: string; 
      name: string; 
      displayName: string;
      value: number; 
      city: string; 
      subCount: number; 
      activeCount: number;
      collected: number;
      remaining: number;
      brExpense: number;
      brNet: number;
      manager?: string;
      phone?: string;
      address?: string;
    }> = [];

    // General HQ income if any
    if (playfitSummary.generalIncome > 0) {
      list.push({
        id: "general",
        name: L({
          en: "General HQ (General Revenue)",
          ar: "المقر العام (إيراد عام)",
          fr: "Siège Général (Revenus généraux)",
          es: "Sede General (Ingresos generales)"
        }),
        displayName: L({
          en: "General HQ (General Revenue)",
          ar: "المقر العام (إيرادات عامة)",
          fr: "Siège Général (Revenus généraux)",
          es: "Sede General (Ingresos generales)"
        }),
        value: playfitSummary.generalIncome,
        city: L({ en: "Central HQ", ar: "الإدارة المركزية", fr: "Administration Centrale", es: "Administración Central" }),
        subCount: 0,
        activeCount: 0,
        collected: 0,
        remaining: 0,
        brExpense: playfitSummary.generalExpense,
        brNet: playfitSummary.generalNet,
        manager: L({ en: "General Management", ar: "الإدارة العامة", fr: "Direction Générale", es: "Dirección General" }),
        address: L({ en: "Main Headquarters", ar: "المقر الرئيسي", fr: "Siège Principal", es: "Sede Principal" })
      });
    }

    // Each branch revenue
    playfitSummary.branchesMetrics.forEach(br => {
      const branchTotalRevenue = Math.max(br.brIncome, br.collected);
      if (branchTotalRevenue > 0) {
        list.push({
          id: br.id,
          name: `${L({ en: "Branch", ar: "فرع", fr: "Agence", es: "Sede" })} ${br.name}`,
          displayName: `${L({ en: "Branch", ar: "فرع", fr: "Agence", es: "Sede" })} ${br.name}`,
          value: branchTotalRevenue,
          city: br.city || L({ en: "Egypt", ar: "مصر", fr: "Égypte", es: "Egipto" }),
          subCount: br.subCount,
          activeCount: br.activeCount,
          collected: br.collected,
          remaining: br.remaining,
          brExpense: br.brExpense,
          brNet: br.brNet,
          manager: br.managerName,
          phone: br.phone,
          address: br.address
        });
      }
    });

    return list.sort((a, b) => b.value - a.value);
  }, [playfitSummary, language]);

  const totalBranchRevenue = useMemo(() => {
    return branchRevenuePieData.reduce((sum, item) => sum + item.value, 0);
  }, [branchRevenuePieData]);

  return (
    <div className="space-y-8" id="dashboard-view-root" dir={dir}>
      {/* PLAY FIT BRAND SYSTEM MASTER BANNER & INTEGRATION OVERVIEW */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0B1F3A] via-slate-900 to-[#071324] text-white rounded-3xl p-4 sm:p-8 border border-slate-800 shadow-xl" id="playfit-enterprise-overview-banner">
        <div className="absolute top-0 end-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -me-20 -mt-20" />
        <div className="absolute bottom-0 start-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -ms-20 -mb-20" />

        <div className="relative z-10 space-y-5 sm:space-y-6">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-600/30 shrink-0">
                <Dumbbell className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-2xl font-black tracking-tight text-white">
                    {L({
                      en: "Play Fit Central Management System",
                      ar: "منظومة بلاي فيت المركزية • Play Fit Management",
                      fr: "Système Central Play Fit",
                      es: "Sistema Central Play Fit"
                    })}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                    {L({
                      en: "General Dashboard Connected",
                      ar: "لوحة التحكم متصلة",
                      fr: "Tableau Général Connecté",
                      es: "Panel General Conectado"
                    })}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  {L({
                    en: "Direct live integration across the General Dashboard and all Play Fit divisions: branches, athletes & subscribers, dedicated ledgers, audit reports, and sales.",
                    ar: "ربط وتكامل مباشر وشامل بين لوحة التحكم العامة وجميع أقسام براند بلاي فيت: إدارة الفروع، المشتركين واللاعبين، الحسابات المستقلة، تقارير التدقيق والمبيعات.",
                    fr: "Intégration directe en temps réel entre le tableau général et toutes les divisions Play Fit : agences, athlètes, comptes dédiés, audits et ventes.",
                    es: "Integración directa en vivo entre el panel general y todas las divisiones Play Fit: sedes, atletas, libros independientes, auditoría y ventas."
                  })}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
              {onNavigateToDept && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigateToDept("PlayFitSportsScience")}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white transition-all shadow-lg shadow-emerald-950/40 flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 border border-emerald-400/40 min-h-[42px]"
                  >
                    <Activity className="w-4 h-4 text-emerald-300" />
                    <span>{t("tabSportsScience")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToDept("OfficialContacts")}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl text-xs font-black bg-emerald-600/90 hover:bg-emerald-500 text-white transition-all shadow-lg shadow-emerald-950/40 flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 border border-emerald-400/30 min-h-[42px]"
                  >
                    <Phone className="w-4 h-4 text-emerald-300" />
                    <span>{t("tabOfficialContacts")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToDept("BrandSystems")}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl text-xs font-black bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 min-h-[42px]"
                  >
                    <Dumbbell className="w-4 h-4" />
                    <span>{L({
                      en: "Open Play Fit Divisions Portal",
                      ar: "فتح بوابة أقسام بلاي فيت",
                      fr: "Ouvrir le portail des divisions",
                      es: "Abrir portal de divisiones"
                    })}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Quick Real-Time Metrics for All Play Fit Departments */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5">
            {/* 1. Branches */}
            <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                <span>{L({ en: "Club Branches", ar: "فروع النادي", fr: "Agences Club", es: "Sedes del Club" })}</span>
                <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <p className="text-xl font-black text-white font-mono">
                {formatNumber(playfitBranches.length)}{" "}
                <span className="text-[10px] text-slate-400 font-normal font-sans">
                  {L({ en: "branches", ar: "فروع", fr: "agences", es: "sedes" })}
                </span>
              </p>
              <p className="text-[10px] text-emerald-400 font-medium">
                {L({ en: "Active & operating", ar: "نشطة وتعمل بكفاءة", fr: "Actives & opérationnelles", es: "Activas y operativas" })}
              </p>
            </div>

            {/* 2. Total Players/Subscribers */}
            <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                <span>{L({ en: "Athletes & Members", ar: "اللاعبين والمشتركين", fr: "Athlètes & Abonnés", es: "Atletas y Socios" })}</span>
                <Users className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <p className="text-xl font-black text-white font-mono">
                {formatNumber(playfitSummary.totalSubs)}{" "}
                <span className="text-[10px] text-slate-400 font-normal font-sans">
                  {L({ en: "athletes", ar: "لاعب", fr: "athlètes", es: "atletas" })}
                </span>
              </p>
              <p className="text-[10px] text-slate-300 font-medium">
                {formatNumber(playfitSummary.activeSubs)} {L({ en: "active", ar: "نشط", fr: "actifs", es: "activos" })} • {formatNumber(playfitSummary.frozenSubs)} {L({ en: "frozen", ar: "مجمد", fr: "gelés", es: "congelados" })}
              </p>
            </div>

            {/* 3. Subscriptions Revenue */}
            <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                <span>{L({ en: "Collected Fees", ar: "محصل الاشتراكات", fr: "Frais perçus", es: "Cuotas cobradas" })}</span>
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <p className="text-lg font-black text-emerald-400 font-mono">{formatCurrency(playfitSummary.totalCollected)}</p>
              <p className="text-[10px] text-slate-300 font-medium">
                {L({ en: "of", ar: "من", fr: "sur", es: "de" })} {formatCurrency(playfitSummary.totalFees)}
              </p>
            </div>

            {/* 4. Outstanding Installments */}
            <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                <span>{L({ en: "Pending Dues", ar: "أقساط متبقية", fr: "Échéances dues", es: "Cuotas pendientes" })}</span>
                <Clock className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <p className="text-lg font-black text-amber-400 font-mono">{formatCurrency(playfitSummary.totalRemaining)}</p>
              <p className="text-[10px] text-slate-300 font-medium">
                {L({ en: "Receivables in collection", ar: "مستحقات جارية التحصيل", fr: "Créances en recouvrement", es: "Cuentas por cobrar" })}
              </p>
            </div>

            {/* 5. PlayFit Sales & Corporate Deals */}
            <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                <span>{L({ en: "Sales & Corporate", ar: "المبيعات والشركات", fr: "Ventes & Entreprises", es: "Ventas y Empresas" })}</span>
                <Target className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <p className="text-lg font-black text-indigo-300 font-mono">{formatCurrency(playfitSummary.dealsWon)}</p>
              <p className="text-[10px] text-slate-300 font-medium">
                {formatNumber(playfitSummary.dealsCount)} {L({ en: "active deals", ar: "صفقات معتمدة", fr: "contrats actifs", es: "acuerdos activos" })}
              </p>
            </div>

            {/* 6. Customer Leads */}
            <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                <span>{L({ en: "Customer Care & Leads", ar: "خدمة العملاء والليدز", fr: "Service Client & Prospects", es: "Atención y Prospectos" })}</span>
                <Headphones className="w-3.5 h-3.5 text-pink-400" />
              </div>
              <p className="text-xl font-black text-white font-mono">
                {formatNumber(playfitSummary.leadsCount)}{" "}
                <span className="text-[10px] text-slate-400 font-normal font-sans">
                  {L({ en: "leads", ar: "عميل", fr: "clients", es: "clientes" })}
                </span>
              </p>
              <p className="text-[10px] text-pink-300 font-medium">
                {L({ en: "Inquiries & follow-ups", ar: "استفسارات ومتابعات", fr: "Demandes & suivis", es: "Consultas y seguimientos" })}
              </p>
            </div>
          </div>

          {/* Interactive PlayFit Branches & HQ Financial Performance Snapshot */}
          <div className="bg-slate-850/90 border border-slate-700/60 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-bold text-slate-200">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span className="text-white text-sm font-black">
                  {L({
                    en: "Branch & HQ Financial Performance Scope:",
                    ar: "ربط أداء الفروع والمقر العام بالحسابات والداش بورد:",
                    fr: "Périmètre financier des agences et du siège :",
                    es: "Alcance financiero de sedes y sede central:"
                  })}
                </span>
              </div>
              
              {/* Branch Filter Tabs inside the banner */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDashboardBranchFilter("All")}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    dashboardBranchFilter === "All"
                      ? "bg-emerald-500 text-slate-950 shadow-md"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  🌐 {L({ en: "All", ar: "الكل", fr: "Tout", es: "Todo" })}
                </button>
                <button
                  type="button"
                  onClick={() => setDashboardBranchFilter("general")}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    dashboardBranchFilter === "general"
                      ? "bg-indigo-500 text-white shadow-md"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  🏛️ {L({ en: "General HQ Only", ar: "المقر العام فقط", fr: "Siège général seul", es: "Solo sede central" })}
                </button>
                {playfitBranches.map(br => (
                  <button
                    key={br.id}
                    type="button"
                    onClick={() => setDashboardBranchFilter(br.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                      dashboardBranchFilter === br.id
                        ? "bg-emerald-500 text-slate-950 shadow-md"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    <span>📍 {br.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Currently Active Branch Scope Notice */}
            {dashboardBranchFilter !== "All" && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-emerald-300">
                <span className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>
                    {L({ en: "Viewing scope:", ar: "أنت الآن تستعرض أداء:", fr: "Périmètre actif :", es: "Mostrando alcance:" })}{" "}
                    <strong>
                      {dashboardBranchFilter === "general"
                        ? L({ en: "General HQ (General Revenue & Expenses)", ar: "المقر العام (المصاريف والإيرادات العامة)", fr: "Siège Général (Revenus et Dépenses)", es: "Sede Central (Ingresos y Gastos)" })
                        : (playfitBranches.find(b => b.id === dashboardBranchFilter)?.name || L({ en: "Selected Branch", ar: "فرع محدد", fr: "Agence sélectionnée", es: "Sede seleccionada" }))}
                    </strong>
                    {" • "}
                    {L({
                      en: "All KPI cards, cash balances, and totals are filtered to this scope.",
                      ar: "تم تصفية كافة بطاقات الرصيد والإيرادات والمصروفات لهذا النطاق فقط.",
                      fr: "Tous les indicateurs et soldes sont filtrés sur ce périmètre.",
                      es: "Todos los indicadores y saldos se filtran a este alcance."
                    })}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setDashboardBranchFilter("All")}
                  className="text-xs text-white underline hover:text-emerald-200 font-black cursor-pointer shrink-0"
                >
                  {L({ en: "Reset & Show All", ar: "إلغاء التصفية وعرض الكل", fr: "Réinitialiser tout", es: "Restablecer todo" })}
                </button>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* General / HQ Operations Card */}
              <div 
                onClick={() => setDashboardBranchFilter("general")}
                className={`rounded-2xl p-3.5 border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  dashboardBranchFilter === "general"
                    ? "bg-indigo-950/80 border-indigo-400 ring-2 ring-indigo-400/30 shadow-lg"
                    : "bg-slate-900/80 border-slate-800 hover:border-indigo-500/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                      <span>🏛️ {L({ en: "General HQ & Central Office", ar: "المقر العام والمركز الرئيسي", fr: "Siège Général & Bureau Central", es: "Sede Central y Oficina Principal" })}</span>
                    </h4>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {L({ en: "General Ops", ar: "إيرادات ومصاريف عامة", fr: "Opérations générales", es: "Operaciones generales" })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {L({
                      en: "Central management and general operational costs",
                      ar: "مصاريف وتكاليف الإدارة المركزية والتشغيل العام",
                      fr: "Frais d'administration centrale et d'exploitation générale",
                      es: "Costos de administración central y operación general"
                    })}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-800 text-center font-mono">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">{L({ en: "General Income", ar: "إيراد عام", fr: "Revenu général", es: "Ingreso general" })}</span>
                    <span className="text-[11px] font-bold text-emerald-400">{formatCurrency(playfitSummary.generalIncome)}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">{L({ en: "General Expense", ar: "مصروف عام", fr: "Dépense générale", es: "Gasto general" })}</span>
                    <span className="text-[11px] font-bold text-rose-400">{formatCurrency(playfitSummary.generalExpense)}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">{L({ en: "Net", ar: "صافي", fr: "Net", es: "Neto" })}</span>
                    <span className={`text-[11px] font-black ${playfitSummary.generalNet >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {formatCurrency(playfitSummary.generalNet)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Branch Cards */}
              {playfitSummary.branchesMetrics.map((br) => {
                const isSelected = dashboardBranchFilter === br.id;
                return (
                  <div 
                    key={br.id}
                    onClick={() => setDashboardBranchFilter(br.id)}
                    className={`rounded-2xl p-3.5 border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? "bg-emerald-950/80 border-emerald-400 ring-2 ring-emerald-400/30 shadow-lg"
                        : "bg-slate-900/80 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                          <span>📍 {br.name}</span>
                          <span className="text-[10px] font-normal text-slate-400">({br.city})</span>
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {formatNumber(br.subCount)} {L({ en: "members", ar: "مشترك", fr: "membres", es: "socios" })} ({formatNumber(br.activeCount)} {L({ en: "active", ar: "نشط", fr: "actifs", es: "activos" })})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1">
                        {L({ en: "Collected:", ar: "تحصيل اشتراكات:", fr: "Perçu :", es: "Cobrado:" })}{" "}
                        <strong className="text-emerald-400 font-mono">{formatCurrency(br.collected)}</strong>
                        {br.remaining > 0 && (
                          <span className="text-amber-400 font-mono text-[10px] ms-1">
                            ({L({ en: "due", ar: "متبقي", fr: "reste", es: "pendiente" })} {formatCurrency(br.remaining)})
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-800 text-center font-mono">
                      <div>
                        <span className="text-[9px] text-slate-400 block font-sans">{L({ en: "Branch Income", ar: "إيراد الفرع", fr: "Revenu agence", es: "Ingreso sede" })}</span>
                        <span className="text-[11px] font-bold text-emerald-400">{formatCurrency(br.brIncome)}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-sans">{L({ en: "Branch Expense", ar: "مصروف الفرع", fr: "Dépense agence", es: "Gasto sede" })}</span>
                        <span className="text-[11px] font-bold text-rose-400">{formatCurrency(br.brExpense)}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-sans">{L({ en: "Net Profit", ar: "صافي الربح", fr: "Bénéfice net", es: "Beneficio neto" })}</span>
                        <span className={`text-[11px] font-black ${br.brNet >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                          {formatCurrency(br.brNet)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* THRESHOLD MONITORING WARNING BANNER: Monthly Expense Limit Exceeded */}
      {isExpenseLimitExceeded && (
        <div 
          id="monthly-expense-limit-warning"
          className="relative overflow-hidden bg-gradient-to-r from-rose-50 via-rose-100/70 to-rose-50 border-2 border-rose-400 rounded-2xl p-5 shadow-sm transition-all animate-in fade-in"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-rose-950">
                    {L({
                      en: "Monthly Expense Threshold Exceeded",
                      ar: "تم تجاوز سقف المصروفات الشهري",
                      fr: "Seuil mensuel de dépenses dépassé",
                      es: "Umbral mensual de gastos superado"
                    })}
                  </h3>
                  <span className="px-2.5 py-0.5 text-xs font-black bg-rose-600 text-white rounded-full uppercase tracking-wider shadow-xs">
                    {L({
                      en: `Threshold Breached (${expenseTargetPct}%)`,
                      ar: `تجاوز السقف (${expenseTargetPct}%)`,
                      fr: `Seuil dépassé (${expenseTargetPct}%)`,
                      es: `Umbral superado (${expenseTargetPct}%)`
                    })}
                  </span>
                </div>
                <p className="text-sm text-rose-900 leading-relaxed">
                  {L({
                    en: `Total monthly expenses have reached ${formatCurrency(monthlyExpenseTotal)}, exceeding the monthly limit of ${formatCurrency(targets.monthlyExpenseLimit)} by ${formatCurrency(monthlyExpenseTotal - targets.monthlyExpenseLimit)}.`,
                    ar: `بلغ إجمالي المصروفات الشهرية ${formatCurrency(monthlyExpenseTotal)} متجاوزاً الحد الشهري المحدد (${formatCurrency(targets.monthlyExpenseLimit)}) بمقدار ${formatCurrency(monthlyExpenseTotal - targets.monthlyExpenseLimit)}.`,
                    fr: `Les dépenses mensuelles ont atteint ${formatCurrency(monthlyExpenseTotal)}, dépassant le plafond de ${formatCurrency(targets.monthlyExpenseLimit)} de ${formatCurrency(monthlyExpenseTotal - targets.monthlyExpenseLimit)}.`,
                    es: `Los gastos mensuales alcanzaron ${formatCurrency(monthlyExpenseTotal)}, superando el límite de ${formatCurrency(targets.monthlyExpenseLimit)} por ${formatCurrency(monthlyExpenseTotal - targets.monthlyExpenseLimit)}.`
                  })}
                </p>
                <p className="text-xs text-rose-800/90 font-medium">
                  {L({
                    en: "Accounting Alert: Current month expenses exceeded the allocated budget. Please review operational costs.",
                    ar: "تنبيه محاسبي: إجمالي مصروفات الشهر الحالي تجاوزت الميزانية المحددة. يرجى مراجعة العمليات لتقليص النفقات التشغيلية.",
                    fr: "Alerte comptable : les dépenses du mois dépassent le budget alloué. Veuillez revoir les coûts opérationnels.",
                    es: "Alerta contable: los gastos del mes superaron el presupuesto asignado. Revise los costos operativos."
                  })}
                </p>
              </div>
            </div>
            <div className="shrink-0 flex items-center gap-4 bg-white/90 backdrop-blur-xs border border-rose-200 px-4 py-3 rounded-xl shadow-xs self-stretch md:self-auto justify-between md:justify-center">
              <div className="text-start md:text-end">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">
                  {L({ en: "Over Limit By", ar: "الزيادة عن الحد", fr: "Dépassement", es: "Exceso" })}
                </span>
                <span className="text-lg font-black text-rose-600 font-mono">+{formatCurrency(monthlyExpenseTotal - targets.monthlyExpenseLimit)}</span>
              </div>
              {onUpdateTargets && (
                <button
                  type="button"
                  onClick={handleOpenTargetModal}
                  className="px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                >
                  {L({ en: "Adjust Limit", ar: "تعديل السقف", fr: "Ajuster le seuil", es: "Ajustar límite" })}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1. TOP STATS: Personal Balance & Primary Financial Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" id="dashboard-financial-cards">
        {/* Personal Balance / Current Balance */}
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs flex items-center justify-between" id="card-current-balance">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("currentBalance")}</p>
            <h3 className="text-3xl font-bold text-slate-900 font-mono">{formatCurrency(stats.personalBalance)}</h3>
            <p className="text-xs text-emerald-600 flex items-center">
              <TrendingUp className="w-3.5 h-3.5 me-1" />
              {L({ en: "Solid cash position", ar: "مركز نقدي مستقر", fr: "Trésorerie solide", es: "Posición de caja sólida" })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-700 shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Total Cash Available */}
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs flex items-center justify-between" id="card-cash-available">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("cashAvailable")}</p>
            <h3 className="text-3xl font-bold text-[#0B1F3A] font-mono">{formatCurrency(stats.cashAvailable)}</h3>
            <p className="text-xs text-slate-500">
              {L({ en: "Includes Bank & Cash channels", ar: "يشمل قنوات البنك والنقدية", fr: "Inclut canaux banque et caisse", es: "Incluye bancos y efectivo" })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-700 shrink-0">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* Play Fit Active Members & Total Revenue */}
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs flex items-center justify-between" id="card-playfit-members">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {L({ en: "Play Fit Active Members", ar: "المشتركون النشطون", fr: "Membres Actifs Play Fit", es: "Socios Activos Play Fit" })}
            </p>
            <h3 className="text-3xl font-bold text-emerald-600 font-mono">
              {formatNumber(playfitSummary.activeSubs)} <span className="text-sm font-normal text-slate-400">/ {formatNumber(playfitSummary.totalSubs)}</span>
            </h3>
            <p className="text-xs text-emerald-600 font-medium">
              {L({
                en: `Active athletes across ${formatNumber(playfitBranches.length)} branches`,
                ar: `لاعبون نشطون عبر ${formatNumber(playfitBranches.length)} فروع للنادي`,
                fr: `Athlètes actifs dans ${formatNumber(playfitBranches.length)} agences`,
                es: `Atletas activos en ${formatNumber(playfitBranches.length)} sedes`
              })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Profit Today */}
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs flex items-center justify-between" id="card-profit-today">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t("profitToday")}</p>
            <h3 className={`text-3xl font-bold font-mono ${stats.profitToday >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
              {formatCurrency(stats.profitToday)}
            </h3>
            <p className="text-xs text-slate-500">
              {L({ en: "In:", ar: "وارد:", fr: "Entrées :", es: "Ingresos:" })} {formatCurrency(stats.incomeToday)} | {L({ en: "Out:", ar: "صادر:", fr: "Sorties :", es: "Salidas:" })} {formatCurrency(stats.expenseToday)}
            </p>
          </div>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${stats.profitToday >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>
            <Activity className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* AUDIT & RECONCILIATION EXPLANATORY SECTION */}
      <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-6 space-y-4" id="accounting-reconciliation-panel">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h4 className="text-sm font-bold text-[#0B1F3A] uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-600" />
              {L({
                en: "Automated Calculation Audit & Reconciliation",
                ar: "التدقيق المحاسبي والمطابقة المالية الآلية",
                fr: "Audit Automatisé & Rapprochement Comptable",
                es: "Auditoría de Cálculo Automatizada y Conciliación"
              })}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {L({
                en: "Detailed audit trail verifying all mathematical totals in your dashboard against raw paid and pending records.",
                ar: "تدقيق آلي يطابق أرقام لوحة التحكم مع العمليات المدخلة الفعلية والمعلقة بدقة.",
                fr: "Piste d'audit détaillée vérifiant tous les totaux du tableau face aux écritures payées et en attente.",
                es: "Registro de auditoría detallado que verifica los totales del panel frente a las operaciones pagadas y pendientes."
              })}
            </p>
          </div>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full uppercase">
            {L({
              en: "System Status: Verified",
              ar: "حالة النظام: مدقق ومطابق",
              fr: "Statut système : Vérifié",
              es: "Estado del sistema: Verificado"
            })}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {/* Column 1: Paid Transactions (Actual Cash) */}
          <div className="space-y-2 text-xs bg-white p-4 rounded-lg border border-slate-100 shadow-xs">
            <p className="font-bold text-slate-800 border-b border-slate-100 pb-1.5 flex justify-between">
              <span>{L({ en: "Actual Cash Flow (Paid)", ar: "النقد الفعلي المسدد", fr: "Flux de trésorerie réel (Payé)", es: "Flujo de caja real (Pagado)" })}</span>
              <span className="text-[10px] text-emerald-600 font-normal">{t("statusPaid")}</span>
            </p>
            <div className="space-y-1.5 text-slate-600">
              <p className="flex justify-between">
                <span>{L({ en: "Total Paid Income:", ar: "إجمالي الإيرادات المسددة:", fr: "Total revenus encaissés :", es: "Total ingresos cobrados:" })}</span>
                <span className="font-bold text-emerald-700 font-mono">{formatCurrency(stats.totalPaidIncome)}</span>
              </p>
              <p className="flex justify-between">
                <span>{L({ en: "Total Paid Expense:", ar: "إجمالي المصروفات المسددة:", fr: "Total dépenses payées :", es: "Total gastos pagados:" })}</span>
                <span className="font-bold text-rose-600 font-mono">{formatCurrency(stats.totalPaidExpense)}</span>
              </p>
              <p className="flex justify-between border-t border-slate-50 pt-1.5 font-semibold text-slate-800">
                <span>{t("currentBalance")}:</span>
                <span className="font-mono">{formatCurrency(stats.personalBalance)}</span>
              </p>
            </div>
          </div>

          {/* Column 2: Expected Cash Flow (Pending) */}
          <div className="space-y-2 text-xs bg-white p-4 rounded-lg border border-slate-100 shadow-xs">
            <p className="font-bold text-slate-800 border-b border-slate-100 pb-1.5 flex justify-between">
              <span>{L({ en: "Expected Cash Flow (Pending)", ar: "التدفقات المعلقة المتوقعة", fr: "Flux attendus (En attente)", es: "Flujo esperado (Pendiente)" })}</span>
              <span className="text-[10px] text-amber-600 font-normal">{t("statusPending")}</span>
            </p>
            <div className="space-y-1.5 text-slate-600">
              <p className="flex justify-between">
                <span>{L({ en: "Pending Income:", ar: "إيرادات معلقة:", fr: "Revenus en attente :", es: "Ingresos pendientes:" })}</span>
                <span className="font-bold text-amber-600 font-mono">{formatCurrency(stats.totalPendingIncome)}</span>
              </p>
              <p className="flex justify-between">
                <span>{L({ en: "Pending Expense:", ar: "مصروفات معلقة:", fr: "Dépenses en attente :", es: "Gastos pendientes:" })}</span>
                <span className="font-bold text-amber-600 font-mono">{formatCurrency(stats.totalPendingExpense)}</span>
              </p>
              <p className="flex justify-between border-t border-slate-50 pt-1.5 font-semibold text-slate-800">
                <span>{L({ en: "Expected Profit:", ar: "الصافي المتوقع:", fr: "Bénéfice attendu :", es: "Beneficio esperado:" })}</span>
                <span className="text-[#0B1F3A] font-mono">{formatCurrency(stats.totalPendingIncome - stats.totalPendingExpense)}</span>
              </p>
            </div>
          </div>

          {/* Column 3: Full Accounting Audit Reconciliation */}
          <div className="space-y-2 text-xs bg-white p-4 rounded-lg border border-slate-100 shadow-xs">
            <p className="font-bold text-slate-800 border-b border-slate-100 pb-1.5 flex justify-between">
              <span>{L({ en: "Total Grand Reconciliation", ar: "المطابقة المحاسبية الشاملة", fr: "Rapprochement global total", es: "Conciliación general total" })}</span>
              <span className="text-[10px] text-blue-600 font-normal">{L({ en: "Grand Total", ar: "الإجمالي الكلي", fr: "Total général", es: "Total general" })}</span>
            </p>
            <div className="space-y-1.5 text-slate-600">
              <p className="flex justify-between">
                <span>{L({ en: "Total Inputs Sum:", ar: "المجموع الكلي للإيرادات:", fr: "Total des entrées :", es: "Suma total de ingresos:" })}</span>
                <span className="font-bold text-[#0B1F3A] font-mono">{formatCurrency(stats.totalPaidIncome + stats.totalPendingIncome)}</span>
              </p>
              <p className="flex justify-between">
                <span>{L({ en: "Total Expenses Sum:", ar: "إجمالي المصروفات:", fr: "Total des dépenses :", es: "Suma total de gastos:" })}</span>
                <span className="font-bold text-slate-700 font-mono">{formatCurrency(stats.totalPaidExpense + stats.totalPendingExpense)}</span>
              </p>
              <p className="flex justify-between border-t border-slate-50 pt-1.5 font-semibold text-slate-800 text-[11px] bg-blue-50/40 p-1 rounded">
                <span>{L({ en: "Grand Net Profit:", ar: "صافي الأرباح الكلي:", fr: "Bénéfice net global :", es: "Beneficio neto global:" })}</span>
                <span className="text-blue-700 font-mono">{formatCurrency((stats.totalPendingIncome + stats.totalPaidIncome) - (stats.totalPendingExpense + stats.totalPaidExpense))}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-100/50 rounded-lg p-4 text-[11px] text-blue-900 leading-relaxed space-y-1">
          <p className="font-bold">
            {L({ en: "Accounting Notice:", ar: "ملاحظات التدقيق المحاسبي:", fr: "Note comptable :", es: "Nota contable:" })}
          </p>
          <ul className="list-disc list-inside space-y-1 ms-2 text-slate-700">
            <li>
              {L({
                en: "Cash Basis Accuracy: Dashboard KPIs dynamically compute Actual Cash Balance (Paid) only. Pending/Cancelled items are isolated to avoid blending forecast funds with liquid cash.",
                ar: "دقة التدقيق النقدي: يتم احتساب الرصيد الفعلي بناءً على العمليات المسددة فقط، مع عزل العمليات المعلقة كإيرادات متوقعة منفصلة.",
                fr: "Précision de trésorerie : les KPI calculent uniquement le solde réel (Payé). Les éléments en attente sont isolés.",
                es: "Precisión de caja: los KPI calculan solo el saldo real (Pagado). Los pendientes se muestran por separado."
              })}
            </li>
            <li>
              {L({
                en: "Play Fit Operational Sync: Whenever subscriptions, branch memberships, or operational fees are recorded, totals automatically reflect across the General Dashboard and ledger.",
                ar: "التكامل التشغيلي: سداد الاشتراكات وعمليات الفروع تنعكس تلقائياً في لوحة التحكم العامة وميزان التدقيق.",
                fr: "Synchronisation Play Fit : les abonnements et opérations d'agence sont reflétés automatiquement dans le tableau général.",
                es: "Sincronización Play Fit: las suscripciones y operaciones de sedes se reflejan automáticamente en el panel general."
              })}
            </li>
          </ul>
        </div>
      </div>

      {/* 2. ALERTS SECTION */}
      {alerts.length > 0 && (
        <div className="space-y-3" id="dashboard-alerts-container">
          <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            {L({
              en: "System Notifications & Alerts",
              ar: "تنبيهات وإشعارات النظام",
              fr: "Notifications & Alertes Système",
              es: "Notificaciones y Alertas del Sistema"
            })}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="alerts-grid">
            {alerts.map((alert, idx) => (
              <div 
                key={idx}
                id={`alert-item-${idx}`}
                className={`p-4 rounded-xl border flex items-start gap-3 shadow-xs ${
                  alert.type === "red" 
                    ? "bg-rose-50/70 border-rose-100 text-rose-900" 
                    : alert.type === "yellow"
                    ? "bg-amber-50/70 border-amber-100 text-amber-900"
                    : "bg-emerald-50/70 border-emerald-100 text-emerald-900"
                }`}
              >
                {alert.type === "red" && <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />}
                {alert.type === "yellow" && <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />}
                {alert.type === "green" && <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
                <div className="space-y-1">
                  <p className="font-semibold text-sm leading-tight">{alert.title}</p>
                  <p className="text-xs leading-relaxed opacity-90">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. ADDITIONAL KPI CARDS ROW */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs" id="dashboard-kpis-panel">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Percent className="w-5 h-5 text-blue-600" />
          {L({
            en: "Core Performance Indicators (KPIs)",
            ar: "مؤشرات الأداء الرئيسية (KPIs)",
            fr: "Indicateurs Clés de Performance (KPI)",
            es: "Indicadores Clave de Rendimiento (KPI)"
          })}
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-5" id="kpi-grid">
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-total-income">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t("totalIncome")}</span>
            <p className="text-lg font-bold text-emerald-700 font-mono">{formatCurrency(stats.totalPaidIncome)}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-total-expense">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t("totalExpense")}</span>
            <p className="text-lg font-bold text-rose-600 font-mono">{formatCurrency(stats.totalPaidExpense)}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-profit-margin">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t("profitMargin")}</span>
            <p className="text-lg font-bold text-[#0B1F3A] font-mono">{stats.profitMargin.toFixed(1)}%</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-top-brand">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t("topBrand")}</span>
            <p className="text-sm font-bold text-blue-700 truncate" title={stats.topBrand}>{stats.topBrand}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-highest-income">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{L({ en: "Highest Income", ar: "أعلى إيراد", fr: "Revenu max", es: "Mayor ingreso" })}</span>
            <p className="text-base font-bold text-slate-700 font-mono">{formatCurrency(stats.highestIncome)}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-highest-expense">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{L({ en: "Highest Expense", ar: "أعلى مصروف", fr: "Dépense max", es: "Mayor gasto" })}</span>
            <p className="text-base font-bold text-slate-700 font-mono">{formatCurrency(stats.highestExpense)}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-monthly-profit">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{L({ en: "Monthly Profit", ar: "ربح الشهر", fr: "Profit mensuel", es: "Beneficio mensual" })}</span>
            <p className={`text-base font-bold font-mono ${stats.profitMonth >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
              {formatCurrency(stats.profitMonth)}
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-annual-profit">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{L({ en: "Annual Profit", ar: "الربح السنوي", fr: "Profit annuel", es: "Beneficio anual" })}</span>
            <p className={`text-base font-bold font-mono ${stats.profitYear >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
              {formatCurrency(stats.profitYear)}
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-avg-daily">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{L({ en: "Avg Daily Profit", ar: "متوسط الربح اليومي", fr: "Profit moy. / jour", es: "Promedio diario" })}</span>
            <p className="text-base font-bold text-slate-700 font-mono">{formatCurrency(Math.round(stats.avgDailyProfit))}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-avg-monthly">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{L({ en: "Avg Monthly Profit", ar: "متوسط الربح الشهري", fr: "Profit moy. / mois", es: "Promedio mensual" })}</span>
            <p className="text-base font-bold text-slate-700 font-mono">{formatCurrency(Math.round(stats.avgMonthlyProfit))}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-paid-debts">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{L({ en: "Paid Debts", ar: "الديون المسددة", fr: "Dettes payées", es: "Deudas pagadas" })}</span>
            <p className="text-base font-bold text-emerald-600 font-mono">{formatCurrency(stats.totalPaidDebts)}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100/50" id="kpi-remaining-debts">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{L({ en: "Remaining Debts", ar: "الديون المتبقية", fr: "Dettes restantes", es: "Deudas pendientes" })}</span>
            <p className="text-base font-bold text-amber-600 font-mono">{formatCurrency(stats.totalRemainingDebts)}</p>
          </div>
        </div>
      </div>

      {/* 4. CHARTS SECTION (GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8" id="dashboard-charts-grid">
        {/* Income vs Expense Trend (Line Chart) */}
        <div className="bg-white border border-slate-100 rounded-xl p-4 sm:p-6 shadow-xs flex flex-col" id="chart-panel-trend">
          <div className="mb-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-800">{L({ en: "Income vs Expense Trend", ar: "اتجاه الإيرادات مقابل المصروفات", fr: "Tendance Revenus vs Dépenses", es: "Tendencia Ingresos vs Gastos" })}</h3>
            <p className="text-xs text-slate-500">{L({ en: "Comparing historical monthly performance", ar: "مقارنة الأداء الشهري التاريخي", fr: "Comparaison des performances mensuelles", es: "Comparación del rendimiento mensual" })}</p>
          </div>
          <div className="h-64 sm:h-80 w-full flex-1" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip formatter={(value: any) => [formatCurrency(Number(value))]} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="Income" name={L({ en: "Income", ar: "الإيرادات", fr: "Revenus", es: "Ingresos" })} stroke="#2E7D32" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Expense" name={L({ en: "Expense", ar: "المصروفات", fr: "Dépenses", es: "Gastos" })} stroke="#D32F2F" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Profit" name={L({ en: "Profit", ar: "الأرباح", fr: "Bénéfice", es: "Beneficio" })} stroke="#1565C0" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Brand Net Profit Comparison (Bar Chart) */}
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs flex flex-col" id="chart-panel-brands">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-slate-800">{L({ en: "Brand Comparisons", ar: "مقارنة أداء البراندات", fr: "Comparaison des Marques", es: "Comparación de Marcas" })}</h3>
            <p className="text-xs text-slate-500">{L({ en: "Cumulative Income vs Net Profit generated by each brand", ar: "الإيرادات التراكمية مقابل صافي الربح لكل براند", fr: "Revenus cumulés vs bénéfice net par marque", es: "Ingresos acumulados vs beneficio neto por marca" })}</p>
          </div>
          <div className="h-80 w-full flex-1" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} angle={-15} textAnchor="end" height={50} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip formatter={(value: any) => [formatCurrency(Number(value))]} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Income" name={L({ en: "Income", ar: "الإيرادات", fr: "Revenus", es: "Ingresos" })} fill="#1565C0" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Profit" name={L({ en: "Profit", ar: "الأرباح", fr: "Bénéfice", es: "Beneficio" })} fill="#2E7D32" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Categories Distribution (Pie Chart) */}
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs flex flex-col" id="chart-panel-expense-categories">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-slate-800">{L({ en: "Expense Categories", ar: "تصنيفات المصروفات", fr: "Catégories de Dépenses", es: "Categorías de Gastos" })}</h3>
            <p className="text-xs text-slate-500">{L({ en: "Distribution of expenditures across accounts", ar: "توزيع النفقات على بنود الصرف", fr: "Répartition des dépenses par compte", es: "Distribución de gastos por cuenta" })}</p>
          </div>
          {expensePieData.length > 0 ? (
            <div className="h-80 w-full flex flex-col md:flex-row items-center justify-center gap-6 flex-1">
              <div className="h-56 w-56 flex-shrink-0" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expensePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {expensePieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 max-h-56 overflow-y-auto text-xs w-full">
                {expensePieData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-slate-600 truncate font-medium">{entry.name}:</span>
                    <span className="text-slate-900 font-bold font-mono">{formatCurrency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-slate-400 text-sm">
              {L({ en: "No expenses recorded yet.", ar: "لم يتم تسجيل مصروفات بعد.", fr: "Aucune dépense enregistrée.", es: "No hay gastos registrados aún." })}
            </div>
          )}
        </div>

        {/* Income Categories Distribution (Pie Chart) */}
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs flex flex-col" id="chart-panel-income-categories">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-slate-800">{L({ en: "Income Categories", ar: "تصنيفات الإيرادات", fr: "Catégories de Revenus", es: "Categorías de Ingresos" })}</h3>
            <p className="text-xs text-slate-500">{L({ en: "Sources of standard revenues generated", ar: "مصادر الإيرادات التشغيلية المسجلة", fr: "Sources des revenus générés", es: "Fuentes de ingresos generados" })}</p>
          </div>
          {incomePieData.length > 0 ? (
            <div className="h-80 w-full flex flex-col md:flex-row items-center justify-center gap-6 flex-1">
              <div className="h-56 w-56 flex-shrink-0" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incomePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {incomePieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[(index + 3) % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 max-h-56 overflow-y-auto text-xs w-full">
                {incomePieData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[(index + 3) % COLORS.length] }} />
                    <span className="text-slate-600 truncate font-medium">{entry.name}:</span>
                    <span className="text-slate-900 font-bold font-mono">{formatCurrency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-slate-400 text-sm">
              {L({ en: "No income recorded yet.", ar: "لم يتم تسجيل إيرادات بعد.", fr: "Aucun revenu enregistré.", es: "No hay ingresos registrados aún." })}
            </div>
          )}
        </div>

        {/* Branch Revenue Distribution (Pie Chart with Recharts) */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col lg:col-span-2" id="chart-panel-branch-revenue">
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                  <PieIcon className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-black text-slate-800">
                  {L({
                    en: "Branch Revenue Share",
                    ar: "توزيع الإيرادات حسب كل فرع",
                    fr: "Répartition des revenus par agence",
                    es: "Distribución de ingresos por sede"
                  })}
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                {L({
                  en: "Interactive donut chart showing each branch's share of total revenue • Click any slice to inspect details and filter the dashboard.",
                  ar: "رسم بياني دائري تفاعلي يوضح حصة كل فرع من إجمالي الإيرادات • اضغط على أي شريحة للانتقال لتفاصيل هذا الفرع وتصفية الداشبورد.",
                  fr: "Graphique interactif indiquant la part de chaque agence • Cliquez sur une tranche pour filtrer le tableau.",
                  es: "Gráfico circular interactivo con la cuota de cada sede • Haga clic en cualquier segmento para filtrar el panel."
                })}
              </p>
            </div>

            {dashboardBranchFilter !== "All" && (
              <button
                type="button"
                onClick={() => {
                  setDashboardBranchFilter("All");
                  setSelectedBranchDetail(null);
                  triggerSuccess(L({
                    en: "Dashboard view reset to all branches",
                    ar: "تم إعادة ضبط عرض الداش بورد للجميع",
                    fr: "Vue réinitialisée sur toutes les agences",
                    es: "Vista restablecida a todas las sedes"
                  }));
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer self-start sm:self-auto flex items-center gap-1.5"
              >
                <span>{L({ en: "Reset View (Show All)", ar: "إعادة ضبط العرض (عرض الكل)", fr: "Réinitialiser (Tout afficher)", es: "Restablecer vista (Todo)" })}</span>
              </button>
            )}
          </div>

          {branchRevenuePieData.length > 0 ? (
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8 flex-1 pt-2">
              {/* Pie Chart Canvas */}
              <div className="h-72 w-full lg:w-1/2 flex items-center justify-center relative" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={branchRevenuePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                      onClick={(entry: any) => {
                        if (entry && entry.id) {
                          setDashboardBranchFilter(entry.id);
                          setSelectedBranchDetail(entry);
                          triggerSuccess(`${L({ en: "Dashboard filtered to:", ar: "تم تصفية الداش بورد لـ:", fr: "Tableau filtré sur :", es: "Panel filtrado a:" })} ${entry.name}`);
                        }
                      }}
                      className="cursor-pointer transition-all outline-hidden"
                    >
                      {branchRevenuePieData.map((entry, index) => {
                        const isSelected = dashboardBranchFilter === entry.id;
                        return (
                          <Cell 
                            key={`branch-cell-${index}`} 
                            fill={BRANCH_COLORS[index % BRANCH_COLORS.length]}
                            stroke={isSelected ? "#0B1F3A" : "#ffffff"}
                            strokeWidth={isSelected ? 3 : 1}
                            className="cursor-pointer hover:opacity-85 transition-opacity"
                          />
                        );
                      })}
                    </Pie>
                    <Tooltip 
                      formatter={(val: any) => {
                        const pct = totalBranchRevenue > 0 ? Math.round((Number(val) / totalBranchRevenue) * 100) : 0;
                        return [`${formatCurrency(Number(val))} (${pct}%)`, L({ en: "Total Revenue", ar: "إجمالي الإيراد", fr: "Revenu total", es: "Ingreso total" })];
                      }}
                      contentStyle={{ borderRadius: "14px", border: "1px solid #e2e8f0", boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)", fontWeight: "bold" }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center Label in Donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center" dir={dir}>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("totalRevenue")}</span>
                  <span className="text-base font-black text-slate-900 font-mono">{formatCurrency(totalBranchRevenue)}</span>
                  <span className="text-[10px] text-emerald-600 font-semibold">
                    {formatNumber(branchRevenuePieData.length)} {L({ en: "channels / branches", ar: "منافذ / فروع", fr: "canaux / agences", es: "canales / sedes" })}
                  </span>
                </div>
              </div>

              {/* Clickable Branch Slice Badges & Drill-down Details */}
              <div className="w-full lg:w-1/2 space-y-3">
                <span className="text-xs font-bold text-slate-600 block mb-2">
                  {L({
                    en: "Branches & Relative Share (Click a branch to filter dashboard):",
                    ar: "قائمة الفروع والحصص النسبية (اضغط على الفرع لتصفية الداشبورد):",
                    fr: "Agences et parts relatives (Cliquez sur une agence pour filtrer) :",
                    es: "Sedes y cuota relativa (Haga clic en una sede para filtrar):"
                  })}
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pe-1">
                  {branchRevenuePieData.map((branch, idx) => {
                    const isSelected = dashboardBranchFilter === branch.id;
                    const pct = totalBranchRevenue > 0 ? Math.round((branch.value / totalBranchRevenue) * 100) : 0;
                    return (
                      <div
                        key={branch.id}
                        onClick={() => {
                          setDashboardBranchFilter(branch.id);
                          setSelectedBranchDetail(branch);
                          triggerSuccess(`${L({ en: "Dashboard filtered to:", ar: "تم تصفية الداش بورد لـ:", fr: "Tableau filtré sur :", es: "Panel filtrado a:" })} ${branch.name}`);
                        }}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? "bg-emerald-50/90 border-emerald-500 shadow-sm ring-2 ring-emerald-500/20"
                            : "bg-slate-50/70 border-slate-200/70 hover:bg-white hover:border-slate-300 hover:shadow-xs"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 truncate">
                            <span 
                              className="w-3.5 h-3.5 rounded-full shrink-0 shadow-2xs" 
                              style={{ backgroundColor: BRANCH_COLORS[idx % BRANCH_COLORS.length] }} 
                            />
                            <span className="font-black text-xs text-slate-900 truncate">
                              {branch.name}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-white text-slate-700 border border-slate-200 shrink-0 font-mono">
                            {pct}%
                          </span>
                        </div>

                        <div className="mt-2 pt-2 border-t border-slate-200/50 flex items-center justify-between text-xs">
                          <span className="text-[11px] text-slate-500">
                            {branch.id === "general"
                              ? L({ en: "General income", ar: "إيراد عام", fr: "Revenu général", es: "Ingreso general" })
                              : `${formatNumber(branch.subCount)} ${L({ en: "members", ar: "مشترك", fr: "abonnés", es: "socios" })}`}
                          </span>
                          <span className="font-black text-emerald-700 font-mono">
                            {formatCurrency(branch.value)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {L({
                        en: "Click any slice or card to filter the entire dashboard immediately",
                        ar: "الضغط على أي شريحة أو كرت يفرز كامل الداشبورد فوراً",
                        fr: "Cliquez sur une carte pour filtrer instantanément le tableau",
                        es: "Haga clic en cualquier tarjeta para filtrar el panel al instante"
                      })}
                    </span>
                  </span>
                  {selectedBranchDetail && (
                    <button
                      type="button"
                      onClick={() => setSelectedBranchDetail(null)}
                      className="text-indigo-600 hover:text-indigo-800 font-bold underline cursor-pointer"
                    >
                      {L({ en: "Hide Branch Card", ar: "إخفاء بطاقة الفرع", fr: "Masquer la fiche", es: "Ocultar tarjeta" })}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-black text-slate-800">
                  {L({
                    en: "Awaiting branch-linked revenue or subscriptions",
                    ar: "بانتظار تسجيل إيرادات أو اشتراكات مربوطة بالفروع",
                    fr: "En attente de revenus ou d'abonnements liés aux agences",
                    es: "En espera de ingresos o suscripciones vinculados a sedes"
                  })}
                </h4>
                <p className="text-xs text-slate-500 max-w-md">
                  {L({
                    en: "Once athlete subscriptions or branch-linked transactions are added, the interactive distribution chart renders automatically.",
                    ar: "بمجرد إضافة اشتراكات لاعبين أو معاملات مالية مربوطة بالفروع، سيتم رسم المخطط الدائري تلقائياً وتحديد حصة كل فرع بدقة.",
                    fr: "Dès l'ajout d'abonnements ou de transactions liées aux agences, le graphique s'affichera automatiquement.",
                    es: "Al registrar suscripciones o movimientos vinculados a sedes, el gráfico se generará automáticamente."
                  })}
                </p>
              </div>
              {onNavigateToDept && (
                <button
                  type="button"
                  onClick={() => onNavigateToDept("PlayFitSubscribers")}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Users className="w-4 h-4" />
                  <span>{L({ en: "Register First Athlete Subscription", ar: "تسجيل أول اشتراك للاعب", fr: "Enregistrer le premier abonnement", es: "Registrar primera suscripción" })}</span>
                </button>
              )}
            </div>
          )}

          {/* Drill-down Branch Detail Drawer / Card when a slice is clicked */}
          {selectedBranchDetail && (
            <div className="mt-5 pt-4 border-t border-slate-100 animate-in fade-in slide-in-from-top-2">
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-black text-white">{selectedBranchDetail.name}</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {selectedBranchDetail.city}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        {selectedBranchDetail.address
                          ? `${L({ en: "Address:", ar: "العنوان:", fr: "Adresse :", es: "Dirección:" })} ${selectedBranchDetail.address}`
                          : L({ en: "Dashboard KPIs are filtered to this branch", ar: "تم تصفية لوحة التحكم والمؤشرات بناءً على هذا الفرع", fr: "Indicateurs filtrés sur cette agence", es: "Indicadores filtrados a esta sede" })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {onNavigateToDept && selectedBranchDetail.id !== "general" && (
                      <button
                        type="button"
                        onClick={() => onNavigateToDept("PlayFitSubscribers")}
                        className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{L({ en: "Manage Branch Members", ar: "إدارة مشتركي الفرع", fr: "Gérer les membres", es: "Gestionar socios" })}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedBranchDetail(null)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      {L({ en: "Close Details", ar: "إغلاق التفاصيل", fr: "Fermer", es: "Cerrar detalles" })}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-center font-mono">
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block font-sans">{t("totalRevenue")}</span>
                    <span className="text-sm font-black text-emerald-400">{formatCurrency(selectedBranchDetail.value)}</span>
                  </div>
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block font-sans">{L({ en: "Operating Expenses", ar: "المصروفات التشغيلية", fr: "Dépenses d'exploitation", es: "Gastos operativos" })}</span>
                    <span className="text-sm font-black text-rose-400">{formatCurrency(selectedBranchDetail.brExpense)}</span>
                  </div>
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block font-sans">{L({ en: "Branch Net Profit", ar: "صافي أرباح الفرع", fr: "Bénéfice net agence", es: "Beneficio neto sede" })}</span>
                    <span className={`text-sm font-black ${selectedBranchDetail.brNet >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {formatCurrency(selectedBranchDetail.brNet)}
                    </span>
                  </div>
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block font-sans">{L({ en: "Athletes & Members", ar: "الأعضاء واللاعبين", fr: "Membres & Athlètes", es: "Socios y Atletas" })}</span>
                    <span className="text-sm font-black text-white">
                      {formatNumber(selectedBranchDetail.subCount)}{" "}
                      <span className="text-[10px] text-slate-400 font-sans">({formatNumber(selectedBranchDetail.activeCount)} {L({ en: "active", ar: "نشط", fr: "actifs", es: "activos" })})</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. TARGETS & GOALS PROGRESS BAR CARD */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs" id="dashboard-targets-goals">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 flex-wrap">
              <span>{L({ en: "Monthly Targets & Performance Goals", ar: "الأهداف الشهرية ومؤشرات الأداء", fr: "Objectifs Mensuels & Performance", es: "Objetivos Mensuales y Rendimiento" })}</span>
              {isExpenseLimitExceeded && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold text-rose-700 bg-rose-100 border border-rose-200 rounded-full animate-pulse">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  {L({ en: "Warning: Expense Limit Exceeded", ar: "تنبيه: تجاوز سقف المصروفات", fr: "Alerte : plafond dépassé", es: "Alerta: límite superado" })}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500">
              {L({
                en: "Review current progress against setup monthly financial thresholds",
                ar: "مراجعة الأداء الحالي مقارنة بالحدود والأهداف المالية الشهرية",
                fr: "Suivi de la progression face aux seuils financiers mensuels",
                es: "Revisar el progreso actual frente a los umbrales financieros mensuales"
              })}
            </p>
          </div>
          {onUpdateTargets && (
            <button
              type="button"
              onClick={handleOpenTargetModal}
              id="btn-configure-monthly-targets"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer shadow-xs shrink-0"
            >
              <Sliders className="w-3.5 h-3.5 text-slate-500" />
              <span>{L({ en: "Configure Thresholds", ar: "ضبط الحدود والأهداف", fr: "Configurer les seuils", es: "Configurar umbrales" })}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="targets-progress-row">
          {/* Monthly Income Goal */}
          <div className="space-y-3" id="target-income-container">
            <div className="flex justify-between items-end">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{L({ en: "Monthly Income Goal", ar: "هدف الإيرادات الشهري", fr: "Objectif de revenu mensuel", es: "Meta mensual de ingresos" })}</span>
                <p className="text-lg font-bold text-slate-900 font-mono">
                  {formatCurrency(stats.profitMonth > 0 ? stats.profitMonth : 0)} / <span className="text-slate-400 font-normal">{formatCurrency(targets.monthlyIncomeGoal)}</span>
                </p>
              </div>
              <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{incomeTargetPct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${incomeTargetPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {L({ en: "Tracked monthly profit relative to income objective", ar: "تتبع الأرباح الشهرية مقارنة بهدف الدخل المحدد", fr: "Bénéfice mensuel suivi par rapport à l'objectif", es: "Beneficio mensual seguido frente al objetivo de ingresos" })}
            </p>
          </div>

          {/* Monthly Expense Limit */}
          <div 
            className={`space-y-3 p-3.5 rounded-xl transition-all ${
              isExpenseLimitExceeded 
                ? "bg-rose-50/90 border-2 border-rose-300 ring-2 ring-rose-200" 
                : expenseTargetPct > 90
                ? "bg-amber-50/50 border border-amber-200"
                : "border border-transparent"
            }`} 
            id="target-expense-container"
          >
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{L({ en: "Monthly Expense Limit", ar: "سقف المصروفات الشهري", fr: "Plafond de dépenses mensuel", es: "Límite mensual de gastos" })}</span>
                  {isExpenseLimitExceeded && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-black text-white bg-rose-600 rounded-md uppercase tracking-wider animate-pulse shadow-xs">
                      <AlertTriangle className="w-3 h-3" />
                      {L({ en: "Limit Exceeded", ar: "تم تجاوز السقف", fr: "Plafond dépassé", es: "Límite superado" })}
                    </span>
                  )}
                </div>
                <p className="text-lg font-bold text-slate-900 font-mono">
                  {formatCurrency(monthlyExpenseTotal)} / <span className="text-slate-400 font-normal">{formatCurrency(targets.monthlyExpenseLimit)}</span>
                </p>
              </div>
              <span className={`text-sm font-black px-2.5 py-0.5 rounded-full ${
                isExpenseLimitExceeded 
                  ? "text-white bg-rose-600 shadow-xs" 
                  : expenseTargetPct > 90
                  ? "text-rose-600 bg-rose-50 border border-rose-200"
                  : "text-amber-600 bg-amber-50 border border-amber-200"
              }`}>
                {expenseTargetPct}%
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  isExpenseLimitExceeded 
                    ? 'bg-rose-600' 
                    : expenseTargetPct > 90
                    ? 'bg-rose-500'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(expenseTargetPct, 100)}%` }}
              />
            </div>
            {isExpenseLimitExceeded ? (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-700">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                <span>
                  {L({
                    en: `Exceeded by ${formatCurrency(monthlyExpenseTotal - targets.monthlyExpenseLimit)} (Over Budget)`,
                    ar: `تجاوز الميزانية بمقدار ${formatCurrency(monthlyExpenseTotal - targets.monthlyExpenseLimit)}`,
                    fr: `Dépassé de ${formatCurrency(monthlyExpenseTotal - targets.monthlyExpenseLimit)} (Hors budget)`,
                    es: `Excedido por ${formatCurrency(monthlyExpenseTotal - targets.monthlyExpenseLimit)} (Fuera de presupuesto)`
                  })}
                </span>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500">
                {L({ en: "Strict limit to maintain profit margin objectives", ar: "حد أقصى صارم للحفاظ على هامش الربحية المستهدف", fr: "Limite stricte pour préserver la marge bénéficiaire", es: "Límite estricto para mantener los objetivos de margen" })}
              </p>
            )}
          </div>

          {/* Monthly Profit Goal */}
          <div className="space-y-3" id="target-profit-container">
            <div className="flex justify-between items-end">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{L({ en: "Monthly Profit Goal", ar: "هدف الأرباح الصافية", fr: "Objectif de profit mensuel", es: "Meta de beneficio mensual" })}</span>
                <p className="text-lg font-bold text-slate-900 font-mono">
                  {formatCurrency(stats.profitMonth > 0 ? stats.profitMonth : 0)} / <span className="text-slate-400 font-normal">{formatCurrency(targets.monthlyProfitGoal)}</span>
                </p>
              </div>
              <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{profitTargetPct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#1565C0] h-full rounded-full transition-all duration-500"
                style={{ width: `${profitTargetPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {L({ en: "Main business health milestone parameter", ar: "المؤشر الرئيسي لصحة واستقرار الأداء التشغيلي", fr: "Indicateur clé de la santé financière", es: "Parámetro principal de salud financiera" })}
            </p>
          </div>
        </div>
      </div>

      {/* 6. PLAY FIT SYSTEM SECURITY & CREDENTIALS MANAGER */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-xs mt-8 relative" id="dashboard-security-hub">
        {/* Custom Notifications / Toasts inside the card */}
        {successToast && (
          <div className="absolute top-4 end-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-sm z-10 animate-bounce">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{successToast}</span>
          </div>
        )}
        {errorToast && (
          <div className="absolute top-4 end-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-sm z-10 animate-pulse">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>{errorToast}</span>
          </div>
        )}

        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-slate-900">
                {L({
                  en: "System Security & Department Access Control",
                  ar: "إدارة أمان النظام وصلاحيات الأقسام",
                  fr: "Sécurité Système & Contrôle d'Accès",
                  es: "Seguridad del Sistema y Control de Acceso"
                })}
              </h3>
            </div>
            <p className="text-xs text-slate-500 ms-11">
              {L({
                en: "Assign independent usernames and passwords for each department with instant lock control and Master Admin access.",
                ar: "تحديد اسم مستخدم وكلمة مرور مستقلة لكل قسم على حدة مع إمكانية تعديلها أو قفلها في أي وقت، بالإضافة لحساب المشرف العام.",
                fr: "Définissez des identifiants indépendants pour chaque département avec verrouillage instantané et accès Admin principal.",
                es: "Asigne credenciales independientes a cada departamento con bloqueo instantáneo y acceso de Administrador Principal."
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onNavigateToDept && (
              <button
                type="button"
                onClick={() => onNavigateToDept("DiagnosticAudit")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-all cursor-pointer shadow-xs"
                title={L({
                  en: "Inspect and compare local state with Cloud Firestore database",
                  ar: "فحص ومقارنة الحالة المحلية مع قاعدة بيانات فايربيس السحابية",
                  fr: "Inspecter et comparer l'état local avec la base Cloud Firestore",
                  es: "Inspeccionar y comparar el estado local con la base de datos Cloud Firestore"
                })}
              >
                <Activity className="w-3.5 h-3.5 text-blue-600" />
                <span>{t("tabDiagnosticAudit")}</span>
              </button>
            )}

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {L({
                en: "Access & Security Active",
                ar: "نظام الصلاحيات والأمان مفعل",
                fr: "Système de sécurité actif",
                es: "Seguridad y permisos activos"
              })}
            </span>
          </div>
        </div>

        {/* 1. INDIVIDUAL DEPARTMENT CREDENTIALS & PASSWORDS GRID */}
        <div className="space-y-4 mb-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div>
              <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Key className="w-4 h-4 text-emerald-600" />
                <span>{L({ en: "Department Credentials & Passwords", ar: "بيانات دخول وكلمات مرور أقسام النظام", fr: "Identifiants & Mots de passe des Départements", es: "Credenciales y Contraseñas de Departamentos" })}</span>
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {L({
                  en: "Each division has its own login credentials. Update and save immediately or copy to share with staff.",
                  ar: "لكل قسم في النظام يوزر وباسورد مستقل. يمكنك تعديل أي حساب وحفظه فوراً أو نسخه لإرساله للموظفين.",
                  fr: "Chaque division dispose de ses propres identifiants. Modifiez ou copiez-les instantanément pour l'équipe.",
                  es: "Cada división tiene sus credenciales propias. Actualice y guarde al instante o cópielas para su equipo."
                })}
              </p>
            </div>
            {onResetAllDepartmentLocks && (
              <button
                type="button"
                onClick={() => {
                  if (confirm(L({
                    en: "Restore default login credentials and passwords for all departments?",
                    ar: "هل تريد استعادة بيانات الدخول وكلمات المرور الافتراضية لكافة الأقسام؟",
                    fr: "Restaurer les identifiants par défaut pour tous les départements ?",
                    es: "¿Restaurar las credenciales predeterminadas para todos los departamentos?"
                  }))) {
                    onResetAllDepartmentLocks();
                    triggerSuccess(L({
                      en: "Default department credentials restored successfully",
                      ar: "تم استعادة بيانات الدخول الافتراضية لكافة الأقسام",
                      fr: "Identifiants par défaut restaurés avec succès",
                      es: "Credenciales predeterminadas restauradas con éxito"
                    }));
                  }
                }}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 shadow-2xs shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                <span>{L({ en: "Restore Defaults for All", ar: "استعادة الافتراضي لكافة الأقسام", fr: "Restaurer par défaut", es: "Restaurar valores iniciales" })}</span>
              </button>
            )}
          </div>

          {/* Grid of Departments */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {DEFAULT_DEPARTMENTS.map((dept) => {
              const currentLock = tabLocks[dept.key] || {
                username: dept.username,
                password: dept.password,
                enabled: dept.enabled,
                labelAr: dept.labelAr,
                labelEn: dept.labelEn
              };
              const isLocked = currentLock.enabled !== false;
              const userVal = deptUserInputs[dept.key] !== undefined ? deptUserInputs[dept.key] : currentLock.username;
              const passVal = deptPassInputs[dept.key] !== undefined ? deptPassInputs[dept.key] : currentLock.password;
              const isShowPass = !!deptShowPass[dept.key];
              const isCopied = copiedDeptKey === dept.key;
              const deptTitle = L({
                en: dept.labelEn,
                ar: dept.labelAr,
                fr: dept.labelFr || dept.labelEn,
                es: dept.labelEs || dept.labelEn
              });
              const deptDesc = L({
                en: dept.descriptionEn,
                ar: dept.descriptionAr,
                fr: dept.descriptionFr || dept.descriptionEn,
                es: dept.descriptionEs || dept.descriptionEn
              });

              const renderDeptIcon = (iconName: string) => {
                switch (iconName) {
                  case "Building": return <Building2 className="w-5 h-5 text-emerald-600" />;
                  case "Users": return <Users className="w-5 h-5 text-emerald-600" />;
                  case "Target": return <Target className="w-5 h-5 text-emerald-600" />;
                  case "Receipt": return <Receipt className="w-5 h-5 text-emerald-600" />;
                  case "FileText": return <FileText className="w-5 h-5 text-emerald-600" />;
                  case "Layers": return <Layers className="w-5 h-5 text-emerald-600" />;
                  case "Phone": return <Phone className="w-5 h-5 text-emerald-600" />;
                  case "Activity": return <Activity className="w-5 h-5 text-emerald-600" />;
                  default: return <Sparkles className="w-5 h-5 text-emerald-600" />;
                }
              };

              return (
                <div 
                  key={dept.key}
                  className={`bg-white rounded-2xl border transition-all p-5 flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md ${
                    isLocked ? "border-slate-200" : "border-slate-200/60 opacity-90"
                  }`}
                >
                  {/* Card Header */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                          {renderDeptIcon(dept.icon)}
                        </div>
                        <div>
                          <h5 className="font-black text-xs text-slate-900 leading-tight">
                            {deptTitle}
                          </h5>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {dept.key}
                          </span>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border shrink-0 ${
                        isLocked 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : "bg-slate-100 text-slate-500 border-slate-200"
                      }`}>
                        {isLocked
                          ? L({ en: "Password Protected", ar: "محمي بكلمة مرور", fr: "Protégé par mot de passe", es: "Protegido con clave" })
                          : L({ en: "Open Access", ar: "مفتوح للجميع", fr: "Accès ouvert", es: "Acceso libre" })}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 leading-relaxed min-h-[32px]">
                      {deptDesc}
                    </p>
                  </div>

                  {/* Form Inputs */}
                  <div className="space-y-2.5 bg-slate-50/70 p-3 rounded-xl border border-slate-200/60">
                    {/* Username Input */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-600 flex justify-between">
                        <span>{t("username")}</span>
                      </label>
                      <div className="relative">
                        <User className="absolute start-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={userVal}
                          onChange={(e) => {
                            setDeptUserInputs(prev => ({ ...prev, [dept.key]: e.target.value }));
                          }}
                          placeholder={t("username")}
                          className="w-full text-xs ps-8 pe-2 py-1.5 rounded-lg border border-slate-300 bg-white placeholder-slate-400 text-slate-800 font-bold focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    {/* Password Input */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-600 flex justify-between">
                        <span>{t("password")}</span>
                      </label>
                      <div className="relative">
                        <Key className="absolute start-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type={isShowPass ? "text" : "password"}
                          required
                          value={passVal}
                          onChange={(e) => {
                            setDeptPassInputs(prev => ({ ...prev, [dept.key]: e.target.value }));
                          }}
                          placeholder={t("password")}
                          className="w-full text-xs ps-8 pe-8 py-1.5 rounded-lg border border-slate-300 bg-white placeholder-slate-400 text-slate-800 font-bold font-mono focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setDeptShowPass(prev => ({ ...prev, [dept.key]: !prev[dept.key] }));
                          }}
                          className="absolute end-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {isShowPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Actions for this department */}
                  <div className="space-y-2 pt-1">
                    <div className="flex gap-2">
                      {/* Save Button */}
                      <button
                        type="button"
                        onClick={() => {
                          const u = (userVal || "").trim();
                          const p = (passVal || "").trim();
                          if (!u) {
                            triggerError(L({
                              en: "Username cannot be empty",
                              ar: "اسم المستخدم لا يمكن أن يكون فارغاً",
                              fr: "Le nom d'utilisateur ne peut pas être vide",
                              es: "El nombre de usuario no puede estar vacío"
                            }));
                            return;
                          }
                          if (!p) {
                            triggerError(L({
                              en: "Password cannot be empty",
                              ar: "كلمة المرور لا يمكن أن تكون فارغة",
                              fr: "Le mot de passe ne peut pas être vide",
                              es: "La contraseña no puede estar vacía"
                            }));
                            return;
                          }
                          if (onUpdateTabCredentials) {
                            onUpdateTabCredentials(dept.key, u, p);
                            triggerSuccess(L({
                              en: `Saved credentials for (${deptTitle})`,
                              ar: `تم حفظ وتحديث بيانات دخول قسم (${deptTitle}) بنجاح`,
                              fr: `Identifiants enregistrés pour (${deptTitle})`,
                              es: `Credenciales guardadas para (${deptTitle})`
                            }));
                          }
                        }}
                        className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>{L({ en: "Save Changes", ar: "حفظ التعديل", fr: "Enregistrer", es: "Guardar cambios" })}</span>
                      </button>

                      {/* Copy Login Info Button */}
                      <button
                        type="button"
                        onClick={() => {
                          const textToCopy = `📋 ${deptTitle} (Play Fit):\n${t("username")}: ${userVal}\n${t("password")}: ${passVal}`;
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(textToCopy);
                          }
                          setCopiedDeptKey(dept.key);
                          setTimeout(() => setCopiedDeptKey(null), 2500);
                          triggerSuccess(L({
                            en: `Copied credentials for (${deptTitle}) to clipboard`,
                            ar: `تم نسخ بيانات دخول (${deptTitle}) إلى الحافظة للمشاركة`,
                            fr: `Identifiants copiés pour (${deptTitle})`,
                            es: `Credenciales copiadas para (${deptTitle})`
                          }));
                        }}
                        className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 border cursor-pointer ${
                          isCopied 
                            ? "bg-emerald-100 text-emerald-800 border-emerald-300" 
                            : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                        }`}
                        title={L({
                          en: "Copy login info to share with staff",
                          ar: "نسخ بيانات الدخول لإرسالها للموظف",
                          fr: "Copier les identifiants pour les partager",
                          es: "Copiar credenciales para compartir"
                        })}
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? L({ en: "Copied", ar: "تم النسخ", fr: "Copié", es: "Copiado" }) : L({ en: "Copy", ar: "نسخ", fr: "Copier", es: "Copiar" })}</span>
                      </button>
                    </div>

                    {/* Toggle Lock Button */}
                    <button
                      type="button"
                      onClick={() => {
                        if (onToggleTabLock) {
                          onToggleTabLock(dept.key, !isLocked);
                          triggerSuccess(
                            !isLocked 
                              ? L({
                                  en: `Password lock enabled for (${deptTitle})`,
                                  ar: `تم تفعيل قفل الحماية لقسم (${deptTitle})`,
                                  fr: `Verrou activé pour (${deptTitle})`,
                                  es: `Bloqueo activado para (${deptTitle})`
                                })
                              : L({
                                  en: `Department (${deptTitle}) is now open without password`,
                                  ar: `تم فتح قسم (${deptTitle}) للجميع بدون كلمة مرور`,
                                  fr: `Département (${deptTitle}) ouvert sans mot de passe`,
                                  es: `Departamento (${deptTitle}) abierto sin contraseña`
                                })
                          );
                        }
                      }}
                      className={`w-full py-1.5 px-2.5 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                        isLocked 
                          ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200" 
                          : "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200"
                      }`}
                    >
                      {isLocked ? <Unlock className="w-3 h-3 text-amber-600" /> : <Lock className="w-3 h-3 text-emerald-600" />}
                      <span>
                        {isLocked
                          ? L({
                              en: "Unlock Department (Make open without password)",
                              ar: "إلغاء قفل القسم (جعله متاحاً بدون باسورد)",
                              fr: "Déverrouiller (Rendre accessible sans mot de passe)",
                              es: "Desbloquear departamento (Acceso sin clave)"
                            })
                          : L({
                              en: "Enable Password Lock",
                              ar: "تفعيل قفل الحماية بالباسورد",
                              fr: "Activer le verrouillage par mot de passe",
                              es: "Activar protección con contraseña"
                            })}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. MASTER ADMIN CREDENTIALS & SYSTEM-WIDE OVERRIDE */}
        <div className="pt-6 border-t border-slate-100">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Card: Change Master Admin Username & Password */}
            <div className="lg:col-span-7 bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <h4 className="text-sm font-bold text-slate-800">
                    {L({
                      en: "Master Admin Account Credentials",
                      ar: "بيانات حساب المشرف العام (Master Admin)",
                      fr: "Identifiants Administrateur Principal",
                      es: "Credenciales de Administrador Principal"
                    })}
                  </h4>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {L({ en: "Current Admin:", ar: "المشرف الحالي:", fr: "Admin actuel :", es: "Admin actual:" })}{" "}
                  <strong className="text-slate-800 font-bold">{systemAuth.username}</strong>
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                {L({
                  en: "The Master Admin account holds unrestricted privileges to access all divisions, bypass locks, and manage staff settings.",
                  ar: "حساب المشرف العام يملك صلاحيات عليا غير مقيدة للدخول لكافة الأقسام وتخطي أي قفل وتعديل بيانات الموظفين.",
                  fr: "Le compte Administrateur Principal dispose de privilèges complets pour accéder à tous les départements et contourner les verrous.",
                  es: "La cuenta de Administrador Principal tiene privilegios sin restricciones para acceder a todas las divisiones."
                })}
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const u = newSysUser.trim();
                  const p = newSysPass.trim();
                  if (!u) {
                    triggerError(L({
                      en: "Username cannot be empty",
                      ar: "اسم المستخدم لا يمكن أن يكون فارغاً",
                      fr: "Le nom d'utilisateur est requis",
                      es: "El nombre de usuario no puede estar vacío"
                    }));
                    return;
                  }
                  if (!p) {
                    triggerError(L({
                      en: "Please enter a new password",
                      ar: "يرجى إدخال كلمة المرور الجديدة",
                      fr: "Veuillez saisir un nouveau mot de passe",
                      es: "Ingrese una nueva contraseña"
                    }));
                    return;
                  }
                  if (p !== confirmSysPass.trim()) {
                    triggerError(L({
                      en: "New password and confirmation do not match",
                      ar: "كلمة المرور الجديدة وتأكيدها غير متطابقين",
                      fr: "Le mot de passe et sa confirmation ne correspondent pas",
                      es: "La contraseña y la confirmación no coinciden"
                    }));
                    return;
                  }
                  if (onUpdateSystemAuth) {
                    onUpdateSystemAuth(u, p);
                    triggerSuccess(L({
                      en: `Master Admin updated successfully! Username: ${u}`,
                      ar: `تم تحديث بيانات المشرف العام بنجاح! اسم المستخدم الجديد: ${u}`,
                      fr: `Admin principal mis à jour ! Identifiant : ${u}`,
                      es: `¡Administrador actualizado con éxito! Usuario: ${u}`
                    }));
                    setNewSysPass("");
                    setConfirmSysPass("");
                  }
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    {L({ en: "Master Admin Username", ar: "اسم مستخدم المشرف العام", fr: "Identifiant Admin Principal", es: "Usuario de Admin Principal" })}
                  </label>
                  <div className="relative">
                    <User className="absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={newSysUser}
                      onChange={(e) => setNewSysUser(e.target.value)}
                      placeholder="admin"
                      className="w-full text-xs ps-9 pe-3 py-2.5 rounded-xl border border-slate-300 bg-white placeholder-slate-400 text-slate-800 font-bold focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      {L({ en: "New Password", ar: "كلمة المرور الجديدة", fr: "Nouveau mot de passe", es: "Nueva contraseña" })}
                    </label>
                    <div className="relative">
                      <Key className="absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type={showSysPass ? "text" : "password"}
                        required
                        value={newSysPass}
                        onChange={(e) => setNewSysPass(e.target.value)}
                        placeholder={L({ en: "New password", ar: "كلمة المرور الجديدة", fr: "Nouveau mot de passe", es: "Nueva contraseña" })}
                        className="w-full text-xs ps-9 pe-9 py-2.5 rounded-xl border border-slate-300 bg-white placeholder-slate-400 text-slate-800 font-bold focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSysPass(!showSysPass)}
                        className="absolute end-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showSysPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      {L({ en: "Confirm Password", ar: "تأكيد كلمة المرور", fr: "Confirmer le mot de passe", es: "Confirmar contraseña" })}
                    </label>
                    <div className="relative">
                      <Key className="absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type={showSysPass ? "text" : "password"}
                        required
                        value={confirmSysPass}
                        onChange={(e) => setConfirmSysPass(e.target.value)}
                        placeholder={L({ en: "Re-enter password", ar: "أعد إدخال كلمة المرور", fr: "Ressaisir le mot de passe", es: "Vuelva a escribirla" })}
                        className="w-full text-xs ps-9 pe-3 py-2.5 rounded-xl border border-slate-300 bg-white placeholder-slate-400 text-slate-800 font-bold focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{L({ en: "Save & Update Master Admin", ar: "حفظ وتحديث بيانات المشرف العام", fr: "Enregistrer l'Admin Principal", es: "Guardar Admin Principal" })}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Quick Actions & Reset Master Credentials */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{L({ en: "Current Master Account Status", ar: "حالة الحساب الرئيسي الحالي", fr: "Statut du compte principal", es: "Estado de la cuenta principal" })}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {L({
                    en: "Credentials are synced securely to cloud and local storage to prevent accidental lockouts or session drops.",
                    ar: "يتم حفظ وتعميم بيانات الدخول سحابياً ومحلياً لضمان عدم فقدان الصلاحيات أو تسجيل الخروج المفاجئ.",
                    fr: "Les identifiants sont synchronisés en sécurité dans le cloud et en local pour éviter toute perte d'accès.",
                    es: "Las credenciales se sincronizan en la nube y localmente para evitar bloqueos accidentales."
                  })}
                </p>
                <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700 space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-sans">{t("username")}:</span>
                    <span className="font-bold text-emerald-400">{systemAuth.username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-sans">{t("password")}:</span>
                    <span className="font-bold text-slate-300">••••••••</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions & Reset Button */}
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-2.5">
                <h5 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>{L({ en: "Reset Forgotten Admin Account", ar: "إعادة ضبط حساب المشرف عند النسيان", fr: "Réinitialiser le compte admin oublié", es: "Restablecer cuenta admin olvidada" })}</span>
                </h5>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  {L({
                    en: "If you forget the Master Admin password, restore the default account (admin / 123) immediately with one click.",
                    ar: "في حال نسيان كلمة مرور المشرف العام، يمكنك استرجاع الحساب الافتراضي (admin / 123) فوراً بضغطة زر.",
                    fr: "En cas d'oubli du mot de passe principal, restaurez le compte par défaut (admin / 123) en un clic.",
                    es: "Si olvida la contraseña del administrador, restaure la cuenta predeterminada (admin / 123) con un clic."
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(L({
                      en: "Restore default Master Admin credentials (admin / 123)?",
                      ar: "هل تريد استعادة بيانات الدخول الافتراضية للمشرف العام (admin / 123)؟",
                      fr: "Restaurer les identifiants par défaut (admin / 123) ?",
                      es: "¿Restaurar las credenciales predeterminadas (admin / 123)?"
                    }))) {
                      if (onUpdateSystemAuth) {
                        onUpdateSystemAuth("admin", "123");
                        setNewSysUser("admin");
                        setNewSysPass("");
                        setConfirmSysPass("");
                        triggerSuccess(L({
                          en: "Master Admin credentials restored: admin / 123",
                          ar: "تم استرجاع بيانات المشرف العام الافتراضية: admin / 123",
                          fr: "Identifiants restaurés : admin / 123",
                          es: "Credenciales restauradas: admin / 123"
                        }));
                      }
                    }
                  }}
                  className="w-full py-2 px-3 bg-amber-200 hover:bg-amber-300 text-amber-950 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{L({ en: "Restore Default Admin (admin / 123)", ar: "استعادة دخول المشرف الافتراضي (admin / 123)", fr: "Restaurer Admin (admin / 123)", es: "Restaurar Admin (admin / 123)" })}</span>
                </button>
              </div>

              {/* Full Clean Slate / Purge Card */}
              <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 space-y-2.5">
                <h5 className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>{L({ en: "Clean Production Slate", ar: "تصفير وبدء العمل الفعلي (Clean Slate)", fr: "Remise à Zéro Production", es: "Reinicio Limpio de Producción" })}</span>
                </h5>
                <p className="text-[11px] text-rose-800 leading-relaxed">
                  {L({
                    en: "Purge all sample records, transactions, and test subscribers to start clean production while preserving login credentials.",
                    ar: "تفريغ كافة البيانات والمعاملات والمشتركين التجريبية للبدء في تشغيل النظام الفعلي من الصفر، مع الاحتفاظ ببيانات الدخول.",
                    fr: "Purger toutes les données d'essai pour démarrer en production tout en conservant les identifiants.",
                    es: "Purgar los datos de prueba para iniciar producción limpia conservando las credenciales."
                  })}
                </p>
                <button
                  type="button"
                  onClick={handlePurgeClick}
                  className="w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{L({ en: "Wipe All Data & Start Clean", ar: "تفريغ كافة البيانات للبدء من الصفر", fr: "Tout effacer et démarrer", es: "Borrar todo e iniciar limpio" })}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: REQUIRE MASTER ADMIN PASSWORD FOR YELLOW RESET */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-fade-in" id="reset-modal-container">
          <div className="bg-white rounded-2xl border border-slate-100 max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl" id="reset-modal" dir={dir}>
            <div className="bg-yellow-500 p-5 text-slate-950 text-start flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-slate-950" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  {L({ en: "Confirm Master Admin Identity to Reset", ar: "تأكيد هوية المشرف العام لإعادة الضبط", fr: "Confirmer l'identité Admin pour réinitialiser", es: "Confirmar identidad Admin para restablecer" })}
                </h3>
              </div>
              <button 
                onClick={() => setShowResetConfirm(false)}
                className="text-slate-950 hover:text-slate-800 font-bold text-base cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleConfirmResetWithCredentials} className="p-6 space-y-4 text-start">
              <p className="text-xs text-slate-600 leading-relaxed">
                {L({
                  en: "Performing a reset will unlock all departments and clear all custom passwords. This protected action requires Master Admin credentials.",
                  ar: "سيؤدي إعادة الضبط إلى فتح كافة الأقسام ومسح كلمات المرور المخصصة. تتطلب هذه العملية بيانات المشرف العام.",
                  fr: "La réinitialisation déverrouillera tous les départements et effacera les mots de passe personnalisés. Identifiants Admin requis.",
                  es: "El restablecimiento desbloqueará todos los departamentos y borrará las contraseñas personalizadas. Requiere credenciales de Admin."
                })}
              </p>
              {resetError && (
                <div className="p-2 bg-rose-50 border border-rose-100 rounded-lg text-[11px] text-rose-700 font-bold">
                  {resetError}
                </div>
              )}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 block text-start">
                  {L({ en: "Master Admin Username", ar: "اسم مستخدم المشرف العام", fr: "Identifiant Admin Principal", es: "Usuario Admin Principal" })}
                </label>
                <input 
                  type="text"
                  required
                  placeholder={systemAuth.username || "admin"}
                  value={resetUsername}
                  onChange={(e) => setResetUsername(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-yellow-500 text-slate-800 font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 block text-start">
                  {L({ en: "Master Admin Password", ar: "كلمة مرور المشرف العام", fr: "Mot de passe Admin Principal", es: "Contraseña Admin Principal" })}
                </label>
                <input 
                  type="password"
                  required
                  placeholder="••••••••"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-yellow-500 text-slate-800 font-semibold"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="w-1/2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs py-2 rounded-lg font-bold transition-all cursor-pointer"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-yellow-500 hover:bg-yellow-600 text-slate-950 text-xs py-2 rounded-lg font-black transition-all flex items-center justify-center gap-1 shadow-sm cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-950" />
                  <span>{L({ en: "Confirm & Reset", ar: "تأكيد وإعادة الضبط", fr: "Confirmer & Réinitialiser", es: "Confirmar y restablecer" })}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REQUIRE MASTER ADMIN PASSWORD FOR RED TOTAL PURGE */}
      {showPurgeConfirm && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-fade-in" id="purge-modal-container">
          <div className="bg-white rounded-2xl border border-slate-100 max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl" id="purge-modal" dir={dir}>
            <div className="bg-rose-600 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-white" />
                <h3 className="font-extrabold text-sm text-white">
                  {L({
                    en: "Confirm Authorization for Full Production Wipe",
                    ar: "تأكيد تفريغ البيانات وبدء التشغيل الفعلي",
                    fr: "Confirmer la purge complète de production",
                    es: "Confirmar autorización para borrado completo"
                  })}
                </h3>
              </div>
              <button 
                onClick={() => setShowPurgeConfirm(false)}
                className="text-white hover:text-slate-200 font-bold text-base cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleConfirmPurge} className="p-6 space-y-4">
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 space-y-2 leading-relaxed">
                <p className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 animate-bounce" />
                  <span>
                    {L({
                      en: "CRITICAL SECURITY WARNING!",
                      ar: "تنبيه أمني هام!",
                      fr: "AVERTISSEMENT DE SÉCURITÉ CRITIQUE !",
                      es: "¡ADVERTENCIA DE SEGURIDAD CRÍTICA!"
                    })}
                  </span>
                </p>
                <p>
                  {L({
                    en: "You are about to permanently purge all sample database records (transactions, debts, subscribers, deals, and reports) for a clean production start.",
                    ar: "أنت على وشك مسح وتفريغ كافة البيانات التجريبية (المعاملات المالية، المشتركين، الديون، الصفقات، والتقارير) للبدء في التشغيل الفعلي من الصفر.",
                    fr: "Vous êtes sur le point de purger définitivement toutes les données d'essai (transactions, dettes, abonnés, contrats et rapports).",
                    es: "Está a punto de purgar permanentemente todos los registros de prueba (movimientos, deudas, socios, acuerdos e informes)."
                  })}
                </p>
                <p className="font-extrabold text-rose-900">
                  {L({
                    en: "Your admin account and department passwords will be safely preserved.",
                    ar: "سيتم الاحتفاظ بحسابك الإداري وكلمات مرور الأقسام بالكامل.",
                    fr: "Votre compte administrateur et les mots de passe des départements seront conservés.",
                    es: "Su cuenta de administrador y las contraseñas de departamentos se conservarán."
                  })}
                </p>
              </div>
              {purgeError && (
                <div className="p-2 bg-rose-100 border border-rose-200 rounded-lg text-[11px] text-rose-700 font-bold">
                  {purgeError}
                </div>
              )}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 block">
                  {L({ en: "Master Admin Username", ar: "اسم مستخدم المشرف العام", fr: "Identifiant Admin Principal", es: "Usuario Admin Principal" })}
                </label>
                <input 
                  type="text"
                  required
                  placeholder={systemAuth.username || "admin"}
                  value={purgeUsername}
                  onChange={(e) => setPurgeUsername(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-rose-500 text-slate-800 font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 block">
                  {L({ en: "Master Admin Password", ar: "كلمة مرور المشرف العام", fr: "Mot de passe Admin Principal", es: "Contraseña Admin Principal" })}
                </label>
                <input 
                  type="password"
                  required
                  placeholder="••••••••"
                  value={purgePassword}
                  onChange={(e) => setPurgePassword(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-rose-500 text-slate-800 font-semibold font-mono"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPurgeConfirm(false)}
                  className="w-1/2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs py-2 rounded-lg font-bold transition-all cursor-pointer"
                  disabled={isPurging}
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs py-2 rounded-lg font-black transition-all flex items-center justify-center gap-1 shadow-sm cursor-pointer disabled:opacity-50"
                  disabled={isPurging}
                >
                  {isPurging ? (
                    <RefreshCw className="w-3.5 h-3.5 text-white animate-spin" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5 text-white" />
                  )}
                  <span>
                    {isPurging
                      ? L({ en: "Wiping Data...", ar: "جاري المسح والتصفير...", fr: "Suppression...", es: "Borrando datos..." })
                      : L({ en: "Authorize & Wipe", ar: "تأكيد ومسح البيانات", fr: "Autoriser & Purger", es: "Autorizar y borrar" })}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIGURE TARGETS AND EXPENSE LIMIT THRESHOLD */}
      {showTargetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in" id="modal-targets-threshold">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain p-4 sm:p-6 shadow-2xl border border-slate-100 space-y-5" dir={dir}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {L({ en: "Monthly Targets & Thresholds", ar: "الأهداف والحدود الشهرية", fr: "Objectifs & Seuils Mensuels", es: "Objetivos y Umbrales Mensuales" })}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {L({ en: "Configure financial goals and expense ceilings", ar: "ضبط الأهداف المالية وسقف المصروفات", fr: "Configurer les objectifs et plafonds", es: "Configurar metas y techos de gasto" })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTargetModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1 rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveTargets} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {L({ en: "Monthly Expense Limit", ar: "سقف المصروفات الشهري", fr: "Plafond mensuel des dépenses", es: "Límite mensual de gastos" })} ({t("currency")})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={targetExpenseInput}
                    onChange={e => setTargetExpenseInput(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono font-bold focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
                    placeholder="120000"
                    required
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {L({
                    en: "A warning alert triggers automatically in the Dashboard when monthly expenses exceed this target.",
                    ar: "يتم إطلاق تنبيه تحذيري تلقائياً عند تجاوز مصروفات الشهر لهذا السقف.",
                    fr: "Une alerte s'affiche automatiquement si les dépenses mensuelles dépassent ce seuil.",
                    es: "Se activa una alerta automática cuando los gastos mensuales superan este objetivo."
                  })}
                </p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {L({ en: "Monthly Income Goal", ar: "هدف الإيرادات الشهري", fr: "Objectif de revenu mensuel", es: "Meta mensual de ingresos" })} ({t("currency")})
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={targetIncomeInput}
                  onChange={e => setTargetIncomeInput(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  placeholder="300000"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {L({ en: "Monthly Profit Goal", ar: "هدف الأرباح الصافية", fr: "Objectif de profit mensuel", es: "Meta de beneficio mensual" })} ({t("currency")})
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={targetProfitInput}
                  onChange={e => setTargetProfitInput(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  placeholder="180000"
                  required
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowTargetModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  {L({ en: "Save Targets", ar: "حفظ الأهداف", fr: "Enregistrer les objectifs", es: "Guardar objetivos" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
