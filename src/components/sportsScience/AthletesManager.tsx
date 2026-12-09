import React, { useState, useMemo } from "react";
import { 
  Users, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  ExternalLink, 
  Eye, 
  EyeOff, 
  ShieldAlert, 
  Video, 
  Award, 
  Share2, 
  Globe, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  UserCheck,
  Calendar,
  X,
  Sparkles
} from "lucide-react";
import { SportsScienceAthlete } from "../../types/sportsScience";
import { useLanguage } from "../../i18n";

interface Props {
  athletes: SportsScienceAthlete[];
  onSaveAthlete: (athlete: SportsScienceAthlete) => void;
  onDeleteAthlete: (id: string) => void;
  onSelectAthleteForAssessment: (athlete: SportsScienceAthlete) => void;
  onViewPublicProfile: (athlete: SportsScienceAthlete, tab?: "overview" | "evolution") => void;
  canManage: boolean;
}

export default function AthletesManager({
  athletes,
  onSaveAthlete,
  onDeleteAthlete,
  onSelectAthleteForAssessment,
  onViewPublicProfile,
  canManage
}: Props) {
  const { t, L, formatNumber } = useLanguage();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterSport, setFilterSport] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAthlete, setEditingAthlete] = useState<Partial<SportsScienceAthlete> | null>(null);

  // Filtered list
  const filteredAthletes = useMemo(() => {
    return athletes.filter((a) => {
      const matchesSearch = 
        a.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (a.fullNameEn && a.fullNameEn.toLowerCase().includes(searchTerm.toLowerCase())) ||
        a.athleteCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.currentClub.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesSport = filterSport === "all" || a.sport === filterSport;
      const matchesStatus = filterStatus === "all" || a.status === filterStatus;

      return matchesSearch && matchesSport && matchesStatus;
    });
  }, [athletes, searchTerm, filterSport, filterStatus]);

  // Unique sports for filter
  const sportsList = useMemo(() => {
    return Array.from(new Set(athletes.map(a => a.sport)));
  }, [athletes]);

  const handleOpenAdd = () => {
    const nextNum = 1000 + athletes.length + 1;
    const newCode = `PF-ATH-${nextNum}`;
    setEditingAthlete({
      id: `ath-${Date.now()}`,
      athleteCode: newCode,
      fullName: "",
      fullNameEn: "",
      dateOfBirth: "2008-01-01",
      age: 18,
      gender: "male",
      nationality: L({ en: "Egypt", ar: "مصر", fr: "Égypte", es: "Egipto" }),
      location: L({ en: "Cairo", ar: "القاهرة", fr: "Le Caire", es: "El Cairo" }),
      currentClub: L({ en: "Play Fit Academy", ar: "أكاديمية بلاي فيت", fr: "Académie Play Fit", es: "Academia Play Fit" }),
      sport: L({ en: "Football", ar: "كرة قدم", fr: "Football", es: "Fútbol" }),
      position: L({ en: "Midfielder", ar: "وسط مهاجم", fr: "Milieu de terrain", es: "Mediocampista" }),
      preferredFoot: "both",
      heightCm: 175,
      weightKg: 68,
      ageGroup: "U18",
      photoUrl: "",
      bloodGroup: "O+",
      socialLinks: {},
      matchArchive: [],
      isPublic: true,
      publicSummary: "",
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    setIsModalOpen(true);
  };

  const handleEdit = (athlete: SportsScienceAthlete) => {
    setEditingAthlete({ ...athlete });
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAthlete || !editingAthlete.fullName) return;

    // Calculate age automatically from DOB
    const dob = new Date(editingAthlete.dateOfBirth || "2008-01-01");
    const diffMs = Date.now() - dob.getTime();
    const calculatedAge = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25)) || 18;

    const fullAthlete: SportsScienceAthlete = {
      ...(editingAthlete as SportsScienceAthlete),
      age: calculatedAge,
      updatedAt: new Date().toISOString()
    };

    onSaveAthlete(fullAthlete);
    setIsModalOpen(false);
    setEditingAthlete(null);
  };

  return (
    <div className="space-y-6" id="athletes-manager-view">
      {/* Top Header & Search Controls */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">
                {t("ssRosterTitle")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("ssRosterSubtitle", { count: formatNumber(athletes.length) })}
              </p>
            </div>
          </div>

          {canManage && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all flex items-center gap-2 shadow-xs cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{t("ssAddAthleteBtn")}</span>
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("ssSearchAthletePlaceholder")}
              className="w-full ps-9 pe-3 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:border-emerald-500 focus:outline-hidden bg-slate-50/50"
            />
          </div>

          <div>
            <select
              value={filterSport}
              onChange={(e) => setFilterSport(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:border-emerald-500 focus:outline-hidden text-slate-700"
            >
              <option value="all">{t("ssAllSports")}</option>
              {sportsList.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:border-emerald-500 focus:outline-hidden text-slate-700"
            >
              <option value="all">{t("ssAllStatuses")}</option>
              <option value="active">{t("ssStatusActiveReady")}</option>
              <option value="recovery">{t("ssStatusRecoveryFull")}</option>
              <option value="injured">{t("ssStatusInjured")}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Athletes Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAthletes.map((ath) => (
          <div
            key={ath.id}
            className="bg-white border border-slate-200/90 hover:border-emerald-500/60 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              {/* Header with Avatar & Code */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      ath.photoUrl ||
                      "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%2303190f'/%3E%3Ccircle cx='60' cy='44' r='20' fill='%23064e3b' stroke='%23bef264' stroke-width='2.5'/%3E%3Cpath d='M26 108c5-20 18-30 34-30s29 10 34 30' fill='%23064e3b' stroke='%23bef264' stroke-width='2.5' stroke-linecap='round'/%3E%3C/svg%3E"
                    }
                    alt={ath.fullName}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500/30 shadow-2xs shrink-0 bg-[#03190f]"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = "1";
                        img.src =
                          "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%2303190f'/%3E%3Ccircle cx='60' cy='44' r='20' fill='%23064e3b' stroke='%23bef264' stroke-width='2.5'/%3E%3Cpath d='M26 108c5-20 18-30 34-30s29 10 34 30' fill='%23064e3b' stroke='%23bef264' stroke-width='2.5' stroke-linecap='round'/%3E%3C/svg%3E";
                      }
                    }}
                  />
                  <div>
                    <h3 className="font-black text-sm text-slate-900 leading-tight">
                      {ath.fullName}
                    </h3>
                    {ath.fullNameEn && (
                      <p className="text-[11px] text-slate-400 font-medium">{ath.fullNameEn}</p>
                    )}
                    <span className="inline-block mt-0.5 text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.2 rounded-md">
                      {ath.athleteCode}
                    </span>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                  ath.status === "active" 
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : ath.status === "recovery"
                    ? "bg-amber-50 text-amber-800 border-amber-200"
                    : "bg-rose-50 text-rose-800 border-rose-200"
                }`}>
                  {ath.status === "active" ? t("ssStatusActive") : ath.status === "recovery" ? t("ssStatusRecovery") : t("ssStatusInjured")}
                </span>
              </div>

              {/* Technical Profile Details */}
              <div className="grid grid-cols-2 gap-2 bg-slate-50/70 p-3 rounded-2xl text-[11px] border border-slate-100">
                <div>
                  <span className="text-slate-400 block">{t("ssSportPosLabel")}</span>
                  <span className="font-bold text-slate-800">{ath.sport} • {ath.position}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{t("ssClubLabel")}</span>
                  <span className="font-bold text-slate-800 truncate block">{ath.currentClub}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{t("ssAgeGroupLabel")}</span>
                  <span className="font-bold text-slate-800">{formatNumber(ath.age)} {t("ssYrsUnit")} ({ath.ageGroup})</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{t("ssHeightWeightLabel")}</span>
                  <span className="font-bold text-slate-800" dir="ltr">{ath.heightCm}cm • {ath.weightKg}kg</span>
                </div>
              </div>

              {/* Public Showcase & Highlight indicator */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                <span className="flex items-center gap-1 font-bold">
                  {ath.isPublic ? (
                    <span className="text-emerald-700 flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" />
                      {t("ssPublicShowcaseActive")}
                    </span>
                  ) : (
                    <span className="text-slate-400 flex items-center gap-1">
                      <EyeOff className="w-3.5 h-3.5" />
                      {t("ssPrivateOnly")}
                    </span>
                  )}
                </span>
                {ath.highlightVideoUrl && (
                  <span className="text-purple-600 flex items-center gap-1 font-bold">
                    <Video className="w-3.5 h-3.5" />
                    <span>{t("ssVideoAvailable")}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectAthleteForAssessment(ath)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                  title={t("ssAssessTooltip")}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{t("ssAssessBtn")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onViewPublicProfile(ath, "evolution")}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                  title={t("ssAiTwinTooltip")}
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t("ssAiTwinBtn")}</span>
                </button>

                {ath.isPublic && (
                  <button
                    type="button"
                    onClick={() => onViewPublicProfile(ath, "overview")}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all flex items-center gap-1 cursor-pointer"
                    title={t("ssShowcaseTooltip")}
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                    <span>{t("ssShowcaseBtn")}</span>
                  </button>
                )}
              </div>

              {canManage && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleEdit(ath)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                    title={t("edit")}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(t("ssDeleteAthleteConfirm", { name: ath.fullName }))) {
                        onDeleteAthlete(ath.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                    title={t("delete")}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Athlete Modal */}
      {isModalOpen && editingAthlete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto overscroll-contain p-4 sm:p-8 space-y-5 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-base font-black text-slate-900">
                  {editingAthlete.fullName 
                    ? t("ssEditAthletePrefix", { name: editingAthlete.fullName }) 
                    : t("ssRegisterNewAthlete")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Row 1: Code & Names */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssAthleteCodeLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAthlete.athleteCode || ""}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, athleteCode: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono font-bold bg-slate-50"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssFullNamePrimaryLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAthlete.fullName || ""}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, fullName: e.target.value })}
                    placeholder={t("ssFullNamePlaceholder")}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              {/* Row 2: English Name & Sport */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssFullNameEnglishLabel")}
                  </label>
                  <input
                    type="text"
                    value={editingAthlete.fullNameEn || ""}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, fullNameEn: e.target.value })}
                    placeholder="e.g. Omar Ahmed El-Shennawy"
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssSportLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAthlete.sport || ""}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, sport: e.target.value })}
                    placeholder={t("ssSportPlaceholder")}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              {/* Row 3: Position, Club, AgeGroup */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssPositionLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAthlete.position || ""}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, position: e.target.value })}
                    placeholder={t("ssPositionPlaceholder")}
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssCurrentClubLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAthlete.currentClub || ""}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, currentClub: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssAgeGroupFieldLabel")}
                  </label>
                  <select
                    value={editingAthlete.ageGroup || "U18"}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, ageGroup: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-bold bg-white"
                  >
                    <option value="U12">{L({ en: "U12 (Under 12)", ar: "U12 (تحت 12)", fr: "U12 (Moins de 12)", es: "U12 (Sub-12)" })}</option>
                    <option value="U14">{L({ en: "U14 (Under 14)", ar: "U14 (تحت 14)", fr: "U14 (Moins de 14)", es: "U14 (Sub-14)" })}</option>
                    <option value="U16">{L({ en: "U16 (Under 16)", ar: "U16 (تحت 16)", fr: "U16 (Moins de 16)", es: "U16 (Sub-16)" })}</option>
                    <option value="U18">{L({ en: "U18 (Under 18)", ar: "U18 (تحت 18)", fr: "U18 (Moins de 18)", es: "U18 (Sub-18)" })}</option>
                    <option value="Senior">{L({ en: "Senior (First Team)", ar: "Senior (الفريق الأول / عمومي)", fr: "Senior (Équipe Première)", es: "Senior (Primer Equipo)" })}</option>
                    <option value="Master">{L({ en: "Master (Veterans)", ar: "Master (أساتذة)", fr: "Master (Vétérans)", es: "Master (Veteranos)" })}</option>
                  </select>
                </div>
              </div>

              {/* Row 4: DOB, Height, Weight */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssDobLabel")}
                  </label>
                  <input
                    type="date"
                    required
                    value={editingAthlete.dateOfBirth || "2008-01-01"}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, dateOfBirth: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssHeightCmLabel")}
                  </label>
                  <input
                    type="number"
                    value={editingAthlete.heightCm || 175}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, heightCm: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssWeightKgLabel")}
                  </label>
                  <input
                    type="number"
                    value={editingAthlete.weightKg || 68}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, weightKg: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              {/* Row 5: Photo URL & Highlight Video */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssPhotoUrlLabel")}
                  </label>
                  <input
                    type="url"
                    value={editingAthlete.photoUrl || ""}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, photoUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {t("ssHighlightVideoUrlLabel")}
                  </label>
                  <input
                    type="url"
                    value={editingAthlete.highlightVideoUrl || ""}
                    onChange={(e) => setEditingAthlete({ ...editingAthlete, highlightVideoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Sensitive Restricted Blood Group - Not public */}
              <div className="p-3 bg-amber-50/60 border border-amber-200/80 rounded-2xl space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-amber-900 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                    <span>{t("ssBloodGroupProtectedLabel")}</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={editingAthlete.bloodGroup || ""}
                  onChange={(e) => setEditingAthlete({ ...editingAthlete, bloodGroup: e.target.value })}
                  placeholder="e.g. O+, A+, B-"
                  className="w-full sm:w-48 px-3 py-1.5 border border-amber-300 rounded-xl text-xs font-mono bg-white"
                  dir="ltr"
                />
              </div>

              {/* Public Showcase Toggle */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                <div>
                  <span className="font-bold text-xs text-slate-800 block">
                    {t("ssEnablePublicShowcase")}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {t("ssEnablePublicShowcaseDesc")}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={editingAthlete.isPublic || false}
                  onChange={(e) => setEditingAthlete({ ...editingAthlete, isPublic: e.target.checked })}
                  className="w-5 h-5 text-emerald-600 rounded-lg cursor-pointer"
                />
              </div>

              {/* Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all shadow-xs cursor-pointer"
                >
                  {t("ssSaveAthleteBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
