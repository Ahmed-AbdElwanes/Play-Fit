import React, { useState } from "react";
import { 
  Target, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Trash2, 
  TrendingUp, 
  Dumbbell, 
  Layers,
  X
} from "lucide-react";
import { 
  SportsScienceAthlete, 
  SportsScienceGoal 
} from "../../types/sportsScience";
import { useLanguage } from "../../i18n";

interface Props {
  goals: SportsScienceGoal[];
  athletes: SportsScienceAthlete[];
  onSaveGoal: (goal: SportsScienceGoal) => void;
  onDeleteGoal: (id: string) => void;
  canManage: boolean;
}

export default function GoalsTrainingCyclesView({
  goals,
  athletes,
  onSaveGoal,
  onDeleteGoal,
  canManage
}: Props) {
  const { t, formatNumber } = useLanguage();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterAthlete, setFilterAthlete] = useState("all");

  // Form State
  const [targetAthleteId, setTargetAthleteId] = useState(athletes[0]?.id || "");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"physical" | "technical" | "mental" | "nutrition_recovery">("physical");
  const [baselineValue, setBaselineValue] = useState<number>(4.15);
  const [targetValue, setTargetValue] = useState<number>(3.95);
  const [currentValue, setCurrentValue] = useState<number>(4.02);
  const [unit, setUnit] = useState("sec");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [targetDate, setTargetDate] = useState("2026-12-31");
  const [microCycleWeek, setMicroCycleWeek] = useState<number>(1);
  const [comments, setComments] = useState("");

  const filteredGoals = goals.filter(g => {
    const matchesCat = filterCategory === "all" || g.category === filterCategory;
    const matchesAth = filterAthlete === "all" || g.athleteId === filterAthlete;
    return matchesCat && matchesAth;
  });

  const calculateProgressSafe = (base: number, target: number, current: number): number => {
    if (base === target) return 100;
    // Lower is better (e.g. sprint seconds, body fat)
    if (target < base) {
      const totalDelta = base - target;
      const currentDelta = base - current;
      if (totalDelta <= 0) return 0;
      const pct = Math.round((currentDelta / totalDelta) * 100);
      return Math.max(0, Math.min(100, pct));
    } else {
      // Higher is better (e.g. jump cm, passing %)
      const totalDelta = target - base;
      const currentDelta = current - base;
      if (totalDelta <= 0) return 0;
      const pct = Math.round((currentDelta / totalDelta) * 100);
      return Math.max(0, Math.min(100, pct));
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const athleteIdToUse = targetAthleteId || athletes[0]?.id;
    if (!title.trim() || !athleteIdToUse) return;

    const progress = calculateProgressSafe(baselineValue, targetValue, currentValue);
    const newGoal: SportsScienceGoal = {
      id: `goal-${Date.now()}`,
      athleteId: athleteIdToUse,
      title: title.trim(),
      category,
      baselineValue,
      targetValue,
      currentValue,
      unit: unit.trim() || "unit",
      startDate,
      targetDate,
      progressPct: progress,
      status: progress >= 100 ? "achieved" : "in_progress",
      evaluatorComments: comments.trim() || undefined,
      microCycleWeek: Number(microCycleWeek) || 1
    };

    onSaveGoal(newGoal);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6" id="goals-training-cycles-view">
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">
              {t("ssGoalsTitle")}
            </h2>
            <p className="text-xs text-slate-500">
              {t("ssGoalsSub")}
            </p>
          </div>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => {
              setTitle("");
              setIsModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs transition-all flex items-center gap-2 shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{t("ssSetNewGoalBtn")}</span>
          </button>
        )}
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <select
            value={filterAthlete}
            onChange={(e) => setFilterAthlete(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:outline-hidden"
          >
            <option value="all">{t("ssAllAthletes")}</option>
            {athletes.map(a => (
              <option key={a.id} value={a.id}>{a.fullName} ({a.sport})</option>
            ))}
          </select>
        </div>
        <div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:outline-hidden"
          >
            <option value="all">{t("ssAllCategories")}</option>
            <option value="physical">{t("ssCatPhysicalGoals")}</option>
            <option value="technical">{t("ssCatTechnicalGoals")}</option>
            <option value="mental">{t("ssCatMentalGoals")}</option>
            <option value="nutrition_recovery">{t("ssCatRecoveryGoals")}</option>
          </select>
        </div>
      </div>

      {/* Goals Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredGoals.map((g) => {
          const ath = athletes.find(a => a.id === g.athleteId);
          return (
            <div
              key={g.id}
              className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Title & Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-black text-sm text-slate-900 leading-tight">{g.title}</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-bold">
                      {ath?.fullName || t("ssAthleteFallback")} • {ath?.sport}
                    </p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                    g.status === "achieved"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-purple-50 text-purple-800 border-purple-200"
                  }`}>
                    {g.status === "achieved" ? t("ssGoalAchieved") : t("ssGoalInProgress")}
                  </span>
                </div>

                {/* Numbers Row */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block">{t("ssBaselineWord")}</span>
                    <span className="font-mono font-bold text-xs text-slate-700" dir="ltr">{g.baselineValue} {g.unit}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">{t("ssCurrentWord")}</span>
                    <span className="font-mono font-black text-xs text-purple-700" dir="ltr">{g.currentValue} {g.unit}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">{t("ssTargetWord")}</span>
                    <span className="font-mono font-bold text-xs text-emerald-700" dir="ltr">{g.targetValue} {g.unit}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-500">{t("ssGoalProgressLabel")}</span>
                    <span className="text-purple-700 font-mono font-black">{formatNumber(g.progressPct)}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        g.progressPct >= 100 ? "bg-emerald-500" : "bg-gradient-to-r from-purple-500 to-emerald-400"
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, g.progressPct))}%` }}
                    />
                  </div>
                </div>

                {/* Cycle & Dates */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1 font-bold text-slate-600">
                    <Layers className="w-3.5 h-3.5 text-purple-500" />
                    <span>{t("ssMicrocycleWeekText", { week: g.microCycleWeek || 1 })}</span>
                  </span>
                  <span className="font-mono" dir="ltr">
                    {g.startDate} ➔ {g.targetDate}
                  </span>
                </div>

                {g.evaluatorComments && (
                  <p className="text-[11px] text-slate-600 bg-slate-50/80 p-2.5 rounded-xl italic">
                    &quot;{g.evaluatorComments}&quot;
                  </p>
                )}
              </div>

              {canManage && (
                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(t("ssDeleteGoalConfirm"))) {
                        onDeleteGoal(g.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    title={t("delete")}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Set Goal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">
                {t("ssGoalModalTitle")}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  {t("ssAthleteFallback")}
                </label>
                {athletes.length === 0 ? (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
                    ⚠️ {t("ssNoAthletesWarning")}
                  </div>
                ) : (
                  <select
                    value={targetAthleteId}
                    onChange={(e) => setTargetAthleteId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-bold bg-white"
                  >
                    {athletes.map(a => (
                      <option key={a.id} value={a.id}>{a.fullName} ({a.sport})</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  {t("ssGoalTitleLabel")}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t("ssGoalTitlePlaceholder")}
                  className="w-full px-3 py-2 border rounded-xl text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssCategoryLabel")}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-bold bg-white"
                  >
                    <option value="physical">{t("ssPillarPhysical")}</option>
                    <option value="technical">{t("ssPillarTechnical")}</option>
                    <option value="mental">{t("ssPillarMental")}</option>
                    <option value="nutrition_recovery">{t("ssPillarNutritionRecovery")}</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssUnitLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="sec, cm, %, kg, pts"
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono font-bold"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssBaselineWord")}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={baselineValue}
                    onChange={(e) => setBaselineValue(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssCurrentWord")}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={currentValue}
                    onChange={(e) => setCurrentValue(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssTargetWord")}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={targetValue}
                    onChange={(e) => setTargetValue(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssStartDateLabel")}
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-2 py-1.5 border rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssTargetDateLabel")}
                  </label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-2 py-1.5 border rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssMicrocycleWkLabel")}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="52"
                    value={microCycleWeek}
                    onChange={(e) => setMicroCycleWeek(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  {t("ssCoachingCommentsLabel")}
                </label>
                <textarea
                  rows={2}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder={t("ssCoachingCommentsPlaceholder")}
                  className="w-full px-3 py-1.5 border rounded-xl text-xs"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={athletes.length === 0}
                  className={`px-5 py-2 rounded-xl font-black text-xs transition-all shadow-xs ${
                    athletes.length === 0
                      ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                      : "bg-purple-600 hover:bg-purple-500 text-white cursor-pointer"
                  }`}
                >
                  {t("ssSaveGoalBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
