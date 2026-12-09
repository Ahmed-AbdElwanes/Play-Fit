import React, { useState, useEffect } from "react";
import { Sparkles, AlertTriangle, ShieldCheck, Cpu, Lightbulb } from "lucide-react";
import { Transaction, Debt, Targets } from "../types";
import { useLanguage, Language } from "../i18n";

interface AISummaryViewProps {
  transactions: Transaction[];
  debts: Debt[];
  brands: string[];
  targets: Targets;
}

const PRE_SEEDED_SUMMARIES: Record<Language, string> = {
  en: `
### Executive Financial Analysis (Baseline Brief)

**Business Health Overview**
The corporate portfolio is showing strong growth this month. Led by our high-performing fitness clubs and sports academy operations, net revenue has surpassed operating costs with a healthy cash cushion.

**High-Impact Key Insights**
* **Operating expenses rose by 18% this month.** Driven mainly by equipment acquisitions and facility upgrades for Play Fit branches.
* **Play Fit generated the highest revenue share.** Court bookings, athlete programs, and club memberships remain the strongest revenue engine.
* **Logistics & transport costs are slightly above average.** Supply chain and fleet expenses require ongoing monitoring.
* **Net profit improved by 22%.** Supported by stronger subscription retention and commercial deals.

**Strategic Business Recommendations**
1. **Capitalize on Play Fit growth:** Optimize peak-hour court pricing and athlete package renewals.
2. **Review vendor & logistics contracts:** Renegotiate transport and recurring supplier terms to lower operational overhead.
  `.trim(),
  ar: `
### التحليل المالي التنفيذي (ملخص مبدئي)

**نظرة عامة على الأداء المالي**
تُظهر محفظة المجموعة نمواً قوياً هذا الشهر. وبقيادة أندية اللياقة البدنية وأكاديميات بلاي فيت، تجاوزت صافي الإيرادات التكاليف التشغيلية مع الحفاظ على سيولة نقدية مستقرة.

**أبرز المؤشرات والتحليلات**
* **ارتفعت المصروفات التشغيلية بنسبة 18% هذا الشهر.** وذلك نتيجة الاستثمار في تجهيزات وتطوير مرافق فروع بلاي فيت.
* **حقق قطاع Play Fit أعلى حصة من الإيرادات.** لا تزال اشتراكات اللاعبين وحجوزات الملاعب المحرك الرئيسي للنمو.
* **تكاليف النقل واللوجستيات أعلى من المتوسط.** يُنصح بمراقبة بنود التشغيل والوقود وسلاسل الإمداد.
* **تحسن صافي الأرباح بنسبة 22%.** بفضل ارتفاع معدلات تجديد الاشتراكات وعقود الشركات.

**التوصيات الاستراتيجية**
1. **تعظيم عوائد Play Fit:** تحسين تسعير ساعات الذروة وتعزيز باقات تجديد اشتراكات اللاعبين.
2. **مراجعة عقود الموردين واللوجستيات:** إعادة التفاوض على عقود النقل والتوريد لتقليل الأعباء التشغيلية.
  `.trim(),
  fr: `
### Analyse Financière Exécutive (Synthèse de Référence)

**Aperçu de la Santé Financière**
Le portefeuille affiche une croissance solide ce mois-ci. Porté par nos clubs de fitness et académies sportives Play Fit, le revenu net dépasse les coûts opérationnels avec une trésorerie saine.

**Points Clés à Fort Impact**
* **Les dépenses opérationnelles ont augmenté de 18 % ce mois-ci.** Principalement dues à l'acquisition d'équipements et à la modernisation des agences Play Fit.
* **Play Fit génère la plus forte part des revenus.** Les réservations de terrains, programmes sportifs et abonnements restent le moteur principal.
* **Les frais logistiques sont légèrement supérieurs à la moyenne.** Les coûts de transport nécessitent un suivi attentif.
* **Le bénéfice net a progressé de 22 %.** Soutenu par une meilleure fidélisation et de nouveaux contrats commerciaux.

**Recommandations Stratégiques**
1. **Capitaliser sur la croissance Play Fit :** Optimiser la tarification aux heures de pointe et le renouvellement des forfaits.
2. **Réviser les contrats logistiques et fournisseurs :** Renégocier les tarifs récurrents pour réduire les frais généraux.
  `.trim(),
  es: `
### Análisis Financiero Ejecutivo (Informe Base)

**Resumen de Salud Financiera**
La cartera corporativa muestra un sólido crecimiento este mes. Impulsado por nuestros clubes deportivos y academias Play Fit, el ingreso neto ha superado los costos operativos con un buen respaldo de caja.

**Hallazgos Clave de Alto Impacto**
* **Los gastos operativos aumentaron un 18% este mes.** Impulsados principalmente por adquisición de equipamiento y mejoras en sedes Play Fit.
* **Play Fit generó la mayor participación de ingresos.** Las reservas de pistas, programas de atletas y membresías siguen siendo el motor principal.
* **Los costos logísticos están por encima del promedio.** Los gastos de transporte y suministro requieren monitoreo continuo.
* **El beneficio neto mejoró un 22%.** Respaldado por mayor retención de suscripciones y acuerdos comerciales.

**Recomendaciones Estratégicas**
1. **Capitalizar el crecimiento de Play Fit:** Optimizar tarifas en horas pico y renovaciones de paquetes deportivos.
2. **Revisar contratos con proveedores y logística:** Renegociar términos recurrentes para reducir gastos operativos.
  `.trim(),
};

export default function AISummaryView({
  transactions,
  debts,
  brands,
  targets,
}: AISummaryViewProps) {
  const { language, t } = useLanguage();
  const [hasCustomAiSummary, setHasCustomAiSummary] = useState(false);
  const [summary, setSummary] = useState<string>(() => PRE_SEEDED_SUMMARIES[language]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!hasCustomAiSummary) {
      setSummary(PRE_SEEDED_SUMMARIES[language]);
    }
  }, [language, hasCustomAiSummary]);

  const handleGenerateLiveSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ai-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transactions,
          debts,
          brands,
          targets,
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || t("aiSummaryErrorHeading"));
      }

      if (data.summary) {
        setSummary(data.summary);
        setHasCustomAiSummary(true);
      } else {
        throw new Error(t("aiSummaryErrorHeading"));
      }
    } catch (err: any) {
      console.warn("AI Generation fallback activated: ", err.message);
      setError(err.message || t("aiSummaryFallbackNote"));
    } finally {
      setLoading(false);
    }
  };

  const renderFormattedSummary = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      const cleanLine = line.trim();
      if (!cleanLine) return <div key={idx} className="h-2" />;
      if (cleanLine.startsWith("###")) {
        return (
          <h4 key={idx} className="text-base font-bold text-[#0B1F3A] mt-4 mb-2">
            {cleanLine.replace("###", "").trim()}
          </h4>
        );
      }
      if (cleanLine.startsWith("##")) {
        return (
          <h3 key={idx} className="text-lg font-bold text-[#0B1F3A] mt-6 mb-3">
            {cleanLine.replace("##", "").trim()}
          </h3>
        );
      }
      if (cleanLine.startsWith("**") && cleanLine.endsWith("**")) {
        return (
          <p key={idx} className="font-bold text-slate-800 text-sm mt-3">
            {cleanLine.replace(/\*\*/g, "")}
          </p>
        );
      }
      if (cleanLine.startsWith("* **") || cleanLine.startsWith("- **")) {
        const matches = cleanLine.match(/\*\*([^*]+)\*\*(.*)/);
        if (matches) {
          return (
            <li key={idx} className="ms-4 list-disc text-xs text-slate-700 leading-relaxed mb-1.5">
              <strong className="text-[#0B1F3A]">{matches[1]}</strong>
              {matches[2]}
            </li>
          );
        }
      }
      if (cleanLine.startsWith("*") || cleanLine.startsWith("-")) {
        return (
          <li key={idx} className="ms-4 list-disc text-xs text-slate-700 leading-relaxed mb-1.5">
            {cleanLine.substring(1).trim()}
          </li>
        );
      }
      if (/^\d+\./.test(cleanLine)) {
        return (
          <li key={idx} className="ms-4 list-decimal text-xs text-slate-700 leading-relaxed mb-1.5">
            {cleanLine.replace(/^\d+\./, "").trim()}
          </li>
        );
      }
      const parts = cleanLine.split("**");
      if (parts.length > 2) {
        return (
          <p key={idx} className="text-xs text-slate-600 leading-relaxed mb-3">
            {parts.map((p, pIdx) =>
              pIdx % 2 === 1 ? (
                <strong key={pIdx} className="text-[#0B1F3A] font-bold">
                  {p}
                </strong>
              ) : (
                p
              )
            )}
          </p>
        );
      }
      return (
        <p key={idx} className="text-xs text-slate-600 leading-relaxed mb-3">
          {cleanLine}
        </p>
      );
    });
  };

  return (
    <div className="space-y-6" id="ai-summary-view-root">
      {/* Introduction Card */}
      <div
        className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6"
        id="ai-summary-header"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="p-1 rounded-md bg-blue-50 text-blue-700">
              <Cpu className="w-4 h-4" />
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              {t("aiSummaryServerTag")}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900">{t("aiSummaryHeading")}</h3>
          <p className="text-xs text-slate-500">{t("aiSummaryDesc")}</p>
        </div>
        <button
          onClick={handleGenerateLiveSummary}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold text-white bg-[#0B1F3A] hover:bg-slate-800 transition-all shadow-sm shrink-0 disabled:opacity-50 cursor-pointer"
          id="btn-trigger-ai-generation"
        >
          <Sparkles className={`w-4 h-4 text-yellow-400 ${loading ? "animate-spin" : ""}`} />
          {loading ? t("aiSummaryGeneratingBtn") : t("aiSummaryTriggerBtn")}
        </button>
      </div>

      {/* Alert/Warning helper about Secrets configuration */}
      {error && (
        <div
          className="p-4 bg-amber-50 border border-amber-100 text-amber-900 rounded-xl flex items-start gap-3 text-xs"
          id="ai-key-configured-alert"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">{t("aiSummaryErrorHeading")}</p>
            <p className="opacity-90">{error}</p>
            <p className="font-medium pt-1 text-[10px] text-amber-800">
              {t("aiSummaryFallbackNote")}
            </p>
          </div>
        </div>
      )}

      {/* AI Analysis Container */}
      <div
        className="bg-white border border-slate-100 rounded-xl p-8 shadow-xs relative overflow-hidden"
        id="ai-insight-output-card"
      >
        <div className="absolute top-0 end-0 w-64 h-64 bg-slate-50 rounded-full mix-blend-multiply filter blur-3xl opacity-30 pointer-events-none -me-32 -mt-32" />
        <div className="absolute bottom-0 start-0 w-64 h-64 bg-blue-50 rounded-full mix-blend-multiply filter blur-3xl opacity-20 pointer-events-none -ms-32 -mb-32" />

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4" id="ai-loading-state">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-[#0B1F3A] animate-spin" />
              <Sparkles className="w-6 h-6 text-yellow-500 absolute top-5 start-5 animate-pulse" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-bold text-[#0B1F3A] animate-pulse">
                {t("aiSummaryLoadingTitle")}
              </p>
              <p className="text-xs text-slate-500">{t("aiSummaryLoadingSub")}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4" id="ai-content-body">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">{t("aiBriefingHeader")}</h4>
                  <p className="text-[10px] text-slate-400">{t("aiBriefingSub")}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t("auditCheckedBadge")}
              </span>
            </div>

            <div className="prose max-w-none space-y-2">{renderFormattedSummary(summary)}</div>
          </div>
        )}
      </div>
    </div>
  );
}
