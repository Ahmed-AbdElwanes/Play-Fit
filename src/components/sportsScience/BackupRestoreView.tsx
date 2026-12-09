import React, { useState } from "react";
import { 
  Download, 
  Upload, 
  ShieldCheck, 
  Database, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  RefreshCw, 
  Info,
  Lock,
  Mail,
  UserCheck
} from "lucide-react";
import { 
  SportsScienceDataState, 
  exportPlayFitDataToJson, 
  validatePlayFitBackup,
  recordPlayFitAuditLog
} from "../../services/sportsScienceFirestore";
import { PRIMARY_PLAYFIT_ADMIN_EMAIL } from "../../data/sportsScienceDefaults";
import { useLanguage } from "../../i18n";

interface Props {
  state: SportsScienceDataState;
  onRestoreState: (newState: SportsScienceDataState) => void;
  canManage: boolean;
}

export default function BackupRestoreView({
  state,
  onRestoreState,
  canManage
}: Props) {
  const { t, formatNumber } = useLanguage();

  const [importPreview, setImportPreview] = useState<{
    valid: boolean;
    counts?: any;
    data?: any;
    error?: string;
  } | null>(null);
  const [successNotice, setSuccessNotice] = useState("");

  const handleExport = () => {
    exportPlayFitDataToJson(state);
    recordPlayFitAuditLog("EXPORT_JSON", "backup", "all", "Authorized JSON backup generated");
    setSuccessNotice(t("ssBackupDownloadedNotice"));
    setTimeout(() => setSuccessNotice(""), 3500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const validation = validatePlayFitBackup(parsed);
        if (validation.valid) {
          setImportPreview({
            valid: true,
            counts: validation.counts,
            data: parsed.data
          });
        } else {
          setImportPreview({
            valid: false,
            error: validation.error || t("ssBackupInvalidStructure")
          });
        }
      } catch (err: any) {
        setImportPreview({
          valid: false,
          error: t("ssBackupReadError")
        });
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmRestore = () => {
    if (!importPreview?.data) return;
    if (confirm(t("ssBackupRestoreConfirm"))) {
      const restored: SportsScienceDataState = {
        athletes: importPreview.data.athletes || state.athletes,
        assessments: importPreview.data.assessments || state.assessments,
        goals: importPreview.data.goals || state.goals,
        testTemplates: importPreview.data.testTemplates || state.testTemplates,
        videoAnalyses: importPreview.data.videoAnalyses || state.videoAnalyses,
        endorsements: importPreview.data.endorsements || state.endorsements,
        settings: importPreview.data.settings || state.settings,
        auditLogs: [
          {
            id: `log-${Date.now()}`,
            action: "RESTORE_JSON",
            performedBy: PRIMARY_PLAYFIT_ADMIN_EMAIL,
            entityType: "backup",
            entityId: "all",
            timestamp: new Date().toISOString(),
            details: "Restored from validated JSON file"
          },
          ...state.auditLogs
        ]
      };

      onRestoreState(restored);
      recordPlayFitAuditLog("RESTORE_JSON", "backup", "all", "Restored from backup file");
      setImportPreview(null);
      setSuccessNotice(t("ssBackupRestoredNotice"));
      setTimeout(() => setSuccessNotice(""), 3500);
    }
  };

  return (
    <div className="space-y-6" id="backup-restore-view">
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">
              {t("ssBackupTitle")}
            </h2>
            <p className="text-xs text-slate-500">
              {t("ssBackupSub")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
            PlayFit Schema v1.0.0
          </span>
        </div>
      </div>

      {successNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 font-bold text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Admin Account & Isolation Card */}
      <div className="bg-gradient-to-r from-slate-900 via-[#07172A] to-slate-900 text-white rounded-3xl p-6 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-white">
                {t("ssPrimaryAdminTitle")}
              </h3>
              <p className="text-[11px] text-slate-300">
                {t("ssPrimaryAdminSub")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700" dir="ltr">
            <Mail className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono text-xs text-emerald-300 font-bold">{PRIMARY_PLAYFIT_ADMIN_EMAIL}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-slate-400 text-[10px] block">{t("ssIsolationLevelLabel")}</span>
            <span className="font-bold text-emerald-400">{t("ssIsolationLevelValue")}</span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-slate-400 text-[10px] block">{t("ssFinancialImpactLabel")}</span>
            <span className="font-bold text-slate-200">{t("ssFinancialImpactValue")}</span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-slate-400 text-[10px] block">{t("ssCloudStoragePolicyLabel")}</span>
            <span className="font-bold text-slate-200">{t("ssCloudStoragePolicyValue")}</span>
          </div>
        </div>
      </div>

      {/* Two Columns: Export & Import */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900">
                  {t("ssExportJsonTitle")}
                </h3>
                <span className="text-[11px] text-slate-400">
                  {t("ssExportJsonSub")}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {t("ssExportJsonDesc")}
            </p>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] font-mono space-y-1 text-slate-700">
              <p>• {t("ssTabAthletes")}: {formatNumber(state.athletes.length)}</p>
              <p>• {t("ssAssessmentsKpi")}: {formatNumber(state.assessments.length)}</p>
              <p>• {t("ssTabGoals")}: {formatNumber(state.goals.length)}</p>
              <p>• {t("ssTabTestLibrary")}: {formatNumber(state.testTemplates.length)}</p>
              <p>• {t("ssTabVideo")}: {formatNumber(state.videoAnalyses.length)}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t("ssDownloadBackupBtn")}</span>
          </button>
        </div>

        {/* Import & Restore Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900">
                  {t("ssRestoreJsonTitle")}
                </h3>
                <span className="text-[11px] text-slate-400">
                  {t("ssRestoreJsonSub")}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {t("ssRestoreJsonDesc")}
            </p>

            {canManage ? (
              <div className="space-y-3">
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="block w-full text-xs text-slate-500 file:me-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                />

                {importPreview && (
                  <div className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
                    importPreview.valid ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-rose-50 border-rose-200 text-rose-950"
                  }`}>
                    {importPreview.valid ? (
                      <div>
                        <span className="font-bold block mb-1">
                          {t("ssValidBackupReady")}
                        </span>
                        <div className="font-mono text-[11px] space-y-0.5">
                          <p>• {formatNumber(importPreview.counts.athletes)} {t("ssTabAthletes")}</p>
                          <p>• {formatNumber(importPreview.counts.assessments)} {t("ssAssessmentsKpi")}</p>
                          <p>• {formatNumber(importPreview.counts.goals)} {t("ssTabGoals")}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <p>{importPreview.error}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-slate-50 text-slate-500 text-xs flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-400" />
                <span>{t("ssSuperAdminOnlyRestore")}</span>
              </div>
            )}
          </div>

          {importPreview?.valid && canManage && (
            <button
              type="button"
              onClick={handleConfirmRestore}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t("ssConfirmRestoreBtn")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <span>{t("ssAuditLogTitle")}</span>
          </h3>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
            {t("ssAuditEntriesCount", { count: formatNumber(state.auditLogs.length) })}
          </span>
        </div>

        {state.auditLogs.length > 0 ? (
          <div className="divide-y divide-slate-100 text-xs">
            {state.auditLogs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-900 font-mono text-[11px]">{log.action}</span>
                  <p className="text-[10px] text-slate-500">{log.details || log.entityType}</p>
                </div>
                <div className="text-end text-[10px] text-slate-400 font-mono" dir="ltr">
                  <span>{log.performedBy}</span>
                  <span className="block">{log.timestamp.slice(0, 16).replace("T", " ")}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">
            {t("ssNoAuditLogs")}
          </p>
        )}
      </div>
    </div>
  );
}
