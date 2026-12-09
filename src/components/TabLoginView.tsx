import React, { useState } from "react";
import { 
  ShieldAlert, 
  Lock, 
  User, 
  Key, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  Sparkles, 
  Building, 
  Users, 
  Target, 
  Receipt, 
  FileText, 
  Layers, 
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Phone,
  Activity
} from "lucide-react";
import { Employee } from "./EnterpriseView";
import { useLanguage } from "../i18n";
import { DEFAULT_DEPARTMENTS } from "../types";

interface TabLoginViewProps {
  tabKey: string;
  tabLabelAr: string;
  tabLabelEn: string;
  tabLabelFr?: string;
  tabLabelEs?: string;
  requiredUser?: string;
  requiredPass?: string;
  adminAuth: { username: string; password: string };
  allTabLocks?: Record<string, any>;
  employees?: Employee[];
  onUnlockSuccess: (isAdmin: boolean, matchedDeptKey?: string) => void;
  onBackToDashboard?: () => void;
}

export default function TabLoginView({
  tabKey,
  tabLabelAr,
  tabLabelEn,
  tabLabelFr,
  tabLabelEs,
  requiredUser,
  requiredPass,
  adminAuth,
  allTabLocks,
  employees = [],
  onUnlockSuccess,
  onBackToDashboard
}: TabLoginViewProps) {
  const { language, t, isRTL } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const defaultDeptMeta = DEFAULT_DEPARTMENTS.find((d) => d.key === tabKey);
  const resolvedTitle =
    language === "ar"
      ? tabLabelAr
      : language === "fr"
      ? tabLabelFr || defaultDeptMeta?.labelFr || tabLabelEn
      : language === "es"
      ? tabLabelEs || defaultDeptMeta?.labelEs || tabLabelEn
      : tabLabelEn;

  const resolvedSubTitle = language === "ar" ? tabLabelEn : defaultDeptMeta?.labelEn || tabLabelEn;

  const getDeptIcon = (key: string) => {
    switch (key) {
      case "PlayFitSportsScience": return <Activity className="w-8 h-8 text-emerald-400" />;
      case "OfficialContacts": return <Phone className="w-8 h-8 text-emerald-400" />;
      case "PlayFitBranches": return <Building className="w-8 h-8 text-emerald-400" />;
      case "PlayFitSubscribers": return <Users className="w-8 h-8 text-emerald-400" />;
      case "PlayFitSales": return <Target className="w-8 h-8 text-emerald-400" />;
      case "Transactions": return <Receipt className="w-8 h-8 text-emerald-400" />;
      case "Reports": return <FileText className="w-8 h-8 text-emerald-400" />;
      case "EnterpriseERP": return <Layers className="w-8 h-8 text-emerald-400" />;
      default: return <Sparkles className="w-8 h-8 text-emerald-400" />;
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedUser = username.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!trimmedUser || !trimmedPass) {
      setErrorMsg(t("fillAllFieldsError"));
      return;
    }

    // 1. Check Master Admin Credentials
    const adminUser = (adminAuth.username || "admin").trim().toLowerCase();
    const adminPass = (adminAuth.password || "123").trim();
    const isMasterValid = 
      (trimmedUser === adminUser && trimmedPass === adminPass) ||
      (trimmedUser === "admin" && trimmedPass === "123") ||
      (trimmedUser === "ayman" && trimmedPass === "123");

    if (isMasterValid) {
      onUnlockSuccess(true, tabKey);
      return;
    }

    // 2. Check Specific Department Credentials for this Tab
    const targetDeptLock = allTabLocks ? allTabLocks[tabKey] : null;
    const targetUser = (targetDeptLock?.username || requiredUser || "").trim().toLowerCase();
    const targetPass = (targetDeptLock?.password || requiredPass || "").trim();

    if (targetUser && trimmedUser === targetUser && trimmedPass === targetPass) {
      onUnlockSuccess(false, tabKey);
      return;
    }

    // 3. Check if user entered credentials of ANY registered department
    if (allTabLocks) {
      for (const [key, lock] of Object.entries(allTabLocks)) {
        if (
          lock && 
          trimmedUser === (lock.username || "").trim().toLowerCase() && 
          trimmedPass === (lock.password || "").trim()
        ) {
          onUnlockSuccess(false, key);
          return;
        }
      }
    }

    // 4. Check if credentials match any registered Employee in the system
    const matchedEmployee = employees.find(emp => {
      const empUser = (emp.username || emp.name.toLowerCase().replace(/[^a-z0-9]/g, "")).trim().toLowerCase();
      const empPass = (emp.password || "").trim();
      return trimmedUser === empUser && trimmedPass === empPass;
    });

    if (matchedEmployee) {
      onUnlockSuccess(false, tabKey);
      return;
    }

    setErrorMsg(t("tabLoginWrongCreds"));
  };

  return (
    <div className={`max-w-md mx-auto my-12 bg-white rounded-3xl border border-slate-200/80 shadow-2xl overflow-hidden text-start ${isRTL ? "font-cairo" : "font-inter"}`} id={`login-portal-${tabKey}`}>
      {/* Top Accent Gradient */}
      <div className="h-2.5 bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 w-full" />

      {/* Header */}
      <div className="p-8 text-center bg-[#0B1F3A] text-white relative">
        <div className="w-18 h-18 rounded-3xl bg-slate-800/80 border-2 border-emerald-500/40 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-emerald-950/50">
          {getDeptIcon(tabKey)}
        </div>
        
        <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30 mb-2">
          <Lock className="w-3.5 h-3.5" />
          <span>{t("passwordProtectedDept")}</span>
        </span>
        
        <h3 className="text-xl font-black mt-2 text-white">
          {resolvedTitle}
        </h3>
        {resolvedSubTitle !== resolvedTitle && (
          <p className="text-xs text-slate-300 mt-1 font-medium">
            {resolvedSubTitle}
          </p>
        )}
      </div>

      {/* Form Body */}
      <form onSubmit={handleLogin} className="p-7 space-y-5">
        {/* Helper info */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex gap-3 text-xs text-slate-600">
          <ShieldAlert className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1 w-full">
            <p className="font-bold text-slate-800">
              {t("restrictedDeptAccess")}
            </p>
            <p className="text-[11px] leading-relaxed text-slate-500">
              {t("restrictedDeptDesc")}
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 flex gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <p className="font-bold w-full leading-relaxed">{errorMsg}</p>
          </div>
        )}

        {/* Username Field */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">
            {t("deptUsernameLabel")}
          </label>
          <div className="relative">
            <User className="absolute top-3 start-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              required
              autoComplete="username"
              placeholder={t("deptUsernamePlaceholder")}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full py-2.5 ps-10 pe-3 text-start text-xs rounded-xl border border-slate-300 bg-white placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-800 font-bold"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">
            {t("passwordLabel")}
          </label>
          <div className="relative">
            <Key className="absolute top-3 start-3.5 h-4 w-4 text-slate-400" />
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full py-2.5 ps-10 pe-10 text-start text-xs rounded-xl border border-slate-300 bg-white placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-800 font-bold font-mono"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-2.5 end-3 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Unlock Button */}
        <button
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-950/20 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{t("unlockDeptBtn")}</span>
        </button>

        {onBackToDashboard && (
          <button
            type="button"
            onClick={onBackToDashboard}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isRTL ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
            <span>{t("backToDashboard")}</span>
          </button>
        )}
      </form>

      {/* Footer info */}
      <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200/80 text-center text-[10px] text-slate-500 flex justify-between items-center">
        <span>Play Fit Access Control</span>
        <span className="font-mono text-emerald-700 font-bold">{t("activeLockProtection")}</span>
      </div>
    </div>
  );
}
