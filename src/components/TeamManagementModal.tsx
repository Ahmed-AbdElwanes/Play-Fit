import React, { useState, useEffect } from "react";
import { 
  Users, 
  Shield, 
  ShieldCheck, 
  X, 
  Edit, 
  CheckCircle2
} from "lucide-react";
import { AppUser, UserRole, UserPermissions, MASTER_ADMIN_EMAIL } from "../firebase";
import { updateMemberPermissions, subscribeToTeamMembers } from "../services/firestoreSync";
import { useLanguage } from "../i18n";

interface TeamManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AppUser | null;
  brands: string[];
}

export default function TeamManagementModal({
  isOpen,
  onClose,
  currentUser,
  brands
}: TeamManagementModalProps) {
  const { t } = useLanguage();
  const [teamMembers, setTeamMembers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState("");
  const [editingUid, setEditingUid] = useState<string | null>(null);

  const [editRole, setEditRole] = useState<UserRole>("staff");
  const [editPermissions, setEditPermissions] = useState<UserPermissions>({
    canView: true,
    canAdd: true,
    canEdit: false,
    canDelete: false
  });
  const [editBrand, setEditBrand] = useState<string>("");

  const isAdmin = currentUser?.role === "admin" || currentUser?.email?.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    const unsubscribe = subscribeToTeamMembers(
      (users) => {
        setTeamMembers(users);
        setLoading(false);
      },
      (err) => {
        setError(err.message || "Failed to load team members");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isOpen]);

  const triggerSuccess = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(""), 3500);
  };

  const startEdit = (user: AppUser) => {
    setEditingUid(user.uid);
    setEditRole(user.role);
    setEditPermissions({ ...user.permissions });
    setEditBrand(user.assignedBrand || "");
  };

  const handleSaveMember = async (targetUid: string) => {
    try {
      await updateMemberPermissions(targetUid, editRole, editPermissions, editBrand);
      setEditingUid(null);
      triggerSuccess(t("teamUpdateSuccessToast"));
    } catch (err: any) {
      alert(t("teamUpdateFailAlert", { msg: err.message || "" }));
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden shadow-2xl border border-slate-100 flex flex-col text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0B1F3A] text-white p-6 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-300">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black">{t("teamModalTitle")}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  Firebase Cloud Firestore
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {t("teamModalSubtitle")}
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success toast inside modal */}
        {successToast && (
          <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-800 px-6 py-2.5 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Admin Info Banner */}
          <div className="bg-blue-50/70 border border-blue-200/70 rounded-2xl p-4 flex items-start gap-3 text-blue-950">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1 leading-relaxed">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-sm">{t("masterAdminOwnerLabel")}</span>
                <span className="px-2 py-0.5 rounded-md bg-blue-100 font-mono text-[11px] font-bold text-blue-800">
                  {MASTER_ADMIN_EMAIL}
                </span>
              </div>
              <p className="text-slate-600 text-[11px]">
                {t("masterAdminOwnerDesc")}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin mx-auto" />
              <p className="text-xs font-semibold">{t("loadingTeamFirestore")}</p>
            </div>
          ) : error ? (
            <div className="p-6 text-center bg-rose-50 rounded-2xl border border-rose-200 text-rose-700 font-bold">
              {error}
            </div>
          ) : teamMembers.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-400">
              {t("noTeamMembersYet")}
            </div>
          ) : (
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <table className="min-w-full divide-y divide-slate-100 text-start text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold">
                  <tr>
                    <th className="px-4 py-3.5 text-start">{t("colUser")}</th>
                    <th className="px-4 py-3.5 text-start">{t("colRole")}</th>
                    <th className="px-4 py-3.5 text-start">{t("colAssignedBrand")}</th>
                    <th className="px-4 py-3.5 text-center">{t("colRbacPermissions")}</th>
                    <th className="px-4 py-3.5 text-center">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {teamMembers.map((member) => {
                    const isSelf = member.uid === currentUser?.uid;
                    const isMaster = member.email?.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();
                    const isEditingThis = editingUid === member.uid;

                    return (
                      <tr key={member.uid} className="hover:bg-slate-50/70 transition-colors">
                        {/* Member Identity */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            {member.photoURL ? (
                              <img 
                                src={member.photoURL} 
                                alt={member.displayName || ""} 
                                className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center shrink-0">
                                {(member.displayName || member.email || "U").charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <span>{member.displayName || t("teamUserFallback")}</span>
                                {isMaster && (
                                  <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[9px] font-black rounded">
                                    {t("ownerBadge")}
                                  </span>
                                )}
                                {isSelf && (
                                  <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 text-[9px] font-black rounded">
                                    {t("youBadge")}
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-500 font-mono block">
                                {member.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-4 py-3.5">
                          {isEditingThis ? (
                            <select
                              value={editRole}
                              disabled={isMaster}
                              onChange={(e) => setEditRole(e.target.value as UserRole)}
                              className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white font-bold text-xs"
                            >
                              <option value="admin">{t("roleAdminOpt")}</option>
                              <option value="manager">{t("roleManagerOpt")}</option>
                              <option value="staff">{t("roleStaffOpt")}</option>
                              <option value="viewer">{t("roleViewerOpt")}</option>
                            </select>
                          ) : (
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                              member.role === "admin" 
                                ? "bg-purple-50 text-purple-700 border border-purple-200"
                                : member.role === "manager"
                                ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                                : member.role === "staff"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}>
                              <Shield className="w-3 h-3" />
                              <span>
                                {member.role === "admin"
                                  ? t("roleAdminOpt")
                                  : member.role === "manager"
                                  ? t("roleManagerOpt")
                                  : member.role === "staff"
                                  ? t("roleStaffOpt")
                                  : t("roleViewerOpt")}
                              </span>
                            </span>
                          )}
                        </td>

                        {/* Brand Restriction */}
                        <td className="px-4 py-3.5">
                          {isEditingThis ? (
                            <select
                              value={editBrand}
                              onChange={(e) => setEditBrand(e.target.value)}
                              className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"
                            >
                              <option value="">{t("allBrandsAndBranches")}</option>
                              {brands.map(b => (
                                <option key={b} value={b}>{b}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-slate-600 text-xs">
                              {member.assignedBrand ? t("brandPrefix", { brand: member.assignedBrand }) : t("allBrandsAndBranches")}
                            </span>
                          )}
                        </td>

                        {/* Granular Permissions Checks */}
                        <td className="px-4 py-3.5 text-center">
                          {isEditingThis ? (
                            <div className="flex items-center justify-center gap-3">
                              <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700 cursor-pointer">
                                <input 
                                  type="checkbox"
                                  checked={editPermissions.canView}
                                  onChange={e => setEditPermissions({ ...editPermissions, canView: e.target.checked })}
                                  className="rounded text-blue-600 cursor-pointer"
                                />
                                <span>{t("permView")}</span>
                              </label>
                              <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700 cursor-pointer">
                                <input 
                                  type="checkbox"
                                  checked={editPermissions.canAdd}
                                  onChange={e => setEditPermissions({ ...editPermissions, canAdd: e.target.checked })}
                                  className="rounded text-emerald-600 cursor-pointer"
                                />
                                <span>{t("permAdd")}</span>
                              </label>
                              <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700 cursor-pointer">
                                <input 
                                  type="checkbox"
                                  checked={editPermissions.canEdit}
                                  onChange={e => setEditPermissions({ ...editPermissions, canEdit: e.target.checked })}
                                  className="rounded text-indigo-600 cursor-pointer"
                                />
                                <span>{t("permEdit")}</span>
                              </label>
                              <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700 cursor-pointer">
                                <input 
                                  type="checkbox"
                                  checked={editPermissions.canDelete}
                                  onChange={e => setEditPermissions({ ...editPermissions, canDelete: e.target.checked })}
                                  className="rounded text-rose-600 cursor-pointer"
                                />
                                <span>{t("permDelete")}</span>
                              </label>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5 flex-wrap">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                member.permissions?.canView ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-400 line-through"
                              }`}>
                                {t("permView")}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                member.permissions?.canAdd ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400 line-through"
                              }`}>
                                {t("permAdd")}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                member.permissions?.canEdit ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-400 line-through"
                              }`}>
                                {t("permEdit")}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                member.permissions?.canDelete ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-400 line-through"
                              }`}>
                                {t("permDelete")}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3.5 text-center">
                          {isAdmin && !isMaster ? (
                            isEditingThis ? (
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleSaveMember(member.uid)}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg cursor-pointer"
                                >
                                  {t("save")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingUid(null)}
                                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg cursor-pointer"
                                >
                                  {t("cancel")}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => startEdit(member)}
                                className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg border border-blue-200 cursor-pointer inline-flex items-center gap-1"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                <span>{t("editPermsBtn")}</span>
                              </button>
                            )
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">
                              {isMaster ? t("fixedAdminLabel") : t("viewOnlyLabel")}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex justify-between items-center text-xs shrink-0">
          <span className="text-slate-500 font-medium">
            {t("teamFooterRulesNote")}
          </span>
          <button 
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl cursor-pointer"
          >
            {t("close")}
          </button>
        </div>
      </div>
    </div>
  );
}
