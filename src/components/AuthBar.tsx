import React from "react";
import { 
  LogIn, 
  LogOut, 
  Shield, 
  ShieldCheck, 
  Users, 
  CloudCheck, 
  CloudOff, 
  RefreshCw, 
  User as UserIcon,
  AlertCircle
} from "lucide-react";
import { auth, googleProvider, AppUser, MASTER_ADMIN_EMAIL } from "../firebase";
import { signInWithPopup, signOut } from "firebase/auth";
import { useLanguage } from "../i18n";

interface AuthBarProps {
  currentUser: AppUser | null;
  authLoading: boolean;
  syncStatus: "synced" | "saving" | "error" | "offline";
  onOpenTeamModal: () => void;
}

export default function AuthBar({
  currentUser,
  authLoading,
  syncStatus,
  onOpenTeamModal
}: AuthBarProps) {
  const { t } = useLanguage();

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error("Google sign in error:", error);
      alert(t("authGoogleError", { msg: error.message || "" }));
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      console.error("Logout error:", error);
    }
  };

  const isAdmin = currentUser?.role === "admin" || currentUser?.email?.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();

  return (
    <div className="flex items-center gap-2.5 flex-wrap">
      {/* Cloud Sync Status Indicator Badge */}
      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all ${
        syncStatus === "synced"
          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
          : syncStatus === "saving"
          ? "bg-blue-500/15 border-blue-500/30 text-blue-300"
          : syncStatus === "offline"
          ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
          : "bg-rose-500/15 border-rose-500/30 text-rose-300"
      }`}>
        <span className="relative flex h-2 w-2">
          {syncStatus === "saving" && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${
            syncStatus === "synced" ? "bg-emerald-400" : syncStatus === "saving" ? "bg-blue-400" : syncStatus === "offline" ? "bg-amber-400" : "bg-rose-500"
          }`} />
        </span>
        <span>
          {syncStatus === "synced" && t("firestoreConnected")}
          {syncStatus === "saving" && t("cloudSaving")}
          {syncStatus === "offline" && t("offlineCached")}
          {syncStatus === "error" && t("syncError")}
        </span>
      </div>

      {authLoading ? (
        <div className="flex items-center gap-1.5 text-xs text-slate-300">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>{t("verifyingAuth")}</span>
        </div>
      ) : currentUser ? (
        <div className="flex items-center gap-2">
          {/* User Profile Card */}
          <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-xl">
            {currentUser.photoURL ? (
              <img 
                src={currentUser.photoURL} 
                alt={currentUser.displayName || ""} 
                className="w-6 h-6 rounded-full object-cover border border-slate-500"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                {(currentUser.displayName || currentUser.email || "U").charAt(0).toUpperCase()}
              </div>
            )}
            <div className="text-start leading-tight hidden sm:block">
              <span className="block text-xs font-bold text-white max-w-[120px] truncate">
                {currentUser.displayName || currentUser.email?.split("@")[0]}
              </span>
              <span className="block text-[9px] text-slate-300">
                {currentUser.role === "admin"
                  ? t("roleAdmin")
                  : currentUser.role === "manager"
                  ? t("roleManager")
                  : t("roleStaff")}
              </span>
            </div>
          </div>

          {/* Team Permissions Management Button for Admin */}
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenTeamModal}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow-xs transition-all cursor-pointer border border-indigo-400/40"
              title={t("teamPermissionsTooltip")}
            >
              <Users className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t("teamPermissionsBtn")}</span>
            </button>
          )}

          {/* Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1 bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-700"
            title={t("signOutTooltip")}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t("logout")}</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-xs px-3.5 py-2 rounded-xl shadow-md transition-all cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.67v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.16z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.16 0 9.98 0 12s.45 3.84 1.24 5.42l4.04-3.15z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
          </svg>
          <span>{t("signInGoogle")}</span>
        </button>
      )}
    </div>
  );
}
