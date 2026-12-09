import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { isFirestoreQuotaExhausted, markFirestoreQuotaExhausted } from "./firestoreSync";

export interface ContactDepartmentRecord {
  id: string;
  nameEn: string;
  nameAr: string;
  nameFr: string;
  nameEs: string;
  categoryEn: string;
  categoryAr: string;
  categoryFr: string;
  categoryEs: string;
  icon: string;
  accent: "emerald" | "blue" | "purple" | "amber" | "rose" | "teal";
  numbers: string[];
  waMessageAr: string;
  waMessageEn: string;
  waMessageFr: string;
  waMessageEs: string;
}

export const CONTACT_ACCENT_THEMES: Record<
  ContactDepartmentRecord["accent"],
  {
    darkBadge: string;
    lightBadge: string;
    borderDark: string;
    borderLight: string;
  }
> = {
  emerald: {
    darkBadge: "bg-emerald-950/70 text-emerald-300 border-emerald-500/40",
    lightBadge: "bg-emerald-50 text-emerald-800 border-emerald-300",
    borderDark: "border-emerald-500/30",
    borderLight: "border-emerald-200",
  },
  blue: {
    darkBadge: "bg-blue-950/70 text-blue-300 border-blue-500/40",
    lightBadge: "bg-blue-50 text-blue-800 border-blue-300",
    borderDark: "border-blue-500/30",
    borderLight: "border-blue-200",
  },
  purple: {
    darkBadge: "bg-purple-950/70 text-purple-300 border-purple-500/40",
    lightBadge: "bg-purple-50 text-purple-800 border-purple-300",
    borderDark: "border-purple-500/30",
    borderLight: "border-purple-200",
  },
  amber: {
    darkBadge: "bg-amber-950/70 text-amber-300 border-amber-500/40",
    lightBadge: "bg-amber-50 text-amber-900 border-amber-300",
    borderDark: "border-amber-500/30",
    borderLight: "border-amber-200",
  },
  rose: {
    darkBadge: "bg-rose-950/70 text-rose-300 border-rose-500/40",
    lightBadge: "bg-rose-50 text-rose-800 border-rose-300",
    borderDark: "border-rose-500/30",
    borderLight: "border-rose-200",
  },
  teal: {
    darkBadge: "bg-teal-950/70 text-teal-300 border-teal-500/40",
    lightBadge: "bg-teal-50 text-teal-800 border-teal-300",
    borderDark: "border-teal-500/30",
    borderLight: "border-teal-200",
  },
};

export const DEFAULT_CONTACT_DEPARTMENTS: ContactDepartmentRecord[] = [
  {
    id: "director-finance",
    nameEn: "Sports Director & Finance Department",
    nameAr: "الإدارة الرياضية والمالية",
    nameFr: "Direction Sportive & Finances",
    nameEs: "Dirección Deportiva y Finanzas",
    categoryEn: "Executive & Financial",
    categoryAr: "الإدارة العليا والشؤون المالية",
    categoryFr: "Direction & Finances",
    categoryEs: "Dirección y Finanzas",
    icon: "👔",
    accent: "emerald",
    numbers: ["01105671584"],
    waMessageAr:
      "مرحباً، أود التواصل مع الإدارة الرياضية والمالية لمنصة Play Fit بخصوص الشراكات والتقييمات الرياضية.",
    waMessageEn:
      "Hello, I would like to contact the Sports Director & Finance Department regarding Play Fit platform partnerships & assessments.",
    waMessageFr:
      "Bonjour, je souhaite contacter la Direction Sportive et Financière Play Fit concernant les partenariats et évaluations.",
    waMessageEs:
      "Hola, me gustaría contactar a la Dirección Deportiva y Finanzas de Play Fit respecto a alianzas y evaluaciones.",
  },
  {
    id: "customer-service",
    nameEn: "Customer Service Department",
    nameAr: "خدمة العملاء والدعم الفني",
    nameFr: "Service Client & Support Technique",
    nameEs: "Servicio al Cliente y Soporte",
    categoryEn: "Support & Assistance",
    categoryAr: "خدمة العملاء والمتابعة",
    categoryFr: "Support & Assistance",
    categoryEs: "Soporte y Asistencia",
    icon: "🎧",
    accent: "blue",
    numbers: ["01033578419", "01130557829"],
    waMessageAr:
      "مرحباً، أود التواصل مع خدمة عملاء منصة Play Fit للاستفسار والمساعدة.",
    waMessageEn:
      "Hello, I would like to contact Play Fit Customer Service for support and inquiries.",
    waMessageFr:
      "Bonjour, je souhaite contacter le Service Client Play Fit pour obtenir de l'aide et des renseignements.",
    waMessageEs:
      "Hola, me gustaría contactar al Servicio al Cliente de Play Fit para consultas y asistencia.",
  },
  {
    id: "sales-dept",
    nameEn: "Sales Department",
    nameAr: "إدارة المبيعات والاشتراكات",
    nameFr: "Département Ventes & Abonnements",
    nameEs: "Departamento de Ventas y Suscripciones",
    categoryEn: "Subscriptions & Packages",
    categoryAr: "الاشتراكات وباقات اللاعبين",
    categoryFr: "Abonnements & Forfaits",
    categoryEs: "Suscripciones y Paquetes",
    icon: "📈",
    accent: "purple",
    numbers: ["01105671589", "01557675128"],
    waMessageAr:
      "مرحباً، أود الاستفسار عن باقات الاشتراك وعروض تقييم اللاعبين في منصة Play Fit.",
    waMessageEn:
      "Hello, I would like to inquire about subscription plans and athlete assessment packages with the Play Fit Sales Department.",
    waMessageFr:
      "Bonjour, je souhaite me renseigner sur les forfaits d'abonnement et bilans sportifs Play Fit.",
    waMessageEs:
      "Hola, deseo consultar sobre planes de suscripción y paquetes de evaluación de atletas en Play Fit.",
  },
  {
    id: "nutrition-drinks",
    nameEn: "Healthy Snacks & Electrolyte Drinks",
    nameAr: "السناكس الصحي والمشروبات الرياضية",
    nameFr: "Snacks Sains & Boissons Électrolytes",
    nameEs: "Snacks Saludables y Bebidas Electrolíticas",
    categoryEn: "Sports Nutrition & Hydration",
    categoryAr: "التغذية والترطيب الرياضي",
    categoryFr: "Nutrition & Hydratation Sportive",
    categoryEs: "Nutrición e Hidratación Deportiva",
    icon: "⚡",
    accent: "amber",
    numbers: ["01557675142", "01557675048"],
    waMessageAr:
      "مرحباً، أود طلب واستفسار عن منتجات السناكس الصحي والمشروبات الرياضية والشوارد (Electrolytes).",
    waMessageEn:
      "Hello, I would like to order or inquire about Healthy Snacks & Electrolyte Drinks for athletes.",
    waMessageFr:
      "Bonjour, je souhaite commander ou me renseigner sur les snacks sains et boissons électrolytes pour athlètes.",
    waMessageEs:
      "Hola, deseo ordenar o consultar sobre snacks saludables y bebidas electrolíticas para atletas.",
  },
];

const LOCAL_CONTACTS_KEY = "playfit_official_contacts_v1";
const CONTACTS_EVENT = "playfit_official_contacts_updated";

export function sanitizePhoneNumber(raw: string): string {
  // Preserve optional leading + and digits/spaces/dashes, collapse extra whitespace
  const cleaned = raw.replace(/[^\d+\s-]/g, "").trim();
  return cleaned.slice(0, 24);
}

export function isValidPhoneNumber(raw: string): boolean {
  const digitsOnly = raw.replace(/\D/g, "");
  return digitsOnly.length >= 6 && digitsOnly.length <= 18;
}

export function buildSafeWhatsAppUrl(num: string, message: string): string {
  const trimmed = num.trim();
  const digitsOnly = trimmed.replace(/\D/g, "");
  // If user entered a local Egyptian number starting with 0 (e.g. 011...), prefix with 20
  const waNumber = trimmed.startsWith("+")
    ? digitsOnly
    : digitsOnly.startsWith("00")
    ? digitsOnly.slice(2)
    : digitsOnly.startsWith("0")
    ? `20${digitsOnly.replace(/^0+/, "")}`
    : digitsOnly;
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}

export function buildSafeTelHref(num: string): string {
  const safe = num.replace(/[^\d+]/g, "");
  return `tel:${safe}`;
}

function readLocalContacts(): ContactDepartmentRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_CONTACTS_KEY);
    if (!raw) return DEFAULT_CONTACT_DEPARTMENTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // ignore invalid cache
  }
  return DEFAULT_CONTACT_DEPARTMENTS;
}

function writeLocalContacts(departments: ContactDepartmentRecord[]) {
  try {
    localStorage.setItem(LOCAL_CONTACTS_KEY, JSON.stringify(departments));
    window.dispatchEvent(new CustomEvent(CONTACTS_EVENT, { detail: departments }));
  } catch {
    // ignore storage quota errors
  }
}

export async function saveOfficialContacts(
  departments: ContactDepartmentRecord[]
): Promise<{ syncedToCloud: boolean; error?: string }> {
  writeLocalContacts(departments);

  if (isFirestoreQuotaExhausted()) {
    return { syncedToCloud: false, error: "quota_exhausted" };
  }

  try {
    const ref = doc(db, "playfit_settings", "official_contacts");
    await setDoc(
      ref,
      {
        departments,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return { syncedToCloud: true };
  } catch (err: any) {
    const msg = String(err?.message || "");
    if (err?.code === "resource-exhausted" || msg.includes("Quota exceeded")) {
      markFirestoreQuotaExhausted();
    }
    console.warn("Official contacts saved locally; Firestore sync warning:", err);
    return { syncedToCloud: false, error: msg || "sync_failed" };
  }
}

/**
 * React hook subscribing to shared PlayFit official contact departments
 * (synced across OfficialContactsView, OfficialContactBanner, OfficialContactStrip & Firestore).
 */
export function useOfficialContacts() {
  const [departments, setDepartments] = useState<ContactDepartmentRecord[]>(() =>
    readLocalContacts()
  );

  useEffect(() => {
    const handleLocalEvent = (e: Event) => {
      const custom = e as CustomEvent<ContactDepartmentRecord[]>;
      if (Array.isArray(custom.detail) && custom.detail.length > 0) {
        setDepartments(custom.detail);
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === LOCAL_CONTACTS_KEY && e.newValue) {
        setDepartments(readLocalContacts());
      }
    };

    window.addEventListener(CONTACTS_EVENT, handleLocalEvent);
    window.addEventListener("storage", handleStorage);

    let unsubscribe: (() => void) | undefined;
    if (!isFirestoreQuotaExhausted()) {
      try {
        const ref = doc(db, "playfit_settings", "official_contacts");
        unsubscribe = onSnapshot(
          ref,
          (snap) => {
            if (snap.exists()) {
              const data = snap.data();
              if (Array.isArray(data?.departments) && data.departments.length > 0) {
                setDepartments(data.departments as ContactDepartmentRecord[]);
                try {
                  localStorage.setItem(
                    LOCAL_CONTACTS_KEY,
                    JSON.stringify(data.departments)
                  );
                } catch {
                  // ignore
                }
              }
            }
          },
          (err) => {
            if (
              err?.code === "resource-exhausted" ||
              String(err?.message || "").includes("Quota exceeded")
            ) {
              markFirestoreQuotaExhausted();
            }
          }
        );
      } catch {
        // fallback to local cache silently
      }
    }

    return () => {
      window.removeEventListener(CONTACTS_EVENT, handleLocalEvent);
      window.removeEventListener("storage", handleStorage);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return {
    departments,
    saveDepartments: saveOfficialContacts,
    resetToDefaults: () => saveOfficialContacts(DEFAULT_CONTACT_DEPARTMENTS),
  };
}
