import React, { useMemo } from "react";
import { 
  Users, 
  Award, 
  Activity, 
  Target, 
  AlertTriangle, 
  Clock, 
  TrendingUp, 
  CheckCircle2, 
  Plus, 
  Video, 
  ArrowRight,
  ShieldCheck,
  Calendar,
  Sparkles,
  Zap,
  HeartPulse
} from "lucide-react";
import { 
  SportsScienceAthlete, 
  SportsScienceAssessment, 
  SportsScienceGoal, 
  SportsScienceVideoAnalysis 
} from "../../types/sportsScience";
import { useLanguage } from "../../i18n";

interface Props {
  athletes: SportsScienceAthlete[];
  assessments: SportsScienceAssessment[];
  goals: SportsScienceGoal[];
  videoAnalyses: SportsScienceVideoAnalysis[];
  onNavigateTab: (tab: string) => void;
  onOpenNewAssessment: () => void;
  onOpenNewAthlete: () => void;
}

export default function SportsScienceDashboard({
  athletes,
  assessments,
  goals,
  videoAnalyses,
  onNavigateTab,
  onOpenNewAssessment,
  onOpenNewAthlete
}: Props) {
  const { t, isRTL, formatNumber } = useLanguage();

  // Dashboard calculations based only on valid PlayFit data
  const stats = useMemo(() => {
    const totalAthletes = athletes.length;
    const completedAssessments = assessments.filter(a => a.status === "verified" || a.status === "completed");
    
    // Calculate verified average readiness score
    const readinessValues = completedAssessments.map(a => a.readinessScore).filter(s => typeof s === "number" && s > 0);
    const avgReadiness = readinessValues.length > 0
      ? Math.round(readinessValues.reduce((sum, v) => sum + v, 0) / readinessValues.length)
      : 0;

    const activeGoals = goals.filter(g => g.status === "in_progress");
    const achievedGoals = goals.filter(g => g.status === "achieved");

    // Outstanding assessment tasks: athletes with no assessment in the last 30 days
    const now = Date.now();
    const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000);
    const athletesWithRecentAssessment = new Set(
      assessments
        .filter(a => new Date(a.assessmentDate).getTime() >= thirtyDaysAgo)
        .map(a => a.athleteId)
    );
    const outstandingAthletes = athletes.filter(ath => !athletesWithRecentAssessment.has(ath.id));

    // High fatigue / needs recovery alerts
    const fatigueAlerts = completedAssessments.filter(a => a.readinessScore < 70 || a.readinessLevel === "needs_recovery" || a.readinessLevel === "high_fatigue");

    return {
      totalAthletes,
      completedAssessmentsCount: completedAssessments.length,
      avgReadiness,
      activeGoalsCount: activeGoals.length,
      achievedGoalsCount: achievedGoals.length,
      outstandingAssessmentsCount: outstandingAthletes.length,
      outstandingAthletes,
      fatigueAlerts
    };
  }, [athletes, assessments, goals]);

  return (
    <div className="space-y-6" id="playfit-sports-science-dashboard">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#03190f] via-[#064e3b] to-[#03190f] text-white rounded-3xl p-5 sm:p-8 border border-emerald-700/40 shadow-xl">
        <div className="absolute top-0 end-0 w-80 h-80 bg-[#bef264]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-[#bef264] border border-emerald-400/30 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t("ssHeroBadge")}</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-white">
              {t("ssHeroTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              {t("ssHeroDesc")}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={onOpenNewAssessment}
              className="px-4 py-3 sm:py-2.5 rounded-xl bg-[#bef264] hover:bg-lime-200 text-[#03190f] font-black text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/30 cursor-pointer min-h-[44px]"
            >
              <Plus className="w-4 h-4" />
              <span>{t("ssNewAssessmentBtn")}</span>
            </button>
            <button
              type="button"
              onClick={onOpenNewAthlete}
              className="px-4 py-3 sm:py-2.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-white font-bold text-xs transition-all border border-emerald-700/50 flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
            >
              <Users className="w-4 h-4 text-[#bef264]" />
              <span>{t("ssAddAthleteBtn")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* 1. Total Athletes */}
        <div 
          onClick={() => onNavigateTab("athletes")}
          className="bg-white border border-slate-200/90 hover:border-emerald-500/60 rounded-2xl p-4 sm:p-5 transition-all cursor-pointer shadow-xs hover:shadow-md space-y-1"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>{t("ssTotalAthletes")}</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{formatNumber(stats.totalAthletes)}</p>
          <p className="text-[11px] text-emerald-600 font-bold">
            {t("ssActiveProfiles")}
          </p>
        </div>

        {/* 2. Completed Assessments */}
        <div 
          onClick={() => onNavigateTab("assessments")}
          className="bg-white border border-slate-200/90 hover:border-blue-500/60 rounded-2xl p-4 sm:p-5 transition-all cursor-pointer shadow-xs hover:shadow-md space-y-1"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>{t("ssAssessmentsKpi")}</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-blue-600 font-mono">{formatNumber(stats.completedAssessmentsCount)}</p>
          <p className="text-[11px] text-slate-500 font-bold">
            {t("ssFourPillars100")}
          </p>
        </div>

        {/* 3. Average Readiness Index */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>{t("ssAvgReadiness")}</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-teal-700 font-mono">{formatNumber(stats.avgReadiness)}%</p>
          <p className="text-[11px] text-teal-600 font-bold">
            {stats.avgReadiness >= 85 ? t("ssOptimalMatchState") : t("ssStableBaseline")}
          </p>
        </div>

        {/* 4. Active Goals */}
        <div 
          onClick={() => onNavigateTab("goals")}
          className="bg-white border border-slate-200/90 hover:border-purple-500/60 rounded-2xl p-4 sm:p-5 transition-all cursor-pointer shadow-xs hover:shadow-md space-y-1"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>{t("ssActiveGoals")}</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-purple-700 font-mono">{formatNumber(stats.activeGoalsCount)}</p>
          <p className="text-[11px] text-slate-500 font-bold">
            {t("ssAchievedCount", { count: formatNumber(stats.achievedGoalsCount) })}
          </p>
        </div>

        {/* 5. Outstanding Tasks / Overdue */}
        <div 
          onClick={() => onNavigateTab("assessments")}
          className="col-span-2 sm:col-span-1 bg-white border border-slate-200/90 hover:border-amber-500/60 rounded-2xl p-4 sm:p-5 transition-all cursor-pointer shadow-xs hover:shadow-md space-y-1"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>{t("ssDueAssessments")}</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-600 font-mono">{formatNumber(stats.outstandingAssessmentsCount)}</p>
          <p className="text-[11px] text-amber-700 font-bold">
            {t("ssPendingPeriodicReview")}
          </p>
        </div>
      </div>

      {/* Two Column Section: Alerts & Top Athletes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recent Assessments & Alerts */}
        <div className="lg:col-span-7 space-y-6">
          {/* Intelligent Alerts Box */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>{t("ssPerfRecoveryAlerts")}</span>
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {t("ssRealtimeMonitor")}
              </span>
            </div>

            <div className="space-y-2.5">
              {stats.outstandingAthletes.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs flex items-start gap-2.5 text-amber-900">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-bold">
                      {t("ssDueForReassessmentMsg", { count: formatNumber(stats.outstandingAthletes.length) })}
                    </p>
                    <p className="text-[11px] text-amber-800">
                      {stats.outstandingAthletes.map(a => a.fullName).slice(0, 3).join(" • ")}
                    </p>
                  </div>
                </div>
              )}

              {stats.fatigueAlerts.length > 0 ? (
                stats.fatigueAlerts.map(a => (
                  <div key={a.id} className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 text-xs flex items-start gap-2.5 text-rose-900">
                    <HeartPulse className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">
                        {t("ssRecoveryAlertTitle", { name: a.athleteName })}
                      </p>
                      <p className="text-[11px] text-rose-800">
                        {t("ssRecoveryAlertDesc", { score: formatNumber(a.readinessScore) })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs flex items-center gap-2.5 text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <p className="font-bold">
                    {t("ssBalancedReadinessMsg")}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Assessments Feed */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-blue-600" />
                <span>{t("ssRecentAssessments")}</span>
              </h3>
              <button 
                type="button"
                onClick={() => onNavigateTab("assessments")}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
              >
                <span>{t("ssViewAll")}</span>
                <ArrowRight className={`w-3.5 h-3.5 ${isRTL ? "rotate-180" : ""}`} />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {assessments.slice(0, 4).map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-700 shrink-0 font-mono text-xs">
                      {a.readinessScore}%
                    </div>
                    <div className="min-w-0">
                      <p className="font-black text-slate-900 truncate">{a.athleteName}</p>
                      <p className="text-[10px] text-slate-400">
                        {a.assessmentDate} • {t("ssEvaluatorPrefix")} {a.evaluatorName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {a.totalScore}/100
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Video Analyses & Top Athletes */}
        <div className="lg:col-span-5 space-y-6">
          {/* Video Analysis Showcase */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                <Video className="w-4 h-4 text-purple-600" />
                <span>{t("ssVideoAnalysisKinetics")}</span>
              </h3>
              <button 
                type="button"
                onClick={() => onNavigateTab("video")}
                className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1 cursor-pointer"
              >
                <span>{t("ssLibraryBtn")}</span>
                <ArrowRight className={`w-3.5 h-3.5 ${isRTL ? "rotate-180" : ""}`} />
              </button>
            </div>

            <div className="space-y-3">
              {videoAnalyses.map((v) => (
                <div key={v.id} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-black text-slate-900 line-clamp-1">{v.title}</span>
                    <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 text-[10px] font-mono shrink-0">
                      {formatNumber(v.observations.length)} {t("ssObsShort")}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-2">
                    {v.symmetryNotes || v.correctiveDrillsSummary}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200/60">
                    <span>{v.athleteName}</span>
                    <span>{v.analysisDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Pillar Weight Distribution Info */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-xs text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>{t("ssPillarWeightDist")}</span>
              </h4>
              <span className="text-xs font-mono font-bold text-emerald-300">{t("ssPtsTotal100")}</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <p className="text-slate-400 text-[10px]">{t("ssPillarPhysical")}</p>
                <p className="font-black text-sm text-emerald-400 font-mono">{t("ssPillar30Pts")}</p>
              </div>
              <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <p className="text-slate-400 text-[10px]">{t("ssPillarTechnical")}</p>
                <p className="font-black text-sm text-blue-400 font-mono">{t("ssPillar30Pts")}</p>
              </div>
              <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <p className="text-slate-400 text-[10px]">{t("ssPillarMental")}</p>
                <p className="font-black text-sm text-amber-400 font-mono">{t("ssPillar20Pts")}</p>
              </div>
              <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <p className="text-slate-400 text-[10px]">{t("ssPillarNutritionRecovery")}</p>
                <p className="font-black text-sm text-purple-400 font-mono">{t("ssPillar20Pts")}</p>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed italic">
              {t("ssReadinessDisclaimer")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
