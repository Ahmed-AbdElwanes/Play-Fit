import React, { useState, useEffect } from "react";
import { 
  Activity, 
  Users, 
  Award, 
  Video, 
  Target, 
  BookOpen, 
  Globe, 
  Database, 
  ShieldCheck, 
  Cloud, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Sparkles,
  Phone,
  Crosshair,
  Camera
} from "lucide-react";
import { 
  SportsScienceAthlete, 
  SportsScienceAssessment, 
  SportsScienceGoal, 
  SportsScienceTestTemplate, 
  SportsScienceVideoAnalysis, 
  SportsScienceEndorsement,
  SportsScienceRole
} from "../../types/sportsScience";
import { 
  getInitialLocalState, 
  cacheStateLocally, 
  subscribeToSportsScienceData, 
  savePlayFitDocument, 
  deletePlayFitDocument,
  recordPlayFitAuditLog,
  getPlayFitUserRole,
  COLLECTIONS,
  SyncStatusType,
  SportsScienceDataState
} from "../../services/sportsScienceFirestore";
import { useLanguage } from "../../i18n";

// Sub-views
import SportsScienceDashboard from "./SportsScienceDashboard";
import AthletesManager from "./AthletesManager";
import AssessmentsView from "./AssessmentsView";
import VideoAnalysisView from "./VideoAnalysisView";
import GoalsTrainingCyclesView from "./GoalsTrainingCyclesView";
import TestLibraryView from "./TestLibraryView";
import PublicAthleteShowcase from "./PublicAthleteShowcase";
import BackupRestoreView from "./BackupRestoreView";
import OfficialContactStrip from "./OfficialContactStrip";
import AthleteBiometrics from "./AthleteBiometrics";
import MotionAnalysisLab from "../../modules/motionAnalysis/components/MotionAnalysisLab";

interface Props {
  currentUserEmail?: string | null;
  onBackToMainSystem?: () => void;
  initialSubTab?: string;
  initialAthleteCode?: string;
}

export default function SportsSciencePlatform({
  currentUserEmail,
  onBackToMainSystem,
  initialSubTab = "dashboard",
  initialAthleteCode
}: Props) {
  const { t, L, isRTL, formatNumber } = useLanguage();

  const [activeSubTab, setActiveSubTab] = useState<string>(initialSubTab);
  const [dataState, setDataState] = useState<SportsScienceDataState>(getInitialLocalState);
  const [syncStatus, setSyncStatus] = useState<SyncStatusType>("saved");
  
  // Selected athlete for direct assessment modal or public showcase view
  const [selectedAthleteForAssessment, setSelectedAthleteForAssessment] = useState<SportsScienceAthlete | null>(null);
  const [viewingPublicAthlete, setViewingPublicAthlete] = useState<SportsScienceAthlete | null>(null);
  const [profileInitialTab, setProfileInitialTab] = useState<"overview" | "evolution">("overview");

  // Role resolution
  const userRole: SportsScienceRole = getPlayFitUserRole(currentUserEmail);
  const canManage = userRole === "super_admin" || userRole === "coach";

  // Check URL params for direct public athlete showcase route (e.g. ?view=athlete&code=PF-ATH-1001)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = initialAthleteCode || params.get("code");
      if (code && dataState.athletes.length > 0) {
        const found = dataState.athletes.find(a => a.athleteCode.toLowerCase() === code.toLowerCase());
        if (found) {
          setViewingPublicAthlete(found);
        }
      }
    } catch (e) {}
  }, [initialAthleteCode, dataState.athletes]);

  // Connect real-time Firestore listeners
  useEffect(() => {
    const unsubscribe = subscribeToSportsScienceData(
      (partial) => {
        setDataState(prev => {
          const merged = { ...prev, ...partial };
          cacheStateLocally(merged);
          return merged;
        });
      },
      (status) => setSyncStatus(status)
    );

    return () => unsubscribe();
  }, []);

  // Save changes to state, localStorage, and Firestore
  const handleSaveAthlete = async (athlete: SportsScienceAthlete) => {
    setSyncStatus("saving");
    setDataState(prev => {
      const exists = prev.athletes.some(a => a.id === athlete.id);
      const updated = exists 
        ? prev.athletes.map(a => a.id === athlete.id ? athlete : a)
        : [athlete, ...prev.athletes];
      const nextState = { ...prev, athletes: updated };
      cacheStateLocally(nextState);
      return nextState;
    });

    const res = await savePlayFitDocument(COLLECTIONS.ATHLETES, athlete);
    setSyncStatus(res.offline ? "offline" : res.success ? "saved" : "error");
    recordPlayFitAuditLog("SAVE_ATHLETE", "athlete", athlete.id, athlete.fullName);
  };

  const handleDeleteAthlete = async (id: string) => {
    setSyncStatus("saving");
    setDataState(prev => {
      const updated = prev.athletes.filter(a => a.id !== id);
      const nextState = { ...prev, athletes: updated };
      cacheStateLocally(nextState);
      return nextState;
    });

    const res = await deletePlayFitDocument(COLLECTIONS.ATHLETES, id);
    setSyncStatus(res.success ? "saved" : "error");
    recordPlayFitAuditLog("DELETE_ATHLETE", "athlete", id);
  };

  const handleSaveAssessment = async (assessment: SportsScienceAssessment) => {
    setSyncStatus("saving");
    setDataState(prev => {
      const exists = prev.assessments.some(a => a.id === assessment.id);
      const updated = exists 
        ? prev.assessments.map(a => a.id === assessment.id ? assessment : a)
        : [assessment, ...prev.assessments];
      const nextState = { ...prev, assessments: updated };
      cacheStateLocally(nextState);
      return nextState;
    });

    const res = await savePlayFitDocument(COLLECTIONS.ASSESSMENTS, assessment);
    setSyncStatus(res.offline ? "offline" : res.success ? "saved" : "error");
    recordPlayFitAuditLog("SAVE_ASSESSMENT", "assessment", assessment.id, `Readiness: ${assessment.readinessScore}%`);
  };

  const handleDeleteAssessment = async (id: string) => {
    setSyncStatus("saving");
    setDataState(prev => {
      const updated = prev.assessments.filter(a => a.id !== id);
      const nextState = { ...prev, assessments: updated };
      cacheStateLocally(nextState);
      return nextState;
    });

    const res = await deletePlayFitDocument(COLLECTIONS.ASSESSMENTS, id);
    setSyncStatus(res.success ? "saved" : "error");
    recordPlayFitAuditLog("DELETE_ASSESSMENT", "assessment", id);
  };

  const handleSaveGoal = async (goal: SportsScienceGoal) => {
    setSyncStatus("saving");
    setDataState(prev => {
      const exists = prev.goals.some(g => g.id === goal.id);
      const updated = exists 
        ? prev.goals.map(g => g.id === goal.id ? goal : g)
        : [goal, ...prev.goals];
      const nextState = { ...prev, goals: updated };
      cacheStateLocally(nextState);
      return nextState;
    });

    const res = await savePlayFitDocument(COLLECTIONS.GOALS, goal);
    setSyncStatus(res.offline ? "offline" : res.success ? "saved" : "error");
  };

  const handleDeleteGoal = async (id: string) => {
    setDataState(prev => {
      const updated = prev.goals.filter(g => g.id !== id);
      const nextState = { ...prev, goals: updated };
      cacheStateLocally(nextState);
      return nextState;
    });
    await deletePlayFitDocument(COLLECTIONS.GOALS, id);
  };

  const handleSaveVideoAnalysis = async (analysis: SportsScienceVideoAnalysis) => {
    setSyncStatus("saving");
    setDataState(prev => {
      const exists = prev.videoAnalyses.some(v => v.id === analysis.id);
      const updated = exists 
        ? prev.videoAnalyses.map(v => v.id === analysis.id ? analysis : v)
        : [analysis, ...prev.videoAnalyses];
      const nextState = { ...prev, videoAnalyses: updated };
      cacheStateLocally(nextState);
      return nextState;
    });

    const res = await savePlayFitDocument(COLLECTIONS.VIDEO_ANALYSES, analysis);
    setSyncStatus(res.offline ? "offline" : res.success ? "saved" : "error");
  };

  const handleDeleteVideoAnalysis = async (id: string) => {
    setDataState(prev => {
      const updated = prev.videoAnalyses.filter(v => v.id !== id);
      const nextState = { ...prev, videoAnalyses: updated };
      cacheStateLocally(nextState);
      return nextState;
    });
    await deletePlayFitDocument(COLLECTIONS.VIDEO_ANALYSES, id);
  };

  const handleSaveTestTemplate = async (template: SportsScienceTestTemplate) => {
    setDataState(prev => {
      const exists = prev.testTemplates.some(t => t.id === template.id);
      const updated = exists
        ? prev.testTemplates.map(t => t.id === template.id ? template : t)
        : [template, ...prev.testTemplates];
      const nextState = { ...prev, testTemplates: updated };
      cacheStateLocally(nextState);
      return nextState;
    });
    await savePlayFitDocument(COLLECTIONS.TEST_TEMPLATES, template);
  };

  const handleDeleteTestTemplate = async (id: string) => {
    setDataState(prev => {
      const updated = prev.testTemplates.filter(t => t.id !== id);
      const nextState = { ...prev, testTemplates: updated };
      cacheStateLocally(nextState);
      return nextState;
    });
    await deletePlayFitDocument(COLLECTIONS.TEST_TEMPLATES, id);
  };

  const handleAddEndorsement = async (endorsement: SportsScienceEndorsement) => {
    setDataState(prev => {
      const updated = [endorsement, ...prev.endorsements];
      const nextState = { ...prev, endorsements: updated };
      cacheStateLocally(nextState);
      return nextState;
    });
    await savePlayFitDocument(COLLECTIONS.ENDORSEMENTS, endorsement);
  };

  // If currently viewing a public athlete showcase, show dedicated showcase view
  if (viewingPublicAthlete) {
    const freshAthlete =
      dataState.athletes.find((a) => a.id === viewingPublicAthlete.id) || viewingPublicAthlete;
    return (
      <div className="space-y-6 animate-in fade-in">
        <PublicAthleteShowcase
          athlete={freshAthlete}
          assessments={dataState.assessments}
          endorsements={dataState.endorsements}
          onBack={() => setViewingPublicAthlete(null)}
          onAddEndorsement={handleAddEndorsement}
          canManage={canManage}
          onSaveAthlete={handleSaveAthlete}
          initialTab={profileInitialTab}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6" id="playfit-sports-science-root">
      {/* Top Platform Bar with System Separation Notice & Sub-Nav */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#03190f] via-[#064e3b] to-[#059669] text-[#bef264] flex items-center justify-center font-bold shadow-lg shadow-emerald-950/20 border border-emerald-700/40 shrink-0">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                {t("ssTitle")}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t("ssSubtitle")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap self-start md:self-auto">
            {/* Sync Status Badge */}
            <div className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border ${
              syncStatus === "saved"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : syncStatus === "saving"
                ? "bg-blue-50 text-blue-700 border-blue-200 animate-pulse"
                : syncStatus === "offline"
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : "bg-slate-100 text-slate-700 border-slate-200"
            }`}>
              <Cloud className="w-3.5 h-3.5" />
              <span>
                {syncStatus === "saved"
                  ? t("ssSyncSaved")
                  : syncStatus === "saving"
                  ? t("ssSyncSaving")
                  : syncStatus === "offline"
                  ? t("ssSyncOffline")
                  : t("ssSyncError")}
              </span>
            </div>

            {/* Role Badge */}
            <div className="px-2.5 py-1 rounded-xl bg-[#03190f] text-white font-mono text-xs font-semibold flex items-center gap-1.5 border border-emerald-900/60">
              <ShieldCheck className="w-3.5 h-3.5 text-[#bef264]" />
              <span>
                {userRole === "super_admin"
                  ? L({ en: "Super Admin", ar: "مشرف عام", fr: "Super Admin", es: "Super Admin" })
                  : userRole === "coach"
                  ? L({ en: "Coach", ar: "مدرب", fr: "Coach", es: "Entrenador" })
                  : userRole === "staff"
                  ? L({ en: "Staff", ar: "طاقم العمل", fr: "Staff", es: "Personal" })
                  : L({ en: "Athlete", ar: "رياضي", fr: "Athlète", es: "Atleta" })}
              </span>
            </div>

            {onBackToMainSystem && (
              <button
                type="button"
                onClick={onBackToMainSystem}
                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className={`w-3.5 h-3.5 ${isRTL ? "rotate-180" : ""}`} />
                <span>{t("ssMainDashboard")}</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex overflow-x-auto py-1 gap-1.5 scrollbar-none border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setActiveSubTab("dashboard")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "dashboard"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{t("ssTabDashboard")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("athletes")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "athletes"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t("ssTabAthletes")} ({formatNumber(dataState.athletes.length)})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("assessments")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "assessments"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>{t("ssTabAssessments")} ({formatNumber(dataState.assessments.length)})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("video")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "video"
                ? "bg-[#064e3b] text-white shadow-xs ring-1 ring-[#bef264]/40"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>
              {L({
                en: "Video Notes",
                ar: "ملاحظات الفيديو",
                fr: "Notes Vidéo",
                es: "Notas de Video",
              })}{" "}
              ({formatNumber(dataState.videoAnalyses.length)})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("motion_lab")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "motion_lab"
                ? "bg-[#03190f] text-[#bef264] shadow-xs ring-1 ring-emerald-500/40"
                : "text-emerald-900 bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200/70"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>
              {L({
                en: "AI Motion Lab",
                ar: "مختبر الحركة الذكي",
                fr: "Labo Mouvement IA",
                es: "Lab Movimiento IA",
              })}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("goals")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "goals"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>{t("ssTabGoals")} ({formatNumber(dataState.goals.length)})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("test_library")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "test_library"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t("ssTabTestLibrary")} ({formatNumber(dataState.testTemplates.length)})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("biometrics")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "biometrics"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{t("ssTabBiometrics")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("backup_settings")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "backup_settings"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>{t("ssTabBackupSecurity")}</span>
          </button>
        </div>
      </div>

      {/* Main SubTab Content View */}
      <div className="space-y-6">
        {activeSubTab === "dashboard" && (
          <SportsScienceDashboard
            athletes={dataState.athletes}
            assessments={dataState.assessments}
            goals={dataState.goals}
            videoAnalyses={dataState.videoAnalyses}
            onNavigateTab={(tab) => setActiveSubTab(tab)}
            onOpenNewAssessment={() => {
              if (dataState.athletes.length > 0) {
                setSelectedAthleteForAssessment(dataState.athletes[0]);
              }
              setActiveSubTab("assessments");
            }}
            onOpenNewAthlete={() => {
              setActiveSubTab("athletes");
            }}
          />
        )}

        {activeSubTab === "athletes" && (
          <AthletesManager
            athletes={dataState.athletes}
            onSaveAthlete={handleSaveAthlete}
            onDeleteAthlete={handleDeleteAthlete}
            onSelectAthleteForAssessment={(ath) => {
              setSelectedAthleteForAssessment(ath);
              setActiveSubTab("assessments");
            }}
            onViewPublicProfile={(ath, tab = "overview") => {
              setProfileInitialTab(tab);
              setViewingPublicAthlete(ath);
            }}
            canManage={canManage}
          />
        )}

        {activeSubTab === "assessments" && (
          <AssessmentsView
            assessments={dataState.assessments}
            athletes={dataState.athletes}
            onSaveAssessment={handleSaveAssessment}
            onDeleteAssessment={handleDeleteAssessment}
            canManage={canManage}
            selectedAthleteForAssessment={selectedAthleteForAssessment}
            onClearSelectedAthlete={() => setSelectedAthleteForAssessment(null)}
          />
        )}

        {activeSubTab === "video" && (
          <VideoAnalysisView
            videoAnalyses={dataState.videoAnalyses}
            athletes={dataState.athletes}
            onSaveVideoAnalysis={handleSaveVideoAnalysis}
            onDeleteVideoAnalysis={handleDeleteVideoAnalysis}
            canManage={canManage}
          />
        )}

        {activeSubTab === "motion_lab" && (
          <MotionAnalysisLab
            athletes={dataState.athletes}
            currentUserEmail={currentUserEmail}
            canManage={canManage}
          />
        )}

        {activeSubTab === "goals" && (
          <GoalsTrainingCyclesView
            goals={dataState.goals}
            athletes={dataState.athletes}
            onSaveGoal={handleSaveGoal}
            onDeleteGoal={handleDeleteGoal}
            canManage={canManage}
          />
        )}

        {activeSubTab === "test_library" && (
          <TestLibraryView
            testTemplates={dataState.testTemplates}
            onSaveTemplate={handleSaveTestTemplate}
            onDeleteTemplate={handleDeleteTestTemplate}
            canManage={canManage}
          />
        )}

        {activeSubTab === "biometrics" && (
          <AthleteBiometrics
            athletes={dataState.athletes}
            assessments={dataState.assessments}
            onSaveAthlete={handleSaveAthlete}
            canManage={canManage}
          />
        )}

        {activeSubTab === "backup_settings" && (
          <BackupRestoreView
            state={dataState}
            onRestoreState={(newState) => {
              setDataState(newState);
              cacheStateLocally(newState);
            }}
            canManage={userRole === "super_admin"}
          />
        )}
      </div>

      {/* Official Hotlines Contact Strip for PlayFit pages */}
      <OfficialContactStrip isDark={true} />
    </div>
  );
}
