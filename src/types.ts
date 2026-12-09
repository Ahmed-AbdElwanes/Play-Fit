export type TransactionType = "Income" | "Expense";
export type PaymentMethod = "Cash" | "Bank" | "Wallet" | "Instapay" | "Visa";
export type TransactionStatus = "Paid" | "Pending" | "Cancelled";

export interface Transaction {
  id: string;
  date: string;
  time: string;
  brand: string;
  branchId?: string; // Branch ID or 'general' for HQ/General expenses
  branchName?: string; // Branch display name or "المقر العام / عام"
  category: string;
  type: TransactionType;
  amount: number;
  paymentMethod: PaymentMethod;
  description: string;
  attachmentName?: string;
  status: TransactionStatus;
  subscriberId?: string;
  subscriberName?: string;
  dealId?: string;
  dealTitle?: string;
}

export type DebtStatus = "Paid" | "Partial" | "Pending";

export interface DebtPayment {
  id: string;
  date: string;
  amount: number;
}

export interface Debt {
  id: string;
  personName: string;
  amount: number;
  date: string;
  dueDate: string;
  remaining: number;
  status: DebtStatus;
  paymentHistory: DebtPayment[];
}

export interface BrandStats {
  name: string;
  income: number;
  expenses: number;
  netProfit: number;
  todayProfit: number;
  monthlyProfit: number;
  yearlyProfit: number;
  profitMargin: number;
}

export interface Targets {
  monthlyIncomeGoal: number;
  monthlyExpenseLimit: number;
  monthlyProfitGoal: number;
}

export type ReportType = "Daily" | "Weekly" | "Monthly" | "Quarterly" | "Yearly";

// --- BRAND INTERNAL SYSTEM (الأنظمة الداخلية للبراندات) ---
export type TicketPriority = "Low" | "Medium" | "High" | "Urgent";
export type TicketStatus = "New" | "In Progress" | "Resolved" | "Closed";

export interface BrandCustomerTicket {
  id: string;
  brand: string;
  branchId?: string;
  branchName?: string;
  customerName: string;
  customerPhone: string;
  channel: "WhatsApp" | "Instagram" | "Phone" | "Website" | "Store";
  subject: string;
  priority: TicketPriority;
  status: TicketStatus;
  notes?: string;
  date: string;
  assignedTo?: string;
}

export type OrderShippingStatus = "New" | "Processing" | "Shipped" | "Delivered" | "Cancelled" | "Returned";
export type OrderPaymentStatus = "Paid" | "Pending" | "Cash on Delivery";

export interface BrandOnlineOrderItem {
  sku?: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface BrandOnlineOrder {
  id: string;
  orderNumber: string;
  brand: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  city: string;
  items: BrandOnlineOrderItem[];
  totalAmount: number;
  shippingFee: number;
  paymentMethod: "Cash on Delivery" | "Instapay" | "Vodafone Cash" | "Visa" | "Bank Transfer";
  paymentStatus: OrderPaymentStatus;
  shippingStatus: OrderShippingStatus;
  currentStage?: "Confirmed" | "Preparing" | "Dispatched" | "In Delivery" | "Delivered" | "Cancelled";
  trackingCode?: string;
  notes?: string;
  orderDate: string;
}

// --- SALES DEPARTMENT (إدارة المبيعات) ---
export type SalesDealStage = "New Lead" | "Contacted" | "Proposal Sent" | "Negotiation" | "Closed Won" | "Closed Lost";

export type SalesDealType = 
  | "Corporate Membership" 
  | "VIP Private Coaching" 
  | "Academy Season Sponsorship" 
  | "Facilities & Court Rental" 
  | "Events & Tournaments" 
  | "Nutrition & Store Deal" 
  | "Other";

export interface BrandSalesDeal {
  id: string;
  brand: string;
  branchId?: string;
  branchName?: string;
  clientName: string; // Company / Client Name
  clientContactPerson?: string; // Contact Person at Company
  clientPhone: string;
  clientEmail?: string;
  dealTitle: string;
  dealType?: SalesDealType;
  value: number; // Total contract/deal value
  downPayment?: number; // Advance paid
  stage: SalesDealStage;
  expectedCloseDate?: string;
  assignedRep?: string;
  notes?: string;
  date: string;
  isConvertedToTransaction?: boolean;
  transactionId?: string;
  membersCount?: number; // Number of corporate subscribers/players
  paymentMethod?: PaymentMethod;
}

// --- DEDICATED SEPARATE BRAND FINANCES & MONTHLY REPORTING ---
export interface BrandInternalTransaction {
  id: string;
  brand: string;
  branchId?: string;
  branchName?: string;
  date: string;
  time: string;
  category: string;
  type: "Income" | "Expense";
  amount: number;
  paymentMethod: string;
  description: string;
  status: "Paid" | "Pending";
}

export type MonthlyReportStatus = "Submitted" | "Approved" | "Revision Requested";

export interface BrandMonthlyReport {
  id: string;
  brand: string;
  month: string; // e.g. "2026-10"
  submittedDate: string;
  submittedBy: string;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  transactionsCount: number;
  ordersCount: number;
  status: MonthlyReportStatus;
  managerNotes?: string;
  approvedDate?: string;
  postedTransactionIds?: string[];
}

// --- BRAND CUSTOMER SERVICE (خدمة العملاء والليدز) ---
export type BrandCustomerLeadStatus = "مهتم" | "سيشترك" | "مشترك بالفعل" | "يحتاج متابعة" | "غير مهتم";

export interface BrandCustomer {
  id: string;
  brand: string;
  branchId?: string;
  branchName?: string;
  name: string;
  phone: string;
  whatsapp?: string;
  address: string;
  age?: number | string;
  gender: "ذكر" | "أنثى" | "غير محدد";
  status: BrandCustomerLeadStatus;
  notes?: string;
  createdAt: string;
  lastContactDate?: string;
}

// --- PLAYFIT BRANCHES & SUBSCRIBERS (فروع واشتراكات بلاي فيت) ---
export interface PlayFitBranch {
  id: string;
  name: string;
  city: string;
  phone: string;
  managerName: string;
  address: string;
  status: "Active" | "Inactive";
  createdAt: string;
}

export interface PlayFitPayment {
  id: string;
  date: string;
  amount: number;
  method: string;
  receiptNumber?: string;
  note?: string;
}

export type PlayFitSubscriberStatus = "نشط" | "مجمد" | "منتهي الصلاحية";

export interface PlayFitSubscriber {
  id: string;
  branchId: string;
  branchName: string;
  name: string;
  photoUrl?: string;
  phone: string;
  whatsapp?: string;
  sport: string;
  planName: string;
  startDate: string;
  endDate: string;
  fee: number;
  paidAmount: number;
  remainingAmount: number;
  status: PlayFitSubscriberStatus;
  gender: "ذكر" | "أنثى";
  age?: number | string;
  paymentHistory: PlayFitPayment[];
  notes?: string;
  createdAt?: string;
}

export interface DepartmentLockConfig {
  key: string;
  username: string;
  password: string;
  enabled: boolean;
  labelAr: string;
  labelEn: string;
  labelFr?: string;
  labelEs?: string;
  descriptionAr: string;
  descriptionEn: string;
  descriptionFr?: string;
  descriptionEs?: string;
  icon: string;
}

export const DEFAULT_DEPARTMENTS: DepartmentLockConfig[] = [
  {
    key: "PlayFitSportsScience",
    username: "coach",
    password: "123",
    enabled: false,
    labelAr: "إدارة وتحليل الرياضيين",
    labelEn: "Sports Science & Athletes",
    labelFr: "Sciences du Sport & Athlètes",
    labelEs: "Ciencias del Deporte y Atletas",
    descriptionAr: "التقييمات الحركية، الأعمدة الأربعة (100 نقطة)، وتحليلات الفيديو والأداء",
    descriptionEn: "4-pillar biomechanical assessments, kinetics, and video analysis",
    descriptionFr: "Évaluations biomécaniques 4 piliers, cinétique et analyse vidéo",
    descriptionEs: "Evaluaciones biomecánicas de 4 pilares, cinética y análisis de video",
    icon: "Activity"
  },
  {
    key: "OfficialContacts",
    username: "contact",
    password: "123",
    enabled: true,
    labelAr: "أرقام وإدارات التواصل الرسمي",
    labelEn: "Official Contacts & Hotlines",
    labelFr: "Contacts Officiels & Lignes Directes",
    labelEs: "Contactos Oficiales y Líneas Directas",
    descriptionAr: "دليل الخطوط الساخنة ومحادثات واتساب المباشرة لحجز الاشتراكات والتقييمات",
    descriptionEn: "Official direct hotlines and pre-formatted WhatsApp inquiry channels",
    descriptionFr: "Lignes directes officielles et canaux WhatsApp préformatés",
    descriptionEs: "Líneas directas oficiales y canales de consulta por WhatsApp",
    icon: "Phone"
  },
  {
    key: "PlayFitBranches",
    username: "branches",
    password: "123",
    enabled: true,
    labelAr: "فروع وعمليات بلاي فيت",
    labelEn: "Play Fit Branches & Operations",
    labelFr: "Agences & Opérations Play Fit",
    labelEs: "Sedes y Operaciones Play Fit",
    descriptionAr: "إدارة الفروع، الصالات، التجهيزات وحركات التشغيل اليومية",
    descriptionEn: "Branches management, facilities, and daily branch operations",
    descriptionFr: "Gestion des agences, installations et opérations quotidiennes",
    descriptionEs: "Gestión de sedes, instalaciones y operaciones diarias",
    icon: "Building"
  },
  {
    key: "PlayFitSubscribers",
    username: "subscribers",
    password: "123",
    enabled: true,
    labelAr: "اللاعبين والمشتركين",
    labelEn: "Athletes & Subscribers",
    labelFr: "Athlètes & Abonnés",
    labelEs: "Atletas y Suscriptores",
    descriptionAr: "تسجيل وتعديل بيانات المشتركين، الباقات، الأقساط والاشتراكات",
    descriptionEn: "Subscribers, memberships, payments, plans and profiles",
    descriptionFr: "Abonnés, adhésions, paiements, forfaits et profils",
    descriptionEs: "Suscriptores, membresías, pagos, planes y perfiles",
    icon: "Users"
  },
  {
    key: "PlayFitSales",
    username: "sales",
    password: "123",
    enabled: true,
    labelAr: "المبيعات والاشتراكات",
    labelEn: "Sales & Subscriptions",
    labelFr: "Ventes & Abonnements",
    labelEs: "Ventas y Suscripciones",
    descriptionAr: "متابعة صفقات المبيعات، عروض الأسعار وفريق التسويق",
    descriptionEn: "Sales pipeline, deals tracking, customer conversion and marketing",
    descriptionFr: "Pipeline des ventes, suivi des contrats, conversion et marketing",
    descriptionEs: "Embudo de ventas, seguimiento de acuerdos, conversión y marketing",
    icon: "Target"
  },
  {
    key: "Transactions",
    username: "finance",
    password: "123",
    enabled: true,
    labelAr: "الدفتر المالي العام",
    labelEn: "Financial Ledger",
    labelFr: "Grand Livre Financier",
    labelEs: "Libro Financiero General",
    descriptionAr: "تسجيل وتدقيق الإيرادات والمصروفات وحركة الخزينة والسيولة",
    descriptionEn: "Company cash ledger, income, expenses, and cashflow audit",
    descriptionFr: "Registre de caisse, revenus, dépenses et audit de trésorerie",
    descriptionEs: "Libro de caja, ingresos, gastos y auditoría de flujo de efectivo",
    icon: "Receipt"
  },
  {
    key: "Reports",
    username: "reports",
    password: "123",
    enabled: true,
    labelAr: "التقارير المالية والتدقيق",
    labelEn: "Financial Reports & Audit",
    labelFr: "Rapports Financiers & Audit",
    labelEs: "Informes Financieros y Auditoría",
    descriptionAr: "التقارير التحليلية، الأرباح والخسائر، ومؤشرات الأداء الشاملة",
    descriptionEn: "Comprehensive analytics, audit reports, profit & loss, and KPIs",
    descriptionFr: "Analyses complètes, rapports d'audit, pertes et profits et KPI",
    descriptionEs: "Analítica integral, informes de auditoría, pérdidas y ganancias y KPIs",
    icon: "FileText"
  },
  {
    key: "EnterpriseERP",
    username: "erp",
    password: "123",
    enabled: true,
    labelAr: "الإدارة المتكاملة (ERP)",
    labelEn: "Enterprise ERP",
    labelFr: "ERP Entreprise",
    labelEs: "ERP Empresarial",
    descriptionAr: "إدارة الموظفين والرواتب، المخازن، الفواتير والعقود الرسمية",
    descriptionEn: "HR, payroll, inventory, contracts, invoices, and work sessions",
    descriptionFr: "RH, paie, inventaire, contrats, factures et sessions de travail",
    descriptionEs: "RRHH, nómina, inventario, contratos, facturas y jornadas laborales",
    icon: "Layers"
  },
  {
    key: "AISummary",
    username: "ai_analyst",
    password: "123",
    enabled: true,
    labelAr: "الملخص المالي الذكي",
    labelEn: "AI Financial Summary",
    labelFr: "Synthèse Financière IA",
    labelEs: "Resumen Financiero IA",
    descriptionAr: "تحليلات الذكاء الاصطناعي والتوصيات المالية الاستراتيجية",
    descriptionEn: "AI financial forecasts, smart recommendations, and executive brief",
    descriptionFr: "Prévisions financières IA, recommandations et synthèse exécutive",
    descriptionEs: "Pronósticos financieros con IA, recomendaciones y resumen ejecutivo",
    icon: "Sparkles"
  }
];
