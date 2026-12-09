import React, { useState } from "react";
import { useLanguage } from "../i18n";
import {
  Phone,
  Check,
  Copy,
  ChevronDown,
  ChevronUp,
  Search,
  ShieldCheck,
  Send,
  Plus,
  Pencil,
  Trash2,
  X,
  RotateCcw,
  Lock,
  Save,
  Loader2,
} from "lucide-react";
import {
  CONTACT_ACCENT_THEMES,
  ContactDepartmentRecord,
  DEFAULT_CONTACT_DEPARTMENTS,
  buildSafeTelHref,
  buildSafeWhatsAppUrl,
  isValidPhoneNumber,
  sanitizePhoneNumber,
  useOfficialContacts,
} from "../services/officialContactsStore";

interface Props {
  isDark?: boolean;
}

export type DepartmentContact = ContactDepartmentRecord & {
  colorTheme: {
    darkBadge: string;
    lightBadge: string;
    borderDark: string;
    borderLight: string;
    accent: string;
  };
};

export const DEPARTMENTS: DepartmentContact[] = DEFAULT_CONTACT_DEPARTMENTS.map((d) => ({
  ...d,
  colorTheme: {
    ...CONTACT_ACCENT_THEMES[d.accent],
    accent: d.accent,
  },
}));

const ACCENT_OPTIONS: ContactDepartmentRecord["accent"][] = [
  "emerald",
  "blue",
  "purple",
  "amber",
  "teal",
  "rose",
];

const ICON_OPTIONS = ["📞", "👔", "🎧", "📈", "⚡", "🏋️", "🏥", "⚽", "📍", "💼"];

export const OfficialContactBanner: React.FC<Props> = ({ isDark = true }) => {
  const { t, L } = useLanguage();
  const { departments } = useOfficialContacts();
  const [copiedNum, setCopiedNum] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeDeptTab, setActiveDeptTab] = useState<string>("all");

  const handleCopy = (num: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(num);
    }
    setCopiedNum(num);
    setTimeout(() => setCopiedNum(null), 2500);
  };

  const deptName = (dept: ContactDepartmentRecord) =>
    L({ en: dept.nameEn, ar: dept.nameAr, fr: dept.nameFr, es: dept.nameEs });

  const deptCategory = (dept: ContactDepartmentRecord) =>
    L({ en: dept.categoryEn, ar: dept.categoryAr, fr: dept.categoryFr, es: dept.categoryEs });

  const deptWa = (dept: ContactDepartmentRecord) =>
    L({ en: dept.waMessageEn, ar: dept.waMessageAr, fr: dept.waMessageFr, es: dept.waMessageEs });

  const displayedDepts =
    activeDeptTab === "all" ? departments : departments.filter((d) => d.id === activeDeptTab);

  return (
    <div
      className={`w-full text-xs border-b no-print transition-all relative z-40 ${
        isDark
          ? "bg-gradient-to-r from-[#07131e] via-[#0b1b17] to-[#07131e] border-emerald-500/30 text-slate-200"
          : "bg-gradient-to-r from-emerald-50/90 via-slate-50 to-emerald-50/90 border-emerald-200 text-slate-800 shadow-xs"
      }`}
    >
      {/* Top Header Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2">
        <div className="flex flex-col md:flex-row items-center justify-between gap-2.5">
          {/* Main Title */}
          <div className="flex items-center gap-2 text-center md:text-start flex-wrap justify-center sm:justify-start">
            <span className="inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shrink-0" />
            <div className="flex items-center gap-1.5 flex-wrap justify-center sm:justify-start">
              <span className="font-extrabold text-[11px] sm:text-xs text-emerald-400 tracking-tight">
                {t("contactsBannerTitle")}
              </span>
              <span
                className={`text-[10px] hidden sm:inline ${
                  isDark ? "text-slate-400" : "text-slate-600"
                }`}
              >
                {t("contactsBannerSub")}
              </span>
            </div>
          </div>

          {/* Quick Department Switcher / View Directory Button */}
          <div className="flex items-center gap-1.5">
            <div className="hidden lg:flex items-center gap-1 p-0.5 rounded-xl border border-slate-700/50 bg-black/20 text-[10px]">
              <button
                type="button"
                onClick={() => setActiveDeptTab("all")}
                className={`px-2 py-0.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  activeDeptTab === "all"
                    ? "bg-emerald-500 text-black shadow-xs"
                    : isDark
                    ? "text-slate-300 hover:text-white"
                    : "text-slate-700 hover:text-black"
                }`}
              >
                {t("allDeptsTab")}
              </button>
              {departments.map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setActiveDeptTab(dept.id)}
                  className={`px-2 py-0.5 rounded-lg font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    activeDeptTab === dept.id
                      ? "bg-emerald-500 text-black shadow-xs"
                      : isDark
                      ? "text-slate-300 hover:text-white"
                      : "text-slate-700 hover:text-black"
                  }`}
                >
                  <span>{dept.icon}</span>
                  <span className="hidden xl:inline">{deptName(dept).split(" ")[0]}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                isDark
                  ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60"
                  : "bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-50 shadow-2xs"
              }`}
              title={t("toggleDirTooltip")}
            >
              <span>{isExpanded ? t("compactBtn") : t("directoryBtn")}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* COMPACT STRIP */}
        <div className="mt-2 pt-2 border-t border-slate-700/30 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {displayedDepts.map((dept) => {
            const theme = CONTACT_ACCENT_THEMES[dept.accent] || CONTACT_ACCENT_THEMES.emerald;
            return (
              <div
                key={dept.id}
                className={`shrink-0 flex items-center gap-2 px-2.5 py-1 rounded-xl border text-[11px] transition-all ${
                  isDark ? theme.darkBadge : theme.lightBadge
                }`}
              >
                <div className="flex items-center gap-1 font-bold whitespace-nowrap">
                  <span>{dept.icon}</span>
                  <span className="font-extrabold">{deptName(dept)}:</span>
                </div>

                <div className="flex items-center gap-1.5 font-mono font-bold text-xs" dir="ltr">
                  {dept.numbers.length === 0 ? (
                    <span className="text-[10px] opacity-60 font-sans">—</span>
                  ) : (
                    dept.numbers.map((num, idx) => (
                      <React.Fragment key={`${dept.id}-${num}-${idx}`}>
                        {idx > 0 && <span className="opacity-40">|</span>}
                        <div className="flex items-center gap-1">
                          <a
                            href={buildSafeWhatsAppUrl(num, deptWa(dept))}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline flex items-center gap-0.5 tracking-tight"
                            title={`${t("waTitlePrefix")} ${num}`}
                          >
                            <span className="text-[10px] opacity-75">📲</span>
                            <span>{num}</span>
                          </a>

                          <button
                            type="button"
                            onClick={(e) => handleCopy(num, e)}
                            className="text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"
                            title={t("copyNumberTooltip")}
                          >
                            {copiedNum === num ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </React.Fragment>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* EXPANDED FULL DIRECTORY GRID */}
        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-slate-700/40 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {departments.map((dept) => (
                <div
                  key={dept.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between shadow-xs ${
                    isDark
                      ? "bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-200"
                      : "bg-white border-slate-200 hover:border-slate-300 text-slate-800"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start gap-2">
                      <span className="text-xl p-1.5 rounded-xl bg-black/10 border border-slate-700/20 shrink-0">
                        {dept.icon}
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-xs leading-tight">{deptName(dept)}</h4>
                        <span className="text-[10px] text-slate-400 block font-medium">
                          {deptCategory(dept)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-700/30 space-y-2">
                    {dept.numbers.map((num, idx) => (
                      <div
                        key={`${dept.id}-exp-${num}-${idx}`}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold ${
                          isDark
                            ? "bg-slate-950/60 border-slate-800"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <span className="tracking-tight" dir="ltr">{num}</span>

                        <div className="flex items-center gap-1.5 font-sans">
                          <a
                            href={buildSafeWhatsAppUrl(num, deptWa(dept))}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition-colors"
                            title={t("openWaBtn")}
                          >
                            <span className="text-xs">📲</span>
                          </a>

                          <a
                            href={buildSafeTelHref(num)}
                            className="p-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors"
                            title={t("callTitle")}
                          >
                            <Phone className="w-3 h-3" />
                          </a>

                          <button
                            type="button"
                            onClick={(e) => handleCopy(num, e)}
                            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                            title={t("copyLabel")}
                          >
                            {copiedNum === num ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export interface OfficialContactsViewProps {
  currentCredentials?: { username: string; password: string; enabled?: boolean };
  onUpdateCredentials?: (user: string, pass: string) => void;
  onNavigateToDashboard?: () => void;
}

export default function OfficialContactsView({
  currentCredentials,
  onUpdateCredentials,
  onNavigateToDashboard,
}: OfficialContactsViewProps = {}) {
  const { t, L } = useLanguage();
  const { departments, saveDepartments, resetToDefaults } = useOfficialContacts();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [copiedNum, setCopiedNum] = useState<string | null>(null);
  const [themeDark, setThemeDark] = useState(true);

  // Module credentials update (masked for security — never printed in plaintext)
  const [isEditingCreds, setIsEditingCreds] = useState(false);
  const [editUser, setEditUser] = useState("");
  const [editPass, setEditPass] = useState("");
  const [credsSavedNotice, setCredsSavedNotice] = useState("");

  // Contact numbers editing state
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSavingContacts, setIsSavingContacts] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Per-department add number inputs
  const [newNumberByDept, setNewNumberByDept] = useState<Record<string, string>>({});
  // Inline edit specific number: { deptId, index, value }
  const [editingNumber, setEditingNumber] = useState<{
    deptId: string;
    index: number;
    value: string;
  } | null>(null);

  // Inline edit department metadata / WhatsApp message
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [deptDraft, setDeptDraft] = useState<{
    nameAr: string;
    nameEn: string;
    categoryAr: string;
    categoryEn: string;
    icon: string;
    accent: ContactDepartmentRecord["accent"];
    waMessageAr: string;
    waMessageEn: string;
  } | null>(null);

  // Add new department modal state
  const [showAddDeptModal, setShowAddDeptModal] = useState(false);
  const [newDeptForm, setNewDeptForm] = useState({
    nameAr: "",
    nameEn: "",
    categoryAr: "",
    categoryEn: "",
    icon: "📞",
    accent: "teal" as ContactDepartmentRecord["accent"],
    initialNumber: "",
    waMessageAr: "مرحباً، أود التواصل مع فريق Play Fit.",
    waMessageEn: "Hello, I would like to contact the Play Fit team.",
  });

  const flashNotice = (type: "success" | "error", text: string) => {
    setStatusNotice({ type, text });
    setTimeout(() => setStatusNotice(null), 3200);
  };

  const persistUpdate = async (updated: ContactDepartmentRecord[], successText: string) => {
    setIsSavingContacts(true);
    try {
      const res = await saveDepartments(updated);
      if (res.syncedToCloud) {
        flashNotice("success", successText);
      } else {
        flashNotice(
          "success",
          `${successText} (${L({
            en: "saved locally",
            ar: "تم الحفظ محلياً",
            fr: "enregistré localement",
            es: "guardado localmente",
          })})`
        );
      }
    } finally {
      setIsSavingContacts(false);
    }
  };

  const handleAddNumber = async (deptId: string) => {
    const raw = newNumberByDept[deptId] || "";
    const cleaned = sanitizePhoneNumber(raw);
    if (!isValidPhoneNumber(cleaned)) {
      flashNotice(
        "error",
        L({
          en: "Please enter a valid phone number (6–18 digits).",
          ar: "يرجى إدخال رقم هاتف صحيح (من 6 إلى 18 رقماً).",
          fr: "Veuillez saisir un numéro valide (6 à 18 chiffres).",
          es: "Ingrese un número de teléfono válido (6 a 18 dígitos).",
        })
      );
      return;
    }

    const updated = departments.map((d) => {
      if (d.id !== deptId) return d;
      if (d.numbers.includes(cleaned)) return d;
      return { ...d, numbers: [...d.numbers, cleaned] };
    });

    setNewNumberByDept((prev) => ({ ...prev, [deptId]: "" }));
    await persistUpdate(
      updated,
      L({
        en: "Phone number added and synced.",
        ar: "تم إضافة رقم التواصل وحفظه بنجاح.",
        fr: "Numéro ajouté et synchronisé.",
        es: "Número agregado y sincronizado.",
      })
    );
  };

  const handleSaveEditedNumber = async () => {
    if (!editingNumber) return;
    const cleaned = sanitizePhoneNumber(editingNumber.value);
    if (!isValidPhoneNumber(cleaned)) {
      flashNotice(
        "error",
        L({
          en: "Please enter a valid phone number (6–18 digits).",
          ar: "يرجى إدخال رقم هاتف صحيح (من 6 إلى 18 رقماً).",
          fr: "Veuillez saisir un numéro valide (6 à 18 chiffres).",
          es: "Ingrese un número de teléfono válido (6 a 18 dígitos).",
        })
      );
      return;
    }

    const updated = departments.map((d) => {
      if (d.id !== editingNumber.deptId) return d;
      const nextNums = [...d.numbers];
      nextNums[editingNumber.index] = cleaned;
      return { ...d, numbers: nextNums };
    });

    setEditingNumber(null);
    await persistUpdate(
      updated,
      L({
        en: "Phone number updated.",
        ar: "تم تعديل رقم التواصل بنجاح.",
        fr: "Numéro mis à jour.",
        es: "Número actualizado.",
      })
    );
  };

  const handleDeleteNumber = async (deptId: string, index: number) => {
    const updated = departments.map((d) => {
      if (d.id !== deptId) return d;
      return { ...d, numbers: d.numbers.filter((_, i) => i !== index) };
    });

    await persistUpdate(
      updated,
      L({
        en: "Phone number removed.",
        ar: "تم حذف الرقم بنجاح.",
        fr: "Numéro supprimé.",
        es: "Número eliminado.",
      })
    );
  };

  const startEditingDept = (dept: ContactDepartmentRecord) => {
    setEditingDeptId(dept.id);
    setDeptDraft({
      nameAr: dept.nameAr,
      nameEn: dept.nameEn,
      categoryAr: dept.categoryAr,
      categoryEn: dept.categoryEn,
      icon: dept.icon,
      accent: dept.accent,
      waMessageAr: dept.waMessageAr,
      waMessageEn: dept.waMessageEn,
    });
  };

  const handleSaveDeptMeta = async (deptId: string) => {
    if (!deptDraft) return;
    const nAr = deptDraft.nameAr.trim();
    const nEn = deptDraft.nameEn.trim() || nAr;
    if (!nAr && !nEn) return;

    const updated = departments.map((d) => {
      if (d.id !== deptId) return d;
      return {
        ...d,
        nameAr: nAr || nEn,
        nameEn: nEn,
        nameFr: d.nameFr === d.nameEn ? nEn : d.nameFr,
        nameEs: d.nameEs === d.nameEn ? nEn : d.nameEs,
        categoryAr: deptDraft.categoryAr.trim() || d.categoryAr,
        categoryEn: deptDraft.categoryEn.trim() || deptDraft.categoryAr.trim() || d.categoryEn,
        icon: deptDraft.icon || d.icon,
        accent: deptDraft.accent,
        waMessageAr: deptDraft.waMessageAr.trim() || d.waMessageAr,
        waMessageEn: deptDraft.waMessageEn.trim() || d.waMessageEn,
      };
    });

    setEditingDeptId(null);
    setDeptDraft(null);
    await persistUpdate(
      updated,
      L({
        en: "Department details updated.",
        ar: "تم تحديث بيانات القسم بنجاح.",
        fr: "Détails du département mis à jour.",
        es: "Detalles del departamento actualizados.",
      })
    );
  };

  const handleDeleteDept = async (deptId: string) => {
    if (departments.length <= 1) return;
    const updated = departments.filter((d) => d.id !== deptId);
    if (selectedCategory === deptId) setSelectedCategory("all");
    await persistUpdate(
      updated,
      L({
        en: "Department removed.",
        ar: "تم حذف القسم بنجاح.",
        fr: "Département supprimé.",
        es: "Departamento eliminado.",
      })
    );
  };

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    const nAr = newDeptForm.nameAr.trim();
    const nEn = newDeptForm.nameEn.trim() || nAr;
    if (!nAr && !nEn) return;

    const initialClean = sanitizePhoneNumber(newDeptForm.initialNumber);
    if (newDeptForm.initialNumber.trim() && !isValidPhoneNumber(initialClean)) {
      flashNotice(
        "error",
        L({
          en: "Please enter a valid initial phone number (6–18 digits).",
          ar: "يرجى إدخال رقم هاتف صحيح للقسم الجديد.",
          fr: "Veuillez saisir un numéro initial valide.",
          es: "Ingrese un número inicial válido.",
        })
      );
      return;
    }

    const newDept: ContactDepartmentRecord = {
      id: `dept-${Date.now()}`,
      nameAr: nAr || nEn,
      nameEn: nEn,
      nameFr: nEn,
      nameEs: nEn,
      categoryAr: newDeptForm.categoryAr.trim() || "قسم تواصل رسمي",
      categoryEn: newDeptForm.categoryEn.trim() || newDeptForm.categoryAr.trim() || "Official Contact",
      categoryFr: newDeptForm.categoryEn.trim() || "Contact Officiel",
      categoryEs: newDeptForm.categoryEn.trim() || "Contacto Oficial",
      icon: newDeptForm.icon,
      accent: newDeptForm.accent,
      numbers: initialClean ? [initialClean] : [],
      waMessageAr: newDeptForm.waMessageAr.trim() || "مرحباً، أود التواصل مع فريق Play Fit.",
      waMessageEn: newDeptForm.waMessageEn.trim() || "Hello, I would like to contact Play Fit.",
      waMessageFr: newDeptForm.waMessageEn.trim() || "Bonjour, je souhaite contacter Play Fit.",
      waMessageEs: newDeptForm.waMessageEn.trim() || "Hola, deseo contactar a Play Fit.",
    };

    setShowAddDeptModal(false);
    setNewDeptForm({
      nameAr: "",
      nameEn: "",
      categoryAr: "",
      categoryEn: "",
      icon: "📞",
      accent: "teal",
      initialNumber: "",
      waMessageAr: "مرحباً، أود التواصل مع فريق Play Fit.",
      waMessageEn: "Hello, I would like to contact the Play Fit team.",
    });

    await persistUpdate(
      [...departments, newDept],
      L({
        en: "New contact department added.",
        ar: "تم إضافة قسم التواصل الجديد بنجاح.",
        fr: "Nouveau département ajouté.",
        es: "Nuevo departamento agregado.",
      })
    );
  };

  const handleResetDefaults = async () => {
    setIsSavingContacts(true);
    try {
      await resetToDefaults();
      setEditingNumber(null);
      setEditingDeptId(null);
      flashNotice(
        "success",
        L({
          en: "Default PlayFit numbers restored.",
          ar: "تم استعادة أرقام التواصل الافتراضية.",
          fr: "Numéros par défaut restaurés.",
          es: "Números predeterminados restaurados.",
        })
      );
    } finally {
      setIsSavingContacts(false);
    }
  };

  const deptName = (dept: ContactDepartmentRecord) =>
    L({ en: dept.nameEn, ar: dept.nameAr, fr: dept.nameFr, es: dept.nameEs });

  const deptCategory = (dept: ContactDepartmentRecord) =>
    L({ en: dept.categoryEn, ar: dept.categoryAr, fr: dept.categoryFr, es: dept.categoryEs });

  const deptWa = (dept: ContactDepartmentRecord) =>
    L({ en: dept.waMessageEn, ar: dept.waMessageAr, fr: dept.waMessageFr, es: dept.waMessageEs });

  const handleCopy = (num: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(num);
    }
    setCopiedNum(num);
    setTimeout(() => setCopiedNum(null), 2500);
  };

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser.trim() || !editPass.trim()) return;
    if (onUpdateCredentials) {
      onUpdateCredentials(editUser.trim(), editPass.trim());
      setEditPass("");
      setCredsSavedNotice(t("credsUpdatedNotice"));
      setTimeout(() => {
        setCredsSavedNotice("");
        setIsEditingCreds(false);
      }, 2000);
    }
  };

  const filteredDepts = departments.filter((d) => {
    const q = search.toLowerCase();
    const matchesSearch =
      d.nameAr.includes(search) ||
      d.nameEn.toLowerCase().includes(q) ||
      d.nameFr.toLowerCase().includes(q) ||
      d.nameEs.toLowerCase().includes(q) ||
      d.numbers.some((n) => n.includes(search)) ||
      d.categoryAr.includes(search) ||
      d.categoryEn.toLowerCase().includes(q) ||
      d.categoryFr.toLowerCase().includes(q) ||
      d.categoryEs.toLowerCase().includes(q);

    const matchesCat = selectedCategory === "all" || d.id === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6" id="official-contacts-view-root">
      <OfficialContactBanner isDark={themeDark} />

      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  {t("contactsMainTitle")}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                  {t("contactsIndependentBadge")}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {t("contactsMainDesc")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
            <button
              type="button"
              onClick={() => {
                setIsEditMode((prev) => !prev);
                setEditingNumber(null);
                setEditingDeptId(null);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black border transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                isEditMode
                  ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
                  : "bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100"
              }`}
            >
              {isEditMode ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
              <span>
                {isEditMode
                  ? L({ en: "Done Editing", ar: "إنهاء التعديل", fr: "Terminer", es: "Finalizar" })
                  : L({
                      en: "Edit / Add Numbers",
                      ar: "تعديل / إضافة أرقام",
                      fr: "Modifier / Ajouter",
                      es: "Editar / Agregar",
                    })}
              </span>
            </button>

            {isEditMode && (
              <>
                <button
                  type="button"
                  onClick={() => setShowAddDeptModal(true)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    {L({
                      en: "New Department",
                      ar: "إضافة قسم جديد",
                      fr: "Nouveau département",
                      es: "Nuevo departamento",
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  disabled={isSavingContacts}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer flex items-center gap-1"
                  title={L({
                    en: "Restore default numbers",
                    ar: "استعادة الأرقام الافتراضية",
                    fr: "Restaurer les numéros par défaut",
                    es: "Restaurar números predeterminados",
                  })}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            {onNavigateToDashboard && (
              <button
                type="button"
                onClick={onNavigateToDashboard}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
              >
                <span>{t("tabDashboard")}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setThemeDark(!themeDark)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>
                {themeDark
                  ? `☀️ ${t("lightBannerLabel")}`
                  : `🌙 ${t("darkBannerLabel")}`}
              </span>
            </button>
          </div>
        </div>

        {/* Save / Error Toast Inline Banner */}
        {statusNotice && (
          <div
            className={`px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-between gap-2 ${
              statusNotice.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            <span className="flex items-center gap-2">
              {isSavingContacts ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              {statusNotice.text}
            </span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="opacity-60 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Security & Access Info Card (Credentials Masked) */}
        <div className="bg-gradient-to-r from-emerald-950/90 via-slate-900 to-emerald-950/90 text-white rounded-2xl p-5 border border-emerald-500/30 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-black text-sm text-white">
                  {t("protectedModuleAccessTitle")}
                </h4>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {t("protectedModuleAccessDesc")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {L({
                    en: "Credentials Hidden",
                    ar: "بيانات الدخول مخفية للأمان",
                    fr: "Identifiants masqués",
                    es: "Credenciales ocultas",
                  })}
                </span>
              </span>
              {onUpdateCredentials && (
                <button
                  type="button"
                  onClick={() => {
                    setEditUser(currentCredentials?.username || "");
                    setEditPass("");
                    setIsEditingCreds(!isEditingCreds);
                  }}
                  className="px-3 py-1 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-xs transition-all cursor-pointer shadow-xs"
                >
                  {isEditingCreds ? t("close") : t("changeCredsBtn")}
                </button>
              )}
            </div>
          </div>

          {isEditingCreds && (
            <form
              onSubmit={handleSaveCredentials}
              className="mt-4 pt-4 border-t border-slate-700/60 flex flex-col sm:flex-row items-center gap-3 animate-in fade-in"
            >
              <div className="w-full sm:w-auto flex-1">
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={editUser}
                  onChange={(e) => setEditUser(e.target.value)}
                  placeholder={t("newUsernamePh")}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:border-emerald-500 focus:outline-hidden"
                />
              </div>
              <div className="w-full sm:w-auto flex-1">
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={editPass}
                  onChange={(e) => setEditPass(e.target.value)}
                  placeholder={t("newPasswordPh")}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:border-emerald-500 focus:outline-hidden"
                />
              </div>
              <div className="w-full sm:w-auto flex items-center gap-2">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-all cursor-pointer shadow-xs"
                >
                  {t("saveChangesBtn")}
                </button>
                {credsSavedNotice && (
                  <span className="text-[11px] text-emerald-300 font-bold">
                    {credsSavedNotice}
                  </span>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchContactsPh")}
              className="w-full ps-9 pe-4 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:border-emerald-500 focus:outline-hidden bg-slate-50/50"
            />
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white text-slate-800 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="all">{t("allDeptsTab")}</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.icon} {deptName(d)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Full Interactive Department Directory Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {filteredDepts.map((dept) => {
            const isEditingThisDept = editingDeptId === dept.id && deptDraft !== null;
            return (
              <div
                key={dept.id}
                className="bg-slate-50/70 border border-slate-200/80 hover:border-emerald-400/60 rounded-3xl p-5 sm:p-6 transition-all hover:shadow-md flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {isEditingThisDept && deptDraft ? (
                    <div className="bg-white rounded-2xl p-4 border border-emerald-300 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-emerald-800">
                          {L({
                            en: "Edit Department Details",
                            ar: "تعديل بيانات القسم",
                            fr: "Modifier le département",
                            es: "Editar departamento",
                          })}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDeptId(null);
                            setDeptDraft(null);
                          }}
                          className="text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={deptDraft.nameAr}
                          onChange={(e) => setDeptDraft({ ...deptDraft, nameAr: e.target.value })}
                          placeholder="اسم القسم (عربي)"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={deptDraft.nameEn}
                          onChange={(e) => setDeptDraft({ ...deptDraft, nameEn: e.target.value })}
                          placeholder="Department Name (EN)"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={deptDraft.categoryAr}
                          onChange={(e) =>
                            setDeptDraft({ ...deptDraft, categoryAr: e.target.value })
                          }
                          placeholder="التصنيف (عربي)"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                        />
                        <input
                          type="text"
                          value={deptDraft.categoryEn}
                          onChange={(e) =>
                            setDeptDraft({ ...deptDraft, categoryEn: e.target.value })
                          }
                          placeholder="Category (EN)"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {ICON_OPTIONS.map((ic) => (
                          <button
                            key={ic}
                            type="button"
                            onClick={() => setDeptDraft({ ...deptDraft, icon: ic })}
                            className={`w-7 h-7 rounded-lg border text-sm cursor-pointer ${
                              deptDraft.icon === ic
                                ? "bg-emerald-100 border-emerald-500"
                                : "bg-slate-50 border-slate-200"
                            }`}
                          >
                            {ic}
                          </button>
                        ))}
                      </div>

                      <textarea
                        rows={2}
                        value={deptDraft.waMessageAr}
                        onChange={(e) =>
                          setDeptDraft({ ...deptDraft, waMessageAr: e.target.value })
                        }
                        placeholder="رسالة واتساب الجاهزة (عربي)"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                      />

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDeptId(null);
                            setDeptDraft(null);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                        >
                          {t("cancel")}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveDeptMeta(dept.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{t("saveChangesBtn")}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl p-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs shrink-0">
                            {dept.icon}
                          </span>
                          <div>
                            <h3 className="text-sm font-black text-slate-900 leading-tight">
                              {deptName(dept)}
                            </h3>
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md inline-block mt-1">
                              {deptCategory(dept)}
                            </span>
                          </div>
                        </div>

                        {isEditMode && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditingDept(dept)}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-emerald-700 hover:border-emerald-300 cursor-pointer"
                              title={L({ en: "Edit department", ar: "تعديل القسم", fr: "Modifier", es: "Editar" })}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {departments.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteDept(dept.id)}
                                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                                title={L({ en: "Delete department", ar: "حذف القسم", fr: "Supprimer", es: "Eliminar" })}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="bg-white rounded-xl p-3 border border-slate-200/70 text-xs text-slate-600 space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">
                          {t("prefilledWaMsgLabel")}
                        </span>
                        <p className="italic text-slate-700 leading-relaxed text-[11px]">
                          &quot;{deptWa(dept)}&quot;
                        </p>
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200/70">
                  <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">
                    {t("availableLinesLabel")}
                  </span>

                  {dept.numbers.length === 0 && (
                    <p className="text-xs text-slate-400 italic py-2">
                      {L({
                        en: "No numbers added yet.",
                        ar: "لا توجد أرقام مضافة بعد.",
                        fr: "Aucun numéro ajouté.",
                        es: "No hay números agregados.",
                      })}
                    </p>
                  )}

                  {dept.numbers.map((num, idx) => {
                    const isEditingThisNum =
                      editingNumber?.deptId === dept.id && editingNumber?.index === idx;

                    return (
                      <div
                        key={`${dept.id}-num-${idx}-${num}`}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs"
                      >
                        {isEditingThisNum ? (
                          <div className="flex items-center gap-2 w-full">
                            <input
                              type="tel"
                              dir="ltr"
                              value={editingNumber.value}
                              onChange={(e) =>
                                setEditingNumber({ ...editingNumber, value: e.target.value })
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleSaveEditedNumber();
                                }
                              }}
                              className="flex-1 px-2.5 py-1.5 rounded-xl border border-emerald-400 font-mono font-bold text-sm text-slate-900 focus:outline-hidden"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={handleSaveEditedNumber}
                              className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                              title={t("saveChangesBtn")}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNumber(null)}
                              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                              title={t("cancel")}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 font-mono font-black text-sm text-slate-900">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                              <span dir="ltr">{num}</span>
                            </div>

                            <div className="flex items-center gap-1.5 self-end sm:self-auto flex-wrap">
                              {isEditMode ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingNumber({ deptId: dept.id, index: idx, value: num })
                                    }
                                    className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3" />
                                    <span>{L({ en: "Edit", ar: "تعديل", fr: "Modifier", es: "Editar" })}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteNumber(dept.id, idx)}
                                    className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>{L({ en: "Remove", ar: "حذف", fr: "Supprimer", es: "Eliminar" })}</span>
                                  </button>
                                </>
                              ) : (
                                <>
                                  <a
                                    href={buildSafeWhatsAppUrl(num, deptWa(dept))}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                    title={t("openWaBtn")}
                                  >
                                    <Send className="w-3.5 h-3.5" />
                                    <span>{t("openWaBtn")}</span>
                                  </a>

                                  <a
                                    href={buildSafeTelHref(num)}
                                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                    title={t("callTitle")}
                                  >
                                    <Phone className="w-3.5 h-3.5" />
                                    <span>{t("directCallBtn")}</span>
                                  </a>

                                  <button
                                    type="button"
                                    onClick={(e) => handleCopy(num, e)}
                                    className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                      copiedNum === num
                                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                        : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                                    }`}
                                    title={t("copyNumberTooltip")}
                                  >
                                    {copiedNum === num ? (
                                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}

                  {/* Quick Add Number Input inside Edit Mode */}
                  {isEditMode && (
                    <div className="flex items-center gap-2 pt-1.5">
                      <input
                        type="tel"
                        dir="ltr"
                        value={newNumberByDept[dept.id] || ""}
                        onChange={(e) =>
                          setNewNumberByDept((prev) => ({
                            ...prev,
                            [dept.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddNumber(dept.id);
                          }
                        }}
                        placeholder={L({
                          en: "Add phone (e.g. 010... or +20...)",
                          ar: "أضف رقم جديد (مثال: 010... أو +20...)",
                          fr: "Ajouter un numéro...",
                          es: "Agregar número...",
                        })}
                        className="flex-1 px-3 py-2 rounded-xl border border-dashed border-emerald-400 bg-white text-xs font-mono font-bold focus:outline-hidden focus:border-emerald-600"
                      />
                      <button
                        type="button"
                        disabled={isSavingContacts}
                        onClick={() => handleAddNumber(dept.id)}
                        className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{L({ en: "Add", ar: "إضافة", fr: "Ajouter", es: "Agregar" })}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add New Department Modal */}
      {showAddDeptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">
                {L({
                  en: "Add New Contact Department",
                  ar: "إضافة قسم تواصل جديد",
                  fr: "Ajouter un département",
                  es: "Agregar departamento de contacto",
                })}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddDeptModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDepartment} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {L({ en: "Department Name (Arabic) *", ar: "اسم القسم (عربي) *", fr: "Nom (AR) *", es: "Nombre (AR) *" })}
                </label>
                <input
                  type="text"
                  required
                  value={newDeptForm.nameAr}
                  onChange={(e) => setNewDeptForm({ ...newDeptForm, nameAr: e.target.value })}
                  placeholder="مثال: وحدة العلاج الطبيعي والتأهيل"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {L({ en: "Department Name (English)", ar: "اسم القسم (إنجليزي)", fr: "Nom (EN)", es: "Nombre (EN)" })}
                </label>
                <input
                  type="text"
                  value={newDeptForm.nameEn}
                  onChange={(e) => setNewDeptForm({ ...newDeptForm, nameEn: e.target.value })}
                  placeholder="e.g. Physiotherapy & Rehab Unit"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {L({ en: "Category (AR)", ar: "التصنيف (عربي)", fr: "Catégorie (AR)", es: "Categoría (AR)" })}
                  </label>
                  <input
                    type="text"
                    value={newDeptForm.categoryAr}
                    onChange={(e) => setNewDeptForm({ ...newDeptForm, categoryAr: e.target.value })}
                    placeholder="التأهيل والإصابات"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {L({ en: "First Phone Number", ar: "رقم الهاتف الأول", fr: "Numéro initial", es: "Número inicial" })}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={newDeptForm.initialNumber}
                    onChange={(e) =>
                      setNewDeptForm({ ...newDeptForm, initialNumber: e.target.value })
                    }
                    placeholder="01012345678"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {L({ en: "Icon", ar: "الأيقونة", fr: "Icône", es: "Ícono" })}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ICON_OPTIONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setNewDeptForm({ ...newDeptForm, icon: ic })}
                      className={`w-8 h-8 rounded-lg border text-base cursor-pointer ${
                        newDeptForm.icon === ic
                          ? "bg-emerald-100 border-emerald-500"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {L({ en: "Color Theme", ar: "اللون", fr: "Couleur", es: "Color" })}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ACCENT_OPTIONS.map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => setNewDeptForm({ ...newDeptForm, accent: acc })}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold capitalize cursor-pointer ${
                        newDeptForm.accent === acc
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-slate-50 text-slate-600 border-slate-200"
                      }`}
                    >
                      {acc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddDeptModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
                >
                  {L({ en: "Add Department", ar: "إضافة القسم", fr: "Ajouter", es: "Agregar" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
