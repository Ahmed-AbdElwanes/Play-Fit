import React, { useState, useMemo, useEffect } from "react";
import {
  Store,
  DollarSign,
  Headphones,
  Users,
  Package,
  ShoppingCart,
  TrendingUp,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronRight,
  Phone,
  Truck,
  Check,
  X,
  Lock,
  Unlock,
  KeyRound,
  ArrowLeft,
  Target,
  BarChart3,
  Barcode,
  Boxes,
  Send,
  FileSpreadsheet,
  CheckCheck,
  UserPlus,
  MessageSquare,
  PhoneCall,
  Trash2,
  MapPin,
  Pencil,
  Building2,
  Dumbbell,
  Activity,
  CreditCard,
  Camera,
  Award
} from "lucide-react";
import { 
  Transaction, 
  BrandOnlineOrder, 
  BrandCustomerTicket, 
  BrandSalesDeal,
  BrandInternalTransaction,
  BrandMonthlyReport,
  BrandCustomer,
  BrandCustomerLeadStatus,
  TicketPriority, 
  OrderShippingStatus,
  SalesDealStage,
  SalesDealType,
  PaymentMethod,
  PlayFitBranch,
  PlayFitSubscriber,
  PlayFitPayment,
  PlayFitSubscriberStatus
} from "../types";
import { INITIAL_PLAYFIT_BRANCHES, INITIAL_PLAYFIT_SUBSCRIBERS } from "../initialData";
import { Employee, InventoryItem } from "./EnterpriseView";
import { useLanguage, translateSubscriberStatus, translateGender, translatePaymentMethod } from "../i18n";

interface BrandPortalViewProps {
  brands: string[];
  activeBrandOverride?: string | null;
  transactions: Transaction[];
  onAddTransaction: (transaction: Transaction) => void;
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  inventory: InventoryItem[];
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  brandOrders: BrandOnlineOrder[];
  setBrandOrders: React.Dispatch<React.SetStateAction<BrandOnlineOrder[]>>;
  brandTickets: BrandCustomerTicket[];
  setBrandTickets: React.Dispatch<React.SetStateAction<BrandCustomerTicket[]>>;
  salesDeals: BrandSalesDeal[];
  setSalesDeals: React.Dispatch<React.SetStateAction<BrandSalesDeal[]>>;
  brandInternalTransactions: BrandInternalTransaction[];
  setBrandInternalTransactions: React.Dispatch<React.SetStateAction<BrandInternalTransaction[]>>;
  brandMonthlyReports: BrandMonthlyReport[];
  setBrandMonthlyReports: React.Dispatch<React.SetStateAction<BrandMonthlyReport[]>>;
  onApproveMonthlyReport: (reportId: string) => void;
  brandCustomers: BrandCustomer[];
  setBrandCustomers: React.Dispatch<React.SetStateAction<BrandCustomer[]>>;
  expenseCategories: string[];
  incomeCategories: string[];
  tabLocks?: Record<string, any>;
  adminAuth?: { username: string; password: string };
  isAdminLoggedIn?: boolean;
  initialDept?: BrandDepartment;
  playfitBranches?: PlayFitBranch[];
  setPlayfitBranches?: React.Dispatch<React.SetStateAction<PlayFitBranch[]>>;
  playfitSubscribers?: PlayFitSubscriber[];
  setPlayfitSubscribers?: React.Dispatch<React.SetStateAction<PlayFitSubscriber[]>>;
}

export type BrandDepartment = "sales" | "orders" | "inventory" | "accounting" | "crm" | "hr" | "overview" | "playfit_dashboard" | "playfit_subscribers";

export default function BrandPortalView({
  brands,
  activeBrandOverride,
  initialDept,
  transactions,
  onAddTransaction,
  employees,
  setEmployees,
  inventory,
  setInventory,
  brandOrders,
  setBrandOrders,
  brandTickets,
  setBrandTickets,
  salesDeals,
  setSalesDeals,
  brandInternalTransactions,
  setBrandInternalTransactions,
  brandMonthlyReports,
  setBrandMonthlyReports,
  onApproveMonthlyReport,
  brandCustomers,
  setBrandCustomers,
  expenseCategories,
  incomeCategories,
  tabLocks = {},
  adminAuth = { username: "admin", password: "123" },
  isAdminLoggedIn = true,
  playfitBranches: propPlayfitBranches,
  setPlayfitBranches: propSetPlayfitBranches,
  playfitSubscribers: propPlayfitSubscribers,
  setPlayfitSubscribers: propSetPlayfitSubscribers
}: BrandPortalViewProps) {
  const { language, L, dir, formatNumber, formatCurrency } = useLanguage();
  const [activeBrand, setActiveBrand] = useState<string>("Play Fit");
  const [activeDept, setActiveDept] = useState<BrandDepartment>(initialDept || "playfit_dashboard");
  const [unlockedBrandMap, setUnlockedBrandMap] = useState<Record<string, boolean>>({ "Play Fit": true });

  useEffect(() => {
    if (initialDept) {
      setActiveDept(initialDept);
    }
  }, [initialDept]);

  useEffect(() => {
    if (isAdminLoggedIn) {
      const allUnlocked: Record<string, boolean> = {};
      brands.forEach(b => { allUnlocked[b] = true; });
      setUnlockedBrandMap(prev => ({ ...prev, ...allUnlocked }));
    }
  }, [isAdminLoggedIn, brands]);

  const [authenticatingBrand, setAuthenticatingBrand] = useState<string | null>(null);
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [successToast, setSuccessToast] = useState("");

  const triggerSuccess = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(""), 4000);
  };

  // Modals State
  const [showAddDealModal, setShowAddDealModal] = useState(false);
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);
  const [showAddTxModal, setShowAddTxModal] = useState(false);
  const [showAddTicketModal, setShowAddTicketModal] = useState(false);
  const [showAddEmpModal, setShowAddEmpModal] = useState(false);
  const [showAddInvModal, setShowAddInvModal] = useState(false);
  const [showSubmitReportModal, setShowSubmitReportModal] = useState(false);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [crmSubTab, setCrmSubTab] = useState<"customers" | "tickets">("customers");

  // Editing items states
  const [editingCustomer, setEditingCustomer] = useState<BrandCustomer | null>(null);
  const [editingInventoryItem, setEditingInventoryItem] = useState<InventoryItem | null>(null);
  const [editingInternalTx, setEditingInternalTx] = useState<BrandInternalTransaction | null>(null);
  const [editingDeal, setEditingDeal] = useState<BrandSalesDeal | null>(null);
  const [editingOrder, setEditingOrder] = useState<BrandOnlineOrder | null>(null);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [editingTicket, setEditingTicket] = useState<BrandCustomerTicket | null>(null);

  // PlayFit Branches & Subscribers State
  const [localPlayfitBranches, setLocalPlayfitBranches] = useState<PlayFitBranch[]>(() => {
    const saved = localStorage.getItem("pfbd_playfit_branches");
    return saved ? JSON.parse(saved) : INITIAL_PLAYFIT_BRANCHES;
  });
  const [localPlayfitSubscribers, setLocalPlayfitSubscribers] = useState<PlayFitSubscriber[]>(() => {
    const saved = localStorage.getItem("pfbd_playfit_subscribers");
    return saved ? JSON.parse(saved) : INITIAL_PLAYFIT_SUBSCRIBERS;
  });

  const playfitBranches = propPlayfitBranches || localPlayfitBranches;
  const setPlayfitBranches = propSetPlayfitBranches || setLocalPlayfitBranches;
  const playfitSubscribers = propPlayfitSubscribers || localPlayfitSubscribers;
  const setPlayfitSubscribers = propSetPlayfitSubscribers || setLocalPlayfitSubscribers;

  useEffect(() => {
    try {
      localStorage.setItem("pfbd_playfit_branches", JSON.stringify(playfitBranches));
    } catch (e) {}
  }, [playfitBranches]);

  useEffect(() => {
    try {
      localStorage.setItem("pfbd_playfit_subscribers", JSON.stringify(playfitSubscribers));
    } catch (e) {}
  }, [playfitSubscribers]);

  const [selectedBranchId, setSelectedBranchId] = useState<string>("all");
  const [subSearch, setSubSearch] = useState<string>("");
  const [subStatusFilter, setSubStatusFilter] = useState<string>("all");
  const [subSportFilter, setSubSportFilter] = useState<string>("all");

  const [showAddBranchModal, setShowAddBranchModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState<PlayFitBranch | null>(null);
  const [showAddSubModal, setShowAddSubModal] = useState(false);
  const [editingSub, setEditingSub] = useState<PlayFitSubscriber | null>(null);
  const [recordingPaymentSub, setRecordingPaymentSub] = useState<PlayFitSubscriber | null>(null);
  const [viewingSubDetails, setViewingSubDetails] = useState<PlayFitSubscriber | null>(null);

  const [txBranchId, setTxBranchId] = useState<string>("");
  const [custBranchId, setCustBranchId] = useState<string>("");
  const [ticketBranchId, setTicketBranchId] = useState<string>("");

  const handlePhotoFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setPhotoTarget: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setPhotoTarget(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Branch form state
  const [branchName, setBranchName] = useState("");
  const [branchCity, setBranchCity] = useState("القاهرة");
  const [branchPhone, setBranchPhone] = useState("");
  const [branchManager, setBranchManager] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchStatus, setBranchStatus] = useState<"Active" | "Inactive">("Active");

  // Subscriber form state
  const [subName, setSubName] = useState("");
  const [subBranchId, setSubBranchId] = useState("");
  const [subPhotoUrl, setSubPhotoUrl] = useState("");
  const [subPhone, setSubPhone] = useState("");
  const [subWhatsapp, setSubWhatsapp] = useState("");
  const [subSport, setSubSport] = useState("Gym & Fitness");
  const [subPlan, setSubPlan] = useState("اشتراك شهري مرن (1 شهر)");
  const [subStartDate, setSubStartDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [subEndDate, setSubEndDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split("T")[0];
  });
  const [subFee, setSubFee] = useState("1500");
  const [subPaid, setSubPaid] = useState("1500");
  const [subStatus, setSubStatus] = useState<PlayFitSubscriberStatus>("نشط");
  const [subGender, setSubGender] = useState<"ذكر" | "أنثى">("ذكر");
  const [subAge, setSubAge] = useState("");
  const [subNotes, setSubNotes] = useState("");

  // Payment form state
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [payMethod, setPayMethod] = useState("Visa");
  const [payReceipt, setPayReceipt] = useState("");
  const [payNote, setPayNote] = useState("");

  // Customer form state
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custWhatsapp, setCustWhatsapp] = useState("");
  const [custAddress, setCustAddress] = useState("");
  const [custAge, setCustAge] = useState("");
  const [custGender, setCustGender] = useState<"ذكر" | "أنثى" | "غير محدد">("ذكر");
  const [custStatus, setCustStatus] = useState<BrandCustomerLeadStatus>("مهتم");
  const [custNotes, setCustNotes] = useState("");
  const [custSearch, setCustSearch] = useState("");
  const [custStatusFilter, setCustStatusFilter] = useState<string>("all");

  // Deal form state
  const [dealClient, setDealClient] = useState("");
  const [dealContactPerson, setDealContactPerson] = useState("");
  const [dealPhone, setDealPhone] = useState("");
  const [dealEmail, setDealEmail] = useState("");
  const [dealBranchId, setDealBranchId] = useState("general");
  const [dealTitle, setDealTitle] = useState("");
  const [dealType, setDealType] = useState<SalesDealType>("Corporate Membership");
  const [dealValue, setDealValue] = useState("");
  const [dealDownPayment, setDealDownPayment] = useState("");
  const [dealMembersCount, setDealMembersCount] = useState("");
  const [dealPaymentMethod, setDealPaymentMethod] = useState<PaymentMethod>("Bank");
  const [dealStage, setDealStage] = useState<SalesDealStage>("New Lead");
  const [dealRep, setDealRep] = useState("");
  const [dealExpectedDate, setDealExpectedDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [dealNotes, setDealNotes] = useState("");
  const [dealAutoPost, setDealAutoPost] = useState(true);

  // Sales deals filters
  const [dealSearch, setDealSearch] = useState("");
  const [dealStageFilter, setDealStageFilter] = useState("all");
  const [dealBranchFilter, setDealBranchFilter] = useState("all");

  // Internal transaction form state
  const [txType, setTxType] = useState<"Income" | "Expense">("Income");
  const [txAmount, setTxAmount] = useState("");
  const [txCategory, setTxCategory] = useState(incomeCategories[0] || "Sales");
  const [txPaymentMethod, setTxPaymentMethod] = useState<any>("Cash");
  const [txDesc, setTxDesc] = useState("");

  // Monthly report form state
  const [reportMonth, setReportMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [reportSubmitter, setReportSubmitter] = useState("");
  const [reportNotes, setReportNotes] = useState("");

  // Order form state
  const [orderCust, setOrderCust] = useState("");
  const [orderPhone, setOrderPhone] = useState("");
  const [orderAddress, setOrderAddress] = useState("");
  const [orderCity, setOrderCity] = useState("Cairo");
  const [selectedInvItemId, setSelectedInvItemId] = useState("");
  const [orderItemSku, setOrderItemSku] = useState("");
  const [orderItemName, setOrderItemName] = useState("");
  const [orderItemPrice, setOrderPrice] = useState("");
  const [orderItemQty, setOrderItemQty] = useState("1");
  const [orderShippingFee, setOrderShippingFee] = useState("50");
  const [orderPayMethod, setOrderPayMethod] = useState<any>("Cash on Delivery");

  // Ticket form state
  const [ticketCust, setTicketCust] = useState("");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketPriority, setTicketPriority] = useState<TicketPriority>("Medium");

  // Employee form state
  const [empName, setEmpName] = useState("");
  const [empRole, setEmpRole] = useState("");
  const [empSalary, setEmpSalary] = useState("");

  // Inventory form state
  const [invName, setInvName] = useState("");
  const [invSku, setInvSku] = useState("");
  const [invStock, setInvStock] = useState("");
  const [invThreshold, setInvThreshold] = useState("5");
  const [invPrice, setInvPrice] = useState("");

  const handleBrandCardClick = (brandName: string) => {
    if (unlockedBrandMap[brandName]) {
      setActiveBrand(brandName);
      return;
    }
    setAuthenticatingBrand(brandName);
    setAuthUsername("");
    setAuthPassword("");
    setAuthError("");
  };

  const handleVerifyBrandAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authenticatingBrand) return;
    const lockKey = `Brand_${authenticatingBrand}`;
    const brandLock = tabLocks[lockKey];
    const targetUser = brandLock?.username || authenticatingBrand.toLowerCase().replace(/[^a-z0-9]/g, "_");
    const targetPass = brandLock?.password || "123";

    const userTrim = authUsername.trim();
    const passTrim = authPassword.trim();

    const isBrandValid = 
      userTrim.toLowerCase() === targetUser.trim().toLowerCase() && 
      passTrim === targetPass.trim();

    const isMasterValid = 
      userTrim.toLowerCase() === (adminAuth.username || "").trim().toLowerCase() && 
      passTrim === (adminAuth.password || "").trim();

    const isEmployeeValid = employees.some(emp => {
      const matchBrand = (emp.brand || "").toLowerCase().trim() === authenticatingBrand.toLowerCase().trim() ||
        (emp.brand || "").toLowerCase().includes("management") ||
        (emp.brand || "").toLowerCase().includes("direct");
      const empUser = (emp.username || emp.name.toLowerCase().replace(/[^a-z0-9]/g, "")).trim().toLowerCase();
      const empPass = (emp.password || "").trim();
      return matchBrand && userTrim.toLowerCase() === empUser && passTrim === empPass;
    });

    if (isBrandValid || isMasterValid || isEmployeeValid) {
      setUnlockedBrandMap(prev => ({ ...prev, [authenticatingBrand]: true }));
      setActiveBrand(authenticatingBrand);
      setAuthenticatingBrand(null);
      triggerSuccess(L({
        en: `${authenticatingBrand} portal unlocked successfully`,
        ar: `تم فتح نظام ${authenticatingBrand} بنجاح`,
        fr: `Système ${authenticatingBrand} déverrouillé avec succès`,
        es: `Sistema ${authenticatingBrand} desbloqueado con éxito`
      }));
    } else {
      setAuthError(L({
        en: "Invalid credentials. You can also use the General Manager account.",
        ar: "بيانات الدخول غير صحيحة. يمكنك استخدام حساب المدير العام.",
        fr: "Identifiants invalides. Vous pouvez également utiliser le compte du Directeur Général.",
        es: "Credenciales inválidas. También puede usar la cuenta del Gerente General."
      }));
    }
  };

  const currentBrand = activeBrand || "";
  const isPlayFit = useMemo(() => {
    const norm = (currentBrand || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    return norm === "playfit" || (currentBrand || "").includes("بلاي");
  }, [currentBrand]);

  const currentBranch = useMemo(() => {
    if (selectedBranchId === "all") return null;
    return playfitBranches.find(b => b.id === selectedBranchId) || null;
  }, [selectedBranchId, playfitBranches]);

  useEffect(() => {
    if (isPlayFit) {
      if (activeDept === "inventory" || activeDept === "orders" || activeDept === "hr") {
        setActiveDept("playfit_dashboard");
      }
    }
  }, [isPlayFit, activeDept]);

  const brandInternalTxList = useMemo(() => {
    const list = brandInternalTransactions.filter(t => (t.brand || "").toLowerCase().trim() === currentBrand.toLowerCase().trim());
    if (isPlayFit && selectedBranchId !== "all") {
      return list.filter(t => t.branchId === selectedBranchId || (currentBranch && t.description?.includes(currentBranch.name)));
    }
    return list;
  }, [brandInternalTransactions, currentBrand, isPlayFit, selectedBranchId, currentBranch]);

  const brandReportsList = useMemo(() => {
    return brandMonthlyReports.filter(r => (r.brand || "").toLowerCase().trim() === currentBrand.toLowerCase().trim());
  }, [brandMonthlyReports, currentBrand]);

  const brandSalesDeals = useMemo(() => {
    const list = salesDeals.filter(d => (d.brand || "").toLowerCase().trim() === currentBrand.toLowerCase().trim());
    if (isPlayFit && selectedBranchId !== "all") {
      return list.filter(d => !d.branchId || d.branchId === selectedBranchId || (currentBranch && d.notes?.includes(currentBranch.name)));
    }
    return list;
  }, [salesDeals, currentBrand, isPlayFit, selectedBranchId, currentBranch]);

  const filteredSalesDeals = useMemo(() => {
    return brandSalesDeals.filter(deal => {
      if (dealStageFilter !== "all" && deal.stage !== dealStageFilter) return false;
      if (dealBranchFilter !== "all") {
        if (dealBranchFilter === "general") {
          if (deal.branchId && deal.branchId !== "general") return false;
        } else {
          if (deal.branchId !== dealBranchFilter) return false;
        }
      }
      if (dealSearch.trim()) {
        const q = dealSearch.toLowerCase().trim();
        const mClient = (deal.clientName || "").toLowerCase().includes(q);
        const mTitle = (deal.dealTitle || "").toLowerCase().includes(q);
        const mRep = (deal.assignedRep || "").toLowerCase().includes(q);
        const mPhone = (deal.clientPhone || "").includes(q);
        const mContact = (deal.clientContactPerson || "").toLowerCase().includes(q);
        const mBranch = (deal.branchName || "").toLowerCase().includes(q);
        if (!mClient && !mTitle && !mRep && !mPhone && !mContact && !mBranch) return false;
      }
      return true;
    });
  }, [brandSalesDeals, dealStageFilter, dealBranchFilter, dealSearch]);

  const salesPipelineMetrics = useMemo(() => {
    const totalPipeline = brandSalesDeals.reduce((sum, d) => sum + (d.value || 0), 0);
    const wonList = brandSalesDeals.filter(d => d.stage === "Closed Won");
    const wonTotal = wonList.reduce((sum, d) => sum + (d.value || 0), 0);
    const negotiationList = brandSalesDeals.filter(d => d.stage === "Negotiation" || d.stage === "Proposal Sent");
    const negotiationTotal = negotiationList.reduce((sum, d) => sum + (d.value || 0), 0);
    const openLeads = brandSalesDeals.filter(d => d.stage === "New Lead" || d.stage === "Contacted").length;
    return {
      totalPipeline,
      wonTotal,
      wonCount: wonList.length,
      negotiationTotal,
      negotiationCount: negotiationList.length,
      openLeads,
      totalCount: brandSalesDeals.length
    };
  }, [brandSalesDeals]);

  const activeOrders = useMemo(() => {
    return brandOrders.filter(o => (o.brand || "").toLowerCase().trim() === currentBrand.toLowerCase().trim());
  }, [brandOrders, currentBrand]);

  const brandEmployees = useMemo(() => {
    return employees.filter(e => (e.brand || "").toLowerCase().trim() === currentBrand.toLowerCase().trim());
  }, [employees, currentBrand]);

  const brandInventory = useMemo(() => {
    return inventory.filter(i => (i.brand || "").toLowerCase().trim() === currentBrand.toLowerCase().trim());
  }, [inventory, currentBrand]);

  const activeBrandTickets = useMemo(() => {
    const list = brandTickets.filter(t => (t.brand || "").toLowerCase().trim() === currentBrand.toLowerCase().trim());
    if (isPlayFit && selectedBranchId !== "all") {
      return list.filter(t => t.branchId === selectedBranchId || (currentBranch && t.notes?.includes(currentBranch.name)));
    }
    return list;
  }, [brandTickets, currentBrand, isPlayFit, selectedBranchId, currentBranch]);

  const activeBrandCustomers = useMemo(() => {
    const list = (brandCustomers || []).filter(c => (c.brand || "").toLowerCase().trim() === currentBrand.toLowerCase().trim());
    if (isPlayFit && selectedBranchId !== "all") {
      return list.filter(c => c.branchId === selectedBranchId || (currentBranch && c.address?.includes(currentBranch.name)));
    }
    return list;
  }, [brandCustomers, currentBrand, isPlayFit, selectedBranchId, currentBranch]);

  const filteredBrandCustomers = useMemo(() => {
    return activeBrandCustomers.filter(c => {
      const q = custSearch.toLowerCase().trim();
      const matchesSearch = !q || 
        c.name.toLowerCase().includes(q) || 
        c.phone.includes(q) || 
        (c.address && c.address.toLowerCase().includes(q)) ||
        (c.notes && c.notes.toLowerCase().includes(q));
      const matchesStatus = custStatusFilter === "all" || c.status === custStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [activeBrandCustomers, custSearch, custStatusFilter]);

  const customerStatusCounts = useMemo(() => {
    return {
      all: activeBrandCustomers.length,
      interested: activeBrandCustomers.filter(c => c.status === "مهتم").length,
      willSubscribe: activeBrandCustomers.filter(c => c.status === "سيشترك").length,
      subscribed: activeBrandCustomers.filter(c => c.status === "مشترك بالفعل").length,
      followUp: activeBrandCustomers.filter(c => c.status === "يحتاج متابعة").length,
      notInterested: activeBrandCustomers.filter(c => c.status === "غير مهتم").length,
    };
  }, [activeBrandCustomers]);

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim() || !custPhone.trim()) return;
    const targetBranch = isPlayFit ? playfitBranches.find(b => b.id === (custBranchId || (selectedBranchId !== "all" ? selectedBranchId : playfitBranches[0]?.id))) : null;

    const newCustomer: BrandCustomer = {
      id: `bcust-${Date.now().toString().slice(-6)}`,
      brand: currentBrand,
      branchId: targetBranch?.id,
      branchName: targetBranch?.name,
      name: custName.trim(),
      phone: custPhone.trim(),
      whatsapp: custWhatsapp.trim() || custPhone.trim(),
      address: custAddress.trim() || (targetBranch ? `فرع ${targetBranch.name}` : "القاهرة"),
      age: custAge ? parseInt(custAge) || custAge : undefined,
      gender: custGender,
      status: custStatus,
      notes: custNotes.trim(),
      createdAt: new Date().toISOString().split("T")[0],
      lastContactDate: new Date().toISOString().split("T")[0]
    };

    setBrandCustomers(prev => [newCustomer, ...(prev || [])]);
    setShowAddCustomerModal(false);
    setCustName("");
    setCustPhone("");
    setCustWhatsapp("");
    setCustAddress("");
    setCustAge("");
    setCustNotes("");
    setCustStatus("مهتم");
    triggerSuccess(L({
      en: `Customer "${newCustomer.name}" added to ${currentBrand}`,
      ar: `تم إضافة العميل "${newCustomer.name}" بحالة [${newCustomer.status}] لبراند ${currentBrand}`,
      fr: `Client "${newCustomer.name}" ajouté à ${currentBrand}`,
      es: `Cliente "${newCustomer.name}" añadido a ${currentBrand}`
    }));
  };

  const handleUpdateCustomerStatus = (custId: string, newStatus: BrandCustomerLeadStatus) => {
    setBrandCustomers(prev => (prev || []).map(c => {
      if (c.id === custId) {
        return { 
          ...c, 
          status: newStatus,
          lastContactDate: new Date().toISOString().split("T")[0]
        };
      }
      return c;
    }));
    triggerSuccess(L({
      en: "Customer status updated",
      ar: `تم تحديث حالة العميل إلى [${newStatus}]`,
      fr: "Statut du client mis à jour",
      es: "Estado del cliente actualizado"
    }));
  };

  const handleDeleteCustomer = (custId: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this customer?",
      ar: "هل أنت متأكد من حذف هذا العميل؟",
      fr: "Êtes-vous sûr de vouloir supprimer ce client ?",
      es: "¿Está seguro de eliminar este cliente?"
    }))) {
      setBrandCustomers(prev => (prev || []).filter(c => c.id !== custId));
      triggerSuccess(L({
        en: "Customer profile deleted",
        ar: "تم حذف ملف العميل",
        fr: "Profil client supprimé",
        es: "Perfil del cliente eliminado"
      }));
    }
  };

  const handleUpdateCustomer = (updatedCust: BrandCustomer) => {
    const safeCust = { ...updatedCust, brand: updatedCust.brand || currentBrand };
    setBrandCustomers(prev => (prev || []).map(c => c.id === safeCust.id ? safeCust : c));
    setEditingCustomer(null);
    triggerSuccess(L({
      en: `Updated "${safeCust.name}" details`,
      ar: `تم تحديث بيانات "${safeCust.name}"`,
      fr: `Données de "${safeCust.name}" mises à jour`,
      es: `Datos de "${safeCust.name}" actualizados`
    }));
  };

  const handleDeleteInternalTx = (txId: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this transaction?",
      ar: "هل أنت متأكد من حذف هذه المعاملة؟",
      fr: "Êtes-vous sûr de vouloir supprimer cette transaction ?",
      es: "¿Está seguro de eliminar esta transacción?"
    }))) {
      setBrandInternalTransactions(prev => (prev || []).filter(t => t.id !== txId));
      triggerSuccess(L({
        en: "Financial transaction deleted",
        ar: "تم حذف المعاملة المالية",
        fr: "Transaction financière supprimée",
        es: "Transacción financiera eliminada"
      }));
    }
  };

  const handleUpdateInternalTx = (updatedTx: BrandInternalTransaction) => {
    const safeTx = { ...updatedTx, brand: updatedTx.brand || currentBrand };
    setBrandInternalTransactions(prev => (prev || []).map(t => t.id === safeTx.id ? safeTx : t));
    setEditingInternalTx(null);
    triggerSuccess(L({
      en: "Financial transaction updated",
      ar: "تم تعديل المعاملة المالية",
      fr: "Transaction financière modifiée",
      es: "Transacción financiera actualizada"
    }));
  };

  const handleDeleteInventoryItem = (itemId: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this item?",
      ar: "هل أنت متأكد من حذف هذا المنتج؟",
      fr: "Êtes-vous sûr de vouloir supprimer ce produit ?",
      es: "¿Está seguro de eliminar este producto?"
    }))) {
      setInventory(prev => prev.filter(i => i.id !== itemId));
      triggerSuccess(L({
        en: "Item deleted from inventory",
        ar: "تم حذف المنتج من المخزن",
        fr: "Produit supprimé de l'inventaire",
        es: "Producto eliminado del inventario"
      }));
    }
  };

  const handleUpdateInventoryItem = (updatedItem: InventoryItem) => {
    const safeItem = { ...updatedItem, brand: updatedItem.brand || currentBrand };
    setInventory(prev => prev.map(i => i.id === safeItem.id ? safeItem : i));
    setEditingInventoryItem(null);
    triggerSuccess(L({
      en: `Updated item [${safeItem.sku || safeItem.name}]`,
      ar: `تم تحديث المنتج [${safeItem.sku || safeItem.name}]`,
      fr: `Produit [${safeItem.sku || safeItem.name}] mis à jour`,
      es: `Producto [${safeItem.sku || safeItem.name}] actualizado`
    }));
  };

  const handleDeleteDeal = (dealId: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this deal?",
      ar: "هل أنت متأكد من حذف هذه الصفقة؟",
      fr: "Êtes-vous sûr de vouloir supprimer cette affaire ?",
      es: "¿Está seguro de eliminar este acuerdo?"
    }))) {
      setSalesDeals(prev => prev.filter(d => d.id !== dealId));
      triggerSuccess(L({
        en: "Deal deleted",
        ar: "تم حذف الصفقة",
        fr: "Affaire supprimée",
        es: "Acuerdo eliminado"
      }));
    }
  };

  const handleUpdateDeal = (updatedDeal: BrandSalesDeal) => {
    const safeDeal = { ...updatedDeal, brand: updatedDeal.brand || currentBrand };
    setSalesDeals(prev => prev.map(d => d.id === safeDeal.id ? safeDeal : d));
    setEditingDeal(null);
    triggerSuccess(L({
      en: "Deal details updated",
      ar: "تم تحديث بيانات الصفقة",
      fr: "Détails de l'affaire mis à jour",
      es: "Detalles del acuerdo actualizados"
    }));
  };

  const handleDeleteOrder = (orderId: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this order?",
      ar: "هل أنت متأكد من حذف هذا الطلب؟",
      fr: "Êtes-vous sûr de vouloir supprimer cette commande ?",
      es: "¿Está seguro de eliminar este pedido?"
    }))) {
      setBrandOrders(prev => prev.filter(o => o.id !== orderId));
      triggerSuccess(L({
        en: "Order deleted",
        ar: "تم حذف الطلب",
        fr: "Commande supprimée",
        es: "Pedido eliminado"
      }));
    }
  };

  const handleUpdateOrder = (updatedOrder: BrandOnlineOrder) => {
    const safeOrder = { ...updatedOrder, brand: updatedOrder.brand || currentBrand };
    setBrandOrders(prev => prev.map(o => o.id === safeOrder.id ? safeOrder : o));
    setEditingOrder(null);
    triggerSuccess(L({
      en: `Order #${safeOrder.orderNumber} updated`,
      ar: `تم تعديل الطلب #${safeOrder.orderNumber}`,
      fr: `Commande #${safeOrder.orderNumber} modifiée`,
      es: `Pedido #${safeOrder.orderNumber} actualizado`
    }));
  };

  const handleDeleteEmployee = (empId: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this employee?",
      ar: "هل أنت متأكد من حذف هذا الموظف؟",
      fr: "Êtes-vous sûr de vouloir supprimer cet employé ?",
      es: "¿Está seguro de eliminar este empleado?"
    }))) {
      setEmployees(prev => prev.filter(e => e.id !== empId));
      triggerSuccess(L({
        en: "Employee deleted",
        ar: "تم حذف الموظف",
        fr: "Employé supprimé",
        es: "Empleado eliminado"
      }));
    }
  };

  const handleUpdateEmployee = (updatedEmp: Employee) => {
    const safeEmp = { ...updatedEmp, brand: updatedEmp.brand || currentBrand };
    setEmployees(prev => prev.map(e => e.id === safeEmp.id ? safeEmp : e));
    setEditingEmp(null);
    triggerSuccess(L({
      en: `Updated "${safeEmp.name}" details`,
      ar: `تم تحديث بيانات "${safeEmp.name}"`,
      fr: `Données de "${safeEmp.name}" mises à jour`,
      es: `Datos de "${safeEmp.name}" actualizados`
    }));
  };

  const handleDeleteTicket = (ticketId: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this ticket?",
      ar: "هل أنت متأكد من حذف هذه التذكرة؟",
      fr: "Êtes-vous sûr de vouloir supprimer ce ticket ?",
      es: "¿Está seguro de eliminar este ticket?"
    }))) {
      setBrandTickets(prev => prev.filter(t => t.id !== ticketId));
      triggerSuccess(L({
        en: "Ticket deleted",
        ar: "تم حذف التذكرة",
        fr: "Ticket supprimé",
        es: "Ticket eliminado"
      }));
    }
  };

  const handleUpdateTicket = (updatedTicket: BrandCustomerTicket) => {
    const safeTicket = { ...updatedTicket, brand: updatedTicket.brand || currentBrand };
    setBrandTickets(prev => prev.map(t => t.id === safeTicket.id ? safeTicket : t));
    setEditingTicket(null);
    triggerSuccess(L({
      en: "Ticket updated",
      ar: "تم تحديث التذكرة",
      fr: "Ticket mis à jour",
      es: "Ticket actualizado"
    }));
  };

  const playfitBranchSubscribers = useMemo(() => {
    if (!isPlayFit) return [];
    if (selectedBranchId === "all") return playfitSubscribers;
    return playfitSubscribers.filter(s => s.branchId === selectedBranchId);
  }, [isPlayFit, selectedBranchId, playfitSubscribers]);

  const filteredPlayfitSubscribers = useMemo(() => {
    return playfitBranchSubscribers.filter(sub => {
      const q = subSearch.toLowerCase().trim();
      const matchesQuery = !q || 
        sub.name.toLowerCase().includes(q) || 
        sub.phone.includes(q) || 
        (sub.whatsapp && sub.whatsapp.includes(q)) ||
        sub.sport.toLowerCase().includes(q) || 
        sub.planName.toLowerCase().includes(q) ||
        sub.branchName.toLowerCase().includes(q);
      const matchesStatus = subStatusFilter === "all" || sub.status === subStatusFilter;
      const matchesSport = subSportFilter === "all" || sub.sport.toLowerCase().includes(subSportFilter.toLowerCase());
      return matchesQuery && matchesStatus && matchesSport;
    });
  }, [playfitBranchSubscribers, subSearch, subStatusFilter, subSportFilter]);

  const playfitStats = useMemo(() => {
    const subs = playfitBranchSubscribers;
    const totalSubs = subs.length;
    const activeSubs = subs.filter(s => s.status === "نشط").length;
    const frozenSubs = subs.filter(s => s.status === "مجمد").length;
    const expiredSubs = subs.filter(s => s.status === "منتهي الصلاحية").length;
    const totalFee = subs.reduce((sum, s) => sum + (s.fee || 0), 0);
    const totalPaid = subs.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
    const totalRemaining = subs.reduce((sum, s) => sum + (s.remainingAmount || 0), 0);

    const branchCards = playfitBranches.map(br => {
      const brSubs = playfitSubscribers.filter(s => s.branchId === br.id);
      const brActive = brSubs.filter(s => s.status === "نشط").length;
      const brFrozen = brSubs.filter(s => s.status === "مجمد").length;
      const brPaid = brSubs.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
      const brRemaining = brSubs.reduce((sum, s) => sum + (s.remainingAmount || 0), 0);
      return {
        ...br,
        totalSubs: brSubs.length,
        activeSubs: brActive,
        frozenSubs: brFrozen,
        totalPaid: brPaid,
        totalRemaining: brRemaining
      };
    });

    return {
      totalSubs,
      activeSubs,
      frozenSubs,
      expiredSubs,
      totalFee,
      totalPaid,
      totalRemaining,
      branchCards
    };
  }, [playfitBranchSubscribers, playfitBranches, playfitSubscribers]);

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim()) return;

    const newBr: PlayFitBranch = {
      id: `pf-br-${Date.now().toString().slice(-6)}`,
      name: branchName.trim(),
      city: branchCity.trim() || "القاهرة",
      phone: branchPhone.trim(),
      managerName: branchManager.trim() || "كابتن الفرع",
      address: branchAddress.trim() || "العنوان بالتفصيل",
      status: branchStatus,
      createdAt: new Date().toISOString().split("T")[0]
    };

    setPlayfitBranches(prev => [...prev, newBr]);
    setShowAddBranchModal(false);
    setBranchName("");
    setBranchPhone("");
    setBranchManager("");
    setBranchAddress("");
    triggerSuccess(L({
      en: `New branch "${newBr.name}" added successfully`,
      ar: `تم إضافة الفرع الجديد "${newBr.name}" بنجاح`,
      fr: `Nouvelle agence "${newBr.name}" ajoutée avec succès`,
      es: `Nueva sede "${newBr.name}" añadida con éxito`
    }));
  };

  const handleUpdateBranch = (updatedBr: PlayFitBranch) => {
    setPlayfitBranches(prev => prev.map(b => b.id === updatedBr.id ? updatedBr : b));
    setPlayfitSubscribers(prev => prev.map(s => s.branchId === updatedBr.id ? { ...s, branchName: updatedBr.name } : s));
    setEditingBranch(null);
    triggerSuccess(L({
      en: `Branch "${updatedBr.name}" updated`,
      ar: `تم تحديث بيانات الفرع "${updatedBr.name}"`,
      fr: `Agence "${updatedBr.name}" mise à jour`,
      es: `Sede "${updatedBr.name}" actualizada`
    }));
  };

  const handleDeleteBranch = (brId: string) => {
    const br = playfitBranches.find(b => b.id === brId);
    if (confirm(L({
      en: `Are you sure you want to delete branch "${br?.name || brId}"?`,
      ar: `هل أنت متأكد من حذف فرع "${br?.name || brId}" بالكامل؟`,
      fr: `Êtes-vous sûr de vouloir supprimer l'agence "${br?.name || brId}" ?`,
      es: `¿Está seguro de eliminar la sede "${br?.name || brId}"?`
    }))) {
      setPlayfitBranches(prev => prev.filter(b => b.id !== brId));
      if (selectedBranchId === brId) setSelectedBranchId("all");
      triggerSuccess(L({
        en: "Branch deleted",
        ar: "تم حذف الفرع",
        fr: "Agence supprimée",
        es: "Sede eliminada"
      }));
    }
  };

  const handleAddSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim() || !subPhone.trim()) return;
    const targetBranchId = subBranchId || (selectedBranchId !== "all" ? selectedBranchId : playfitBranches[0]?.id || "pf-br-01");
    const targetBranch = playfitBranches.find(b => b.id === targetBranchId) || playfitBranches[0];

    const feeNum = parseFloat(subFee) || 0;
    const paidNum = parseFloat(subPaid) || 0;
    const remNum = Math.max(0, feeNum - paidNum);

    const initialPayments: PlayFitPayment[] = [];
    if (paidNum > 0) {
      initialPayments.push({
        id: `pay-${Date.now().toString().slice(-6)}`,
        date: subStartDate,
        amount: paidNum,
        method: "Visa",
        receiptNumber: `REC-${Date.now().toString().slice(-4)}`,
        note: "دفعة تسجيل أولى"
      });
    }

    const newSub: PlayFitSubscriber = {
      id: `pf-sub-${Date.now().toString().slice(-6)}`,
      branchId: targetBranch?.id || "pf-br-01",
      branchName: targetBranch?.name || "فرع رئيسي",
      name: subName.trim(),
      photoUrl: subPhotoUrl.trim(),
      phone: subPhone.trim(),
      whatsapp: subWhatsapp.trim() || subPhone.trim(),
      sport: subSport.trim() || "Gym & Fitness",
      planName: subPlan.trim() || "اشتراك شهري مرن",
      startDate: subStartDate,
      endDate: subEndDate,
      fee: feeNum,
      paidAmount: paidNum,
      remainingAmount: remNum,
      status: subStatus,
      gender: subGender,
      age: subAge ? parseInt(subAge) || subAge : undefined,
      paymentHistory: initialPayments,
      notes: subNotes.trim(),
      createdAt: new Date().toISOString().split("T")[0]
    };

    setPlayfitSubscribers(prev => [newSub, ...prev]);

    if (paidNum > 0) {
      const newTx: BrandInternalTransaction = {
        id: `btx-sub-${Date.now().toString().slice(-6)}`,
        brand: currentBrand,
        branchId: targetBranch?.id,
        branchName: targetBranch?.name,
        date: new Date().toISOString().split("T")[0],
        time: new Date().toTimeString().split(" ")[0].substring(0, 5),
        category: "اشتراكات",
        type: "Income",
        amount: paidNum,
        paymentMethod: "Visa",
        description: `اشتراك لاعب: ${subName.trim()} [${targetBranch?.name || ""}]`,
        status: "Paid"
      };
      setBrandInternalTransactions(prev => [newTx, ...prev]);
    }

    setShowAddSubModal(false);
    setSubName("");
    setSubPhotoUrl("");
    setSubPhone("");
    setSubWhatsapp("");
    setSubNotes("");
    triggerSuccess(L({
      en: `Subscriber "${newSub.name}" registered at ${targetBranch?.name || "branch"}`,
      ar: `تم تسجيل المشترك "${newSub.name}" في فرع ${targetBranch?.name}`,
      fr: `Abonné "${newSub.name}" inscrit à ${targetBranch?.name || "l'agence"}`,
      es: `Suscriptor "${newSub.name}" registrado en ${targetBranch?.name || "la sede"}`
    }));
  };

  const handleUpdateSubscriber = (updatedSub: PlayFitSubscriber) => {
    const fee = updatedSub.fee || 0;
    const paid = updatedSub.paidAmount || 0;
    const safeSub: PlayFitSubscriber = {
      ...updatedSub,
      remainingAmount: Math.max(0, fee - paid)
    };
    setPlayfitSubscribers(prev => prev.map(s => s.id === safeSub.id ? safeSub : s));
    setEditingSub(null);
    triggerSuccess(L({
      en: `Saved changes for "${safeSub.name}"`,
      ar: `تم حفظ تعديلات المشترك "${safeSub.name}"`,
      fr: `Modifications enregistrées pour "${safeSub.name}"`,
      es: `Cambios guardados para "${safeSub.name}"`
    }));
  };

  const handleDeleteSubscriber = (subId: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this subscriber?",
      ar: "هل أنت متأكد من حذف هذا المشترك؟",
      fr: "Êtes-vous sûr de vouloir supprimer cet abonné ?",
      es: "¿Está seguro de eliminar este suscriptor?"
    }))) {
      setPlayfitSubscribers(prev => prev.filter(s => s.id !== subId));
      triggerSuccess(L({
        en: "Subscriber deleted",
        ar: "تم حذف المشترك",
        fr: "Abonné supprimé",
        es: "Suscriptor eliminado"
      }));
    }
  };

  const handleQuickStatusChange = (subId: string, newStatus: PlayFitSubscriberStatus) => {
    setPlayfitSubscribers(prev => prev.map(s => s.id === subId ? { ...s, status: newStatus } : s));
    triggerSuccess(L({
      en: `Status changed to: ${translateSubscriberStatus(newStatus, "en")}`,
      ar: `تم تغيير الحالة إلى: ${newStatus}`,
      fr: `Statut changé en : ${translateSubscriberStatus(newStatus, "fr")}`,
      es: `Estado cambiado a: ${translateSubscriberStatus(newStatus, "es")}`
    }));
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordingPaymentSub) return;
    const num = parseFloat(payAmount);
    if (!num || num <= 0) return;

    const newPayment: PlayFitPayment = {
      id: `pay-${Date.now().toString().slice(-6)}`,
      date: payDate,
      amount: num,
      method: payMethod,
      receiptNumber: payReceipt.trim() || `REC-${Date.now().toString().slice(-4)}`,
      note: payNote.trim() || "سداد قسط"
    };

    const newPaid = (recordingPaymentSub.paidAmount || 0) + num;
    const newRem = Math.max(0, (recordingPaymentSub.fee || 0) - newPaid);

    const updatedSub: PlayFitSubscriber = {
      ...recordingPaymentSub,
      paidAmount: newPaid,
      remainingAmount: newRem,
      paymentHistory: [newPayment, ...(recordingPaymentSub.paymentHistory || [])],
      status: newRem === 0 && recordingPaymentSub.status === "منتهي الصلاحية" ? "نشط" : recordingPaymentSub.status
    };

    setPlayfitSubscribers(prev => prev.map(s => s.id === updatedSub.id ? updatedSub : s));

    const newTx: BrandInternalTransaction = {
      id: `btx-pay-${Date.now().toString().slice(-6)}`,
      brand: currentBrand,
      branchId: recordingPaymentSub.branchId,
      branchName: recordingPaymentSub.branchName,
      date: payDate,
      time: new Date().toTimeString().split(" ")[0].substring(0, 5),
      category: "سداد أقساط",
      type: "Income",
      amount: num,
      paymentMethod: payMethod,
      description: `دفعة اشتراك: ${recordingPaymentSub.name} [${recordingPaymentSub.branchName}]`,
      status: "Paid"
    };
    setBrandInternalTransactions(prev => [newTx, ...prev]);

    setRecordingPaymentSub(null);
    setPayAmount("");
    setPayReceipt("");
    setPayNote("");
    triggerSuccess(L({
      en: `Recorded payment of ${formatCurrency(num)} for ${recordingPaymentSub.name}`,
      ar: `تم تسجيل دفعة بقيمة ${formatCurrency(num)} للمشترك ${recordingPaymentSub.name}`,
      fr: `Paiement de ${formatCurrency(num)} enregistré pour ${recordingPaymentSub.name}`,
      es: `Pago de ${formatCurrency(num)} registrado para ${recordingPaymentSub.name}`
    }));
  };

  const handleDeletePayment = (subId: string, paymentId: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this recorded payment?",
      ar: "هل أنت متأكد من حذف هذه الدفعة المسجلة؟",
      fr: "Êtes-vous sûr de vouloir supprimer ce paiement enregistré ?",
      es: "¿Está seguro de eliminar este pago registrado?"
    }))) {
      setPlayfitSubscribers(prev => prev.map(s => {
        if (s.id === subId) {
          const targetPay = s.paymentHistory?.find(p => p.id === paymentId);
          const payAmt = targetPay?.amount || 0;
          const newPaid = Math.max(0, s.paidAmount - payAmt);
          const newRem = Math.max(0, s.fee - newPaid);
          const updatedHistory = (s.paymentHistory || []).filter(p => p.id !== paymentId);
          const updatedSub = {
            ...s,
            paidAmount: newPaid,
            remainingAmount: newRem,
            paymentHistory: updatedHistory,
            status: newPaid === 0 ? ("منتهي الصلاحية" as PlayFitSubscriberStatus) : s.status
          };
          if (viewingSubDetails && viewingSubDetails.id === s.id) {
            setViewingSubDetails(updatedSub);
          }
          return updatedSub;
        }
        return s;
      }));
      triggerSuccess(L({
        en: "Payment deleted and balance updated",
        ar: "تم حذف الدفعة وتحديث الرصيد",
        fr: "Paiement supprimé et solde mis à jour",
        es: "Pago eliminado y saldo actualizado"
      }));
    }
  };

  const totalBrandIncome = useMemo(() => {
    return brandInternalTxList
      .filter(t => t.type === "Income" && t.status === "Paid")
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [brandInternalTxList]);

  const totalBrandExpense = useMemo(() => {
    return brandInternalTxList
      .filter(t => t.type === "Expense" && t.status === "Paid")
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [brandInternalTxList]);

  const totalDealsValue = brandSalesDeals.reduce((sum, d) => sum + (Number(d.value) || 0), 0);
  const wonDealsValue = brandSalesDeals.filter(d => d.stage === "Closed Won").reduce((sum, d) => sum + (Number(d.value) || 0), 0);

  const handleAddBrandInternalTx = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(txAmount);
    if (!num) return;
    const targetBranch = isPlayFit ? playfitBranches.find(b => b.id === (txBranchId || (selectedBranchId !== "all" ? selectedBranchId : ""))) : null;

    const newTx: BrandInternalTransaction = {
      id: `btx-${Date.now().toString().slice(-6)}`,
      brand: currentBrand,
      branchId: targetBranch?.id,
      branchName: targetBranch?.name,
      date: new Date().toISOString().split("T")[0],
      time: new Date().toTimeString().split(" ")[0].substring(0, 5),
      category: txCategory,
      type: txType,
      amount: num,
      paymentMethod: txPaymentMethod,
      description: txDesc || (targetBranch ? `${targetBranch.name} - ${txCategory}` : `${currentBrand} ${txType}`),
      status: "Paid"
    };

    setBrandInternalTransactions(prev => [newTx, ...prev]);
    setShowAddTxModal(false);
    setTxAmount("");
    setTxDesc("");
    triggerSuccess(L({
      en: `Transaction recorded in ${currentBrand}'s separate internal ledger`,
      ar: `تم قيد المعاملة بحساب ${currentBrand} الداخلي المنفصل`,
      fr: `Transaction enregistrée dans le journal interne séparé de ${currentBrand}`,
      es: `Transacción registrada en el libro interno separado de ${currentBrand}`
    }));
  };

  const handleSubmitMonthlyReport = (e: React.FormEvent) => {
    e.preventDefault();
    const monthTx = brandInternalTxList.filter(t => t.date.startsWith(reportMonth));
    const monthInc = monthTx.filter(t => t.type === "Income" && t.status === "Paid").reduce((s, t) => s + (t.amount || 0), 0);
    const monthExp = monthTx.filter(t => t.type === "Expense" && t.status === "Paid").reduce((s, t) => s + (t.amount || 0), 0);
    const monthOrders = activeOrders.filter(o => o.orderDate.startsWith(reportMonth));

    const newReport: BrandMonthlyReport = {
      id: `rep-${currentBrand.toLowerCase().replace(/[^a-z0-9]/g, "")}-${reportMonth}-${Date.now().toString().slice(-4)}`,
      brand: currentBrand,
      month: reportMonth,
      submittedDate: new Date().toISOString().split("T")[0],
      submittedBy: reportSubmitter.trim() || `مسؤول مالية ${currentBrand}`,
      totalIncome: monthInc,
      totalExpense: monthExp,
      netProfit: monthInc - monthExp,
      transactionsCount: monthTx.length,
      ordersCount: monthOrders.length,
      status: "Submitted",
      managerNotes: reportNotes
    };

    setBrandMonthlyReports(prev => [newReport, ...prev]);
    setShowSubmitReportModal(false);
    setReportNotes("");
    setReportSubmitter("");
    triggerSuccess(L({
      en: `Monthly report (${reportMonth}) submitted to General Manager Ayman Ali Mahmoud for approval`,
      ar: `تم رفع التقرير الشهري (${reportMonth}) للمدير العام أيمن علي محمود للاعتماد`,
      fr: `Rapport mensuel (${reportMonth}) soumis au Directeur Général Ayman Ali Mahmoud pour approbation`,
      es: `Informe mensual (${reportMonth}) enviado al Gerente General Ayman Ali Mahmoud para aprobación`
    }));
  };

  const handlePostDealToLedger = (deal: BrandSalesDeal) => {
    if (!onAddTransaction) return;
    const amountToPost = deal.stage === "Closed Won" ? deal.value : ((deal.downPayment && deal.downPayment > 0) ? deal.downPayment : deal.value);
    if (!amountToPost || amountToPost <= 0) {
      alert(L({
        en: "Please specify a valid financial value to post the deal.",
        ar: "يرجى تحديد قيمة مالية صحيحة للصفقة لترحيلها.",
        fr: "Veuillez indiquer une valeur financière valide pour comptabiliser l'affaire.",
        es: "Por favor, especifique un valor financiero válido para contabilizar el acuerdo."
      }));
      return;
    }

    const txId = `t-deal-${Date.now().toString().slice(-6)}`;
    const tx: Transaction = {
      id: txId,
      date: new Date().toISOString().split("T")[0],
      time: new Date().toTimeString().split(" ")[0].substring(0, 5),
      brand: deal.brand || currentBrand || "Play Fit",
      branchId: deal.branchId || "general",
      branchName: deal.branchName || "عام / المقر الرئيسي",
      dealId: deal.id,
      dealTitle: deal.dealTitle,
      category: "Memberships & Subscriptions",
      type: "Income",
      amount: amountToPost,
      paymentMethod: (deal.paymentMethod as any) || "Bank",
      description: `إيراد صفقة شركات: ${deal.dealTitle} - شركة ${deal.clientName} (${deal.branchName || 'عام'})`,
      status: "Paid"
    };

    onAddTransaction(tx);

    // Also record internal transaction for the brand
    const intTx: BrandInternalTransaction = {
      id: `btx-deal-${Date.now().toString().slice(-6)}`,
      brand: deal.brand || currentBrand || "Play Fit",
      branchId: deal.branchId,
      branchName: deal.branchName,
      date: tx.date,
      time: tx.time,
      category: "مبيعات شركات وصفقات",
      type: "Income",
      amount: amountToPost,
      paymentMethod: (deal.paymentMethod as any) || "Bank",
      description: `صفقة شركات: ${deal.dealTitle} - ${deal.clientName}`,
      status: "Paid"
    };
    setBrandInternalTransactions(prev => [intTx, ...prev]);

    // Update deal state
    setSalesDeals(prev => prev.map(d => d.id === deal.id ? { ...d, isConvertedToTransaction: true, transactionId: txId } : d));
    triggerSuccess(L({
      en: `Deal revenue of ${formatCurrency(amountToPost)} posted to General Ledger & Dashboard!`,
      ar: `تم ترحيل إيراد الصفقة بقيمة ${formatCurrency(amountToPost)} إلى الحسابات المركزية والداش بورد بنجاح!`,
      fr: `Revenu de l'affaire de ${formatCurrency(amountToPost)} comptabilisé au Grand Livre et Tableau de bord !`,
      es: `¡Ingreso del acuerdo de ${formatCurrency(amountToPost)} contabilizado en el Libro General y Panel!`
    }));
  };

  const handleSaveDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dealClient.trim() || !dealTitle.trim()) return;

    const valNum = parseFloat(dealValue) || 0;
    const downNum = parseFloat(dealDownPayment) || 0;
    const membersNum = parseInt(dealMembersCount) || undefined;
    const targetBranch = dealBranchId === "general" || !dealBranchId 
      ? null 
      : playfitBranches.find(b => b.id === dealBranchId);

    const dealId = `deal-${Date.now().toString().slice(-6)}`;
    const newDeal: BrandSalesDeal = {
      id: dealId,
      brand: currentBrand || "Play Fit",
      branchId: targetBranch ? targetBranch.id : "general",
      branchName: targetBranch ? targetBranch.name : "عام / المقر الرئيسي",
      clientName: dealClient.trim(),
      clientContactPerson: dealContactPerson.trim() || undefined,
      clientPhone: dealPhone.trim(),
      clientEmail: dealEmail.trim() || undefined,
      dealTitle: dealTitle.trim(),
      dealType: dealType,
      value: valNum,
      downPayment: downNum,
      membersCount: membersNum,
      paymentMethod: dealPaymentMethod,
      stage: dealStage,
      assignedRep: dealRep.trim() || "مسؤول المبيعات",
      expectedCloseDate: dealExpectedDate,
      notes: dealNotes.trim() || undefined,
      date: new Date().toISOString().split("T")[0],
      isConvertedToTransaction: false
    };

    setSalesDeals(prev => [newDeal, ...prev]);
    setShowAddDealModal(false);

    if (dealAutoPost && (dealStage === "Closed Won" || downNum > 0)) {
      handlePostDealToLedger(newDeal);
    }

    setDealClient("");
    setDealContactPerson("");
    setDealPhone("");
    setDealEmail("");
    setDealBranchId("general");
    setDealTitle("");
    setDealType("Corporate Membership");
    setDealValue("");
    setDealDownPayment("");
    setDealMembersCount("");
    setDealRep("");
    setDealNotes("");
    setDealStage("New Lead");
    triggerSuccess(L({
      en: `Deal opened successfully for ${currentBrand}!`,
      ar: `تم فتح الصفقة بنجاح لـ ${currentBrand}!`,
      fr: `Affaire créée avec succès pour ${currentBrand} !`,
      es: `¡Acuerdo abierto con éxito para ${currentBrand}!`
    }));
  };

  const handleUpdateDealStage = (dealId: string, stage: SalesDealStage) => {
    let targetDeal: BrandSalesDeal | null = null;
    setSalesDeals(prev => prev.map(d => {
      if (d.id === dealId) {
        targetDeal = { ...d, stage };
        return targetDeal;
      }
      return d;
    }));
    triggerSuccess(L({
      en: `Deal stage updated to: ${stage}`,
      ar: `تم تحديث مرحلة الصفقة إلى: ${stage}`,
      fr: `Étape de l'affaire mise à jour : ${stage}`,
      es: `Etapa del acuerdo actualizada a: ${stage}`
    }));

    if (stage === "Closed Won" && targetDeal) {
      const dealObj = targetDeal as BrandSalesDeal;
      if (!dealObj.isConvertedToTransaction) {
        handlePostDealToLedger(dealObj);
      }
    }
  };

  const handleSaveInventoryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName) return;
    const generatedSku = invSku.trim() || `SKU-${currentBrand.substring(0, 2).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const newItem: InventoryItem = {
      id: `inv-${Date.now().toString().slice(-6)}`,
      name: invName.trim(),
      brand: currentBrand,
      sku: generatedSku.toUpperCase(),
      stockLevel: parseInt(invStock) || 0,
      threshold: parseInt(invThreshold) || 5,
      unitPrice: parseFloat(invPrice) || 0
    };

    setInventory(prev => [...prev, newItem]);
    setShowAddInvModal(false);
    setInvName("");
    setInvSku("");
    setInvStock("");
    setInvPrice("");
    triggerSuccess(L({
      en: `Item SKU [${generatedSku.toUpperCase()}] saved to ${currentBrand} inventory`,
      ar: `تم حفظ كود الصنف [${generatedSku.toUpperCase()}] في مخزن ${currentBrand}`,
      fr: `Référence [${generatedSku.toUpperCase()}] enregistrée dans l'inventaire ${currentBrand}`,
      es: `Artículo [${generatedSku.toUpperCase()}] guardado en inventario de ${currentBrand}`
    }));
  };

  const handleAdjustStock = (itemId: string, delta: number) => {
    setInventory(prev => prev.map(item => {
      if (item.id === itemId) {
        return { ...item, stockLevel: Math.max(0, item.stockLevel + delta) };
      }
      return item;
    }));
  };

  const handleSelectWarehouseProduct = (itemId: string) => {
    setSelectedInvItemId(itemId);
    const found = brandInventory.find(i => i.id === itemId);
    if (found) {
      setOrderItemSku(found.sku || `SKU-${found.id.slice(-4).toUpperCase()}`);
      setOrderItemName(found.name);
      setOrderPrice(found.unitPrice.toString());
    } else {
      setOrderItemSku("");
      setOrderItemName("");
      setOrderPrice("");
    }
  };

  const handleCreateOrderWithWarehouseSync = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderCust || !orderItemName) return;

    const qty = parseInt(orderItemQty) || 1;
    const price = parseFloat(orderItemPrice) || 0;
    const shipping = parseFloat(orderShippingFee) || 0;
    const total = (qty * price) + shipping;

    const warehouseItem = brandInventory.find(
      i => i.id === selectedInvItemId || (orderItemSku && i.sku?.toUpperCase() === orderItemSku.toUpperCase()) || i.name.toLowerCase() === orderItemName.toLowerCase()
    );

    if (warehouseItem && warehouseItem.stockLevel < qty) {
      alert(L({
        en: `Requested quantity (${qty}) exceeds available warehouse stock (${warehouseItem.stockLevel} units).`,
        ar: `الكمية المطلوبة (${qty}) تتجاوز الرصيد المتوفر في المخزن (${warehouseItem.stockLevel} قطعة).`,
        fr: `La quantité demandée (${qty}) dépasse le stock disponible (${warehouseItem.stockLevel} unités).`,
        es: `La cantidad solicitada (${qty}) excede el stock disponible (${warehouseItem.stockLevel} unidades).`
      }));
      return;
    }

    const finalSku = orderItemSku.trim() || warehouseItem?.sku || `SKU-${currentBrand.substring(0, 2).toUpperCase()}-ORD`;
    const orderNo = `${currentBrand.substring(0, 2).toUpperCase()}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: BrandOnlineOrder = {
      id: `ord-${Date.now().toString().slice(-6)}`,
      orderNumber: orderNo,
      brand: currentBrand,
      customerName: orderCust,
      customerPhone: orderPhone,
      customerAddress: orderAddress,
      city: orderCity,
      items: [
        {
          sku: finalSku,
          productName: orderItemName,
          quantity: qty,
          unitPrice: price
        }
      ],
      totalAmount: total,
      shippingFee: shipping,
      paymentMethod: orderPayMethod,
      paymentStatus: orderPayMethod === "Cash on Delivery" ? "Cash on Delivery" : "Paid",
      shippingStatus: "New",
      orderDate: new Date().toISOString().split("T")[0]
    };

    setBrandOrders(prev => [newOrder, ...prev]);

    if (warehouseItem) {
      const remainingStock = Math.max(0, warehouseItem.stockLevel - qty);
      setInventory(prev => prev.map(invItem => {
        if (invItem.id === warehouseItem.id) {
          return { ...invItem, stockLevel: remainingStock };
        }
        return invItem;
      }));
      triggerSuccess(L({
        en: `Order #${orderNo} recorded and (${qty}) units deducted from [${finalSku}]. Remaining: ${remainingStock}.`,
        ar: `تم تسجيل الطلب #${orderNo} وخصم (${qty}) قطعة آلياً من المخزن [${finalSku}]. المتبقي: ${remainingStock} قطعة.`,
        fr: `Commande #${orderNo} enregistrée et (${qty}) unités déduites de [${finalSku}]. Restant : ${remainingStock}.`,
        es: `Pedido #${orderNo} registrado y (${qty}) unidades descontadas de [${finalSku}]. Restante: ${remainingStock}.`
      }));
    } else {
      triggerSuccess(L({
        en: `Order #${orderNo} recorded for ${currentBrand}`,
        ar: `تم تسجيل الطلب #${orderNo} لبراند ${currentBrand}`,
        fr: `Commande #${orderNo} enregistrée pour ${currentBrand}`,
        es: `Pedido #${orderNo} registrado para ${currentBrand}`
      }));
    }

    setShowAddOrderModal(false);
    setOrderCust("");
    setOrderPhone("");
    setOrderAddress("");
    setSelectedInvItemId("");
    setOrderItemSku("");
    setOrderItemName("");
    setOrderPrice("");
    setOrderItemQty("1");
  };

  const ORDER_TRACKING_STEPS = [
    { key: "New", label: L({ en: "New Order", ar: "طلب جديد", fr: "Nouvelle commande", es: "Nuevo pedido" }), icon: ShoppingCart },
    { key: "Processing", label: L({ en: "Preparing in Warehouse", ar: "قيد التجهيز بالمخزن", fr: "En préparation", es: "En preparación" }), icon: Clock },
    { key: "Shipped", label: L({ en: "Shipped", ar: "خرج للشحن", fr: "Expédiée", es: "Enviado" }), icon: Truck },
    { key: "Delivered", label: L({ en: "Delivered to Customer", ar: "تم التسليم للعميل", fr: "Livrée", es: "Entregado" }), icon: CheckCircle2 }
  ];

  const handleAdvanceOrderStatus = (orderId: string, currentStatus: OrderShippingStatus) => {
    let nextStatus: OrderShippingStatus = "Processing";
    if (currentStatus === "New") nextStatus = "Processing";
    else if (currentStatus === "Processing") nextStatus = "Shipped";
    else if (currentStatus === "Shipped") nextStatus = "Delivered";

    setBrandOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          shippingStatus: nextStatus,
          paymentStatus: nextStatus === "Delivered" ? "Paid" : o.paymentStatus
        };
      }
      return o;
    }));
    triggerSuccess(L({
      en: `Order shipping status updated to: ${nextStatus}`,
      ar: `تم تحديث حالة شحن الطلب إلى: ${nextStatus}`,
      fr: `Statut de livraison mis à jour : ${nextStatus}`,
      es: `Estado de envío actualizado a: ${nextStatus}`
    }));
  };

  return (
    <div dir={dir} className="space-y-6 animate-in fade-in text-start" id="brand-systems-container">
      {successToast && (
        <div className="fixed top-20 end-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-xs font-bold animate-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* 1. DIRECTORY VIEW: SHOWING ONLY BRAND NAMES */}
      {!activeBrand ? (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200 mb-3">
                <Store className="w-4 h-4" />
                {L({
                  en: "Brand Systems Directory",
                  ar: "دليل أنظمة البراندات المستقلة (Brand Systems Directory)",
                  fr: "Répertoire des systèmes de marque",
                  es: "Directorio de sistemas de marca"
                })}
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {L({
                  en: "Select a Brand to Enter its Independent Operating System",
                  ar: "اختر البراند للدخول لنظامه التشغيلي المستقل",
                  fr: "Sélectionnez une marque pour accéder à son système",
                  es: "Seleccione una marca para acceder a su sistema operativo"
                })}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                {L({
                  en: "Each brand operates its own isolated system (sales, SKU inventory, customer service, branches & subscriptions, and internal ledgers kept separate from the General Ledger until approved by the General Manager).",
                  ar: "كل علامة تجارية تمتلك نظاماً تشغيلياً مستقلاً تماماً (مبيعات، مخزن بأكواد SKU، خدمة عملاء، فروع واشتراكات، وحسابات داخلية منفصلة لا تختلط مع لوحة التحكم العامة حتى يعتمدها المدير العام).",
                  fr: "Chaque marque dispose de son propre système isolé (ventes, stock SKU, service client, agences et abonnements, et journaux internes séparés jusqu'à approbation du Directeur Général).",
                  es: "Cada marca cuenta con su propio sistema independiente (ventas, inventario SKU, atención al cliente, sedes y suscripciones, y libros internos separados hasta la aprobación del Gerente General)."
                })}
              </p>
            </div>
          </div>

          {/* GRID OF BRAND NAMES ONLY */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {brands.map((brandName) => {
              const lockKey = `Brand_${brandName}`;
              const brandLock = tabLocks[lockKey];
              const isUnlockedNow = unlockedBrandMap[brandName];

              return (
                <div
                  key={brandName}
                  className="bg-white border border-slate-200 hover:border-indigo-400 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 text-white flex items-center justify-center font-black text-xl shadow-xs tracking-wider group-hover:scale-105 transition-transform">
                        {brandName.substring(0, 2).toUpperCase()}
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        isUnlockedNow 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}>
                        {isUnlockedNow ? (
                          <>
                            <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                            {L({ en: "Unlocked", ar: "مفتوح", fr: "Déverrouillé", es: "Desbloqueado" })}
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5 text-slate-500" />
                            {L({ en: "Protected", ar: "محمي", fr: "Protégé", es: "Protegido" })}
                          </>
                        )}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {brandName}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-1 font-mono">
                        {brandLock?.labelEn || `${brandName} Operating System`}
                      </p>
                    </div>

                    <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 space-y-1">
                      <div className="flex justify-between">
                        <span>{L({ en: "Username:", ar: "اسم المستخدم:", fr: "Identifiant :", es: "Usuario:" })}</span>
                        <span className="font-bold text-slate-700 font-mono">
                          {brandLock?.username || brandName.toLowerCase().replace(/[^a-z0-9]/g, "_")}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {L({
                          en: "* Permissions can be edited from the General Dashboard",
                          ar: "* يمكن تعديل الصلاحيات من لوحة التحكم العامة",
                          fr: "* Les autorisations peuvent être modifiées depuis le Tableau de bord général",
                          es: "* Los permisos pueden editarse desde el Panel General"
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 mt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleBrandCardClick(brandName)}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs ${
                        isUnlockedNow
                          ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                          : "bg-slate-900 hover:bg-indigo-600 text-white"
                      }`}
                    >
                      {isUnlockedNow ? (
                        <>
                          <Unlock className="w-4 h-4" />
                          <span>{L({ en: "Open System Now", ar: "فتح النظام الآن", fr: "Ouvrir le système", es: "Abrir sistema ahora" })}</span>
                        </>
                      ) : (
                        <>
                          <KeyRound className="w-4 h-4 text-amber-300" />
                          <span>{L({
                            en: `Login to ${brandName} (Password)`,
                            ar: `تسجيل دخول ${brandName} (بكلمة مرور)`,
                            fr: `Connexion à ${brandName} (Mot de passe)`,
                            es: `Acceder a ${brandName} (Contraseña)`
                          })}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* 2. BRAND OPERATIONAL SYSTEM */
        <div className="space-y-6">
          {/* TOP BAR WITH BACK TO DIRECTORY BUTTON */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg shadow-xs text-white bg-gradient-to-br from-emerald-600 to-teal-700 shrink-0">
                <Dumbbell className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-black text-slate-900">
                    {L({
                      en: "Play Fit Management Hub",
                      ar: "Play Fit Management Hub",
                      fr: "Play Fit Management Hub",
                      es: "Play Fit Management Hub"
                    })}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {L({
                      en: "Play Fit Sports Clubs & Academies Network",
                      ar: "منظومة أندية وأكاديميات بلاي فيت",
                      fr: "Réseau des clubs & académies Play Fit",
                      es: "Red de clubes y academias Play Fit"
                    })}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {L({
                    en: "Integrated management for club branches, subscribers, training schedules, sales & operations",
                    ar: "إدارة متكاملة لفروع النادي، المشتركين، أوقات التمرين، المبيعات والعمليات",
                    fr: "Gestion intégrée des agences, abonnés, entraînements, ventes et opérations",
                    es: "Gestión integral de sedes, suscriptores, entrenamientos, ventas y operaciones"
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{L({
                  en: "Connected to General Dashboard",
                  ar: "متصل باللوحة العامة (General Dashboard)",
                  fr: "Connecté au Tableau de bord général",
                  es: "Conectado al Panel General"
                })}</span>
              </span>
            </div>
          </div>

          {/* PLAYFIT BRANCH SELECTOR TOOLBAR */}
          {isPlayFit && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>{L({ en: "Filter by Branch:", ar: "تصفية حسب الفرع:", fr: "Filtrer par agence :", es: "Filtrar por sede:" })}</span>
                </span>
                <select
                  value={selectedBranchId}
                  onChange={e => setSelectedBranchId(e.target.value)}
                  className="px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600 shadow-2xs"
                >
                  <option value="all">{L({ en: "All Branches", ar: "جميع الفروع (الكل)", fr: "Toutes les agences", es: "Todas las sedes" })}</option>
                  {playfitBranches.map(br => (
                    <option key={br.id} value={br.id}>
                      {L({ en: `Branch: ${br.name} (${br.city})`, ar: `فرع ${br.name} (${br.city})`, fr: `Agence ${br.name} (${br.city})`, es: `Sede ${br.name} (${br.city})` })}
                    </option>
                  ))}
                </select>
                {currentBranch ? (
                  <span className="text-[11px] text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                    {L({ en: "Branch Manager:", ar: "مدير الفرع:", fr: "Responsable :", es: "Gerente:" })}{" "}
                    <strong className="text-slate-900">{currentBranch.managerName}</strong> |{" "}
                    {L({ en: "Phone:", ar: "هاتف:", fr: "Tél :", es: "Tel:" })} {currentBranch.phone}
                  </span>
                ) : (
                  <span className="text-[11px] text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 font-bold">
                    {L({
                      en: `Total Registered Branches: ${formatNumber(playfitBranches.length)}`,
                      ar: `إجمالي الفروع المسجلة: ${formatNumber(playfitBranches.length)} فروع`,
                      fr: `Total agences enregistrées : ${formatNumber(playfitBranches.length)}`,
                      es: `Total de sedes registradas: ${formatNumber(playfitBranches.length)}`
                    })}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setBranchName("");
                    setBranchCity("القاهرة");
                    setBranchPhone("");
                    setBranchManager("");
                    setBranchAddress("");
                    setBranchStatus("Active");
                    setShowAddBranchModal(true);
                  }}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{L({ en: "Add New Branch", ar: "+ إضافة فرع جديد", fr: "Ajouter une agence", es: "Añadir nueva sede" })}</span>
                </button>
              </div>
            </div>
          )}

          {/* SUB-TABS NAVIGATION IN BRAND */}
          {isPlayFit ? (
            <div className="flex overflow-x-auto gap-2 border-b border-slate-200 pb-2 scrollbar-none" id="brand-internal-nav">
              <button
                onClick={() => setActiveDept("playfit_dashboard")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "playfit_dashboard"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>{L({
                  en: `Branches & Overview (${formatNumber(playfitBranches.length)})`,
                  ar: `لوحة التحكم والفروع (${formatNumber(playfitBranches.length)})`,
                  fr: `Tableau de bord & Agences (${formatNumber(playfitBranches.length)})`,
                  es: `Panel y Sedes (${formatNumber(playfitBranches.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("playfit_subscribers")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "playfit_subscribers"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{L({
                  en: `Subscribers & Players (${formatNumber(playfitBranchSubscribers.length)})`,
                  ar: `المشتركين واللاعبين (${formatNumber(playfitBranchSubscribers.length)})`,
                  fr: `Abonnés & Joueurs (${formatNumber(playfitBranchSubscribers.length)})`,
                  es: `Suscriptores y Jugadores (${formatNumber(playfitBranchSubscribers.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("accounting")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "accounting"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>{L({
                  en: `Internal Accounting & Reports (${formatNumber(brandInternalTxList.length)})`,
                  ar: `الحسابات الداخلية والتقارير (${formatNumber(brandInternalTxList.length)})`,
                  fr: `Comptabilité interne & Rapports (${formatNumber(brandInternalTxList.length)})`,
                  es: `Contabilidad Interna e Informes (${formatNumber(brandInternalTxList.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("sales")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "sales"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Target className="w-4 h-4" />
                <span>{L({
                  en: `Corporate Sales (${formatNumber(brandSalesDeals.length)})`,
                  ar: `المبيعات والشركات (${formatNumber(brandSalesDeals.length)})`,
                  fr: `Ventes B2B (${formatNumber(brandSalesDeals.length)})`,
                  es: `Ventas Corporativas (${formatNumber(brandSalesDeals.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("crm")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "crm"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Headphones className="w-4 h-4" />
                <span>{L({
                  en: `Customer Service & Leads (${formatNumber(activeBrandCustomers.length)})`,
                  ar: `خدمة العملاء والليدز (${formatNumber(activeBrandCustomers.length)})`,
                  fr: `Service client & Prospects (${formatNumber(activeBrandCustomers.length)})`,
                  es: `Atención al cliente y Leads (${formatNumber(activeBrandCustomers.length)})`
                })}</span>
              </button>
            </div>
          ) : (
            <div className="flex overflow-x-auto gap-2 border-b border-slate-200 pb-2 scrollbar-none" id="brand-internal-nav">
              <button
                onClick={() => setActiveDept("sales")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "sales"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Target className="w-4 h-4" />
                <span>{L({
                  en: `Sales & Deals (${formatNumber(brandSalesDeals.length)})`,
                  ar: `المبيعات والطلبات (${formatNumber(brandSalesDeals.length)})`,
                  fr: `Ventes & Contrats (${formatNumber(brandSalesDeals.length)})`,
                  es: `Ventas y Acuerdos (${formatNumber(brandSalesDeals.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("orders")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "orders"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{L({
                  en: `Orders & Shipping (${formatNumber(activeOrders.length)})`,
                  ar: `الطلبات والشحن (${formatNumber(activeOrders.length)})`,
                  fr: `Commandes & Livraison (${formatNumber(activeOrders.length)})`,
                  es: `Pedidos y Envío (${formatNumber(activeOrders.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("inventory")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "inventory"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Barcode className="w-4 h-4 text-emerald-500" />
                <span>{L({
                  en: `Warehouse & SKU (${formatNumber(brandInventory.length)})`,
                  ar: `المخزن وأكواد SKU (${formatNumber(brandInventory.length)})`,
                  fr: `Entrepôt & SKU (${formatNumber(brandInventory.length)})`,
                  es: `Almacén y SKU (${formatNumber(brandInventory.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("accounting")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "accounting"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>{L({
                  en: `Internal Accounting & Reports (${formatNumber(brandInternalTxList.length)})`,
                  ar: `الحسابات الداخلية والتقارير (${formatNumber(brandInternalTxList.length)})`,
                  fr: `Comptabilité interne & Rapports (${formatNumber(brandInternalTxList.length)})`,
                  es: `Contabilidad Interna e Informes (${formatNumber(brandInternalTxList.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("crm")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "crm"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Headphones className="w-4 h-4" />
                <span>{L({
                  en: `Customer Service & Leads (${formatNumber(activeBrandCustomers.length)})`,
                  ar: `خدمة العملاء والليدز (${formatNumber(activeBrandCustomers.length)})`,
                  fr: `Service client & Prospects (${formatNumber(activeBrandCustomers.length)})`,
                  es: `Atención al cliente y Leads (${formatNumber(activeBrandCustomers.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("hr")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "hr"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{L({
                  en: `Team & Staff (${formatNumber(brandEmployees.length)})`,
                  ar: `فريق العمل والموظفين (${formatNumber(brandEmployees.length)})`,
                  fr: `Équipe & Personnel (${formatNumber(brandEmployees.length)})`,
                  es: `Equipo y Personal (${formatNumber(brandEmployees.length)})`
                })}</span>
              </button>
              <button
                onClick={() => setActiveDept("overview")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeDept === "overview"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>{L({ en: "Overview", ar: "نظرة عامة", fr: "Aperçu", es: "Resumen" })}</span>
              </button>
            </div>
          )}

          {/* PLAYFIT DEPT: GENERAL DASHBOARD & BRANCHES */}
          {isPlayFit && activeDept === "playfit_dashboard" && (
            <div className="space-y-6 animate-in fade-in">
              {/* HERO BANNER */}
              <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-white uppercase tracking-wider">
                        {currentBranch
                          ? L({
                              en: `Selected Branch: ${currentBranch.name}`,
                              ar: `الفرع المختار: ${currentBranch.name}`,
                              fr: `Agence sélectionnée : ${currentBranch.name}`,
                              es: `Sede seleccionada: ${currentBranch.name}`
                            })
                          : L({
                              en: "All Branches Overview",
                              ar: "نظرة شاملة لكافة الفروع",
                              fr: "Vue d'ensemble de toutes les agences",
                              es: "Resumen general de todas las sedes"
                            })}
                      </span>
                      <span className="text-xs text-emerald-200">Play Fit Sports Hub</span>
                    </div>
                    <h2 className="text-2xl font-black text-white">
                      {currentBranch
                        ? currentBranch.name
                        : L({
                            en: "Play Fit Clubs & Branches Performance Dashboard",
                            ar: "لوحة متابعة أداء أندية وفروع بلاي فيت",
                            fr: "Tableau de performance des clubs & agences Play Fit",
                            es: "Panel de rendimiento de clubes y sedes Play Fit"
                          })}
                    </h2>
                    <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                      {currentBranch 
                        ? L({
                            en: `Live metrics for subscribers, active memberships, and collected revenue in ${currentBranch.name}.`,
                            ar: `إحصائيات فورية للمشتركين والاشتراكات النشطة والإيرادات المحصلة في ${currentBranch.name}.`,
                            fr: `Statistiques en direct des abonnés, adhésions actives et revenus encaissés à ${currentBranch.name}.`,
                            es: `Métricas en vivo de suscriptores, membresías activas e ingresos cobrados en ${currentBranch.name}.`
                          })
                        : L({
                            en: "Central tracking across all branches for active subscriptions, pending installments, and player renewals.",
                            ar: "متابعة مركزية لجميع الفروع، الاشتراكات الفعالة، الأقساط المتبقية، وتجديدات اللاعبين.",
                            fr: "Suivi centralisé de toutes les agences : abonnements actifs, versements restants et renouvellements.",
                            es: "Seguimiento centralizado de todas las sedes: suscripciones activas, cuotas pendientes y renovaciones."
                          })
                      }
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBranchName("");
                        setBranchCity("القاهرة");
                        setBranchPhone("");
                        setBranchManager("");
                        setBranchAddress("");
                        setBranchStatus("Active");
                        setShowAddBranchModal(true);
                      }}
                      className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{L({ en: "New Branch", ar: "+ فرع جديد", fr: "Nouvelle agence", es: "Nueva sede" })}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubName("");
                        setSubBranchId(selectedBranchId !== "all" ? selectedBranchId : playfitBranches[0]?.id || "");
                        setSubPhotoUrl("");
                        setSubPhone("");
                        setSubWhatsapp("");
                        setSubNotes("");
                        setShowAddSubModal(true);
                      }}
                      className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-900 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 text-emerald-600" />
                      <span>{L({ en: "Register Player", ar: "+ تسجيل لاعب", fr: "Inscrire un joueur", es: "Registrar jugador" })}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* TOP METRIC CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">
                      {L({ en: "Total Subscribers", ar: "إجمالي المشتركين", fr: "Total abonnés", es: "Total suscriptores" })}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-slate-900 font-mono">
                    {formatNumber(playfitStats.totalSubs)}{" "}
                    <span className="text-xs text-slate-400 font-normal">
                      {L({ en: "subscribers", ar: "مشترك", fr: "abonnés", es: "suscriptores" })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100 text-[10px] font-bold flex-wrap">
                    <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {formatNumber(playfitStats.activeSubs)} {L({ en: "Active", ar: "نشط", fr: "Actifs", es: "Activos" })}
                    </span>
                    <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                      {formatNumber(playfitStats.frozenSubs)} {L({ en: "Frozen", ar: "مجمد", fr: "Suspendus", es: "Congelados" })}
                    </span>
                    <span className="text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
                      {formatNumber(playfitStats.expiredSubs)} {L({ en: "Expired", ar: "منتهي", fr: "Expirés", es: "Vencidos" })}
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">
                      {L({ en: "Active Subscriptions", ar: "الاشتراكات النشطة (Active)", fr: "Abonnements actifs", es: "Suscripciones activas" })}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-emerald-600 font-mono">
                    {formatNumber(playfitStats.activeSubs)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
                    {L({ en: "Engagement Rate:", ar: "نسبة التفاعل:", fr: "Taux d'engagement :", es: "Tasa de actividad:" })}{" "}
                    <strong className="text-emerald-700">
                      {formatNumber(Math.round((playfitStats.activeSubs / (playfitStats.totalSubs || 1)) * 100))}%
                    </strong>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">
                      {L({ en: "Collected Revenue", ar: "الإيرادات المحصلة", fr: "Revenus encaissés", es: "Ingresos cobrados" })}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <DollarSign className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-blue-600 font-mono">
                    {formatCurrency(playfitStats.totalPaid)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
                    {L({ en: "Out of:", ar: "من أصل:", fr: "Sur un total de :", es: "De un total de:" })}{" "}
                    <span className="font-mono font-bold text-slate-700">{formatCurrency(playfitStats.totalFee)}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">
                      {L({ en: "Pending Installments", ar: "المتبقي المطلوب تحصيله (أقساط)", fr: "Reste à encaisser", es: "Saldo pendiente por cobrar" })}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <div className={`text-2xl font-black font-mono ${playfitStats.totalRemaining > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                    {formatCurrency(playfitStats.totalRemaining)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
                    {playfitStats.totalRemaining > 0
                      ? L({ en: "Active pending installments", ar: "أقساط جارية قيد السداد", fr: "Versements en cours", es: "Cuotas pendientes de pago" })
                      : L({ en: "All subscriptions fully paid", ar: "تم سداد كافة الاشتراكات", fr: "Tous les abonnements payés", es: "Todas las suscripciones pagadas" })}
                  </div>
                </div>
              </div>

              {/* BRANCH PERFORMANCE CARDS */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-emerald-600" />
                      <span>{L({
                        en: `Registered Club Branches (${formatNumber(playfitBranches.length)})`,
                        ar: `فروع النادي المسجلة (${formatNumber(playfitBranches.length)} فرع)`,
                        fr: `Agences du club enregistrées (${formatNumber(playfitBranches.length)})`,
                        es: `Sedes del club registradas (${formatNumber(playfitBranches.length)})`
                      })}</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      {L({
                        en: "Compare branch performance by active subscribers and collected revenue",
                        ar: "مقارنة أداء كل فرع من حيث المشتركين الفعالين والإيرادات المحصلة",
                        fr: "Comparer la performance de chaque agence par abonnés actifs et revenus",
                        es: "Compare el rendimiento de cada sede por suscriptores activos e ingresos cobrados"
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBranchName("");
                      setBranchCity("القاهرة");
                      setBranchPhone("");
                      setBranchManager("");
                      setBranchAddress("");
                      setShowAddBranchModal(true);
                    }}
                    className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{L({ en: "New Branch", ar: "+ فرع جديد", fr: "Nouvelle agence", es: "Nueva sede" })}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {playfitStats.branchCards.map(br => {
                    const isCurrentSelected = selectedBranchId === br.id;
                    return (
                      <div
                        key={br.id}
                        className={`p-5 rounded-2xl border transition-all space-y-3 relative ${
                          isCurrentSelected 
                            ? "bg-emerald-50/50 border-emerald-400 ring-2 ring-emerald-500/20 shadow-sm"
                            : "bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">{br.name}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                br.status === "Active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
                              }`}>
                                {br.status === "Active"
                                  ? L({ en: "Active", ar: "نشط", fr: "Actif", es: "Activo" })
                                  : L({ en: "Inactive", ar: "متوقف", fr: "Inactif", es: "Inactivo" })}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {L({ en: "City:", ar: "مدينة:", fr: "Ville :", es: "Ciudad:" })} {br.city} | {br.address}
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setEditingBranch(br)}
                              className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
                              title={L({ en: "Edit Branch", ar: "تعديل الفرع", fr: "Modifier l'agence", es: "Editar sede" })}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteBranch(br.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title={L({ en: "Delete Branch", ar: "حذف الفرع", fr: "Supprimer l'agence", es: "Eliminar sede" })}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200/70 space-y-1">
                          <div className="flex justify-between">
                            <span>{L({ en: "Manager:", ar: "مدير الفرع:", fr: "Responsable :", es: "Gerente:" })}</span>
                            <span className="font-bold text-slate-900">{br.managerName}</span>
                          </div>
                          <div className="flex justify-between font-mono">
                            <span>{L({ en: "Phone:", ar: "هاتف الفرع:", fr: "Tél :", es: "Tel:" })}</span>
                            <span className="text-slate-700">{br.phone}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-center pt-1">
                          <div className="bg-white p-2 rounded-xl border border-slate-200">
                            <span className="text-[10px] font-bold text-slate-400 block">
                              {L({ en: "Subscribers", ar: "المشتركون", fr: "Abonnés", es: "Suscriptores" })}
                            </span>
                            <span className="text-sm font-black text-slate-900 font-mono">
                              {formatNumber(br.activeSubs)} <span className="text-[10px] text-slate-400">/ {formatNumber(br.totalSubs)}</span>
                            </span>
                          </div>
                          <div className="bg-white p-2 rounded-xl border border-slate-200">
                            <span className="text-[10px] font-bold text-slate-400 block">
                              {L({ en: "Collected", ar: "المحصل", fr: "Encaissé", es: "Cobrado" })}
                            </span>
                            <span className="text-sm font-black text-emerald-700 font-mono">
                              {formatCurrency(br.totalPaid)}
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                          <span className="text-[11px] text-slate-500 font-mono">
                            {L({ en: "Remaining:", ar: "المتبقي:", fr: "Restant :", es: "Restante:" })}{" "}
                            <strong className={br.totalRemaining > 0 ? "text-amber-600" : "text-emerald-600"}>
                              {formatCurrency(br.totalRemaining)}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBranchId(br.id);
                              setActiveDept("playfit_subscribers");
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                          >
                            <span>{L({ en: "View Subscribers", ar: "عرض المشتركين", fr: "Voir abonnés", es: "Ver suscriptores" })}</span>
                            <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* PLAYFIT DEPT: SUBSCRIBERS */}
          {isPlayFit && activeDept === "playfit_subscribers" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Dumbbell className="w-5 h-5 text-emerald-600" />
                    <span>{L({
                      en: "Club Players & Subscribers Registry",
                      ar: "سجل اللاعبين والمشتركين في النادي",
                      fr: "Registre des joueurs & abonnés du club",
                      es: "Registro de jugadores y suscriptores del club"
                    })}</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {currentBranch
                      ? L({
                          en: `Showing subscribers in "${currentBranch.name}"`,
                          ar: `عرض المشتركين في فرع "${currentBranch.name}"`,
                          fr: `Affichage des abonnés pour "${currentBranch.name}"`,
                          es: `Mostrando suscriptores en "${currentBranch.name}"`
                        })
                      : L({
                          en: "Showing all subscribers across all branches",
                          ar: "عرض جميع المشتركين بكافة الفروع",
                          fr: "Affichage des abonnés de toutes les agences",
                          es: "Mostrando suscriptores de todas las sedes"
                        })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubName("");
                      setSubBranchId(selectedBranchId !== "all" ? selectedBranchId : playfitBranches[0]?.id || "");
                      setSubPhotoUrl("");
                      setSubPhone("");
                      setSubWhatsapp("");
                      setSubFee("1500");
                      setSubPaid("1500");
                      setSubStatus("نشط");
                      setSubNotes("");
                      setShowAddSubModal(true);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-xs transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{L({ en: "Register New Player", ar: "+ تسجيل لاعب جديد", fr: "Inscrire un joueur", es: "Registrar jugador" })}</span>
                  </button>
                </div>
              </div>

              {/* FILTER AND SEARCH BAR */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div className="relative md:col-span-2">
                  <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
                  <input
                    type="text"
                    placeholder={L({
                      en: "Search by name, phone, or sport...",
                      ar: "ابحث بالاسم أو الهاتف أو الرياضة...",
                      fr: "Rechercher par nom, téléphone ou sport...",
                      es: "Buscar por nombre, teléfono o deporte..."
                    })}
                    value={subSearch}
                    onChange={e => setSubSearch(e.target.value)}
                    className="w-full ps-9 pe-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-emerald-600 font-bold"
                  />
                </div>
                <div>
                  <select
                    value={subStatusFilter}
                    onChange={e => setSubStatusFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:bg-white focus:outline-hidden"
                  >
                    <option value="all">{L({
                      en: `All Statuses (${formatNumber(playfitStats.totalSubs)})`,
                      ar: `كافة الحالات (${formatNumber(playfitStats.totalSubs)})`,
                      fr: `Tous statuts (${formatNumber(playfitStats.totalSubs)})`,
                      es: `Todos los estados (${formatNumber(playfitStats.totalSubs)})`
                    })}</option>
                    <option value="نشط">{L({
                      en: `Active (${formatNumber(playfitStats.activeSubs)})`,
                      ar: `المشتركون النشطون (${formatNumber(playfitStats.activeSubs)})`,
                      fr: `Actifs (${formatNumber(playfitStats.activeSubs)})`,
                      es: `Activos (${formatNumber(playfitStats.activeSubs)})`
                    })}</option>
                    <option value="مجمد">{L({
                      en: `Frozen (${formatNumber(playfitStats.frozenSubs)})`,
                      ar: `الاشتراكات المجمدة (${formatNumber(playfitStats.frozenSubs)})`,
                      fr: `Suspendus (${formatNumber(playfitStats.frozenSubs)})`,
                      es: `Congelados (${formatNumber(playfitStats.frozenSubs)})`
                    })}</option>
                    <option value="منتهي الصلاحية">{L({
                      en: `Expired (${formatNumber(playfitStats.expiredSubs)})`,
                      ar: `المنتهية صلاحيتهم (${formatNumber(playfitStats.expiredSubs)})`,
                      fr: `Expirés (${formatNumber(playfitStats.expiredSubs)})`,
                      es: `Vencidos (${formatNumber(playfitStats.expiredSubs)})`
                    })}</option>
                  </select>
                </div>
                <div>
                  <select
                    value={subSportFilter}
                    onChange={e => setSubSportFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:bg-white focus:outline-hidden"
                  >
                    <option value="all">{L({ en: "All Sports & Activities", ar: "كافة الرياضات والأنشطة", fr: "Tous sports & activités", es: "Todos los deportes" })}</option>
                    <option value="CrossFit">CrossFit & Fitness</option>
                    <option value="Gym">Gym & PT</option>
                    <option value="Kickboxing">Kickboxing</option>
                    <option value="Yoga">Yoga & Pilates</option>
                    <option value="Swimming">Swimming</option>
                    <option value="Padel">Padel</option>
                  </select>
                </div>
              </div>

              {/* SUBSCRIBERS TABLE */}
              <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                <table className="min-w-full divide-y divide-slate-100 text-xs text-start">
                  <thead className="bg-slate-50 text-slate-500 font-bold">
                    <tr>
                      <th className="px-4 py-3 text-start">{L({ en: "Player / Subscriber", ar: "اللاعب / المشترك", fr: "Joueur / Abonné", es: "Jugador / Suscriptor" })}</th>
                      <th className="px-4 py-3 text-start">{L({ en: "Branch", ar: "الفرع", fr: "Agence", es: "Sede" })}</th>
                      <th className="px-4 py-3 text-start">{L({ en: "Sport & Plan", ar: "الرياضة والباقة", fr: "Sport & Formule", es: "Deporte y Plan" })}</th>
                      <th className="px-4 py-3 text-start">{L({ en: "Period", ar: "فترة الاشتراك", fr: "Période", es: "Período" })}</th>
                      <th className="px-4 py-3 text-start">{L({ en: "Status (Quick Edit)", ar: "الحالة (تعديل سريع)", fr: "Statut (Modif. rapide)", es: "Estado (Edición rápida)" })}</th>
                      <th className="px-4 py-3 text-end">{L({ en: "Fee & Collected", ar: "قيمة الاشتراك والمحصل", fr: "Tarif & Encaissé", es: "Cuota y Cobrado" })}</th>
                      <th className="px-4 py-3 text-end">{L({ en: "Remaining Due", ar: "المتبقي المطلوب", fr: "Reste dû", es: "Saldo pendiente" })}</th>
                      <th className="px-4 py-3 text-center">{L({ en: "Actions", ar: "إجراءات", fr: "Actions", es: "Acciones" })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredPlayfitSubscribers.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                          {L({
                            en: "No players match your search filters. Click \"Register New Player\" to get started.",
                            ar: "لا يوجد لاعبين يطابقون شروط البحث. يمكنك الضغط على \"+ تسجيل لاعب جديد\" للبدء.",
                            fr: "Aucun joueur ne correspond à la recherche. Cliquez sur « Inscrire un joueur ».",
                            es: "No hay jugadores que coincidan. Haga clic en \"Registrar jugador\" para comenzar."
                          })}
                        </td>
                      </tr>
                    ) : (
                      filteredPlayfitSubscribers.map(sub => {
                        const remaining = sub.remainingAmount || 0;
                        return (
                          <tr key={sub.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="relative">
                                  <img
                                    src={sub.photoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"}
                                    alt={sub.name}
                                    className={`w-10 h-10 rounded-full object-cover border-2 ${
                                      sub.status === "نشط" ? "border-emerald-500" : sub.status === "مجمد" ? "border-amber-500" : "border-rose-400"
                                    }`}
                                  />
                                </div>
                                <div>
                                  <div className="font-bold text-slate-900 text-xs">{sub.name}</div>
                                  <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-500 font-mono">
                                    <span>{L({ en: "Phone:", ar: "هاتف:", fr: "Tél :", es: "Tel:" })} {sub.phone}</span>
                                    {sub.whatsapp && (
                                      <a
                                        href={`https://wa.me/${sub.whatsapp.replace(/[^0-9]/g, "")}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-emerald-600 hover:underline"
                                      >
                                        [{L({ en: "WhatsApp", ar: "واتساب", fr: "WhatsApp", es: "WhatsApp" })}]
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg text-[11px]">
                                {sub.branchName}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-bold text-slate-900">{sub.sport}</div>
                              <div className="text-[11px] text-slate-500">{sub.planName}</div>
                            </td>
                            <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600">
                              <div>{sub.startDate} {L({ en: "to", ar: "إلى", fr: "au", es: "al" })} {sub.endDate}</div>
                            </td>
                            <td className="px-4 py-3.5">
                              <select
                                value={sub.status}
                                onChange={e => handleQuickStatusChange(sub.id, e.target.value as PlayFitSubscriberStatus)}
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-xl border transition-colors cursor-pointer ${
                                  sub.status === "نشط" 
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                    : sub.status === "مجمد"
                                    ? "bg-amber-50 text-amber-800 border-amber-300"
                                    : "bg-rose-50 text-rose-800 border-rose-300"
                                }`}
                              >
                                <option value="نشط">{translateSubscriberStatus("نشط", language)}</option>
                                <option value="مجمد">{translateSubscriberStatus("مجمد", language)}</option>
                                <option value="منتهي الصلاحية">{translateSubscriberStatus("منتهي الصلاحية", language)}</option>
                              </select>
                            </td>
                            <td className="px-4 py-3.5 text-end font-mono">
                              <div className="font-bold text-slate-900">{formatCurrency(sub.fee)}</div>
                              <div className="text-[11px] text-emerald-700 font-bold">
                                {L({ en: "Paid:", ar: "المحصل:", fr: "Payé :", es: "Pagado:" })} {formatCurrency(sub.paidAmount)}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-end font-mono">
                              <span className={`font-bold ${remaining > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                                {remaining > 0
                                  ? formatCurrency(remaining)
                                  : L({ en: "Fully Paid", ar: "مسدد كلياً", fr: "Soldé", es: "Pagado total" })}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRecordingPaymentSub(sub);
                                    setPayAmount(remaining > 0 ? remaining.toString() : "");
                                    setPayDate(new Date().toISOString().split("T")[0]);
                                    setPayMethod("Visa");
                                    setPayReceipt("");
                                    setPayNote("");
                                  }}
                                  className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                                  title={L({ en: "Record Payment", ar: "سداد قسط", fr: "Enregistrer paiement", es: "Registrar pago" })}
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                  <span>{L({ en: "Pay", ar: "سداد قسط", fr: "Payer", es: "Pagar" })}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setViewingSubDetails(sub)}
                                  className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                                  title={L({ en: "View Player Card", ar: "عرض بطاقة اللاعب", fr: "Voir fiche joueur", es: "Ver ficha del jugador" })}
                                >
                                  <Award className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingSub(sub)}
                                  className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                                  title={L({ en: "Edit Subscriber", ar: "تعديل المشترك", fr: "Modifier abonné", es: "Editar suscriptor" })}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSubscriber(sub.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title={L({ en: "Delete Subscriber", ar: "حذف المشترك", fr: "Supprimer abonné", es: "Eliminar suscriptor" })}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* OTHER DEPARTMENTS (SALES, ORDERS, INVENTORY, ACCOUNTING, CRM, HR, OVERVIEW) */}
          {activeDept === "accounting" && (
            <div className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
                <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-black text-sm">
                    {L({
                      en: `${currentBrand} Private Internal Ledger`,
                      ar: `حسابات وإيرادات ${currentBrand} الخاصة المستقلة (Private Internal Ledger)`,
                      fr: `Journal interne privé de ${currentBrand}`,
                      es: `Libro interno privado de ${currentBrand}`
                    })}
                  </div>
                  <p className="text-amber-800 leading-relaxed text-[11px]">
                    {L({
                      en: "Financial transactions here are completely isolated from the General Ledger. At month-end, you can submit a monthly report to the General Manager (Ayman Ali Mahmoud), which posts automatically upon approval.",
                      ar: "المعاملات المالية هنا معزولة تماماً عن دفتر اليومية العام. يمكنك في نهاية كل شهر إرسال تقرير شهري للمدير العام (أيمن علي محمود)، وعند اعتماده يتم ترحيله للدفتر المالي العام آلياً.",
                      fr: "Les transactions financières ici sont totalement isolées du Grand Livre général. En fin de mois, soumettez un rapport mensuel au Directeur Général (Ayman Ali Mahmoud) pour approbation.",
                      es: "Las transacciones aquí están completamente aisladas del Libro General. A fin de mes, puede enviar un informe mensual al Gerente General (Ayman Ali Mahmoud) para su aprobación."
                    })}
                  </p>
                </div>
              </div>

              {/* INTERNAL FINANCIAL LEDGER */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {L({
                        en: `${currentBrand} Internal Accounts & Operations`,
                        ar: `الحسابات والعمليات الخاصة بـ ${currentBrand}`,
                        fr: `Comptes internes et opérations de ${currentBrand}`,
                        es: `Cuentas internas y operaciones de ${currentBrand}`
                      })}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {L({
                        en: "Brand's separate internal income and expense registry.",
                        ar: "سجل الإيرادات والمصروفات الداخلية المنفصلة للبراند.",
                        fr: "Registre interne séparé des revenus et dépenses de la marque.",
                        es: "Registro interno separado de ingresos y gastos de la marca."
                      })}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddTxModal(true)}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-xs"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{L({ en: "Add Internal Transaction", ar: "+ إضافة معاملة داخلية", fr: "Ajouter une transaction", es: "Añadir transacción" })}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSubmitReportModal(true)}
                      className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-xs"
                    >
                      <Send className="w-4 h-4" />
                      <span>{L({ en: "Submit Monthly Report", ar: "رفع تقرير شهري للاعتماد", fr: "Soumettre rapport mensuel", es: "Enviar informe mensual" })}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                      {L({ en: "Total Income", ar: "إجمالي الإيرادات", fr: "Total revenus", es: "Total ingresos" })}
                    </span>
                    <span className="text-lg font-black text-emerald-700 font-mono">{formatCurrency(totalBrandIncome)}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-100">
                    <span className="text-[11px] font-bold text-rose-800 uppercase block">
                      {L({ en: "Total Expenses", ar: "إجمالي المصروفات", fr: "Total dépenses", es: "Total gastos" })}
                    </span>
                    <span className="text-lg font-black text-rose-700 font-mono">{formatCurrency(totalBrandExpense)}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                    <span className="text-[11px] font-bold text-blue-800 uppercase block">
                      {L({ en: "Net Profit", ar: "صافي الأرباح", fr: "Bénéfice net", es: "Beneficio neto" })}
                    </span>
                    <span className="text-lg font-black text-blue-700 font-mono">{formatCurrency(totalBrandIncome - totalBrandExpense)}</span>
                  </div>
                </div>

                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                  <table className="min-w-full divide-y divide-slate-100 text-xs text-start">
                    <thead className="bg-slate-50 text-slate-500 font-bold">
                      <tr>
                        <th className="px-4 py-3 text-start">{L({ en: "Date", ar: "التاريخ", fr: "Date", es: "Fecha" })}</th>
                        <th className="px-4 py-3 text-start">{L({ en: "Category", ar: "الفئة", fr: "Catégorie", es: "Categoría" })}</th>
                        <th className="px-4 py-3 text-start">{L({ en: "Payment Method", ar: "وسيلة الدفع", fr: "Mode de paiement", es: "Método de pago" })}</th>
                        <th className="px-4 py-3 text-start">{L({ en: "Description", ar: "الوصف", fr: "Description", es: "Descripción" })}</th>
                        <th className="px-4 py-3 text-start">{L({ en: "Type", ar: "النوع", fr: "Type", es: "Tipo" })}</th>
                        <th className="px-4 py-3 text-end">{L({ en: "Amount", ar: "المبلغ", fr: "Montant", es: "Importe" })}</th>
                        <th className="px-4 py-3 text-center">{L({ en: "Actions", ar: "إجراءات", fr: "Actions", es: "Acciones" })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {brandInternalTxList.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                            {L({
                              en: `No internal transactions recorded yet for ${currentBrand}. Click "Add Internal Transaction".`,
                              ar: `لا توجد معاملات داخلية مسجلة حتى الآن لـ ${currentBrand}. اضغط "+ إضافة معاملة داخلية".`,
                              fr: `Aucune transaction interne enregistrée pour ${currentBrand}. Cliquez sur « Ajouter une transaction ».`,
                              es: `No hay transacciones internas registradas para ${currentBrand}. Haga clic en "Añadir transacción".`
                            })}
                          </td>
                        </tr>
                      ) : (
                        brandInternalTxList.map(tx => (
                          <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="px-4 py-3 text-slate-500 font-mono">{tx.date}</td>
                            <td className="px-4 py-3 font-bold text-slate-800">{tx.category}</td>
                            <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">
                              {translatePaymentMethod(tx.paymentMethod, language)}
                            </td>
                            <td className="px-4 py-3 text-slate-600">{tx.description}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                tx.type === "Income" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                              }`}>
                                {tx.type === "Income"
                                  ? L({ en: "Income", ar: "إيراد", fr: "Revenu", es: "Ingreso" })
                                  : L({ en: "Expense", ar: "مصروف", fr: "Dépense", es: "Gasto" })}
                              </span>
                            </td>
                            <td className={`px-4 py-3 text-end font-black font-mono ${
                              tx.type === "Income" ? "text-emerald-600" : "text-rose-600"
                            }`}>
                              {tx.type === "Income" ? "+" : "-"}{formatCurrency(tx.amount)}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingInternalTx(tx)}
                                  className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                                  title={L({ en: "Edit", ar: "تعديل", fr: "Modifier", es: "Editar" })}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteInternalTx(tx.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title={L({ en: "Delete", ar: "حذف", fr: "Supprimer", es: "Eliminar" })}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MONTHLY REPORTS TABLE & APPROVAL */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
                      <span>{L({
                        en: "Monthly Reports Submitted to GM (Consolidations & Approvals)",
                        ar: "التقارير الشهرية المرفوعة للمدير العام (Monthly Consolidations & Approvals)",
                        fr: "Rapports mensuels soumis au DG (Consolidations & Approbations)",
                        es: "Informes mensuales enviados al Gerente General (Aprobaciones)"
                      })}</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      {L({
                        en: "Net income and expense reports reviewed and approved by senior management.",
                        ar: "تقارير الإيرادات والمصروفات الصافية التي يتم مراجعتها واعتمادها من الإدارة العليا.",
                        fr: "Rapports nets de revenus et dépenses examinés et approuvés par la direction.",
                        es: "Informes netos de ingresos y gastos revisados y aprobados por la alta dirección."
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSubmitReportModal(true)}
                    className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {L({ en: "+ Submit New Month Report", ar: "+ رفع تقرير شهر جديد", fr: "+ Nouveau rapport mensuel", es: "+ Nuevo informe mensual" })}
                  </button>
                </div>

                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                  <table className="min-w-full divide-y divide-slate-100 text-xs text-start">
                    <thead className="bg-slate-50 text-slate-500 font-bold">
                      <tr>
                        <th className="px-4 py-3 text-start">{L({ en: "Month", ar: "الشهر (Month)", fr: "Mois", es: "Mes" })}</th>
                        <th className="px-4 py-3 text-start">{L({ en: "Total Income", ar: "إجمالي الإيراد", fr: "Total revenus", es: "Total ingresos" })}</th>
                        <th className="px-4 py-3 text-start">{L({ en: "Total Expense", ar: "إجمالي المصروف", fr: "Total dépenses", es: "Total gastos" })}</th>
                        <th className="px-4 py-3 text-start">{L({ en: "Net Profit", ar: "صافي الأرباح", fr: "Bénéfice net", es: "Beneficio neto" })}</th>
                        <th className="px-4 py-3 text-start">{L({ en: "Submitted By", ar: "مقدم التقرير", fr: "Soumis par", es: "Enviado por" })}</th>
                        <th className="px-4 py-3 text-start">{L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}</th>
                        <th className="px-4 py-3 text-center">{L({ en: "Management Approval (Ayman Ali)", ar: "اعتماد الإدارة (Ayman Ali)", fr: "Approbation Direction (Ayman Ali)", es: "Aprobación Gerencia (Ayman Ali)" })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {brandReportsList.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                            {L({
                              en: `No monthly reports submitted yet for ${currentBrand}.`,
                              ar: `لا توجد تقارير شهرية مرفوعة حتى الآن لـ ${currentBrand}.`,
                              fr: `Aucun rapport mensuel soumis pour ${currentBrand}.`,
                              es: `No hay informes mensuales enviados para ${currentBrand}.`
                            })}
                          </td>
                        </tr>
                      ) : (
                        brandReportsList.map(report => {
                          const isApproved = report.status === "Approved";
                          return (
                            <tr key={report.id} className="hover:bg-slate-50/60 transition-colors">
                              <td className="px-4 py-3 font-mono font-black text-slate-900 text-sm">
                                {report.month}
                              </td>
                              <td className="px-4 py-3 font-mono font-bold text-emerald-700">
                                {formatCurrency(report.totalIncome)}
                              </td>
                              <td className="px-4 py-3 font-mono font-bold text-rose-700">
                                {formatCurrency(report.totalExpense)}
                              </td>
                              <td className="px-4 py-3 font-mono font-black text-indigo-700">
                                {formatCurrency(report.netProfit)}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                <div className="font-bold text-slate-800">{report.submittedBy}</div>
                                <div className="text-[10px] text-slate-400 font-mono">{report.submittedDate}</div>
                              </td>
                              <td className="px-4 py-3">
                                {isApproved ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                    <Check className="w-3 h-3 text-emerald-600" />
                                    {L({ en: "Approved & Posted", ar: "تم الاعتماد والترحيل للدفتر", fr: "Approuvé & Comptabilisé", es: "Aprobado y Contabilizado" })}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                    <Clock className="w-3 h-3 text-amber-600" />
                                    {L({ en: "Under Review", ar: "قيد مراجعة الإدارة", fr: "En cours d'examen", es: "En revisión" })}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-center">
                                {isApproved ? (
                                  <div className="text-[11px] font-bold text-emerald-700">
                                    {L({ en: "Fully Approved & Posted", ar: "معتمد ومرحل بالكامل", fr: "Totalement approuvé", es: "Totalmente aprobado" })}
                                    <div className="text-[9px] text-slate-400 font-normal">
                                      {L({ en: "Approved on:", ar: "تاريخ الاعتماد:", fr: "Approuvé le :", es: "Aprobado el:" })} {report.approvedDate}
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => onApproveMonthlyReport(report.id)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-1"
                                    title={L({ en: "Approve and post to General Ledger", ar: "اعتماد وترحيل إلى دفتر اليومية العام", fr: "Approuver et transférer au Grand Livre", es: "Aprobar y contabilizar en Libro General" })}
                                  >
                                    <CheckCheck className="w-4 h-4" />
                                    <span>{L({ en: "Approve & Post to Ledger", ar: "اعتماد وترحيل للدفتر العام", fr: "Approuver & Transférer", es: "Aprobar y Contabilizar" })}</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeDept === "sales" && (
            <div className="space-y-6" id="brand-sales-deals-section">
              {/* Top Sales Pipeline Performance Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    {L({ en: "Total Sales Pipeline", ar: "إجمالي خط الصفقات (Pipeline)", fr: "Pipeline commercial total", es: "Pipeline total de ventas" })}
                  </span>
                  <p className="text-xl font-black text-slate-900 font-mono">{formatCurrency(salesPipelineMetrics.totalPipeline)}</p>
                  <p className="text-[11px] text-slate-400 font-semibold">
                    {L({
                      en: `${formatNumber(salesPipelineMetrics.totalCount)} registered deals & contracts`,
                      ar: `${formatNumber(salesPipelineMetrics.totalCount)} صفقات وعقود مسجلة`,
                      fr: `${formatNumber(salesPipelineMetrics.totalCount)} contrats enregistrés`,
                      es: `${formatNumber(salesPipelineMetrics.totalCount)} acuerdos registrados`
                    })}
                  </p>
                </div>

                <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 shadow-xs space-y-1">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                    {L({ en: "Closed Won Deals", ar: "صفقات رابحة ومغلقة (Closed Won)", fr: "Affaires gagnées (Closed Won)", es: "Acuerdos ganados (Closed Won)" })}
                  </span>
                  <p className="text-xl font-black text-emerald-700 font-mono">{formatCurrency(salesPipelineMetrics.wonTotal)}</p>
                  <p className="text-[11px] text-emerald-600 font-semibold">
                    {L({
                      en: `${formatNumber(salesPipelineMetrics.wonCount)} closed deals posted`,
                      ar: `${formatNumber(salesPipelineMetrics.wonCount)} صفقات ناجحة مسمعة بالحسابات`,
                      fr: `${formatNumber(salesPipelineMetrics.wonCount)} affaires conclues`,
                      es: `${formatNumber(salesPipelineMetrics.wonCount)} acuerdos ganados`
                    })}
                  </p>
                </div>

                <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-4 shadow-xs space-y-1">
                  <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider block">
                    {L({ en: "Negotiation & Proposals", ar: "قيد التفاوض وعروض الأسعار", fr: "Négociation & Devis", es: "Negociación y Propuestas" })}
                  </span>
                  <p className="text-xl font-black text-indigo-700 font-mono">{formatCurrency(salesPipelineMetrics.negotiationTotal)}</p>
                  <p className="text-[11px] text-indigo-600 font-semibold">
                    {L({
                      en: `${formatNumber(salesPipelineMetrics.negotiationCount)} active proposals`,
                      ar: `${formatNumber(salesPipelineMetrics.negotiationCount)} عروض أسعار جارية`,
                      fr: `${formatNumber(salesPipelineMetrics.negotiationCount)} propositions en cours`,
                      es: `${formatNumber(salesPipelineMetrics.negotiationCount)} propuestas activas`
                    })}
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    {L({ en: "New Leads & Follow-ups", ar: "ليدز جديدة ومتابعات أولية", fr: "Nouveaux prospects", es: "Nuevos leads y seguimiento" })}
                  </span>
                  <p className="text-xl font-black text-slate-900 font-mono">
                    {formatNumber(salesPipelineMetrics.openLeads)}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      {L({ en: "leads", ar: "عميل", fr: "clients", es: "clientes" })}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-400 font-semibold">
                    {L({ en: "Outreach & qualification stage", ar: "مرحلة التواصل والاهتمام", fr: "Phase de contact initial", es: "Etapa de contacto inicial" })}
                  </p>
                </div>
              </div>

              {/* Sales deals table and controls */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                      <Target className="w-5 h-5 text-indigo-600" />
                      <span>{L({
                        en: `Corporate Sales & Major Deals • ${currentBrand}`,
                        ar: `إدارة مبيعات الشركات والصفقات الكبرى • ${currentBrand}`,
                        fr: `Ventes B2B & Grands Contrats • ${currentBrand}`,
                        es: `Ventas Corporativas y Grandes Acuerdos • ${currentBrand}`
                      })}</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {L({
                        en: "Open corporate deals, assign beneficiary branches, and post revenue directly to the Financial Ledger & Dashboard.",
                        ar: "فتح الصفقات، تحديد الفروع المستفيدة، وترحيل الإيرادات والأرباح لحظياً للدفتر المالي والداش بورد.",
                        fr: "Ouvrir des contrats, attribuer des agences bénéficiaires et comptabiliser les revenus en temps réel.",
                        es: "Abra acuerdos, asigne sedes beneficiarias y contabilice ingresos directamente en el Libro y Panel."
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDealClient("");
                      setDealContactPerson("");
                      setDealPhone("");
                      setDealEmail("");
                      setDealBranchId(selectedBranchId !== "all" ? selectedBranchId : "general");
                      setDealTitle("");
                      setDealType("Corporate Membership");
                      setDealValue("");
                      setDealDownPayment("");
                      setDealMembersCount("");
                      setDealRep("");
                      setDealNotes("");
                      setDealStage("New Lead");
                      setDealAutoPost(true);
                      setShowAddDealModal(true);
                    }}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-2 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{L({ en: "New Corporate Deal", ar: "+ فتح صفقة تعاقد / شركة جديدة", fr: "Nouveau contrat B2B", es: "Nuevo acuerdo corporativo" })}</span>
                  </button>
                </div>

                {/* Filters Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute start-3 top-2.5 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder={L({
                        en: "Search company, title, contact, phone...",
                        ar: "بحث باسم الشركة، العنوان، المسؤول، الهاتف...",
                        fr: "Rechercher entreprise, titre, contact, tél...",
                        es: "Buscar empresa, título, contacto, teléfono..."
                      })}
                      value={dealSearch}
                      onChange={e => setDealSearch(e.target.value)}
                      className="w-full ps-9 pe-3 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:border-indigo-600 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <select
                      value={dealStageFilter}
                      onChange={e => setDealStageFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:border-indigo-600 focus:outline-hidden"
                    >
                      <option value="all">{L({ en: "All Stages", ar: "كل المراحل البيعية (All Stages)", fr: "Toutes les étapes", es: "Todas las etapas" })}</option>
                      <option value="New Lead">{L({ en: "New Lead", ar: "ليد جديد (New Lead)", fr: "Nouveau prospect", es: "Nuevo lead" })}</option>
                      <option value="Contacted">{L({ en: "Contacted", ar: "تم التواصل (Contacted)", fr: "Contacté", es: "Contactado" })}</option>
                      <option value="Proposal Sent">{L({ en: "Proposal Sent", ar: "تم تقديم عرض سعر (Proposal Sent)", fr: "Proposition envoyée", es: "Propuesta enviada" })}</option>
                      <option value="Negotiation">{L({ en: "Negotiation", ar: "مفاوضات وشروط (Negotiation)", fr: "Négociation", es: "Negociación" })}</option>
                      <option value="Closed Won">{L({ en: "Closed Won", ar: "صفقة رابحة ومغلقة (Closed Won)", fr: "Gagnée (Closed Won)", es: "Ganada (Closed Won)" })}</option>
                      <option value="Closed Lost">{L({ en: "Closed Lost", ar: "ملغاة أو مرفوضة (Closed Lost)", fr: "Perdue (Closed Lost)", es: "Perdida (Closed Lost)" })}</option>
                    </select>
                  </div>

                  <div>
                    <select
                      value={dealBranchFilter}
                      onChange={e => setDealBranchFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:border-indigo-600 focus:outline-hidden"
                    >
                      <option value="all">{L({ en: "All Branches & HQ", ar: "كافة الفروع والمقر العام", fr: "Toutes agences & Siège", es: "Todas las sedes y Central" })}</option>
                      <option value="general">{L({ en: "🏢 HQ / General Only", ar: "🏢 المقر العام فقط", fr: "🏢 Siège social uniquement", es: "🏢 Solo Sede Central" })}</option>
                      {playfitBranches.map(br => (
                        <option key={br.id} value={br.id}>
                          {L({ en: `📍 Branch: ${br.name}`, ar: `📍 فرع: ${br.name}`, fr: `📍 Agence : ${br.name}`, es: `📍 Sede: ${br.name}` })}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Deals Table */}
                <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                  <table className="min-w-full divide-y divide-slate-100 text-xs text-start">
                    <thead className="bg-slate-50 text-slate-500 font-bold">
                      <tr>
                        <th className="px-4 py-3.5 text-start">{L({ en: "Company & Client", ar: "الشركة والعميل", fr: "Entreprise & Client", es: "Empresa y Cliente" })}</th>
                        <th className="px-4 py-3.5 text-start">{L({ en: "Deal Title & Type", ar: "عنوان التعاقد ونوعه", fr: "Titre & Type", es: "Título y Tipo" })}</th>
                        <th className="px-4 py-3.5 text-start">{L({ en: "Beneficiary Branch", ar: "الفرع المستفيد", fr: "Agence bénéficiaire", es: "Sede beneficiaria" })}</th>
                        <th className="px-4 py-3.5 text-end">{L({ en: "Value & Collected", ar: "القيمة والمحصل", fr: "Valeur & Encaissé", es: "Valor y Cobrado" })}</th>
                        <th className="px-4 py-3.5 text-start">{L({ en: "Pipeline Stage", ar: "المرحلة البيعية", fr: "Étape", es: "Etapa" })}</th>
                        <th className="px-4 py-3.5 text-center">{L({ en: "Ledger & Dashboard Impact", ar: "التأثير في الحسابات والداش بورد", fr: "Impact Comptable", es: "Impacto Contable" })}</th>
                        <th className="px-4 py-3.5 text-center">{L({ en: "Actions", ar: "إجراءات", fr: "Actions", es: "Acciones" })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {filteredSalesDeals.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <Target className="w-8 h-8 text-slate-300" />
                              <span className="font-bold text-slate-700">
                                {L({ en: "No deals match the selected filters.", ar: "لا توجد صفقات مسجلة تطابق التصفية.", fr: "Aucune affaire ne correspond aux filtres.", es: "Ningún acuerdo coincide con los filtros." })}
                              </span>
                              <p className="text-xs text-slate-400">
                                {L({
                                  en: "Click \"New Corporate Deal\" to create a new deal.",
                                  ar: "اضغط على \"+ فتح صفقة تعاقد / شركة جديدة\" لبدء إدخال الصفقات.",
                                  fr: "Cliquez sur « Nouveau contrat B2B » pour commencer.",
                                  es: "Haga clic en \"Nuevo acuerdo corporativo\" para comenzar."
                                })}
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredSalesDeals.map(deal => {
                          const remVal = Math.max(0, deal.value - (deal.downPayment || 0));
                          return (
                            <tr key={deal.id} className="hover:bg-slate-50/70 transition-colors">
                              {/* Client Info */}
                              <td className="px-4 py-3.5">
                                <div className="font-black text-slate-900 text-sm">{deal.clientName}</div>
                                {deal.clientContactPerson && (
                                  <div className="text-[11px] text-slate-600 font-semibold">
                                    {L({ en: "Contact:", ar: "المسؤول:", fr: "Contact :", es: "Contacto:" })} {deal.clientContactPerson}
                                  </div>
                                )}
                                <div className="text-[10px] text-slate-400 font-mono mt-0.5 flex items-center gap-2">
                                  <span>{deal.clientPhone}</span>
                                  {deal.clientPhone && (
                                    <a
                                      href={`https://wa.me/${deal.clientPhone.replace(/[^0-9]/g, "")}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-emerald-600 hover:underline font-bold"
                                    >
                                      {L({ en: "WhatsApp", ar: "واتساب", fr: "WhatsApp", es: "WhatsApp" })}
                                    </a>
                                  )}
                                </div>
                              </td>

                              {/* Title & Type */}
                              <td className="px-4 py-3.5">
                                <div className="font-bold text-slate-800">{deal.dealTitle}</div>
                                <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                                  {deal.dealType || L({ en: "Corporate Deal", ar: "تعاقد شركات", fr: "Contrat B2B", es: "Acuerdo corporativo" })}
                                </span>
                                {deal.membersCount ? (
                                  <span className="block text-[10px] text-blue-600 font-bold mt-0.5">
                                    {L({
                                      en: `Includes ${formatNumber(deal.membersCount)} members`,
                                      ar: `يشمل ${formatNumber(deal.membersCount)} مشترك / لاعب`,
                                      fr: `Inclut ${formatNumber(deal.membersCount)} membres`,
                                      es: `Incluye ${formatNumber(deal.membersCount)} miembros`
                                    })}
                                  </span>
                                ) : null}
                              </td>

                              {/* Branch */}
                              <td className="px-4 py-3.5">
                                {deal.branchId === "general" || !deal.branchId ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                                    <Building2 className="w-3 h-3 text-slate-500" />
                                    <span>{L({ en: "HQ / General", ar: "المقر العام", fr: "Siège général", es: "Sede Central" })}</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                    <Building2 className="w-3 h-3 text-emerald-600" />
                                    <span>{deal.branchName || L({ en: "Branch", ar: "فرع", fr: "Agence", es: "Sede" })}</span>
                                  </span>
                                )}
                              </td>

                              {/* Value & Payments */}
                              <td className="px-4 py-3.5 text-end font-mono">
                                <div className="font-black text-slate-900 text-sm">
                                  {formatCurrency(deal.value)}
                                </div>
                                {deal.downPayment ? (
                                  <div className="text-[10px] text-emerald-600 font-bold mt-0.5">
                                    {L({ en: "Collected:", ar: "المحصل:", fr: "Encaissé :", es: "Cobrado:" })} {formatCurrency(deal.downPayment)}
                                  </div>
                                ) : null}
                                {deal.downPayment && remVal > 0 ? (
                                  <div className="text-[10px] text-amber-600 font-bold">
                                    {L({ en: "Remaining:", ar: "المتبقي:", fr: "Restant :", es: "Restante:" })} {formatCurrency(remVal)}
                                  </div>
                                ) : null}
                              </td>

                              {/* Stage Selector */}
                              <td className="px-4 py-3.5">
                                <select
                                  value={deal.stage}
                                  onChange={(e) => handleUpdateDealStage(deal.id, e.target.value as SalesDealStage)}
                                  className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl border ${
                                    deal.stage === "Closed Won"
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400"
                                      : deal.stage === "Closed Lost"
                                      ? "bg-rose-50 text-rose-700 border-rose-300"
                                      : deal.stage === "Negotiation"
                                      ? "bg-indigo-50 text-indigo-700 border-indigo-300"
                                      : "bg-white text-slate-700 border-slate-300"
                                  }`}
                                >
                                  <option value="New Lead">{L({ en: "New Lead", ar: "ليد جديد (New Lead)", fr: "Nouveau prospect", es: "Nuevo lead" })}</option>
                                  <option value="Contacted">{L({ en: "Contacted", ar: "تم التواصل (Contacted)", fr: "Contacté", es: "Contactado" })}</option>
                                  <option value="Proposal Sent">{L({ en: "Proposal Sent", ar: "عرض سعر (Proposal Sent)", fr: "Proposition envoyée", es: "Propuesta enviada" })}</option>
                                  <option value="Negotiation">{L({ en: "Negotiation", ar: "تفاوض (Negotiation)", fr: "Négociation", es: "Negociación" })}</option>
                                  <option value="Closed Won">{L({ en: "Closed Won ✅", ar: "صفقة ناجحة (Closed Won ✅)", fr: "Gagnée ✅", es: "Ganada ✅" })}</option>
                                  <option value="Closed Lost">{L({ en: "Closed Lost ❌", ar: "مرفوضة / ملغاة ❌", fr: "Perdue ❌", es: "Perdida ❌" })}</option>
                                </select>
                                <div className="text-[10px] text-slate-400 font-semibold mt-1">
                                  {L({ en: "Rep:", ar: "المسؤول:", fr: "Responsable :", es: "Rep:" })} {deal.assignedRep || L({ en: "Sales", ar: "مبيعات", fr: "Ventes", es: "Ventas" })}
                                </div>
                              </td>

                              {/* Conversion Status to Ledger & Dashboard */}
                              <td className="px-4 py-3.5 text-center">
                                {deal.isConvertedToTransaction ? (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>{L({ en: "Posted to Ledger & Dashboard", ar: "مسمع بالخزينة والداش بورد", fr: "Comptabilisé", es: "Contabilizado" })}</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handlePostDealToLedger(deal)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-transform active:scale-95 cursor-pointer"
                                    title={L({ en: "Post deal revenue immediately to General Ledger and Treasury", ar: "قيد إيراد الصفقة فوراً في الدفتر المالي العام والخزينة لكي يظهر بالداش بورد", fr: "Comptabiliser le revenu immédiatement", es: "Contabilizar ingreso inmediatamente" })}
                                  >
                                    <DollarSign className="w-3.5 h-3.5" />
                                    <span>{L({ en: "Post Revenue to Treasury", ar: "ترحيل الإيراد للخزينة", fr: "Transférer au Trésor", es: "Contabilizar Ingreso" })}</span>
                                  </button>
                                )}
                              </td>

                              {/* Actions */}
                              <td className="px-4 py-3.5 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingDeal(deal)}
                                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                                    title={L({ en: "Edit Deal", ar: "تعديل الصفقة", fr: "Modifier l'affaire", es: "Editar acuerdo" })}
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteDeal(deal.id)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                    title={L({ en: "Delete Deal", ar: "حذف الصفقة", fr: "Supprimer l'affaire", es: "Eliminar acuerdo" })}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeDept === "crm" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {L({ en: `${currentBrand} Customers & Leads`, ar: `عملاء وليدز ${currentBrand}`, fr: `Clients & Prospects ${currentBrand}`, es: `Clientes y Leads ${currentBrand}` })}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {L({
                      en: "Customer directory, follow-up tracking, and direct WhatsApp outreach.",
                      ar: "سجل العملاء وإدارة المتابعات والتواصل المباشر عبر واتساب.",
                      fr: "Répertoire clients, suivi et messagerie directe WhatsApp.",
                      es: "Directorio de clientes, seguimiento y contacto directo por WhatsApp."
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddCustomerModal(true)}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{L({ en: "New Customer", ar: "+ عميل جديد", fr: "+ Nouveau client", es: "+ Nuevo cliente" })}</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="min-w-full divide-y divide-slate-100 text-xs text-start">
                  <thead className="bg-slate-50 text-slate-500 font-bold">
                    <tr>
                      <th className="px-4 py-3 text-start">{L({ en: "Name & Info", ar: "الاسم والبيانات", fr: "Nom & Infos", es: "Nombre y Datos" })}</th>
                      <th className="px-4 py-3 text-start">{L({ en: "Phone & WhatsApp", ar: "الهاتف والواتساب", fr: "Tél & WhatsApp", es: "Teléfono y WhatsApp" })}</th>
                      <th className="px-4 py-3 text-start">{L({ en: "Address", ar: "العنوان", fr: "Adresse", es: "Dirección" })}</th>
                      <th className="px-4 py-3 text-start">{L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}</th>
                      <th className="px-4 py-3 text-start">{L({ en: "Notes", ar: "الملاحظات", fr: "Notes", es: "Notas" })}</th>
                      <th className="px-4 py-3 text-center">{L({ en: "Actions", ar: "إجراءات", fr: "Actions", es: "Acciones" })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredBrandCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                          {L({ en: "No customers recorded yet.", ar: "لا يوجد عملاء مسجلون حالياً.", fr: "Aucun client enregistré.", es: "No hay clientes registrados." })}
                        </td>
                      </tr>
                    ) : (
                      filteredBrandCustomers.map(cust => (
                        <tr key={cust.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-900">{cust.name}</div>
                            <div className="text-[10px] text-slate-400">
                              {translateGender(cust.gender || "غير محدد", language)}
                              {cust.age ? ` - ${cust.age} ${L({ en: "yrs", ar: "سنة", fr: "ans", es: "años" })}` : ""}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono">
                            <div className="text-slate-800">{cust.phone}</div>
                            {cust.whatsapp && (
                              <a
                                href={`https://wa.me/${cust.whatsapp.replace(/[^0-9]/g, "")}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-600 text-[10px] hover:underline flex items-center gap-1 mt-0.5"
                              >
                                <MessageSquare className="w-3 h-3" />
                                <span>{L({ en: "WhatsApp Chat", ar: "محادثة واتساب", fr: "Chat WhatsApp", es: "Chat WhatsApp" })}</span>
                              </a>
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{cust.address}</td>
                          <td className="px-4 py-3">
                            <select
                              value={cust.status}
                              onChange={e => handleUpdateCustomerStatus(cust.id, e.target.value as BrandCustomerLeadStatus)}
                              className="text-[11px] font-bold px-2 py-1 rounded-lg border border-slate-200 bg-white"
                            >
                              <option value="مهتم">{L({ en: "Interested", ar: "مهتم", fr: "Intéressé", es: "Interesado" })}</option>
                              <option value="سيشترك">{L({ en: "Will Subscribe", ar: "سيشترك", fr: "Va s'abonner", es: "Se suscribirá" })}</option>
                              <option value="مشترك بالفعل">{L({ en: "Already Subscribed", ar: "مشترك بالفعل", fr: "Déjà abonné", es: "Ya suscrito" })}</option>
                              <option value="يحتاج متابعة">{L({ en: "Needs Follow-up", ar: "يحتاج متابعة", fr: "À relancer", es: "Requiere seguimiento" })}</option>
                              <option value="غير مهتم">{L({ en: "Not Interested", ar: "غير مهتم", fr: "Pas intéressé", es: "No interesado" })}</option>
                            </select>
                          </td>
                          <td className="px-4 py-3 text-slate-500 max-w-xs truncate" title={cust.notes}>{cust.notes || "-"}</td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingCustomer(cust)}
                                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                                title={L({ en: "Edit", ar: "تعديل", fr: "Modifier", es: "Editar" })}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomer(cust.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title={L({ en: "Delete", ar: "حذف", fr: "Supprimer", es: "Eliminar" })}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL: AUTHENTICATE BRAND */}
      {authenticatingBrand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in" dir={dir}>
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden text-start">
            <div className="bg-[#0B1F3A] p-6 text-center text-white relative">
              <button
                type="button"
                onClick={() => setAuthenticatingBrand(null)}
                className="absolute top-4 end-4 text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                ✕
              </button>
              <div className="w-14 h-14 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center mx-auto mb-3 text-indigo-300">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black tracking-tight">
                {L({
                  en: `Sign in to ${authenticatingBrand}`,
                  ar: `تسجيل الدخول إلى نظام ${authenticatingBrand}`,
                  fr: `Connexion à ${authenticatingBrand}`,
                  es: `Iniciar sesión en ${authenticatingBrand}`
                })}
              </h3>
              <p className="text-xs text-indigo-200/80 mt-1">
                {L({
                  en: "Enter the brand's username and password to access",
                  ar: "أدخل اسم المستخدم وكلمة المرور الخاصة بالبراند للدخول",
                  fr: "Entrez le nom d'utilisateur et le mot de passe de la marque",
                  es: "Ingrese el usuario y contraseña de la marca para acceder"
                })}
              </p>
            </div>
            <form onSubmit={handleVerifyBrandAuth} className="p-6 space-y-4 text-xs">
              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-start gap-2 text-[11px]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">
                  {L({ en: "Username", ar: "اسم المستخدم (Username)", fr: "Nom d'utilisateur", es: "Usuario" })}
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder={L({ en: "Username", ar: "اسم المستخدم", fr: "Nom d'utilisateur", es: "Usuario" })}
                  value={authUsername}
                  onChange={e => setAuthUsername(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:border-indigo-600 focus:outline-hidden"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">
                  {L({ en: "Password", ar: "كلمة المرور (Password)", fr: "Mot de passe", es: "Contraseña" })}
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:border-indigo-600 focus:outline-hidden"
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                <span className="font-bold text-slate-700">
                  {L({ en: "General Manager Note:", ar: "ملاحظة للمدير العام:", fr: "Note Directeur Général :", es: "Nota Gerente General:" })}
                </span>{" "}
                {L({
                  en: "Authorized General Managers can sign in using their administrator account credentials.",
                  ar: "يمكن للمدير العام تسجيل الدخول باستخدام بيانات حساب الإدارة المصرح له.",
                  fr: "Les Directeurs Généraux autorisés peuvent se connecter avec leurs identifiants administrateur.",
                  es: "Los Gerentes Generales autorizados pueden iniciar sesión con sus credenciales de administrador."
                })}
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAuthenticatingBrand(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Unlock className="w-4 h-4" />
                  <span>{L({ en: "Unlock System", ar: "دخول للنظام", fr: "Accéder au système", es: "Ingresar al sistema" })}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SUBMIT MONTHLY REPORT */}
      {showSubmitReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs" dir={dir}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-start">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  {L({ en: "Submit Monthly Report to General Manager", ar: "رفع التقرير الشهري للمدير العام", fr: "Soumettre le rapport mensuel au DG", es: "Enviar informe mensual al Gerente General" })}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {L({
                    en: `Approve and post ${currentBrand} monthly profits.`,
                    ar: `اعتماد أرباح ${currentBrand} الشهرية وترحيلها.`,
                    fr: `Approuver et reporter les bénéfices mensuels de ${currentBrand}.`,
                    es: `Aprobar y contabilizar las ganancias mensuales de ${currentBrand}.`
                  })}
                </p>
              </div>
              <button type="button" onClick={() => setShowSubmitReportModal(false)} className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSubmitMonthlyReport} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Month", ar: "الشهر (Month)", fr: "Mois", es: "Mes" })}
                </label>
                <input
                  type="month"
                  required
                  value={reportMonth}
                  onChange={e => setReportMonth(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Submitted By", ar: "مقدم التقرير", fr: "Soumis par", es: "Enviado por" })}
                </label>
                <input
                  type="text"
                  required
                  value={reportSubmitter}
                  onChange={e => setReportSubmitter(e.target.value)}
                  placeholder={L({
                    en: `e.g. ${currentBrand} Branch Manager`,
                    ar: `مثال: مدير فرع ${currentBrand}`,
                    fr: `ex. Directeur ${currentBrand}`,
                    es: `ej. Gerente de sucursal ${currentBrand}`
                  })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Notes for Management", ar: "ملاحظات توضيحية للإدارة", fr: "Notes pour la direction", es: "Notas para la gerencia" })}
                </label>
                <textarea
                  rows={3}
                  value={reportNotes}
                  onChange={e => setReportNotes(e.target.value)}
                  placeholder={L({
                    en: "Details about this month's sales...",
                    ar: "تفاصيل حول مبيعات هذا الشهر...",
                    fr: "Détails sur les ventes de ce mois...",
                    es: "Detalles sobre las ventas de este mes..."
                  })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSubmitReportModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>{L({ en: "Submit for Approval", ar: "إرسال للاعتماد", fr: "Envoyer pour approbation", es: "Enviar para aprobación" })}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD TRANSACTION */}
      {showAddTxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs" dir={dir}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-start">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  {L({
                    en: `Add Private Transaction for ${currentBrand}`,
                    ar: `إضافة معاملة مالية خاصة بـ ${currentBrand}`,
                    fr: `Ajouter une transaction pour ${currentBrand}`,
                    es: `Agregar transacción de ${currentBrand}`
                  })}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {L({
                    en: "Internal transaction isolated to this brand's ledger.",
                    ar: "معاملة داخلية منفصلة بحساب البراند.",
                    fr: "Transaction interne isolée au registre de cette marque.",
                    es: "Transacción interna aislada en el libro de la marca."
                  })}
                </p>
              </div>
              <button type="button" onClick={() => setShowAddTxModal(false)} className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleAddBrandInternalTx} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTxType("Income");
                    setTxCategory(incomeCategories[0] || "Sales");
                  }}
                  className={`py-2 rounded-xl font-bold cursor-pointer transition-colors ${txType === "Income" ? "bg-emerald-600 text-white shadow-xs" : "bg-slate-100 text-slate-600"}`}
                >
                  {L({ en: "Income (+)", ar: "إيراد (+)", fr: "Revenu (+)", es: "Ingreso (+)" })}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTxType("Expense");
                    setTxCategory(expenseCategories[0] || "Other");
                  }}
                  className={`py-2 rounded-xl font-bold cursor-pointer transition-colors ${txType === "Expense" ? "bg-rose-600 text-white shadow-xs" : "bg-slate-100 text-slate-600"}`}
                >
                  {L({ en: "Expense (-)", ar: "مصروف (-)", fr: "Dépense (-)", es: "Gasto (-)" })}
                </button>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Amount (EGP)", ar: "المبلغ (EGP)", fr: "Montant (EGP)", es: "Monto (EGP)" })}
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={txAmount}
                  onChange={e => setTxAmount(e.target.value)}
                  placeholder="5000"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Category", ar: "الفئة", fr: "Catégorie", es: "Categoría" })}
                  </label>
                  <select
                    value={txCategory}
                    onChange={e => setTxCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold"
                  >
                    {(txType === "Income" ? incomeCategories : expenseCategories).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Payment Method", ar: "طريقة الدفع", fr: "Mode de paiement", es: "Método de pago" })}
                  </label>
                  <select
                    value={txPaymentMethod}
                    onChange={e => setTxPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold"
                  >
                    <option value="Cash">{translatePaymentMethod("Cash", language)}</option>
                    <option value="Bank">{translatePaymentMethod("Bank", language)}</option>
                    <option value="Instapay">{translatePaymentMethod("Instapay", language)}</option>
                    <option value="Wallet">{translatePaymentMethod("Wallet", language)}</option>
                    <option value="Visa">{translatePaymentMethod("Visa", language)}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Description", ar: "الوصف", fr: "Description", es: "Descripción" })}
                </label>
                <input
                  type="text"
                  value={txDesc}
                  onChange={e => setTxDesc(e.target.value)}
                  placeholder={L({ en: "Transaction description...", ar: "وصف المعاملة...", fr: "Description de la transaction...", es: "Descripción de la transacción..." })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddTxModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold cursor-pointer shadow-md"
                >
                  {L({ en: "Save Transaction", ar: "حفظ المعاملة", fr: "Enregistrer", es: "Guardar transacción" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD CUSTOMER */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in" dir={dir}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto text-start">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  {L({
                    en: `Add New Customer or Lead for ${currentBrand}`,
                    ar: `إضافة عميل أو ليد جديد لـ ${currentBrand}`,
                    fr: `Ajouter un client ou prospect pour ${currentBrand}`,
                    es: `Agregar cliente o prospecto para ${currentBrand}`
                  })}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {L({
                    en: "Record client details for communication and follow-up.",
                    ar: "سجل بيانات العميل للتواصل والمتابعة.",
                    fr: "Enregistrez les coordonnées du client pour le suivi.",
                    es: "Registre los datos del cliente para contacto y seguimiento."
                  })}
                </p>
              </div>
              <button 
                type="button" 
                onClick={() => setShowAddCustomerModal(false)} 
                className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveCustomer} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Full Name *", ar: "الاسم بالكامل *", fr: "Nom complet *", es: "Nombre completo *" })}
                </label>
                <input
                  type="text"
                  required
                  placeholder={L({ en: "Customer name", ar: "اسم العميل", fr: "Nom du client", es: "Nombre del cliente" })}
                  value={custName}
                  onChange={e => setCustName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold focus:border-indigo-600 focus:outline-hidden"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Phone Number *", ar: "رقم الهاتف *", fr: "Téléphone *", es: "Teléfono *" })}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+201..."
                    value={custPhone}
                    onChange={e => setCustPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "WhatsApp Number", ar: "رقم الواتساب", fr: "Numéro WhatsApp", es: "Número de WhatsApp" })}
                  </label>
                  <input
                    type="text"
                    placeholder={L({ en: "WhatsApp", ar: "واتساب", fr: "WhatsApp", es: "WhatsApp" })}
                    value={custWhatsapp}
                    onChange={e => setCustWhatsapp(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Address / Area", ar: "العنوان أو المنطقة", fr: "Adresse / Quartier", es: "Dirección / Zona" })}
                </label>
                <input
                  type="text"
                  placeholder={L({ en: "Area...", ar: "المنطقة...", fr: "Quartier...", es: "Zona..." })}
                  value={custAddress}
                  onChange={e => setCustAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-hidden"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Age", ar: "السن", fr: "Âge", es: "Edad" })}
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    placeholder="28"
                    value={custAge}
                    onChange={e => setCustAge(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Gender", ar: "النوع", fr: "Genre", es: "Género" })}
                  </label>
                  <select
                    value={custGender}
                    onChange={e => setCustGender(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-indigo-600 focus:outline-hidden"
                  >
                    <option value="ذكر">{translateGender("ذكر", language)}</option>
                    <option value="أنثى">{translateGender("أنثى", language)}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Sales Status *", ar: "الحالة البيعية *", fr: "Statut commercial *", es: "Estado comercial *" })}
                  </label>
                  <select
                    value={custStatus}
                    onChange={e => setCustStatus(e.target.value as BrandCustomerLeadStatus)}
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-indigo-600 focus:outline-hidden"
                  >
                    <option value="مهتم">{L({ en: "Interested", ar: "مهتم", fr: "Intéressé", es: "Interesado" })}</option>
                    <option value="سيشترك">{L({ en: "Will Subscribe", ar: "سيشترك", fr: "Va s'abonner", es: "Se suscribirá" })}</option>
                    <option value="مشترك بالفعل">{L({ en: "Subscribed", ar: "مشترك بالفعل", fr: "Déjà abonné", es: "Ya suscrito" })}</option>
                    <option value="يحتاج متابعة">{L({ en: "Needs Follow-up", ar: "يحتاج متابعة", fr: "À relancer", es: "Requiere seguimiento" })}</option>
                    <option value="غير مهتم">{L({ en: "Not Interested", ar: "غير مهتم", fr: "Pas intéressé", es: "No interesado" })}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Notes", ar: "ملاحظات", fr: "Notes", es: "Notas" })}
                </label>
                <textarea
                  rows={2.5}
                  placeholder={L({ en: "Follow-up notes...", ar: "ملاحظات المتابعة...", fr: "Notes de suivi...", es: "Notas de seguimiento..." })}
                  value={custNotes}
                  onChange={e => setCustNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-hidden"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCustomerModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer transition-colors"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold cursor-pointer shadow-md flex items-center gap-1.5 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{L({ en: "Save Customer", ar: "حفظ العميل", fr: "Enregistrer le client", es: "Guardar cliente" })}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD PLAYFIT BRANCH */}
      {showAddBranchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in" dir={dir}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-start">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {L({ en: "Add New PlayFit Club Branch", ar: "إضافة فرع جديد لنادي بلاي فيت", fr: "Ajouter une succursale PlayFit", es: "Agregar nueva sucursal de PlayFit" })}
                </h3>
              </div>
              <button type="button" onClick={() => setShowAddBranchModal(false)} className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleAddBranch} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Branch Name *", ar: "اسم الفرع *", fr: "Nom de la succursale *", es: "Nombre de sucursal *" })}
                </label>
                <input
                  type="text"
                  required
                  value={branchName}
                  onChange={e => setBranchName(e.target.value)}
                  placeholder={L({ en: "e.g. Maadi Branch / New Cairo", ar: "مثال: فرع المعادي / فرع التجمع", fr: "ex. Succursale Maadi", es: "ej. Sucursal Maadi" })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold focus:border-emerald-600 focus:outline-hidden"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "City", ar: "المدينة", fr: "Ville", es: "Ciudad" })}
                  </label>
                  <input
                    type="text"
                    required
                    value={branchCity}
                    onChange={e => setBranchCity(e.target.value)}
                    placeholder={L({ en: "Cairo", ar: "القاهرة", fr: "Le Caire", es: "El Cairo" })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Branch Phone", ar: "هاتف الفرع", fr: "Téléphone", es: "Teléfono" })}
                  </label>
                  <input
                    type="text"
                    value={branchPhone}
                    onChange={e => setBranchPhone(e.target.value)}
                    placeholder="+201..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Branch Manager", ar: "مدير الفرع", fr: "Directeur de succursale", es: "Gerente de sucursal" })}
                </label>
                <input
                  type="text"
                  value={branchManager}
                  onChange={e => setBranchManager(e.target.value)}
                  placeholder={L({ en: "Coach Sherif", ar: "كابتن شريف", fr: "Coach Sherif", es: "Entrenador Sherif" })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold focus:border-emerald-600 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Detailed Address", ar: "العنوان التفصيلي", fr: "Adresse détaillée", es: "Dirección detallada" })}
                </label>
                <input
                  type="text"
                  value={branchAddress}
                  onChange={e => setBranchAddress(e.target.value)}
                  placeholder={L({ en: "9th St., Maadi", ar: "شارع 9، المعادي", fr: "Rue 9, Maadi", es: "Calle 9, Maadi" })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddBranchModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{L({ en: "Save Branch", ar: "حفظ الفرع", fr: "Enregistrer", es: "Guardar sucursal" })}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD PLAYFIT SUBSCRIBER */}
      {showAddSubModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in" dir={dir}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto text-start">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {L({ en: "Register New PlayFit Player / Subscriber", ar: "تسجيل لاعب / مشترك جديد بنادي بلاي فيت", fr: "Inscrire un nouvel abonné PlayFit", es: "Registrar nuevo jugador / suscriptor PlayFit" })}
                </h3>
              </div>
              <button type="button" onClick={() => setShowAddSubModal(false)} className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleAddSubscriber} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Player Name *", ar: "اسم اللاعب *", fr: "Nom du joueur *", es: "Nombre del jugador *" })}
                  </label>
                  <input
                    type="text"
                    required
                    value={subName}
                    onChange={e => setSubName(e.target.value)}
                    placeholder={L({ en: "Ahmed Mohamed", ar: "أحمد محمد", fr: "Ahmed Mohamed", es: "Ahmed Mohamed" })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Branch *", ar: "الفرع *", fr: "Succursale *", es: "Sucursal *" })}
                  </label>
                  <select
                    value={subBranchId || (selectedBranchId !== "all" ? selectedBranchId : playfitBranches[0]?.id)}
                    onChange={e => setSubBranchId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-emerald-600 focus:outline-hidden"
                  >
                    {playfitBranches.map(br => (
                      <option key={br.id} value={br.id}>
                        {L({ en: `Branch: ${br.name}`, ar: `فرع ${br.name}`, fr: `Succursale ${br.name}`, es: `Sucursal ${br.name}` })}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Phone Number *", ar: "رقم الهاتف *", fr: "Téléphone *", es: "Teléfono *" })}
                  </label>
                  <input
                    type="text"
                    required
                    value={subPhone}
                    onChange={e => setSubPhone(e.target.value)}
                    placeholder="+201..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "WhatsApp Number", ar: "رقم الواتساب", fr: "Numéro WhatsApp", es: "Número de WhatsApp" })}
                  </label>
                  <input
                    type="text"
                    value={subWhatsapp}
                    onChange={e => setSubWhatsapp(e.target.value)}
                    placeholder={L({ en: "WhatsApp", ar: "واتساب", fr: "WhatsApp", es: "WhatsApp" })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Sport / Activity", ar: "الرياضة / النشاط", fr: "Sport / Activité", es: "Deporte / Actividad" })}
                  </label>
                  <select
                    value={subSport}
                    onChange={e => setSubSport(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-emerald-600 focus:outline-hidden"
                  >
                    <option value="Gym & Fitness">{L({ en: "Gym & Fitness", ar: "Gym & Fitness (جيم ولياقة)", fr: "Gym & Fitness", es: "Gimnasio y Fitness" })}</option>
                    <option value="CrossFit & Fitness">{L({ en: "CrossFit & Fitness", ar: "CrossFit & Fitness (كروس فيت)", fr: "CrossFit & Fitness", es: "CrossFit y Fitness" })}</option>
                    <option value="Personal Training (PT)">{L({ en: "Personal Training (PT)", ar: "Personal Training (تدريب خاص PT)", fr: "Coaching Personnel (PT)", es: "Entrenamiento Personal (PT)" })}</option>
                    <option value="Kickboxing & Martial Arts">{L({ en: "Kickboxing & Martial Arts", ar: "Kickboxing (فنون قتالية)", fr: "Kickboxing & Arts Martiaux", es: "Kickboxing y Artes Marciales" })}</option>
                    <option value="Yoga & Pilates">{L({ en: "Yoga & Pilates", ar: "Yoga & Pilates (يوغا وبيلاتس)", fr: "Yoga & Pilates", es: "Yoga y Pilates" })}</option>
                    <option value="Swimming">{L({ en: "Swimming", ar: "Swimming (سباحة)", fr: "Natation", es: "Natación" })}</option>
                    <option value="Padel Tennis">{L({ en: "Padel Tennis", ar: "Padel Tennis (تنس بادل)", fr: "Padel Tennis", es: "Pádel Tenis" })}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Plan Type", ar: "نوع الباقة", fr: "Type de forfait", es: "Tipo de plan" })}
                  </label>
                  <select
                    value={subPlan}
                    onChange={e => setSubPlan(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-emerald-600 focus:outline-hidden"
                  >
                    <option value="اشتراك شهري مرن (1 شهر)">{L({ en: "Flexible Monthly (1 Month)", ar: "اشتراك شهري مرن (1 شهر)", fr: "Mensuel flexible (1 mois)", es: "Mensual flexible (1 mes)" })}</option>
                    <option value="اشتراك 3 شهور">{L({ en: "3-Month Plan", ar: "اشتراك 3 شهور", fr: "Forfait 3 mois", es: "Plan 3 meses" })}</option>
                    <option value="اشتراك 6 شهور">{L({ en: "6-Month Plan", ar: "اشتراك 6 شهور", fr: "Forfait 6 mois", es: "Plan 6 meses" })}</option>
                    <option value="عضوية سنوية VIP (12 شهر)">{L({ en: "Annual VIP Membership (12 Months)", ar: "عضوية سنوية VIP (12 شهر)", fr: "Adhésion annuelle VIP (12 mois)", es: "Membresía anual VIP (12 meses)" })}</option>
                    <option value="باقة 12 حصة PT خاصة">{L({ en: "12 Private PT Sessions Pack", ar: "باقة 12 حصة PT خاصة", fr: "Pack 12 séances PT privées", es: "Paquete 12 sesiones PT privadas" })}</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Fee (EGP)", ar: "قيمة الاشتراك (EGP)", fr: "Tarif (EGP)", es: "Tarifa (EGP)" })}
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={subFee}
                    onChange={e => setSubFee(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Paid Now (EGP)", ar: "المسدد الآن (EGP)", fr: "Payé maintenant (EGP)", es: "Pagado ahora (EGP)" })}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={subPaid}
                    onChange={e => setSubPaid(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}
                  </label>
                  <select
                    value={subStatus}
                    onChange={e => setSubStatus(e.target.value as PlayFitSubscriberStatus)}
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-emerald-600 focus:outline-hidden"
                  >
                    <option value="نشط">{translateSubscriberStatus("نشط", language)}</option>
                    <option value="مجمد">{translateSubscriberStatus("مجمد", language)}</option>
                    <option value="منتهي الصلاحية">{translateSubscriberStatus("منتهي الصلاحية", language)}</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddSubModal(false)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{L({ en: "Confirm Registration", ar: "تأكيد التسجيل", fr: "Confirmer l'inscription", es: "Confirmar registro" })}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RECORD PAYMENT */}
      {recordingPaymentSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in" dir={dir}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-start">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {L({
                    en: `Record Installment Payment (${recordingPaymentSub.name})`,
                    ar: `تسجيل دفعة سداد قسط (${recordingPaymentSub.name})`,
                    fr: `Enregistrer un versement (${recordingPaymentSub.name})`,
                    es: `Registrar pago de cuota (${recordingPaymentSub.name})`
                  })}
                </h3>
              </div>
              <button type="button" onClick={() => setRecordingPaymentSub(null)} className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer">✕</button>
            </div>
            <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-100 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600">{L({ en: "Branch:", ar: "فرع الاشتراك:", fr: "Succursale :", es: "Sucursal:" })}</span>
                <span className="font-bold text-slate-900">{recordingPaymentSub.branchName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">{L({ en: "Total Subscription Fee:", ar: "قيمة الاشتراك الإجمالية:", fr: "Tarif total :", es: "Tarifa total:" })}</span>
                <span className="font-mono font-bold text-slate-900">{formatCurrency(recordingPaymentSub.fee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">{L({ en: "Previously Paid:", ar: "المسدد سابقاً:", fr: "Déjà payé :", es: "Pagado previamente:" })}</span>
                <span className="font-mono font-bold text-emerald-700">{formatCurrency(recordingPaymentSub.paidAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-emerald-200/60 pt-1">
                <span className="font-bold text-slate-800">{L({ en: "Remaining Due:", ar: "المتبقي المطلوب:", fr: "Reste dû :", es: "Saldo pendiente:" })}</span>
                <span className="font-mono font-black text-amber-700">{formatCurrency(recordingPaymentSub.remainingAmount || 0)}</span>
              </div>
            </div>
            <form onSubmit={handleRecordPayment} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Amount Paid Now (EGP) *", ar: "المبلغ المدفوع الآن (EGP) *", fr: "Montant payé maintenant (EGP) *", es: "Monto pagado ahora (EGP) *" })}
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={payAmount}
                  onChange={e => setPayAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold text-sm focus:border-emerald-600 focus:outline-hidden"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Payment Date", ar: "تاريخ الدفعة", fr: "Date de paiement", es: "Fecha de pago" })}
                  </label>
                  <input
                    type="date"
                    required
                    value={payDate}
                    onChange={e => setPayDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Payment Method", ar: "طريقة الدفع", fr: "Mode de paiement", es: "Método de pago" })}
                  </label>
                  <select
                    value={payMethod}
                    onChange={e => setPayMethod(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white"
                  >
                    <option value="Visa">{translatePaymentMethod("Visa", language)}</option>
                    <option value="Instapay">{translatePaymentMethod("Instapay", language)}</option>
                    <option value="Cash">{translatePaymentMethod("Cash", language)}</option>
                    <option value="Vodafone Cash">{L({ en: "Vodafone Cash", ar: "فودافون كاش (Vodafone Cash)", fr: "Vodafone Cash", es: "Vodafone Cash" })}</option>
                    <option value="Bank">{translatePaymentMethod("Bank", language)}</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRecordingPaymentSub(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{L({ en: "Confirm Payment", ar: "تأكيد السداد", fr: "Confirmer le paiement", es: "Confirmar pago" })}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VIEW SUBSCRIBER CARD */}
      {viewingSubDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in" dir={dir}>
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto text-start">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {L({ en: "Player Card & Subscription Record", ar: "بطاقة اللاعب وسجل الاشتراكات", fr: "Carte joueur et historique d'abonnement", es: "Tarjeta del jugador e historial de suscripción" })}
                </h3>
              </div>
              <button type="button" onClick={() => setViewingSubDetails(null)} className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer">✕</button>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-start gap-4">
              <img
                src={viewingSubDetails.photoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
                alt={viewingSubDetails.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-emerald-500 shadow-sm shrink-0"
              />
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-black text-slate-900">{viewingSubDetails.name}</h4>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    viewingSubDetails.status === "نشط" ? "bg-emerald-100 text-emerald-800" : viewingSubDetails.status === "مجمد" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"
                  }`}>
                    {translateSubscriberStatus(viewingSubDetails.status, language)}
                  </span>
                </div>
                <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                  <span>{L({ en: "Branch:", ar: "فرع:", fr: "Succursale :", es: "Sucursal:" })} {viewingSubDetails.branchName}</span>
                  <span>•</span>
                  <span>{L({ en: "Sport:", ar: "الرياضة:", fr: "Sport :", es: "Deporte:" })} {viewingSubDetails.sport}</span>
                  <span>•</span>
                  <span className="font-mono">{L({ en: "Phone:", ar: "هاتف:", fr: "Tél. :", es: "Tel.:" })} {viewingSubDetails.phone}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 block">
                  {L({ en: "Total Fee", ar: "إجمالي الاشتراك", fr: "Tarif total", es: "Tarifa total" })}
                </span>
                <span className="text-sm font-black text-slate-900 font-mono">{formatCurrency(viewingSubDetails.fee)}</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-700 block">
                  {L({ en: "Paid", ar: "المسدد", fr: "Payé", es: "Pagado" })}
                </span>
                <span className="text-sm font-black text-emerald-700 font-mono">{formatCurrency(viewingSubDetails.paidAmount)}</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-[10px] font-bold text-amber-700 block">
                  {L({ en: "Remaining", ar: "المتبقي", fr: "Restant", es: "Restante" })}
                </span>
                <span className="text-sm font-black text-amber-700 font-mono">{formatCurrency(viewingSubDetails.remainingAmount || 0)}</span>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setViewingSubDetails(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
              >
                {L({ en: "Close", ar: "إغلاق", fr: "Fermer", es: "Cerrar" })}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD SALES DEAL */}
      {showAddDealModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in" dir={dir}>
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto text-start">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">
                    {L({
                      en: `Open New Contract / Corporate Deal • ${currentBrand}`,
                      ar: `فتح صفقة تعاقد أو شركة جديدة • ${currentBrand}`,
                      fr: `Nouveau contrat / accord entreprise • ${currentBrand}`,
                      es: `Nuevo contrato / acuerdo corporativo • ${currentBrand}`
                    })}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {L({
                      en: "Record contract terms to link with accounting and the beneficiary branch",
                      ar: "سجل بيانات التعاقد والشروط لربطه بالحسابات والفرع المستفيد",
                      fr: "Enregistrez les termes pour lier le contrat à la comptabilité et à la succursale",
                      es: "Registre los términos del contrato para vincularlo con contabilidad y sucursal"
                    })}
                  </p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setShowAddDealModal(false)} 
                className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveDeal} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Client / Company Name */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Company or Corporate Client Name *", ar: "اسم الشركة أو العميل المؤسسي *", fr: "Nom de l'entreprise ou du client *", es: "Nombre de la empresa o cliente *" })}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={L({
                      en: "e.g. Vodafone Egypt / Banque Misr / Champions Academy",
                      ar: "مثال: شركة فودافون مصر / بنك مصر / أكاديمية الأبطال",
                      fr: "ex. Vodafone / Banque Misr / Académie des Champions",
                      es: "ej. Vodafone / Banque Misr / Academia de Campeones"
                    })}
                    value={dealClient}
                    onChange={e => setDealClient(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>

                {/* Contact Person */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Contact Person & Title", ar: "اسم الشخص المسؤول وصفته", fr: "Personne de contact et fonction", es: "Persona de contacto y cargo" })}
                  </label>
                  <input
                    type="text"
                    placeholder={L({
                      en: "e.g. Mohamed Tarek - HR Director",
                      ar: "مثال: أ. محمد طارق - مدير الموارد البشرية",
                      fr: "ex. Mohamed Tarek - Directeur RH",
                      es: "ej. Mohamed Tarek - Director de RR.HH."
                    })}
                    value={dealContactPerson}
                    onChange={e => setDealContactPerson(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Phone Number *", ar: "رقم الهاتف والتواصل *", fr: "Numéro de téléphone *", es: "Número de teléfono *" })}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="01000000000"
                    value={dealPhone}
                    onChange={e => setDealPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Email (Optional)", ar: "البريد الإلكتروني (اختياري)", fr: "E-mail (facultatif)", es: "Correo electrónico (opcional)" })}
                  </label>
                  <input
                    type="email"
                    placeholder="corporate@company.com"
                    value={dealEmail}
                    onChange={e => setDealEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>

                {/* Deal Title */}
                <div className="md:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Deal Title & Subject *", ar: "عنوان وموضوع الصفقة *", fr: "Titre et objet de l'accord *", es: "Título y asunto del acuerdo *" })}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={L({
                      en: "e.g. Annual corporate membership (50 staff) with court booking",
                      ar: "مثال: اشتراك سنوي لموظفي الشركة (50 موظف) مع حجز ملاعب",
                      fr: "ex. Abonnement annuel entreprise (50 employés) avec terrains",
                      es: "ej. Membresía anual corporativa (50 empleados) con canchas"
                    })}
                    value={dealTitle}
                    onChange={e => setDealTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>

                {/* Deal Type */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Deal Type", ar: "نوع الصفقة", fr: "Type d'accord", es: "Tipo de acuerdo" })}
                  </label>
                  <select
                    value={dealType}
                    onChange={e => setDealType(e.target.value as SalesDealType)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-indigo-600 focus:outline-hidden"
                  >
                    <option value="Corporate Membership">{L({ en: "Corporate Membership", ar: "اشتراك شركات ومجموعات (Corporate Membership)", fr: "Adhésion entreprise", es: "Membresía corporativa" })}</option>
                    <option value="VIP Private Coaching">{L({ en: "VIP Private Coaching", ar: "باقة تدريب خاص VIP", fr: "Coaching privé VIP", es: "Entrenamiento privado VIP" })}</option>
                    <option value="Academy Season Sponsorship">{L({ en: "Academy Season Sponsorship", ar: "رعاية موسم أكاديمية", fr: "Sponsoring saison académie", es: "Patrocinio de temporada" })}</option>
                    <option value="Facilities & Court Rental">{L({ en: "Facilities & Court Rental", ar: "تأجير ملاعب وصالات", fr: "Location de terrains et salles", es: "Alquiler de canchas e instalaciones" })}</option>
                    <option value="Events & Tournaments">{L({ en: "Events & Tournaments", ar: "تنظيم بطولات وفعاليات", fr: "Événements & Tournois", es: "Eventos y torneos" })}</option>
                    <option value="Nutrition & Store Deal">{L({ en: "Nutrition & Store Deal", ar: "توريدات ومكملات رياضية", fr: "Nutrition & Boutique", es: "Suministro de nutrición y tienda" })}</option>
                    <option value="Other">{L({ en: "Other", ar: "صفقة أخرى", fr: "Autre", es: "Otro" })}</option>
                  </select>
                </div>

                {/* Beneficiary Branch */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{L({ en: "Beneficiary Branch", ar: "الفرع المستفيد من التعاقد", fr: "Succursale bénéficiaire", es: "Sucursal beneficiaria" })}</span>
                  </label>
                  <select
                    value={dealBranchId}
                    onChange={e => setDealBranchId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-indigo-600 focus:outline-hidden"
                  >
                    <option value="general">🏢 {L({ en: "Headquarters (All Branches)", ar: "المقر العام (عام لكافة الفروع)", fr: "Siège (toutes succursales)", es: "Sede central (todas las sucursales)" })}</option>
                    {playfitBranches.map(br => (
                      <option key={br.id} value={br.id}>
                        📍 {L({ en: `Branch: ${br.name} (${br.city})`, ar: `فرع: ${br.name} (${br.city})`, fr: `Succursale : ${br.name} (${br.city})`, es: `Sucursal: ${br.name} (${br.city})` })}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Total Deal Value */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Total Deal Value (EGP) *", ar: "إجمالي قيمة الصفقة (EGP) *", fr: "Valeur totale (EGP) *", es: "Valor total del acuerdo (EGP) *" })}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    placeholder="50000"
                    value={dealValue}
                    onChange={e => setDealValue(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold text-sm focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>

                {/* Down payment */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Down Payment / Collected Now (EGP)", ar: "الدفعة المقدمة / المسدد الآن (EGP)", fr: "Acompte / Encaissé (EGP)", es: "Anticipo / Pagado ahora (EGP)" })}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="15000"
                    value={dealDownPayment}
                    onChange={e => setDealDownPayment(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold text-sm focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>

                {/* Members count */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Included Members / Players Count", ar: "عدد المشتركين أو اللاعبين المشمولين", fr: "Nombre de membres / joueurs inclus", es: "Cantidad de miembros / jugadores" })}
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="30"
                    value={dealMembersCount}
                    onChange={e => setDealMembersCount(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Payment Method", ar: "طريقة السداد", fr: "Mode de paiement", es: "Método de pago" })}
                  </label>
                  <select
                    value={dealPaymentMethod}
                    onChange={e => setDealPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-indigo-600 focus:outline-hidden"
                  >
                    <option value="Bank">{translatePaymentMethod("Bank", language)}</option>
                    <option value="Instapay">{translatePaymentMethod("Instapay", language)}</option>
                    <option value="Cash">{translatePaymentMethod("Cash", language)}</option>
                    <option value="Visa">{translatePaymentMethod("Visa", language)}</option>
                    <option value="Wallet">{translatePaymentMethod("Wallet", language)}</option>
                  </select>
                </div>

                {/* Pipeline Stage */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Current Pipeline Stage", ar: "المرحلة البيعية الحالية", fr: "Étape actuelle", es: "Etapa actual" })}
                  </label>
                  <select
                    value={dealStage}
                    onChange={e => setDealStage(e.target.value as SalesDealStage)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white focus:border-indigo-600 focus:outline-hidden"
                  >
                    <option value="New Lead">{L({ en: "New Lead", ar: "ليد جديد (New Lead)", fr: "Nouveau prospect", es: "Nuevo prospecto" })}</option>
                    <option value="Contacted">{L({ en: "Contacted", ar: "تم التواصل (Contacted)", fr: "Contacté", es: "Contactado" })}</option>
                    <option value="Proposal Sent">{L({ en: "Proposal Sent", ar: "عرض سعر (Proposal Sent)", fr: "Devis envoyé", es: "Propuesta enviada" })}</option>
                    <option value="Negotiation">{L({ en: "Negotiation", ar: "تفاوض (Negotiation)", fr: "Négociation", es: "Negociación" })}</option>
                    <option value="Closed Won">{L({ en: "Closed Won ✅", ar: "صفقة ناجحة ومربحة ✅", fr: "Gagné ✅", es: "Cerrado ganado ✅" })}</option>
                    <option value="Closed Lost">{L({ en: "Closed Lost ❌", ar: "مرفوضة / ملغاة ❌", fr: "Perdu ❌", es: "Cerrado perdido ❌" })}</option>
                  </select>
                </div>

                {/* Assigned Sales Rep */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Sales Representative", ar: "مسؤول المبيعات", fr: "Responsable commercial", es: "Representante de ventas" })}
                  </label>
                  <input
                    type="text"
                    placeholder={L({ en: "Staff or Coach name", ar: "اسم الموظف أو الكابتن", fr: "Nom du responsable", es: "Nombre del responsable" })}
                    value={dealRep}
                    onChange={e => setDealRep(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Notes & Contract Terms", ar: "ملاحظات وشروط التعاقد", fr: "Notes et conditions du contrat", es: "Notas y términos del contrato" })}
                </label>
                <textarea
                  rows={2.5}
                  placeholder={L({
                    en: "Notes about payment dates, contract clauses, special conditions...",
                    ar: "ملاحظات حول مواعيد السداد، بنود العقد، الشروط الخاصة...",
                    fr: "Notes sur les échéances, clauses, conditions particulières...",
                    es: "Notas sobre fechas de pago, cláusulas, condiciones especiales..."
                  })}
                  value={dealNotes}
                  onChange={e => setDealNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-hidden"
                />
              </div>

              {/* Financial Auto-Post Integration Notice */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="deal-auto-post"
                  checked={dealAutoPost}
                  onChange={e => setDealAutoPost(e.target.checked)}
                  className="mt-1 w-4 h-4 text-emerald-600 rounded-sm focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="deal-auto-post" className="text-xs text-emerald-950 font-semibold cursor-pointer">
                  <span className="font-bold block text-emerald-900">
                    {L({ en: "Auto-sync with Financial Dashboard:", ar: "الربط المالي التلقائي مع الداش بورد:", fr: "Synchronisation automatique avec la finance :", es: "Sincronización automática con finanzas:" })}
                  </span>
                  {L({
                    en: "Immediately post the collected amount or total value as income in the general ledger and update treasury & dashboard.",
                    ar: "ترحيل القيمة المحصلة أو إجمالي الصفقة فوراً كإيراد في الدفتر المالي العام وتحديث الخزينة والداش بورد.",
                    fr: "Enregistrer immédiatement le montant encaissé ou total comme revenu dans le grand livre et mettre à jour la trésorerie.",
                    es: "Registrar de inmediato el monto cobrado o valor total como ingreso en el libro mayor y actualizar la tesorería."
                  })}
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddDealModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black shadow-md cursor-pointer flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{L({ en: "Confirm & Save Deal", ar: "تأكيد وحفظ الصفقة", fr: "Confirmer et enregistrer", es: "Confirmar y guardar acuerdo" })}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT SALES DEAL */}
      {editingDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in" dir={dir}>
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto text-start">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {L({
                    en: `Edit Deal: ${editingDeal.dealTitle}`,
                    ar: `تعديل بيانات الصفقة: ${editingDeal.dealTitle}`,
                    fr: `Modifier l'accord : ${editingDeal.dealTitle}`,
                    es: `Editar acuerdo: ${editingDeal.dealTitle}`
                  })}
                </h3>
              </div>
              <button 
                type="button" 
                onClick={() => setEditingDeal(null)} 
                className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateDeal(editingDeal);
              }}
              className="space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Client / Company Name", ar: "اسم العميل / الشركة", fr: "Client / Entreprise", es: "Cliente / Empresa" })}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDeal.clientName}
                    onChange={e => setEditingDeal({ ...editingDeal, clientName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Contact Person", ar: "الشخص المسؤول", fr: "Personne de contact", es: "Persona de contacto" })}
                  </label>
                  <input
                    type="text"
                    value={editingDeal.clientContactPerson || ""}
                    onChange={e => setEditingDeal({ ...editingDeal, clientContactPerson: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Phone Number", ar: "رقم الهاتف", fr: "Téléphone", es: "Teléfono" })}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDeal.clientPhone}
                    onChange={e => setEditingDeal({ ...editingDeal, clientPhone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Beneficiary Branch", ar: "الفرع المستفيد", fr: "Succursale bénéficiaire", es: "Sucursal beneficiaria" })}
                  </label>
                  <select
                    value={editingDeal.branchId || "general"}
                    onChange={e => {
                      const br = playfitBranches.find(b => b.id === e.target.value);
                      setEditingDeal({ 
                        ...editingDeal, 
                        branchId: e.target.value, 
                        branchName: br ? br.name : "عام / المقر الرئيسي" 
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white"
                  >
                    <option value="general">🏢 {L({ en: "Headquarters (General)", ar: "المقر العام (عام)", fr: "Siège (Général)", es: "Sede central (General)" })}</option>
                    {playfitBranches.map(b => (
                      <option key={b.id} value={b.id}>📍 {L({ en: `Branch: ${b.name}`, ar: `فرع: ${b.name}`, fr: `Succursale : ${b.name}`, es: `Sucursal: ${b.name}` })}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Deal Title", ar: "عنوان الصفقة", fr: "Titre de l'accord", es: "Título del acuerdo" })}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDeal.dealTitle}
                    onChange={e => setEditingDeal({ ...editingDeal, dealTitle: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Total Value (EGP)", ar: "القيمة الإجمالية (EGP)", fr: "Valeur totale (EGP)", es: "Valor total (EGP)" })}
                  </label>
                  <input
                    type="number"
                    required
                    value={editingDeal.value}
                    onChange={e => setEditingDeal({ ...editingDeal, value: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Down Payment (EGP)", ar: "الدفعة المقدمة (EGP)", fr: "Acompte (EGP)", es: "Anticipo (EGP)" })}
                  </label>
                  <input
                    type="number"
                    value={editingDeal.downPayment || 0}
                    onChange={e => setEditingDeal({ ...editingDeal, downPayment: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Pipeline Stage", ar: "المرحلة البيعية", fr: "Étape du pipeline", es: "Etapa del embudo" })}
                  </label>
                  <select
                    value={editingDeal.stage}
                    onChange={e => setEditingDeal({ ...editingDeal, stage: e.target.value as SalesDealStage })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white"
                  >
                    <option value="New Lead">{L({ en: "New Lead", ar: "ليد جديد (New Lead)", fr: "Nouveau prospect", es: "Nuevo prospecto" })}</option>
                    <option value="Contacted">{L({ en: "Contacted", ar: "تم التواصل (Contacted)", fr: "Contacté", es: "Contactado" })}</option>
                    <option value="Proposal Sent">{L({ en: "Proposal Sent", ar: "عرض سعر (Proposal Sent)", fr: "Devis envoyé", es: "Propuesta enviada" })}</option>
                    <option value="Negotiation">{L({ en: "Negotiation", ar: "تفاوض (Negotiation)", fr: "Négociation", es: "Negociación" })}</option>
                    <option value="Closed Won">{L({ en: "Closed Won", ar: "صفقة ناجحة (Closed Won)", fr: "Gagné", es: "Cerrado ganado" })}</option>
                    <option value="Closed Lost">{L({ en: "Closed Lost", ar: "مرفوضة / ملغاة (Closed Lost)", fr: "Perdu", es: "Cerrado perdido" })}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {L({ en: "Sales Representative", ar: "مسؤول المبيعات", fr: "Responsable commercial", es: "Representante de ventas" })}
                  </label>
                  <input
                    type="text"
                    value={editingDeal.assignedRep || ""}
                    onChange={e => setEditingDeal({ ...editingDeal, assignedRep: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {L({ en: "Notes", ar: "ملاحظات", fr: "Notes", es: "Notas" })}
                </label>
                <textarea
                  rows={2}
                  value={editingDeal.notes || ""}
                  onChange={e => setEditingDeal({ ...editingDeal, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              {/* Conversion trigger button if not yet posted */}
              {!editingDeal.isConvertedToTransaction && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-emerald-900 font-bold">
                    {L({
                      en: "This deal has not been posted to the general ledger yet:",
                      ar: "لم يتم ترحيل هذه الصفقة بعد للدفتر المالي والداش بورد:",
                      fr: "Cet accord n'a pas encore été comptabilisé au grand livre :",
                      es: "Este acuerdo aún no se ha contabilizado en el libro mayor:"
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      handlePostDealToLedger(editingDeal);
                      setEditingDeal(null);
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>{L({ en: "Post to Treasury & Dashboard", ar: "ترحيل للخزينة والداش بورد", fr: "Comptabiliser", es: "Contabilizar" })}</span>
                  </button>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingDeal(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md cursor-pointer"
                >
                  {L({ en: "Save Changes", ar: "حفظ التعديلات", fr: "Enregistrer les modifications", es: "Guardar cambios" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
