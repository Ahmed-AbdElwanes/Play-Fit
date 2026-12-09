import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { Globe, Check, ChevronDown } from "lucide-react";
import { coreTranslations } from "./i18n/coreDict";
import { sportsScienceTranslations } from "./i18n/sportsScienceDict";

export type Language = "en" | "ar" | "fr" | "es";

export type LocalizedRecord = {
  en: string;
  ar: string;
  fr: string;
  es: string;
};

export interface LanguageMeta {
  code: Language;
  shortCode: string;
  flag: string;
  nativeName: string;
  englishName: string;
  dir: "rtl" | "ltr";
  locale: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: "en",
    shortCode: "EN",
    flag: "🇬🇧",
    nativeName: "English",
    englishName: "English",
    dir: "ltr",
    locale: "en-US",
  },
  {
    code: "ar",
    shortCode: "AR",
    flag: "🇪🇬",
    nativeName: "العربية",
    englishName: "Arabic",
    dir: "rtl",
    locale: "ar-EG",
  },
  {
    code: "fr",
    shortCode: "FR",
    flag: "🇫🇷",
    nativeName: "Français",
    englishName: "French",
    dir: "ltr",
    locale: "fr-FR",
  },
  {
    code: "es",
    shortCode: "ES",
    flag: "🇪🇸",
    nativeName: "Español",
    englishName: "Spanish",
    dir: "ltr",
    locale: "es-ES",
  },
];

export interface Translations {
  [key: string]: LocalizedRecord;
}

export const translations: Translations = {
  // --- Branding & System Header ---
  systemTitle: {
    en: "Play Fit Management System",
    ar: "Play Fit Management System",
    fr: "Play Fit Management System",
    es: "Play Fit Management System",
  },
  systemSubtitle: {
    en: "Play Fit Sports Clubs & Academies Management • Enterprise Platform",
    ar: "نظام إدارة أندية وأكاديميات بلاي فيت • Play Fit Enterprise Platform",
    fr: "Gestion des Clubs & Académies Sportives Play Fit • Plateforme Entreprise",
    es: "Gestión de Clubes y Academias Deportivas Play Fit • Plataforma Empresarial",
  },
  liveShare: {
    en: "Live Share",
    ar: "مشاركة حية",
    fr: "Partage en direct",
    es: "Compartir en vivo",
  },
  cloudSync: {
    en: "Cloud Sync",
    ar: "مزامنة سحابية",
    fr: "Synchro Cloud",
    es: "Sincronización en la nube",
  },
  userLabel: {
    en: "User",
    ar: "المستخدم",
    fr: "Utilisateur",
    es: "Usuario",
  },
  logout: {
    en: "Logout",
    ar: "خروج",
    fr: "Déconnexion",
    es: "Cerrar sesión",
  },
  changeLanguage: {
    en: "Change Language",
    ar: "تغيير اللغة",
    fr: "Changer de langue",
    es: "Cambiar idioma",
  },
  english: {
    en: "English",
    ar: "English",
    fr: "Anglais",
    es: "Inglés",
  },
  arabic: {
    en: "Arabic",
    ar: "العربية",
    fr: "Arabe",
    es: "Árabe",
  },
  french: {
    en: "French",
    ar: "الفرنسية",
    fr: "Français",
    es: "Francés",
  },
  spanish: {
    en: "Spanish",
    ar: "الإسبانية",
    fr: "Espagnol",
    es: "Español",
  },

  // --- Navigation Tabs ---
  tabDashboard: {
    en: "General Dashboard",
    ar: "لوحة التحكم العامة",
    fr: "Tableau de bord général",
    es: "Panel General",
  },
  tabPlayFitSportsScience: {
    en: "PlayFit — Sports Science",
    ar: "PlayFit — إدارة وتحليل الرياضيين",
    fr: "PlayFit — Sciences du Sport",
    es: "PlayFit — Ciencias del Deporte",
  },
  tabOfficialContacts: {
    en: "Official Contacts",
    ar: "أرقام وإدارات التواصل",
    fr: "Contacts Officiels",
    es: "Contactos Oficiales",
  },
  tabBranches: {
    en: "Play Fit Branches",
    ar: "فروع بلاي فيت",
    fr: "Agences Play Fit",
    es: "Sedes Play Fit",
  },
  tabSubscribers: {
    en: "Athletes & Subscribers",
    ar: "اللاعبين والمشتركين",
    fr: "Athlètes & Abonnés",
    es: "Atletas y Suscriptores",
  },
  tabSales: {
    en: "Sales & Subscriptions",
    ar: "المبيعات والاشتراكات",
    fr: "Ventes & Abonnements",
    es: "Ventas y Suscripciones",
  },
  tabTransactions: {
    en: "Financial Ledger",
    ar: "الدفتر المالي العام",
    fr: "Grand Livre Financier",
    es: "Libro Financiero",
  },
  tabReports: {
    en: "Audit & Reports",
    ar: "التقارير والتدقيق",
    fr: "Rapports & Audit",
    es: "Informes y Auditoría",
  },
  tabEnterprise: {
    en: "Enterprise ERP",
    ar: "الإدارة المتكاملة (ERP)",
    fr: "ERP Entreprise",
    es: "ERP Empresarial",
  },
  tabAISummary: {
    en: "AI Financial Summary",
    ar: "الملخص المالي الذكي",
    fr: "Synthèse Financière IA",
    es: "Resumen Financiero IA",
  },
  tabDiagnosticAudit: {
    en: "Diagnostic Audit & Sync",
    ar: "التدقيق ومطابقة السحابة",
    fr: "Audit Diagnostique & Synchro",
    es: "Auditoría Diagnóstica y Nube",
  },

  // --- Diagnostic Audit Page ---
  diagnosticTitle: {
    en: "Diagnostic Audit & Cloud State Sync",
    ar: "لوحة التدقيق التشخيصي ومطابقة السحابة",
    fr: "Audit Diagnostique & Synchronisation Cloud",
    es: "Auditoría Diagnóstica y Sincronización Cloud",
  },
  diagnosticSubtitle: {
    en: "Live inspection and real-time comparison between browser local storage and cloud Firestore database, highlighting discrepancies and latency",
    ar: "مقارنة دقيقة ولحظية بين الحالة المحلية للمتصفح (localStorage) وقاعدة بيانات فايربيس (Firestore) وكشف الفروقات وتأخير المزامنة للمشرف العام",
    fr: "Inspection en direct et comparaison entre le stockage local du navigateur et la base Firestore Cloud, mettant en évidence les écarts et la latence",
    es: "Inspección en vivo y comparación en tiempo real entre el almacenamiento local y Cloud Firestore, destacando discrepancias y latencia",
  },
  diagnosticRefresh: {
    en: "Run Live Diagnostic",
    ar: "إعادة الفحص المباشر",
    fr: "Lancer le diagnostic en direct",
    es: "Ejecutar diagnóstico en vivo",
  },
  diagnosticForcePush: {
    en: "Force Push Local State to Firestore",
    ar: "فرض رفع الحالة المحلية للسحابة",
    fr: "Forcer l'envoi local vers Firestore",
    es: "Forzar subida local a Firestore",
  },
  diagnosticPullCloud: {
    en: "Pull & Heal from Firestore",
    ar: "استعادة وتصحيح من السحابة",
    fr: "Récupérer et restaurer depuis Firestore",
    es: "Descargar y restaurar desde Firestore",
  },
  diagnosticExport: {
    en: "Export Audit Report",
    ar: "تصدير تقرير التدقيق",
    fr: "Exporter le rapport d'audit",
    es: "Exportar informe de auditoría",
  },
  diagnosticStatusSynced: {
    en: "All Collections Fully Synchronized",
    ar: "كافة البيانات متطابقة بالسحابة",
    fr: "Toutes les collections sont synchronisées",
    es: "Todas las colecciones sincronizadas",
  },
  diagnosticStatusLag: {
    en: "Synchronization Lag Detected",
    ar: "يوجد تأخير زمني في المزامنة",
    fr: "Latence de synchronisation détectée",
    es: "Retraso de sincronización detectado",
  },
  diagnosticStatusMismatch: {
    en: "Discrepancy Detected Between Local & Remote",
    ar: "يوجد تعارض في السجلات بين المحلي والسحابي",
    fr: "Divergence détectée entre local et distant",
    es: "Discrepancia detectada entre local y remoto",
  },
  localBrowserState: {
    en: "Local Browser State (localStorage)",
    ar: "المتصفح المحلي (localStorage)",
    fr: "État local du navigateur (localStorage)",
    es: "Estado local del navegador (localStorage)",
  },
  cloudFirestoreState: {
    en: "Cloud Database (Firestore)",
    ar: "قاعدة بيانات فايربيس (Cloud Firestore)",
    fr: "Base de données Cloud (Firestore)",
    es: "Base de datos en la nube (Firestore)",
  },

  // --- Login Gate ---
  loginGateTitle: {
    en: "Play Fit Management System",
    ar: "Play Fit Management System",
    fr: "Play Fit Management System",
    es: "Play Fit Management System",
  },
  loginGateSubtitle: {
    en: "Enter your username and password to access all Play Fit departments and branches",
    ar: "أدخل اسم المستخدم وكلمة المرور للوصول إلى كافة أقسام وفروع بلاي فيت",
    fr: "Saisissez votre identifiant et mot de passe pour accéder à tous les départements Play Fit",
    es: "Ingrese su usuario y contraseña para acceder a todos los departamentos y sedes Play Fit",
  },
  loginGateBadge: {
    en: "System Login",
    ar: "تسجيل الدخول للنظام",
    fr: "Connexion Système",
    es: "Acceso al Sistema",
  },
  staffQuickAccessTitle: {
    en: "Staff & Branch Reception Quick Access",
    ar: "دخول سريع لفريق العمل وموظفي الفروع",
    fr: "Accès rapide Équipe & Réception",
    es: "Acceso rápido Personal y Sedes",
  },
  staffQuickAccessDesc: {
    en: "If you are a Play Fit staff or coach and want to register players & subscriptions immediately:",
    ar: "إذا كنت موظفاً في بلاي فيت وتريد البدء في تسجيل اللاعبين والاشتراكات فوراً:",
    fr: "Si vous êtes membre du staff ou coach Play Fit et souhaitez enregistrer des athlètes immédiatement :",
    es: "Si eres parte del personal o entrenador de Play Fit y deseas registrar atletas inmediatamente:",
  },
  staffQuickAccessBtn: {
    en: "Instant Staff Access (One-Click)",
    ar: "دخول فوري لفريق العمل (Staff Quick Access)",
    fr: "Accès instantané Équipe (Un clic)",
    es: "Acceso instantáneo Personal (Un clic)",
  },
  orLoginWithCredentials: {
    en: "Or log in with username and password",
    ar: "أو تسجيل الدخول باسم المستخدم وكلمة المرور",
    fr: "Ou se connecter avec identifiant et mot de passe",
    es: "O iniciar sesión con usuario y contraseña",
  },
  usernameLabel: {
    en: "Username",
    ar: "اسم المستخدم (Username)",
    fr: "Nom d'utilisateur",
    es: "Nombre de usuario",
  },
  usernamePlaceholder: {
    en: "Enter username",
    ar: "اسم المستخدم",
    fr: "Entrez votre identifiant",
    es: "Ingrese usuario",
  },
  passwordLabel: {
    en: "Password",
    ar: "كلمة المرور (Password)",
    fr: "Mot de passe",
    es: "Contraseña",
  },
  passwordPlaceholder: {
    en: "Enter password",
    ar: "كلمة المرور",
    fr: "Entrez le mot de passe",
    es: "Ingrese contraseña",
  },
  loginSubmitBtn: {
    en: "Enter System",
    ar: "دخول النظام",
    fr: "Entrer dans le système",
    es: "Entrar al sistema",
  },
  defaultCredsHint: {
    en: "Default Credentials:",
    ar: "بيانات الدخول الافتراضية:",
    fr: "Identifiants par défaut :",
    es: "Credenciales predeterminadas:",
  },
  autoFillCredsBtn: {
    en: "Auto-fill default credentials",
    ar: "تعبئة بيانات الدخول الافتراضية تلقائياً",
    fr: "Remplir automatiquement les identifiants",
    es: "Autocompletar credenciales predeterminadas",
  },
  loginCredsChangeNotice: {
    en: "* You can update username and password at any time inside the General Dashboard.",
    ar: "* يمكنك تعديل اسم المستخدم وكلمة المرور في أي وقت من داخل لوحة التحكم العامة (General Dashboard).",
    fr: "* Vous pouvez modifier l'identifiant et le mot de passe à tout moment dans le Tableau de bord général.",
    es: "* Puede actualizar usuario y contraseña en cualquier momento dentro del Panel General.",
  },
  copyrightText: {
    en: "© 2026 Play Fit Management System. All rights reserved.",
    ar: "© 2026 Play Fit Management System. جميع الحقوق محفوظة.",
    fr: "© 2026 Play Fit Management System. Tous droits réservés.",
    es: "© 2026 Play Fit Management System. Todos los derechos reservados.",
  },

  // --- Department Credentials & Passwords Management ---
  deptAuthTitle: {
    en: "Department Credentials & Passwords Management",
    ar: "إدارة بيانات الدخول وكلمات المرور لكل قسم",
    fr: "Gestion des accès & mots de passe par département",
    es: "Gestión de credenciales y contraseñas por departamento",
  },
  deptAuthSubtitle: {
    en: "Configure independent username and password for each department with edit and lock controls",
    ar: "تحديد اسم مستخدم وكلمة مرور مستقلة لكل قسم على حدة مع إمكانية تعديلها أو إيقاف القفل في أي وقت",
    fr: "Configurez un identifiant et un mot de passe indépendants par département avec contrôle du verrouillage",
    es: "Configure usuario y contraseña independientes para cada departamento con controles de bloqueo",
  },
  deptLockedStatus: {
    en: "Password Protected",
    ar: "محمي بكلمة مرور",
    fr: "Protégé par mot de passe",
    es: "Protegido con contraseña",
  },
  deptUnlockedStatus: {
    en: "Public / Unlocked",
    ar: "مفتوح للجميع",
    fr: "Ouvert / Déverrouillé",
    es: "Público / Desbloqueado",
  },
  copyCreds: {
    en: "Copy Login Info",
    ar: "نسخ بيانات الدخول",
    fr: "Copier les accès",
    es: "Copiar credenciales",
  },
  copyCredsSuccess: {
    en: "Department login info copied to clipboard",
    ar: "تم نسخ بيانات دخول القسم إلى الحافظة",
    fr: "Identifiants copiés dans le presse-papiers",
    es: "Credenciales copiadas al portapapeles",
  },
  saveDeptChanges: {
    en: "Save Department Changes",
    ar: "حفظ وتحديث بيانات القسم",
    fr: "Enregistrer les modifications",
    es: "Guardar cambios del departamento",
  },
  resetDeptDefaults: {
    en: "Reset All Departments to Default",
    ar: "استعادة الافتراضي لكافة الأقسام",
    fr: "Réinitialiser tous les départements",
    es: "Restablecer todos los departamentos",
  },
  lockEnabledLabel: {
    en: "Require password for this department",
    ar: "تفعيل حماية كلمة المرور لهذا القسم",
    fr: "Exiger un mot de passe pour ce département",
    es: "Requerir contraseña para este departamento",
  },
  masterAdminTitle: {
    en: "Master Admin Credentials",
    ar: "بيانات حساب المشرف العام (Master Admin)",
    fr: "Identifiants Administrateur Principal",
    es: "Credenciales de Administrador Maestro",
  },
  masterAdminSubtitle: {
    en: "This account has full master access across all departments and can modify all credentials",
    ar: "يملك هذا الحساب صلاحيات غير محدودة للدخول لكافة الأقسام وتعديل كلمات المرور",
    fr: "Ce compte dispose d'un accès complet à tous les départements et peut modifier tous les accès",
    es: "Esta cuenta tiene acceso maestro total a todos los departamentos y puede modificar credenciales",
  },

  // --- Common UI Actions & Labels ---
  search: {
    en: "Search...",
    ar: "بحث...",
    fr: "Rechercher...",
    es: "Buscar...",
  },
  filter: {
    en: "Filter",
    ar: "تصفية",
    fr: "Filtrer",
    es: "Filtrar",
  },
  all: {
    en: "All",
    ar: "الكل",
    fr: "Tout",
    es: "Todo",
  },
  active: {
    en: "Active",
    ar: "نشط",
    fr: "Actif",
    es: "Activo",
  },
  frozen: {
    en: "Frozen",
    ar: "مجمد",
    fr: "Suspendu",
    es: "Congelado",
  },
  expired: {
    en: "Expired",
    ar: "منتهي الصلاحية",
    fr: "Expiré",
    es: "Vencido",
  },
  add: {
    en: "Add",
    ar: "إضافة",
    fr: "Ajouter",
    es: "Añadir",
  },
  edit: {
    en: "Edit",
    ar: "تعديل",
    fr: "Modifier",
    es: "Editar",
  },
  delete: {
    en: "Delete",
    ar: "حذف",
    fr: "Supprimer",
    es: "Eliminar",
  },
  save: {
    en: "Save",
    ar: "حفظ",
    fr: "Enregistrer",
    es: "Guardar",
  },
  cancel: {
    en: "Cancel",
    ar: "إلغاء",
    fr: "Annuler",
    es: "Cancelar",
  },
  close: {
    en: "Close",
    ar: "إغلاق",
    fr: "Fermer",
    es: "Cerrar",
  },
  confirm: {
    en: "Confirm",
    ar: "تأكيد",
    fr: "Confirmer",
    es: "Confirmar",
  },
  status: {
    en: "Status",
    ar: "الحالة",
    fr: "Statut",
    es: "Estado",
  },
  branch: {
    en: "Branch",
    ar: "الفرع",
    fr: "Agence",
    es: "Sede",
  },
  branches: {
    en: "Branches",
    ar: "الفروع",
    fr: "Agences",
    es: "Sedes",
  },
  subscribers: {
    en: "Subscribers",
    ar: "المشتركين",
    fr: "Abonnés",
    es: "Suscriptores",
  },
  subscriber: {
    en: "Subscriber",
    ar: "مشترك",
    fr: "Abonné",
    es: "Suscriptor",
  },
  fee: {
    en: "Fee",
    ar: "الاشتراك",
    fr: "Cotisation",
    es: "Cuota",
  },
  paid: {
    en: "Paid",
    ar: "المدفوع",
    fr: "Payé",
    es: "Pagado",
  },
  remaining: {
    en: "Remaining",
    ar: "المتبقي",
    fr: "Restant",
    es: "Restante",
  },
  income: {
    en: "Income",
    ar: "إيرادات",
    fr: "Revenus",
    es: "Ingresos",
  },
  expenses: {
    en: "Expenses",
    ar: "مصروفات",
    fr: "Dépenses",
    es: "Gastos",
  },
  netProfit: {
    en: "Net Profit",
    ar: "صافي الأرباح",
    fr: "Bénéfice net",
    es: "Beneficio neto",
  },
  actions: {
    en: "Actions",
    ar: "الإجراءات",
    fr: "Actions",
    es: "Acciones",
  },
  export: {
    en: "Export",
    ar: "تصدير",
    fr: "Exporter",
    es: "Exportar",
  },
  print: {
    en: "Print",
    ar: "طباعة",
    fr: "Imprimer",
    es: "Imprimir",
  },
  currency: {
    en: "EGP",
    ar: "ج.م",
    fr: "EGP",
    es: "EGP",
  },
  loading: {
    en: "Loading...",
    ar: "جارٍ التحميل...",
    fr: "Chargement...",
    es: "Cargando...",
  },
  noData: {
    en: "No records found",
    ar: "لا توجد بيانات",
    fr: "Aucune donnée disponible",
    es: "No se encontraron registros",
  },
  ...coreTranslations,
  ...sportsScienceTranslations,
};

export function translateSubscriberStatus(status: string, lang: Language): string {
  const map: Record<string, LocalizedRecord> = {
    "نشط": { en: "Active", ar: "نشط", fr: "Actif", es: "Activo" },
    "مجمد": { en: "Frozen", ar: "مجمد", fr: "Suspendu", es: "Congelado" },
    "منتهي الصلاحية": { en: "Expired", ar: "منتهي الصلاحية", fr: "Expiré", es: "Vencido" },
    "Active": { en: "Active", ar: "نشط", fr: "Actif", es: "Activo" },
    "Inactive": { en: "Inactive", ar: "غير نشط", fr: "Inactif", es: "Inactivo" },
  };
  return map[status]?.[lang] || status;
}

export function translateGender(gender: string, lang: Language): string {
  const map: Record<string, LocalizedRecord> = {
    "ذكر": { en: "Male", ar: "ذكر", fr: "Homme", es: "Masculino" },
    "أنثى": { en: "Female", ar: "أنثى", fr: "Femme", es: "Femenino" },
    "غير محدد": { en: "Unspecified", ar: "غير محدد", fr: "Non spécifié", es: "No especificado" },
    "Male": { en: "Male", ar: "ذكر", fr: "Homme", es: "Masculino" },
    "Female": { en: "Female", ar: "أنثى", fr: "Femme", es: "Femenino" },
  };
  return map[gender]?.[lang] || gender;
}

export function translateTxStatus(status: string, lang: Language): string {
  const map: Record<string, LocalizedRecord> = {
    Paid: { en: "Paid", ar: "مدفوع", fr: "Payé", es: "Pagado" },
    Pending: { en: "Pending", ar: "معلق", fr: "En attente", es: "Pendiente" },
    Cancelled: { en: "Cancelled", ar: "ملغي", fr: "Annulé", es: "Cancelado" },
    Partial: { en: "Partial", ar: "جزئي", fr: "Partiel", es: "Parcial" },
    Approved: { en: "Approved", ar: "معتمد", fr: "Approuvé", es: "Aprobado" },
    Submitted: { en: "Submitted", ar: "مرسل للاعتماد", fr: "Soumis", es: "Enviado" },
    "Revision Requested": { en: "Revision Requested", ar: "مطلوب مراجعة", fr: "Révision demandée", es: "Revisión solicitada" },
  };
  return map[status]?.[lang] || status;
}

export function translatePaymentMethod(method: string, lang: Language): string {
  const map: Record<string, LocalizedRecord> = {
    Cash: { en: "Cash", ar: "كاش", fr: "Espèces", es: "Efectivo" },
    Bank: { en: "Bank Transfer", ar: "تحويل بنكي", fr: "Virement bancaire", es: "Transferencia" },
    "Bank Transfer": { en: "Bank Transfer", ar: "تحويل بنكي", fr: "Virement bancaire", es: "Transferencia" },
    Wallet: { en: "E-Wallet", ar: "محفظة إلكترونية", fr: "Portefeuille", es: "Billetera" },
    Instapay: { en: "InstaPay", ar: "انستاباي", fr: "InstaPay", es: "InstaPay" },
    Visa: { en: "Visa / Card", ar: "فيزا / بطاقة", fr: "Visa / Carte", es: "Visa / Tarjeta" },
    "Vodafone Cash": { en: "Vodafone Cash", ar: "فودافون كاش", fr: "Vodafone Cash", es: "Vodafone Cash" },
    "Cash on Delivery": { en: "Cash on Delivery", ar: "الدفع عند الاستلام", fr: "Paiement à la livraison", es: "Contra reembolso" },
  };
  return map[method]?.[lang] || method;
}

const STORAGE_KEY = "playfit_language";

function isSupportedLanguage(val: string | null): val is Language {
  return val === "en" || val === "ar" || val === "fr" || val === "es";
}

export function getLanguageMeta(lang: Language): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];
}

export function pickText(language: Language, rec: LocalizedRecord): string {
  return rec[language] || rec.en;
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (
    key: string,
    varsOrFallback?: string | Record<string, string | number>
  ) => string;
  L: (rec: LocalizedRecord) => string;
  isRTL: boolean;
  dir: "rtl" | "ltr";
  locale: string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  formatCurrency: (amount: number) => string;
  formatDate: (date: string | Date, options?: Intl.DateTimeFormatOptions) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (key: string, varsOrFallback?: string | Record<string, string | number>) =>
    typeof varsOrFallback === "string" ? varsOrFallback : key,
  L: (rec: LocalizedRecord) => rec.en,
  isRTL: false,
  dir: "ltr",
  locale: "en-US",
  formatNumber: (v) => String(v),
  formatCurrency: (v) => `${v} EGP`,
  formatDate: (d) => String(d),
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return isSupportedLanguage(saved) ? saved : "en";
    } catch {
      return "en";
    }
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
  };

  const toggleLanguage = () => {
    const order: Language[] = ["en", "ar", "fr", "es"];
    const nextIdx = (order.indexOf(language) + 1) % order.length;
    setLanguage(order[nextIdx]);
  };

  const meta = getLanguageMeta(language);
  const isRTL = meta.dir === "rtl";
  const dir = meta.dir;
  const locale = meta.locale;

  // Keep HTML root and body synced with font family & direction
  useEffect(() => {
    document.documentElement.setAttribute("lang", language);
    document.documentElement.setAttribute("dir", dir);
    document.body.setAttribute("lang", language);
    document.body.setAttribute("dir", dir);

    if (language === "ar") {
      document.documentElement.style.fontFamily = "'Cairo', system-ui, sans-serif";
      document.body.style.fontFamily = "'Cairo', system-ui, sans-serif";
    } else {
      document.documentElement.style.fontFamily = "'Inter', system-ui, sans-serif";
      document.body.style.fontFamily = "'Inter', system-ui, sans-serif";
    }
  }, [language, dir]);

  const t = (
    key: string,
    varsOrFallback?: string | Record<string, string | number>
  ): string => {
    const entry = translations[key];
    let text = entry
      ? entry[language] || entry.en
      : typeof varsOrFallback === "string"
      ? varsOrFallback
      : key;

    if (varsOrFallback && typeof varsOrFallback === "object") {
      for (const [k, v] of Object.entries(varsOrFallback)) {
        text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      }
    }
    return text;
  };

  const L = (rec: LocalizedRecord): string => {
    return rec[language] || rec.en;
  };

  const formatNumber = (value: number, options?: Intl.NumberFormatOptions): string => {
    if (!Number.isFinite(value)) return "0";
    try {
      return new Intl.NumberFormat(locale, options).format(value);
    } catch {
      return String(value);
    }
  };

  const formatCurrency = (amount: number): string => {
    const unit = translations.currency[language];
    return `${formatNumber(Math.round(amount))} ${unit}`;
  };

  const formatDate = (
    date: string | Date,
    options?: Intl.DateTimeFormatOptions
  ): string => {
    try {
      const parsed = date instanceof Date ? date : new Date(date);
      if (Number.isNaN(parsed.getTime())) return String(date);
      return new Intl.DateTimeFormat(locale, options).format(parsed);
    } catch {
      return String(date);
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        L,
        isRTL,
        dir,
        locale,
        formatNumber,
        formatCurrency,
        formatDate,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

/**
 * Universal Multilingual Dropdown Selector (EN · AR · FR · ES)
 * Clean, accessible selector that preserves theme and direction.
 */
export function LanguageSwitcher({
  className = "",
  variant = "dark",
}: {
  className?: string;
  variant?: "dark" | "light";
}) {
  const { language, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeMeta = getLanguageMeta(language);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const buttonClasses =
    variant === "light"
      ? "bg-white hover:bg-slate-50 text-slate-800 border-slate-200"
      : "bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700";

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={t("changeLanguage")}
        title={t("changeLanguage")}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer border shadow-xs ${buttonClasses}`}
      >
        <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span aria-hidden="true">{activeMeta.flag}</span>
        <span className="font-extrabold tracking-wide">{activeMeta.nativeName}</span>
        <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-emerald-500/20 text-emerald-400 font-bold">
          {activeMeta.shortCode}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 opacity-75 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={t("changeLanguage")}
          className="absolute end-0 mt-2 w-52 rounded-2xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-slate-800"
        >
          {SUPPORTED_LANGUAGES.map((item) => {
            const isSelected = item.code === language;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setLanguage(item.code);
                  setIsOpen(false);
                }}
                className={`w-full px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-emerald-50 text-emerald-900 font-black"
                    : "hover:bg-slate-50 text-slate-700 font-semibold"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-base leading-none" aria-hidden="true">
                    {item.flag}
                  </span>
                  <span>{item.nativeName}</span>
                  <span className="text-[10px] font-mono text-slate-400">
                    ({item.shortCode})
                  </span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
