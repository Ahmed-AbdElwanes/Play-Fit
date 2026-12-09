import React, { useEffect, useState } from "react";
import { Activity, ShieldCheck, Loader2, UserX } from "lucide-react";
import {
  SportsScienceAthlete,
  SportsScienceAssessment,
  SportsScienceEndorsement
} from "../../types/sportsScience";
import {
  fetchPublicAthleteShowcaseData,
  savePublicCoachEndorsement
} from "../../services/sportsScienceFirestore";
import { useLanguage, LanguageSwitcher } from "../../i18n";
import PublicAthleteShowcase from "./PublicAthleteShowcase";

interface Props {
  athleteCode: string;
}

export default function PublicSharedAthleteView({ athleteCode }: Props) {
  const { L, isRTL, dir } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [athlete, setAthlete] = useState<SportsScienceAthlete | null>(null);
  const [assessments, setAssessments] = useState<SportsScienceAssessment[]>([]);
  const [endorsements, setEndorsements] = useState<SportsScienceEndorsement[]>([]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchPublicAthleteShowcaseData(athleteCode)
      .then((res) => {
        if (!active) return;
        setAthlete(res.athlete);
        setAssessments(res.assessments);
        setEndorsements(res.endorsements);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [athleteCode]);

  const handleAddCoachComment = async (endorsement: SportsScienceEndorsement) => {
    setEndorsements((prev) => [endorsement, ...prev]);
    await savePublicCoachEndorsement(endorsement);
  };

  return (
    <div
      className={`min-h-dvh bg-[#f4f7f5] text-slate-900 flex flex-col ${isRTL ? "font-cairo" : "font-inter"}`}
      dir={dir}
    >
      {/* Minimal Standalone Public Header — Zero System Navigation or Login Links */}
      <header className="bg-[#03190f] text-white border-b border-emerald-900/70 px-4 sm:px-6 py-3 pt-safe sticky top-0 z-40 no-print">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#064e3b] to-[#059669] border border-[#bef264]/35 flex items-center justify-center text-[#bef264] shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-sm sm:text-base font-black tracking-tight block leading-tight truncate">
                PLAY FIT
              </span>
              <span className="text-[11px] text-[#bef264]/90 font-semibold block truncate">
                {L({
                  en: "Verified Athlete Profile",
                  ar: "ملف رياضي معتمد للعرض العام",
                  fr: "Profil Athlète Vérifié",
                  es: "Perfil de Atleta Verificado"
                })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#bef264]/10 text-[#bef264] border border-[#bef264]/25">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {L({
                  en: "Read-Only Showcase",
                  ar: "عرض فقط",
                  fr: "Lecture seule",
                  es: "Solo lectura"
                })}
              </span>
            </span>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full px-3 sm:px-6 py-5 sm:py-8">
        {loading ? (
          <div className="max-w-md mx-auto py-20 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-700 mx-auto" />
            <p className="text-sm font-bold text-slate-700">
              {L({
                en: "Loading athlete profile...",
                ar: "جاري تحميل ملف اللاعب...",
                fr: "Chargement du profil de l'athlète...",
                es: "Cargando perfil del atleta..."
              })}
            </p>
          </div>
        ) : !athlete ? (
          <div className="max-w-md mx-auto my-12 bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-3 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <UserX className="w-6 h-6" />
            </div>
            <h2 className="text-base font-black text-slate-900">
              {L({
                en: "Athlete Profile Not Available",
                ar: "ملف اللاعب غير متاح",
                fr: "Profil d'athlète indisponible",
                es: "Perfil de atleta no disponible"
              })}
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              {L({
                en: "This profile link may be invalid or set to private by the athlete's academy.",
                ar: "قد يكون رابط الملف غير صحيح أو غير متاح للعرض العام حالياً.",
                fr: "Ce lien de profil est invalide ou défini comme privé.",
                es: "Este enlace de perfil no es válido o es privado."
              })}
            </p>
          </div>
        ) : (
          <PublicAthleteShowcase
            athlete={athlete}
            assessments={assessments}
            endorsements={endorsements}
            canManage={false}
            isPublicShareView={true}
            onAddEndorsement={handleAddCoachComment}
          />
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="py-4 px-4 text-center text-[11px] text-slate-400 font-medium no-print">
        PLAY FIT —{" "}
        {L({
          en: "Verified Sports Performance Profile",
          ar: "ملف أداء رياضي موثّق",
          fr: "Profil de Performance Sportive Vérifié",
          es: "Perfil Verificado de Rendimiento Deportivo"
        })}
      </footer>
    </div>
  );
}
