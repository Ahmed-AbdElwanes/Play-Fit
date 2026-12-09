import React, { useState } from "react";
import {
  Phone,
  Send,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useLanguage } from "../../i18n";
import {
  ContactDepartmentRecord,
  DEFAULT_CONTACT_DEPARTMENTS,
  buildSafeTelHref,
  buildSafeWhatsAppUrl,
  isValidPhoneNumber,
  sanitizePhoneNumber,
  useOfficialContacts,
} from "../../services/officialContactsStore";

interface Props {
  isDark?: boolean;
  className?: string;
  canEdit?: boolean;
}

export type DepartmentHotline = ContactDepartmentRecord;

export const PLAYFIT_CONTACT_DEPARTMENTS: DepartmentHotline[] = DEFAULT_CONTACT_DEPARTMENTS;

export default function OfficialContactStrip({
  isDark = true,
  className = "",
  canEdit = true,
}: Props) {
  const { t, L } = useLanguage();
  const { departments, saveDepartments } = useOfficialContacts();
  const [copiedNum, setCopiedNum] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newNumByDept, setNewNumByDept] = useState<Record<string, string>>({});
  const [editingNum, setEditingNum] = useState<{
    deptId: string;
    index: number;
    value: string;
  } | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleCopy = (num: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(num);
    }
    setCopiedNum(num);
    setTimeout(() => setCopiedNum(null), 2500);
  };

  const handleAdd = async (deptId: string) => {
    const cleaned = sanitizePhoneNumber(newNumByDept[deptId] || "");
    if (!isValidPhoneNumber(cleaned)) {
      setErrorText(
        L({
          en: "Enter a valid phone number (6–18 digits).",
          ar: "أدخل رقم هاتف صحيح (من 6 إلى 18 رقماً).",
          fr: "Saisissez un numéro valide (6–18 chiffres).",
          es: "Ingrese un número válido (6–18 dígitos).",
        })
      );
      setTimeout(() => setErrorText(null), 2600);
      return;
    }
    const updated = departments.map((d) =>
      d.id === deptId && !d.numbers.includes(cleaned)
        ? { ...d, numbers: [...d.numbers, cleaned] }
        : d
    );
    setNewNumByDept((prev) => ({ ...prev, [deptId]: "" }));
    await saveDepartments(updated);
  };

  const handleSaveEdit = async () => {
    if (!editingNum) return;
    const cleaned = sanitizePhoneNumber(editingNum.value);
    if (!isValidPhoneNumber(cleaned)) {
      setErrorText(
        L({
          en: "Enter a valid phone number (6–18 digits).",
          ar: "أدخل رقم هاتف صحيح (من 6 إلى 18 رقماً).",
          fr: "Saisissez un numéro valide (6–18 chiffres).",
          es: "Ingrese un número válido (6–18 dígitos).",
        })
      );
      setTimeout(() => setErrorText(null), 2600);
      return;
    }
    const updated = departments.map((d) => {
      if (d.id !== editingNum.deptId) return d;
      const copy = [...d.numbers];
      copy[editingNum.index] = cleaned;
      return { ...d, numbers: copy };
    });
    setEditingNum(null);
    await saveDepartments(updated);
  };

  const handleDelete = async (deptId: string, index: number) => {
    const updated = departments.map((d) =>
      d.id === deptId ? { ...d, numbers: d.numbers.filter((_, i) => i !== index) } : d
    );
    await saveDepartments(updated);
  };

  return (
    <div
      className={`w-full rounded-2xl border transition-all text-xs overflow-hidden ${
        isDark
          ? "bg-slate-900/95 border-emerald-500/30 text-slate-200 shadow-md"
          : "bg-white/95 border-emerald-300 text-slate-800 shadow-xs"
      } ${className}`}
    >
      {/* Header Strip Bar */}
      <div className="px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 bg-gradient-to-r from-emerald-950/40 via-transparent to-emerald-950/40">
        <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
          <span className="inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shrink-0" />
          <span className="font-extrabold text-xs text-emerald-400">
            {t("ssHotlinesTitle")}
          </span>
          <span className={`text-[11px] hidden md:inline ${isDark ? "text-slate-400" : "text-slate-600"}`}>
            {t("ssHotlinesSub")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                const next = !isEditing;
                setIsEditing(next);
                if (next) setIsExpanded(true);
                setEditingNum(null);
              }}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                isEditing
                  ? "bg-amber-400 text-slate-950 border-amber-400"
                  : isDark
                  ? "bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700"
                  : "bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100"
              }`}
            >
              {isEditing ? <Check className="w-3 h-3" /> : <Pencil className="w-3 h-3" />}
              <span>
                {isEditing
                  ? L({ en: "Done", ar: "تم", fr: "OK", es: "Listo" })
                  : L({ en: "Edit Numbers", ar: "تعديل الأرقام", fr: "Modifier", es: "Editar" })}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
              isDark
                ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60"
                : "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            <span>{isExpanded ? t("ssCollapseDirectory") : t("ssExpandDirectory")}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Compact Quick Strip (Always Visible) */}
      <div className="px-4 py-2 border-t border-slate-700/30 flex items-center gap-2 overflow-x-auto scrollbar-none">
        {departments.map((dept) => {
          const deptName = L({ en: dept.nameEn, ar: dept.nameAr, fr: dept.nameFr, es: dept.nameEs });
          const waMsg = L({ en: dept.waMessageEn, ar: dept.waMessageAr, fr: dept.waMessageFr, es: dept.waMessageEs });
          return (
            <div
              key={dept.id}
              className={`shrink-0 flex items-center gap-2 px-2.5 py-1 rounded-xl border text-[11px] ${
                isDark
                  ? "bg-slate-800/80 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            >
              <span>{dept.icon}</span>
              <span className="font-extrabold text-[11px]">
                {deptName.split(" ")[0]}:
              </span>
              <div className="flex items-center gap-1 font-mono font-bold text-xs" dir="ltr">
                {dept.numbers.length === 0 ? (
                  <span className="opacity-50">—</span>
                ) : (
                  dept.numbers.map((num, idx) => (
                    <React.Fragment key={`${dept.id}-${num}-${idx}`}>
                      {idx > 0 && <span className="opacity-40">|</span>}
                      <a
                        href={buildSafeWhatsAppUrl(num, waMsg)}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-emerald-400 hover:underline flex items-center gap-0.5"
                        title={`${t("whatsapp")}: ${num}`}
                      >
                        <span>{num}</span>
                      </a>
                      <button
                        type="button"
                        onClick={(e) => handleCopy(num, e)}
                        className="text-slate-400 hover:text-emerald-400 cursor-pointer ms-0.5"
                        title={t("copy")}
                      >
                        {copiedNum === num ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </React.Fragment>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable Comprehensive Cards Grid */}
      {isExpanded && (
        <div className="p-4 border-t border-slate-700/40 bg-black/10 space-y-3 animate-in fade-in">
          {errorText && (
            <div className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-300 text-[11px] font-bold">
              {errorText}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {departments.map((dept) => {
              const deptName = L({ en: dept.nameEn, ar: dept.nameAr, fr: dept.nameFr, es: dept.nameEs });
              const deptCat = L({ en: dept.categoryEn, ar: dept.categoryAr, fr: dept.categoryFr, es: dept.categoryEs });
              const waMsg = L({ en: dept.waMessageEn, ar: dept.waMessageAr, fr: dept.waMessageFr, es: dept.waMessageEs });
              return (
                <div
                  key={dept.id}
                  className={`p-3.5 rounded-2xl border flex flex-col justify-between space-y-3 ${
                    isDark
                      ? "bg-slate-900/90 border-slate-800 text-slate-200"
                      : "bg-white border-slate-200 text-slate-800 shadow-2xs"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl p-1.5 rounded-xl bg-black/20 shrink-0">{dept.icon}</span>
                      <div>
                        <h4 className="font-black text-xs leading-tight">{deptName}</h4>
                        <span className="text-[10px] text-slate-400 block">{deptCat}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-700/30">
                    {dept.numbers.map((num, idx) => {
                      const isRowEditing =
                        editingNum?.deptId === dept.id && editingNum?.index === idx;
                      return (
                        <div
                          key={`${dept.id}-card-${idx}-${num}`}
                          className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold ${
                            isDark ? "bg-slate-950/70 border-slate-800" : "bg-slate-50 border-slate-200"
                          }`}
                        >
                          {isRowEditing ? (
                            <div className="flex items-center gap-1 w-full">
                              <input
                                type="tel"
                                dir="ltr"
                                value={editingNum.value}
                                onChange={(e) =>
                                  setEditingNum({ ...editingNum, value: e.target.value })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleSaveEdit();
                                  }
                                }}
                                className={`flex-1 min-w-0 px-2 py-0.5 rounded-lg border text-xs font-mono ${
                                  isDark
                                    ? "bg-slate-900 border-emerald-500 text-white"
                                    : "bg-white border-emerald-500 text-slate-900"
                                }`}
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={handleSaveEdit}
                                className="p-1 rounded-lg bg-emerald-600 text-white cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingNum(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <span dir="ltr" className="truncate">{num}</span>
                              <div className="flex items-center gap-1 font-sans shrink-0">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setEditingNum({ deptId: dept.id, index: idx, value: num })
                                      }
                                      className="p-1 rounded-lg text-amber-400 hover:bg-amber-500/20 cursor-pointer"
                                      title={L({ en: "Edit", ar: "تعديل", fr: "Modifier", es: "Editar" })}
                                    >
                                      <Pencil className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(dept.id, idx)}
                                      className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                                      title={L({ en: "Remove", ar: "حذف", fr: "Supprimer", es: "Eliminar" })}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <a
                                      href={buildSafeWhatsAppUrl(num, waMsg)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="px-2 py-0.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-600 text-white text-[11px] flex items-center gap-1"
                                      title={t("whatsapp")}
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>{t("whatsapp")}</span>
                                    </a>
                                    <a
                                      href={buildSafeTelHref(num)}
                                      className="px-2 py-0.5 rounded-lg bg-blue-600/90 hover:bg-blue-600 text-white text-[11px] flex items-center gap-1"
                                      title={t("call")}
                                    >
                                      <Phone className="w-3 h-3" />
                                      <span>{t("call")}</span>
                                    </a>
                                    <button
                                      type="button"
                                      onClick={(e) => handleCopy(num, e)}
                                      className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                                      title={t("copy")}
                                    >
                                      {copiedNum === num ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                    </button>
                                  </>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}

                    {isEditing && (
                      <div className="flex items-center gap-1 pt-1">
                        <input
                          type="tel"
                          dir="ltr"
                          value={newNumByDept[dept.id] || ""}
                          onChange={(e) =>
                            setNewNumByDept((prev) => ({
                              ...prev,
                              [dept.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAdd(dept.id);
                            }
                          }}
                          placeholder={L({ en: "New number...", ar: "رقم جديد...", fr: "Nouveau...", es: "Nuevo..." })}
                          className={`flex-1 min-w-0 px-2 py-1 rounded-lg border border-dashed text-[11px] font-mono ${
                            isDark
                              ? "bg-slate-950 border-emerald-500/50 text-white"
                              : "bg-white border-emerald-400 text-slate-900"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => handleAdd(dept.id)}
                          className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shrink-0"
                          title={L({ en: "Add", ar: "إضافة", fr: "Ajouter", es: "Agregar" })}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
