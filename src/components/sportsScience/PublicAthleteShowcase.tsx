import React, { useState, useEffect } from "react";
import { 
  SportsScienceAthlete, 
  SportsScienceAssessment, 
  SportsScienceEndorsement 
} from "../../types/sportsScience";
import { 
  Share2, 
  Printer, 
  ExternalLink, 
  Video, 
  Award, 
  Star, 
  CheckCircle2, 
  Globe, 
  Calendar, 
  Building2, 
  Dumbbell, 
  Activity, 
  ArrowLeft,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  Play,
  Sparkles,
  UserCheck,
  Crosshair
} from "lucide-react";
import AthleteEvolutionTwin from "./AthleteEvolutionTwin";
import AthleteBiometrics from "./AthleteBiometrics";
import AthletePerformanceInfographic from "./AthletePerformanceInfographic";
import OfficialContactStrip from "./OfficialContactStrip";
import { useLanguage } from "../../i18n";

interface Props {
  athlete: SportsScienceAthlete;
  assessments: SportsScienceAssessment[];
  endorsements: SportsScienceEndorsement[];
  onBack?: () => void;
  onAddEndorsement?: (endorsement: SportsScienceEndorsement) => void;
  canManage?: boolean;
  isPublicShareView?: boolean;
  onSaveAthlete?: (athlete: SportsScienceAthlete) => Promise<void> | void;
  initialTab?: "overview" | "evolution" | "biometrics";
}

export default function PublicAthleteShowcase({
  athlete,
  assessments,
  endorsements,
  onBack,
  onAddEndorsement,
  canManage = false,
  isPublicShareView = false,
  onSaveAthlete,
  initialTab = "overview"
}: Props) {
  const { t, L, isRTL, formatNumber } = useLanguage();
  const [copiedLink, setCopiedLink] = useState(false);
  const [profileTab, setProfileTab] = useState<"overview" | "evolution" | "biometrics">(initialTab);

  useEffect(() => {
    setProfileTab(initialTab);
  }, [initialTab, athlete.id]);

  // New Endorsement state
  const [isEndorseModalOpen, setIsEndorseModalOpen] = useState(false);
  const [endAuthor, setEndAuthor] = useState("");
  const [endRole, setEndRole] = useState("Coach");
  const [endOrg, setEndOrg] = useState("");
  const [endComment, setEndComment] = useState("");
  const [endRating, setEndRating] = useState(5);
  const [commentSuccess, setCommentSuccess] = useState(false);

  // Latest verified assessment for this athlete
  const latestAssessment = assessments
    .filter(a => a.athleteId === athlete.id && a.isPublishedToProfile)
    .sort((a, b) => new Date(b.assessmentDate).getTime() - new Date(a.assessmentDate).getTime())[0];

  // Approved endorsements for this athlete
  const approvedEndorsements = endorsements.filter(e => e.athleteId === athlete.id && e.isApproved !== false);

  // Real published assessments only (never generate fake percentages)
  const publishedAssessments = assessments.filter(
    a => a.athleteId === athlete.id && a.isPublishedToProfile
  );

  const handleShareClick = () => {
    const url = `${window.location.origin}${window.location.pathname}?view=athlete&code=${athlete.athleteCode}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handlePrintClick = () => {
    window.print();
  };

  const handleEndorseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!endAuthor.trim() || !endComment.trim()) return;

    if (onAddEndorsement) {
      onAddEndorsement({
        id: `end-${Date.now()}`,
        athleteId: athlete.id,
        authorName: endAuthor.trim(),
        authorRole: endRole.trim() || "Coach",
        organization: endOrg.trim() || "Independent Coach / Scout",
        comment: endComment.trim(),
        rating: endRating,
        isApproved: true,
        createdAt: new Date().toISOString()
      });
      setIsEndorseModalOpen(false);
      setEndAuthor("");
      setEndOrg("");
      setEndComment("");
      setEndRating(5);
      setCommentSuccess(true);
      setTimeout(() => setCommentSuccess(false), 5000);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6" id="public-athlete-showcase">
      {/* Top Action Bar (Share, Print, Back) */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        {!isPublicShareView && onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <ArrowLeft className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
            <span>{t("ssBackToPlatform")}</span>
          </button>
        ) : <div />}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShareClick}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            {copiedLink ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            <span>{copiedLink ? t("ssLinkCopiedBtn") : t("ssShareProfileBtn")}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintClick}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{t("ssPrintPdfBtn")}</span>
          </button>
        </div>
      </div>

      {/* Profile View Mode Switcher (Profile Overview vs. Anatomical AI Evolution Twin) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-1.5 grid grid-cols-1 sm:grid-cols-3 gap-1.5 shadow-2xs no-print">
        <button
          type="button"
          onClick={() => setProfileTab("overview")}
          className={`w-full py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
            profileTab === "overview"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <UserCheck className="w-4 h-4 shrink-0" />
          <span className="truncate">{t("ssShowcaseTabOverview")}</span>
        </button>

        <button
          type="button"
          onClick={() => setProfileTab("evolution")}
          className={`w-full py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
            profileTab === "evolution"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="truncate">{t("ssShowcaseTabEvolution")}</span>
        </button>

        <button
          type="button"
          onClick={() => setProfileTab("biometrics")}
          className={`w-full py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
            profileTab === "biometrics"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Crosshair className="w-4 h-4 shrink-0" />
          <span className="truncate">{t("ssShowcaseTabBiometrics")}</span>
        </button>
      </div>

      {profileTab === "biometrics" ? (
        <AthleteBiometrics
          athletes={[athlete]}
          assessments={assessments}
          selectedAthleteId={athlete.id}
          onSaveAthlete={onSaveAthlete}
          canManage={canManage}
        />
      ) : profileTab === "evolution" ? (
        <AthleteEvolutionTwin
          athlete={athlete}
          latestAssessment={latestAssessment}
          canManage={canManage}
          onSaveAthlete={onSaveAthlete}
        />
      ) : (
      /* Main Athlete Showcase Profile Card */
      <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-lg print:shadow-none print:border-none">
        {/* Banner with PlayFit Athletic Theme */}
        <div className="h-44 sm:h-52 bg-gradient-to-r from-[#03190f] via-[#064e3b] to-[#03190f] relative p-6 flex items-end">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(190,242,100,0.12),transparent_60%)] pointer-events-none" />
          <div className="absolute top-4 end-4 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#bef264]/15 text-[#bef264] border border-[#bef264]/35">
              {athlete.athleteCode}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-white backdrop-blur-md">
              {athlete.ageGroup}
            </span>
          </div>
        </div>

        {/* Profile Content */}
        <div className="px-6 sm:px-8 pb-8 pt-0 relative space-y-6">
          {/* Avatar & Key Header Info */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20">
            <div className="flex items-end gap-4">
              <img
                src={
                  athlete.photoUrl ||
                  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'%3E%3Crect width='160' height='160' fill='%2303190f'/%3E%3Ccircle cx='80' cy='58' r='26' fill='%23064e3b' stroke='%23bef264' stroke-width='3'/%3E%3Cpath d='M36 142c6-26 24-40 44-40s38 14 44 40' fill='%23064e3b' stroke='%23bef264' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E"
                }
                alt={athlete.fullName}
                className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl object-cover border-4 border-white shadow-xl shrink-0 bg-[#03190f]"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallbackApplied) {
                    img.dataset.fallbackApplied = "1";
                    img.src =
                      "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'%3E%3Crect width='160' height='160' fill='%2303190f'/%3E%3Ccircle cx='80' cy='58' r='26' fill='%23064e3b' stroke='%23bef264' stroke-width='3'/%3E%3Cpath d='M36 142c6-26 24-40 44-40s38 14 44 40' fill='%23064e3b' stroke='%23bef264' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E";
                  }
                }}
              />
              <div className="mb-2 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                    {athlete.fullName}
                  </h1>
                  <span
                    className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs"
                    title={L({ en: "Verified Profile", ar: "ملف موثق", fr: "Profil Vérifié", es: "Perfil Verificado" })}
                  >
                    ✓
                  </span>
                </div>
                {athlete.fullNameEn && (
                  <p className="text-xs text-slate-400 font-medium font-mono">{athlete.fullNameEn}</p>
                )}
                <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{athlete.currentClub}</span>
                  <span>•</span>
                  <span>{athlete.sport} ({athlete.position})</span>
                </p>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-2 self-start sm:self-end mb-2">
              {athlete.socialLinks.instagram && (
                <a
                  href={athlete.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border text-xs"
                  title="Instagram"
                >
                  📷 Instagram
                </a>
              )}
              {athlete.socialLinks.youtube && (
                <a
                  href={athlete.socialLinks.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border text-xs"
                  title="YouTube"
                >
                  ▶ YouTube
                </a>
              )}
            </div>
          </div>

          {/* Quick Metrics Bar (Height, Weight, Age, Nationality, Preferred Foot) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">{t("ssAgeColon")}</span>
              <span className="font-bold text-slate-800 font-mono">{formatNumber(athlete.age)} {t("ssYrsUnit")}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t("ssHeightColon")}</span>
              <span className="font-bold text-slate-800 font-mono">{formatNumber(athlete.heightCm)} cm</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t("ssWeightColon")}</span>
              <span className="font-bold text-slate-800 font-mono">{formatNumber(athlete.weightKg)} kg</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t("ssFootColon")}</span>
              <span className="font-bold text-slate-800">{athlete.preferredFoot}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t("ssNationalityColon")}</span>
              <span className="font-bold text-slate-800 truncate block">{athlete.nationality}</span>
            </div>
          </div>

          {/* Athletic Summary */}
          {athlete.publicSummary && (
            <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-1">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                {t("ssScoutingBriefTitle")}
              </span>
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                {athlete.publicSummary}
              </p>
            </div>
          )}

          {/* Redesigned Full-Body 5-Category Performance Assessment Infographic */}
          <div className="pt-2">
            <AthletePerformanceInfographic
              athlete={athlete}
              assessments={publishedAssessments}
            />
          </div>

          {/* Highlight Video Embed / Link */}
          {athlete.highlightVideoUrl && (
            <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-sm text-slate-900 flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-purple-600" />
                  <span>{t("ssOfficialVideoHighlights")}</span>
                </h3>
                <a
                  href={athlete.highlightVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Play className="w-3 h-3 fill-white" />
                  <span>{t("ssWatchFullVideo")}</span>
                </a>
              </div>
              <p className="text-xs text-slate-500 font-mono truncate" dir="ltr">
                {athlete.highlightVideoUrl}
              </p>
            </div>
          )}

          {/* Match Archive */}
          {athlete.matchArchive && athlete.matchArchive.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-black text-sm text-slate-900 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>{t("ssMatchArchiveTitle")}</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {athlete.matchArchive.map((m) => (
                  <div key={m.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{m.opponent}</span>
                      <span className="font-mono text-slate-400 text-[11px]">{m.matchDate}</span>
                    </div>
                    {m.notes && <p className="text-slate-600 text-[11px]">{m.notes}</p>}
                    {m.videoUrl && (
                      <a
                        href={m.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-purple-600 hover:underline flex items-center gap-1 text-[11px] font-bold pt-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>{t("ssWatchMatchVideo")}</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Approved Endorsements & Scout Testimonials */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-black text-sm text-slate-900 flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>{t("ssVerifiedEndorsementsTitle")}</span>
              </h3>
              {onAddEndorsement && (
                <button
                  type="button"
                  onClick={() => setIsEndorseModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors no-print"
                >
                  <span>+ {t("ssAddEndorsementBtn")}</span>
                </button>
              )}
            </div>

            {commentSuccess && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {L({
                    en: "Thank you! Your coaching comment has been added to the athlete profile.",
                    ar: "شكراً لك! تم إضافة تعليقك وتقييمك لملف اللاعب بنجاح.",
                    fr: "Merci ! Votre commentaire a été ajouté au profil de l'athlète.",
                    es: "¡Gracias! Tu comentario ha sido añadido al perfil del atleta.",
                  })}
                </span>
              </div>
            )}

            {approvedEndorsements.length === 0 ? (
              <div className="p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                {L({
                  en: "No coach or scout comments yet. Be the first coach to leave a comment for this athlete.",
                  ar: "لا توجد تعليقات مدربين بعد. يمكن للكباتن والمدربين كتابة أول تعليق أو شهادة للرياضي هنا.",
                  fr: "Aucun commentaire d'entraîneur pour le moment. Soyez le premier à laisser un avis.",
                  es: "Aún no hay comentarios de entrenadores. Sé el primero en dejar una opinión.",
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {approvedEndorsements.map((end) => (
                  <div key={end.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-black text-slate-900 block">{end.authorName}</span>
                        <span className="text-[10px] text-slate-500">{end.authorRole} • {end.organization}</span>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                        {Array.from({ length: end.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-700 italic leading-relaxed text-[11px]">
                      &quot;{end.comment}&quot;
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Official Hotlines Contact Strip — hidden on standalone public athlete share links */}
          {!isPublicShareView && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <OfficialContactStrip isDark={false} canEdit={false} />
            </div>
          )}
        </div>
      </div>
      )}

      {/* Add Endorsement Modal */}
      {isEndorseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <h3 className="font-black text-base text-slate-900">
              {t("ssEndorseAthleteTitle")}
            </h3>
            <form onSubmit={handleEndorseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {t("ssEndorseAuthorLabel")}
                </label>
                <input
                  type="text"
                  required
                  value={endAuthor}
                  onChange={(e) => setEndAuthor(e.target.value)}
                  placeholder={L({
                    en: "e.g. Coach Medhat Helal",
                    ar: "مثال: كابتن مدحت هلال",
                    fr: "ex. Coach Medhat Helal",
                    es: "ej. Entrenador Medhat Helal",
                  })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {t("ssEndorseRoleLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={endRole}
                    onChange={(e) => setEndRole(e.target.value)}
                    placeholder={L({
                      en: "Technical Coach, Scout...",
                      ar: "مدرب فني، كشاف...",
                      fr: "Entraîneur, Recruteur...",
                      es: "Entrenador, Ojeador...",
                    })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {t("ssEndorseOrgLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={endOrg}
                    onChange={(e) => setEndOrg(e.target.value)}
                    placeholder={L({
                      en: "Club, Federation, Academy...",
                      ar: "نادي، اتحاد، أكاديمية...",
                      fr: "Club, Fédération, Académie...",
                      es: "Club, Federación, Academia...",
                    })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {L({ en: "Coach Rating", ar: "التقييم", fr: "Note", es: "Calificación" })}
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setEndRating(starVal)}
                      className="p-1.5 rounded-lg hover:bg-amber-50 cursor-pointer transition-colors"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          starVal <= endRating
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {t("ssEndorseCommentLabel")}
                </label>
                <textarea
                  rows={3}
                  required
                  value={endComment}
                  onChange={(e) => setEndComment(e.target.value)}
                  placeholder={L({
                    en: "Technical opinion & evaluation of athlete talent...",
                    ar: "رأيك الفني وتقييمك لموهبة الرياضي...",
                    fr: "Avis technique et évaluation du potentiel de l'athlète...",
                    es: "Opinión técnica y evaluación del talento del atleta...",
                  })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEndorseModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-slate-600 cursor-pointer"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white rounded-xl font-bold cursor-pointer"
                >
                  {t("ssSubmitEndorsementBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
