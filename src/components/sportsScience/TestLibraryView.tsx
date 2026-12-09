import React, { useState } from "react";
import { 
  Dumbbell, 
  Search, 
  Plus, 
  BookOpen, 
  Info, 
  CheckCircle2, 
  Award, 
  Trash2, 
  Filter,
  X
} from "lucide-react";
import { SportsScienceTestTemplate } from "../../types/sportsScience";
import { useLanguage } from "../../i18n";

interface Props {
  testTemplates: SportsScienceTestTemplate[];
  onSaveTemplate: (template: SportsScienceTestTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  canManage: boolean;
}

const BUILTIN_TEST_LOCALE: Record<
  string,
  {
    name: { fr: string; es: string };
    instructions: { fr: string; es: string };
    scoringRules: { fr: string; es: string };
  }
> = {
  "test-01": {
    name: { fr: "Sprint 30 Mètres", es: "Sprint de 30 Metros" },
    instructions: {
      fr: "Sprinter le plus vite possible depuis un départ arrêté à travers les cellules à 30 mètres.",
      es: "Correr a máxima velocidad desde salida estática pasando por puertas de cronometraje a 30 metros.",
    },
    scoringRules: {
      fr: "< 3.90s : Excellent, 3.91–4.10s : Très bien, 4.11–4.30s : Bien, > 4.30s : À développer",
      es: "< 3.90s: Excelente, 3.91–4.10s: Muy bueno, 4.11–4.30s: Bueno, > 4.30s: Por desarrollar",
    },
  },
  "test-02": {
    name: { fr: "Saut Vertical CMJ", es: "Salto Vertical CMJ" },
    instructions: {
      fr: "Effectuer un saut vertical maximal mains sur les hanches sur tapis de contact.",
      es: "Realizar un salto vertical máximo con las manos en la cadera sobre alfombra de contacto.",
    },
    scoringRules: {
      fr: "> 52 cm : Excellent, 45–52 cm : Bien, < 40 cm : Travail explosif requis",
      es: "> 52 cm: Excelente, 45–52 cm: Bueno, < 40 cm: Requiere potencia explosiva",
    },
  },
  "test-03": {
    name: { fr: "Test Yo-Yo Récupération (Niveau 1)", es: "Test Yo-Yo Recuperación (Nivel 1)" },
    instructions: {
      fr: "Courses navettes répétées 2×20m avec 10s de récupération active à vitesse progressive.",
      es: "Carreras repetidas de 2×20m con 10s de recuperación activa a velocidad creciente.",
    },
    scoringRules: {
      fr: "> Niv. 18 : Professionnel, Niv. 15–17 : Élite Jeunes, < Niv. 14 : En développement",
      es: "> Nivel 18: Profesional, Nivel 15–17: Élite Juvenil, < Nivel 14: En desarrollo",
    },
  },
  "test-04": {
    name: { fr: "Test d'Agilité en T (T-Test)", es: "Test de Agilidad en T (T-Test)" },
    instructions: {
      fr: "Sprint avant 9,1m, pas chassés gauche 4,5m, droite 9,1m, gauche 4,5m puis recul 9,1m.",
      es: "Sprint frontal 9.1m, desplazamiento lateral izq. 4.5m, der. 9.1m, izq. 4.5m y retroceso 9.1m.",
    },
    scoringRules: {
      fr: "< 9.5s : Élite, 9.5–10.2s : Au-dessus de la moyenne, > 10.5s : En développement",
      es: "< 9.5s: Élite, 9.5–10.2s: Superior al promedio, > 10.5s: En desarrollo",
    },
  },
};

export default function TestLibraryView({
  testTemplates,
  onSaveTemplate,
  onDeleteTemplate,
  canManage
}: Props) {
  const { language, t } = useLanguage();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [category, setCategory] = useState<"physical" | "technical" | "mental" | "nutrition_recovery">("physical");
  const [unit, setUnit] = useState("sec");
  const [instructionsAr, setInstructionsAr] = useState("");
  const [scoringRulesAr, setScoringRulesAr] = useState("");
  const [targetSports, setTargetSports] = useState("Football, Basketball, Athletics");
  const [referenceInfo, setReferenceInfo] = useState("");

  const filteredTests = testTemplates.filter(t => {
    const matchesSearch = 
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.nameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.instructionsAr.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || t.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim()) return;

    const newTemplate: SportsScienceTestTemplate = {
      id: `test-${Date.now()}`,
      name: name.trim() || nameAr.trim(),
      nameAr: nameAr.trim(),
      category,
      unit: unit.trim() || "unit",
      instructions: instructionsAr.trim(),
      instructionsAr: instructionsAr.trim(),
      scoringRules: scoringRulesAr.trim(),
      scoringRulesAr: scoringRulesAr.trim(),
      targetSports: targetSports.split(",").map(s => s.trim()).filter(Boolean),
      ageGroups: ["U14", "U16", "U18", "Senior"],
      referenceStandardInfo: referenceInfo.trim() || undefined,
      isStandard: false
    };

    onSaveTemplate(newTemplate);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6" id="test-library-view">
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">
              {t("ssTestLibTitle")}
            </h2>
            <p className="text-xs text-slate-500">
              {t("ssTestLibSub")}
            </p>
          </div>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => {
              setName("");
              setNameAr("");
              setIsModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs transition-all flex items-center gap-2 shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{t("ssAddTestProtocolBtn")}</span>
          </button>
        )}
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("ssSearchProtocolPlaceholder")}
            className="w-full ps-9 pe-3 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:border-emerald-500 focus:outline-hidden bg-slate-50/50"
          />
        </div>
        <div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:outline-hidden"
          >
            <option value="all">{t("ssAllCategories")}</option>
            <option value="physical">{t("ssPillarPhysical")}</option>
            <option value="technical">{t("ssPillarTechnical")}</option>
            <option value="mental">{t("ssPillarMental")}</option>
            <option value="nutrition_recovery">{t("ssPillarNutritionRecovery")}</option>
          </select>
        </div>
      </div>

      {/* Test Protocols Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTests.map((test) => {
          const builtin = BUILTIN_TEST_LOCALE[test.id];
          const primaryTitle =
            language === "ar"
              ? test.nameAr || test.name
              : (language === "fr" || language === "es") && builtin
              ? builtin.name[language]
              : test.name || test.nameAr;
          const secondaryTitle = language === "ar" ? test.name : test.nameAr;
          const instrText =
            language === "ar"
              ? test.instructionsAr || test.instructions
              : (language === "fr" || language === "es") && builtin
              ? builtin.instructions[language]
              : test.instructions || test.instructionsAr;
          const rulesText =
            language === "ar"
              ? test.scoringRulesAr || test.scoringRules
              : (language === "fr" || language === "es") && builtin
              ? builtin.scoringRules[language]
              : test.scoringRules || test.scoringRulesAr;
          const categoryLabel =
            test.category === "physical"
              ? t("ssPillarPhysical")
              : test.category === "technical"
              ? t("ssPillarTechnical")
              : test.category === "mental"
              ? t("ssPillarMental")
              : t("ssPillarNutritionRecovery");

          return (
          <div
            key={test.id}
            className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-black text-base text-slate-900">{primaryTitle}</h3>
                  {secondaryTitle && secondaryTitle !== primaryTitle && (
                    <p className="text-[11px] text-slate-400 font-medium font-mono">{secondaryTitle}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                    {categoryLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                    {test.unit}
                  </span>
                </div>
              </div>

              {/* Instructions */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">
                  {t("ssExecutionProtocolLabel")}
                </span>
                <p className="text-slate-700 leading-relaxed font-medium">
                  {instrText}
                </p>
              </div>

              {/* Scoring Rules */}
              <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-1 text-xs">
                <span className="text-[10px] font-bold text-emerald-800 block uppercase">
                  {t("ssScoringCriteriaLabel")}
                </span>
                <p className="text-emerald-950 leading-relaxed font-medium">
                  {rulesText}
                </p>
              </div>

              {/* Target sports and citation */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 pt-1">
                <span>{t("ssTargetSportsLabel")} {test.targetSports.join(" • ")}</span>
                {test.referenceStandardInfo && (
                  <span className="italic truncate max-w-xs">{test.referenceStandardInfo}</span>
                )}
              </div>
            </div>

            {canManage && !test.isStandard && (
              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(t("ssDeleteCustomTestConfirm"))) {
                      onDeleteTemplate(test.id);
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

      {/* Add Test Protocol Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">
                {t("ssAddTestProtocolBtn")}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssTestNamePrimaryLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder="CMJ"
                    className="w-full px-3 py-2 border rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    {t("ssTestNameEnLabel")}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Countermovement Jump"
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />
                </div>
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
                    placeholder="sec, cm, reps, level, %"
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono font-bold"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  {t("ssExecInstructionsLabel")}
                </label>
                <textarea
                  rows={2}
                  required
                  value={instructionsAr}
                  onChange={(e) => setInstructionsAr(e.target.value)}
                  placeholder={t("ssExecInstructionsPlaceholder")}
                  className="w-full px-3 py-2 border rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  {t("ssScoringCriteriaLabel")}
                </label>
                <textarea
                  rows={2}
                  required
                  value={scoringRulesAr}
                  onChange={(e) => setScoringRulesAr(e.target.value)}
                  placeholder={t("ssScoringCriteriaPlaceholder")}
                  className="w-full px-3 py-2 border rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  {t("ssSciReferenceOptional")}
                </label>
                <input
                  type="text"
                  value={referenceInfo}
                  onChange={(e) => setReferenceInfo(e.target.value)}
                  placeholder="FIFA / BOSCO / Bangsbo..."
                  className="w-full px-3 py-2 border rounded-xl text-xs"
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
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs transition-all shadow-xs cursor-pointer"
                >
                  {t("ssSaveTestBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
