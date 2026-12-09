import React, { useState } from "react";
import { 
  Video, 
  Plus, 
  ExternalLink, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Play, 
  Compass, 
  Trash2, 
  ChevronRight, 
  Sparkles,
  Info,
  X
} from "lucide-react";
import { 
  SportsScienceAthlete, 
  SportsScienceVideoAnalysis, 
  VideoObservation 
} from "../../types/sportsScience";
import { useLanguage } from "../../i18n";

interface Props {
  videoAnalyses: SportsScienceVideoAnalysis[];
  athletes: SportsScienceAthlete[];
  onSaveVideoAnalysis: (analysis: SportsScienceVideoAnalysis) => void;
  onDeleteVideoAnalysis: (id: string) => void;
  canManage: boolean;
}

export default function VideoAnalysisView({
  videoAnalyses,
  athletes,
  onSaveVideoAnalysis,
  onDeleteVideoAnalysis,
  canManage
}: Props) {
  const { t, L, formatNumber } = useLanguage();

  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string>(videoAnalyses[0]?.id || "");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [targetAthleteId, setTargetAthleteId] = useState(athletes[0]?.id || "");
  const [title, setTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("https://www.youtube.com/watch?v=aqz-KE-bpKQ");
  const [symmetryNotes, setSymmetryNotes] = useState("");
  const [correctiveSummary, setCorrectiveSummary] = useState("");
  const [observations, setObservations] = useState<VideoObservation[]>(() => [
    {
      id: "obs-init-1",
      timestampSeconds: 15,
      timestampLabel: "00:15",
      category: "biomechanical_symmetry",
      note: L({
        en: "Balanced start with visually estimated ~45° torso lean angle.",
        ar: "انطلاق متوازن وزاوية ميل جذع مقدرة بصرياً بحوالي 45 درجة.",
        fr: "Départ équilibré avec inclinaison du buste estimée visuellement à ~45°.",
        es: "Arranque equilibrado con inclinación de torso estimada visualmente en ~45°.",
      }),
      jointAngleEstDeg: 45,
      drillRecommendation: L({
        en: "10m stationary sprint start drill",
        ar: "تمرين انطلاق من الثبات 10 أمتار",
        fr: "Exercice de démarrage arrêté sur 10m",
        es: "Ejercicio de arranque estático 10m",
      })
    }
  ]);

  // Current active analysis
  const currentAnalysis = videoAnalyses.find(v => v.id === selectedAnalysisId) || videoAnalyses[0];

  const handleAddObservation = () => {
    const newObs: VideoObservation = {
      id: `obs-${Date.now()}`,
      timestampSeconds: 30,
      timestampLabel: "00:30",
      category: "technical",
      note: "",
      jointAngleEstDeg: 90,
      drillRecommendation: ""
    };
    setObservations([...observations, newObs]);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const athlete = athletes.find(a => a.id === targetAthleteId) || athletes[0];
    if (!athlete || !title.trim()) return;

    const newAnalysis: SportsScienceVideoAnalysis = {
      id: `vid-${Date.now()}`,
      athleteId: athlete.id,
      athleteName: athlete.fullName,
      title: title.trim(),
      videoUrl: videoUrl.trim(),
      analysisDate: new Date().toISOString().slice(0, 10),
      observations,
      symmetryNotes: symmetryNotes || L({
        en: "Very good kinetic symmetry with no visible bilateral deficits.",
        ar: "التماثل الحركي جيد جداً بدون فجوات واضحة.",
        fr: "Très bonne symétrie cinétique sans déséquilibre notable.",
        es: "Muy buena simetría cinética sin déficits bilaterales visibles.",
      }),
      correctiveDrillsSummary: correctiveSummary || L({
        en: "Preventive strength conditioning and ankle stability drills.",
        ar: "تدريبات التقوية الوقائية واستقرار الكاحل.",
        fr: "Renforcement préventif et exercices de stabilité de la cheville.",
        es: "Acondicionamiento preventivo y estabilidad de tobillo.",
      }),
      evaluatorName: L({ en: "C. Ayman Ali Mahmoud", ar: "ك. أيمن علي محمود", fr: "C. Ayman Ali Mahmoud", es: "C. Ayman Ali Mahmoud" }),
      createdAt: new Date().toISOString()
    };

    onSaveVideoAnalysis(newAnalysis);
    setSelectedAnalysisId(newAnalysis.id);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6" id="video-analysis-view">
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">
              {t("ssVideoLabTitle")}
            </h2>
            <p className="text-xs text-slate-500">
              {t("ssVideoLabSub")}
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
            <span>{t("ssNewVideoAnalysisBtn")}</span>
          </button>
        )}
      </div>

      {/* Main Analysis Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Video List Selector */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="font-bold text-xs text-slate-600 px-1">
            {t("ssArchivedSessionsTitle")} ({formatNumber(videoAnalyses.length)})
          </h3>
          <div className="space-y-2.5">
            {videoAnalyses.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedAnalysisId(item.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer text-xs space-y-2 ${
                  currentAnalysis?.id === item.id 
                    ? "bg-purple-50/70 border-purple-400 shadow-xs" 
                    : "bg-white border-slate-200/80 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-black text-slate-900 line-clamp-1">{item.title}</h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white border border-slate-200 shrink-0">
                    {formatNumber(item.observations.length)} {t("ssTagsShort")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-bold text-slate-700">{item.athleteName}</span>
                  <span className="font-mono">{item.analysisDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Active Video Analysis Details */}
        <div className="lg:col-span-8 space-y-5">
          {currentAnalysis ? (
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900">{currentAnalysis.title}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                      {currentAnalysis.athleteName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {currentAnalysis.analysisDate} • {t("ssEvaluatorPrefix")} {currentAnalysis.evaluatorName}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={currentAnalysis.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 font-bold text-xs flex items-center gap-1.5 transition-all shadow-2xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{t("ssWatchExternalBtn")}</span>
                  </a>

                  {canManage && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(t("ssDeleteVideoConfirm"))) {
                          onDeleteVideoAnalysis(currentAnalysis.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title={t("delete")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scientific Disclaimer Note */}
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {t("ssVideoScientificDisclaimer")}
                </p>
              </div>

              {/* Symmetry & Corrective Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">
                    {t("ssSymmetryObservationLabel")}
                  </span>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {currentAnalysis.symmetryNotes}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">
                    {t("ssCorrectiveDrillsSummaryLabel")}
                  </span>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {currentAnalysis.correctiveDrillsSummary}
                  </p>
                </div>
              </div>

              {/* Timestamped Observations Timeline */}
              <div className="space-y-3">
                <h4 className="font-black text-xs text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <span>{t("ssTimestampObsTitle")}</span>
                </h4>

                <div className="space-y-3">
                  {currentAnalysis.observations.map((obs) => {
                    const catLabel =
                      obs.category === "technical"
                        ? t("ssObsCategoryTechnical")
                        : obs.category === "biomechanical_symmetry"
                        ? t("ssObsCategorySymmetry")
                        : obs.category === "tactical"
                        ? t("ssObsCategoryTactical")
                        : obs.category === "corrective_drill"
                        ? t("ssObsCategoryCorrective")
                        : obs.category;
                    return (
                    <div
                      key={obs.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-purple-300 shadow-2xs space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-400 font-mono font-bold text-xs flex items-center gap-1">
                            <Play className="w-3 h-3 fill-emerald-400" />
                            {obs.timestampLabel}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-bold">
                            {catLabel}
                          </span>
                        </div>

                        {obs.jointAngleEstDeg !== undefined && (
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[11px] font-bold flex items-center gap-1">
                            <Compass className="w-3 h-3 text-purple-600" />
                            <span>{t("ssEstimatedAngleLabel")} {obs.jointAngleEstDeg}°</span>
                          </span>
                        )}
                      </div>

                      <p className="text-slate-800 font-medium leading-relaxed">
                        {obs.note}
                      </p>

                      {obs.drillRecommendation && (
                        <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 font-bold text-[11px] flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{t("ssTargetDrillPrefix")} {obs.drillRecommendation}</span>
                        </div>
                      )}
                    </div>
                  );})}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border rounded-3xl p-12 text-center text-slate-400">
              {t("ssNoVideoSessions")}
            </div>
          )}
        </div>
      </div>

      {/* New Video Analysis Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-5 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-base font-black text-slate-900">
                {t("ssNewVideoModalTitle")}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  {t("ssTargetAthleteLabel")}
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
                  {t("ssSessionTitleLabel")}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t("ssSessionTitlePlaceholder")}
                  className="w-full px-3 py-2 border rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  {t("ssExternalVideoUrlLabel")}
                </label>
                <input
                  type="url"
                  required
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-xs font-mono"
                  dir="ltr"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssSymmetryObservationLabel")}
                  </label>
                  <textarea
                    rows={2}
                    value={symmetryNotes}
                    onChange={(e) => setSymmetryNotes(e.target.value)}
                    placeholder={t("ssSymmetryPlaceholder")}
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssCorrectiveDrillsSummaryLabel")}
                  </label>
                  <textarea
                    rows={2}
                    value={correctiveSummary}
                    onChange={(e) => setCorrectiveSummary(e.target.value)}
                    placeholder={t("ssCorrectivePlaceholder")}
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Observations Builder */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-slate-700">
                    {t("ssTimestampObservationsCount")} ({formatNumber(observations.length)})
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddObservation}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t("ssAddNoteBtn")}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {observations.map((obs, idx) => (
                    <div key={obs.id} className="p-3 bg-slate-50 border rounded-xl space-y-2 text-xs">
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <input
                            type="text"
                            value={obs.timestampLabel}
                            onChange={(e) => {
                              const updated = [...observations];
                              updated[idx].timestampLabel = e.target.value;
                              setObservations(updated);
                            }}
                            placeholder="00:25"
                            className="w-full px-2 py-1 border rounded-lg text-xs font-mono font-bold bg-white"
                            dir="ltr"
                          />
                        </div>
                        <div>
                          <select
                            value={obs.category}
                            onChange={(e) => {
                              const updated = [...observations];
                              updated[idx].category = e.target.value as any;
                              setObservations(updated);
                            }}
                            className="w-full px-2 py-1 border rounded-lg text-xs bg-white"
                          >
                            <option value="technical">{t("ssObsCategoryTechnical")}</option>
                            <option value="biomechanical_symmetry">{t("ssObsCategorySymmetry")}</option>
                            <option value="tactical">{t("ssObsCategoryTactical")}</option>
                            <option value="corrective_drill">{t("ssObsCategoryCorrective")}</option>
                          </select>
                        </div>
                        <div>
                          <input
                            type="number"
                            value={obs.jointAngleEstDeg || 90}
                            onChange={(e) => {
                              const updated = [...observations];
                              updated[idx].jointAngleEstDeg = Number(e.target.value);
                              setObservations(updated);
                            }}
                            placeholder={t("ssEstimatedAngleLabel")}
                            className="w-full px-2 py-1 border rounded-lg text-xs font-mono bg-white"
                            dir="ltr"
                          />
                        </div>
                      </div>

                      <input
                        type="text"
                        required
                        value={obs.note}
                        onChange={(e) => {
                          const updated = [...observations];
                          updated[idx].note = e.target.value;
                          setObservations(updated);
                        }}
                        placeholder={t("ssObsNotePlaceholder")}
                        className="w-full px-2 py-1.5 border rounded-lg text-xs bg-white"
                      />

                      <input
                        type="text"
                        value={obs.drillRecommendation || ""}
                        onChange={(e) => {
                          const updated = [...observations];
                          updated[idx].drillRecommendation = e.target.value;
                          setObservations(updated);
                        }}
                        placeholder={t("ssObsDrillPlaceholder")}
                        className="w-full px-2 py-1 border rounded-lg text-xs bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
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
                  {t("ssSaveAnalysisBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
