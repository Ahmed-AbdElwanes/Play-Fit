import React, { useState, useEffect } from "react";
import { compressImageFile } from "../imageUtils";
import { 
  Users, 
  UserCheck, 
  FileSignature, 
  Receipt, 
  Repeat, 
  Package, 
  Plus, 
  Trash2, 
  ChevronRight, 
  AlertCircle,
  TrendingUp,
  DollarSign,
  Layers,
  Sparkles,
  Inbox,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CreditCard,
  Search,
  Briefcase,
  X,
  FileText,
  User,
  ExternalLink,
  MessageSquare,
  Check,
  Edit,
  Upload,
  Clock,
  LogOut,
  CheckCircle,
  Link2,
  Copy,
  Image as ImageIcon,
  ZoomIn
} from "lucide-react";
import { useLanguage, translatePaymentMethod } from "../i18n";

type EnterpriseTab = "CRM" | "HR" | "Contracts" | "Invoices" | "Subscriptions" | "Inventory";

// Interfaces
export interface Customer {
  id: string;
  name: string;
  brand: string;
  email: string;
  phone: string;
  contractVal: number;
  status: "Prospect" | "Active" | "Closed";
}

export interface Employee {
  id: string;
  name: string;
  brand: string;
  role: string;
  salary: number;
  status: "Active" | "On Leave";
  phone: string;
  whatsapp: string;
  email: string;
  paymentMethod: string;
  address: string;
  birthDate: string;
  nationalId: string;
  nationalIdPhotoFront?: string;
  nationalIdPhotoBack?: string;
  username?: string;
  password?: string;
  hourlyRate?: number;
}

export interface WorkSession {
  id: string;
  employeeId: string;
  employeeName: string;
  clockIn: string; // ISO string
  clockOut?: string; // ISO string
  totalHours?: number;
  notes?: string;
}

export interface Contract {
  id: string;
  clientName: string;
  title: string;
  value: number;
  startDate: string;
  endDate: string;
  status: "Active" | "Expired" | "Draft";
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  brand: string;
  clientName: string;
  amount: number;
  dueDate: string;
  status: "Paid" | "Unpaid" | "Overdue";
}

export interface Subscription {
  id: string;
  service: string;
  brand: string;
  cost: number;
  billingCycle: string;
  nextRenewal: string;
  status: "Active" | "Paused";
}

export interface InventoryItem {
  id: string;
  name: string;
  brand: string;
  stockLevel: number;
  threshold: number;
  unitPrice: number;
  sku?: string;
}

export interface EnterpriseViewProps {
  brands?: string[];
  customers?: Customer[];
  setCustomers?: React.Dispatch<React.SetStateAction<Customer[]>>;
  employees?: Employee[];
  setEmployees?: React.Dispatch<React.SetStateAction<Employee[]>>;
  contracts?: Contract[];
  setContracts?: React.Dispatch<React.SetStateAction<Contract[]>>;
  invoices?: Invoice[];
  setInvoices?: React.Dispatch<React.SetStateAction<Invoice[]>>;
  subscriptions?: Subscription[];
  setSubscriptions?: React.Dispatch<React.SetStateAction<Subscription[]>>;
  inventory?: InventoryItem[];
  setInventory?: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  workSessions?: WorkSession[];
  setWorkSessions?: React.Dispatch<React.SetStateAction<WorkSession[]>>;
}

export default function EnterpriseView(props: EnterpriseViewProps) {
  const { brands = [] } = props;
  const { language, L, dir, locale, formatNumber, formatCurrency } = useLanguage();
  const [activeSubTab, setActiveSubTab] = useState<EnterpriseTab>("HR"); // default to HR to show staff features

  // Dynamic list of Brands available (including Owner Personal Management)
  const systemBrands = brands && brands.length > 0 ? brands : [
    "Play Fit", 
    "Forward Egypt", 
    "Pizza El Zaeem", 
    "Lamsa", 
    "Sprint Arena", 
    "Movie Lounge", 
    "Time Store"
  ];
  const hrBrands = ["Direct Management", ...systemBrands];
  const getBrandLabel = (b: string) =>
    b === "Direct Management"
      ? L({ en: "Direct Management", ar: "الإدارة المباشرة", fr: "Gestion Directe", es: "Gestión Directa" })
      : b;

  // --- PERSISTENT STATES FROM LOCALSTORAGE or PROPS ---
  // CRM State
  const [localCustomers, setLocalCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem("pfbd_customers");
    return saved ? JSON.parse(saved) : [];
  });
  const customers = props.customers !== undefined ? props.customers : localCustomers;
  const setCustomers = props.setCustomers !== undefined ? props.setCustomers : setLocalCustomers;

  // Employees State
  const [localEmployees, setLocalEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem("pfbd_employees");
    return saved ? JSON.parse(saved) : [];
  });
  const employees = props.employees !== undefined ? props.employees : localEmployees;
  const setEmployees = props.setEmployees !== undefined ? props.setEmployees : setLocalEmployees;

  // Contracts State
  const [localContracts, setLocalContracts] = useState<Contract[]>(() => {
    const saved = localStorage.getItem("pfbd_contracts");
    return saved ? JSON.parse(saved) : [];
  });
  const contracts = props.contracts !== undefined ? props.contracts : localContracts;
  const setContracts = props.setContracts !== undefined ? props.setContracts : setLocalContracts;

  // Invoices State
  const [localInvoices, setLocalInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem("pfbd_invoices");
    return saved ? JSON.parse(saved) : [];
  });
  const invoices = props.invoices !== undefined ? props.invoices : localInvoices;
  const setInvoices = props.setInvoices !== undefined ? props.setInvoices : setLocalInvoices;

  // Subscriptions State
  const [localSubscriptions, setLocalSubscriptions] = useState<Subscription[]>(() => {
    const saved = localStorage.getItem("pfbd_subscriptions");
    return saved ? JSON.parse(saved) : [];
  });
  const subscriptions = props.subscriptions !== undefined ? props.subscriptions : localSubscriptions;
  const setSubscriptions = props.setSubscriptions !== undefined ? props.setSubscriptions : setLocalSubscriptions;

  // Inventory State
  const [localInventory, setLocalInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem("pfbd_inventory");
    return saved ? JSON.parse(saved) : [];
  });
  const inventory = props.inventory !== undefined ? props.inventory : localInventory;
  const setInventory = props.setInventory !== undefined ? props.setInventory : setLocalInventory;

  // Work Sessions State
  const [localWorkSessions, setLocalWorkSessions] = useState<WorkSession[]>(() => {
    const saved = localStorage.getItem("pfbd_work_sessions");
    return saved ? JSON.parse(saved) : [];
  });
  const workSessions = props.workSessions !== undefined ? props.workSessions : localWorkSessions;
  const setWorkSessions = props.setWorkSessions !== undefined ? props.setWorkSessions : setLocalWorkSessions;

  // Current Logged-in Employee Portal State
  const [loggedEmp, setLoggedEmp] = useState<Employee | null>(() => {
    const saved = localStorage.getItem("pfbd_logged_emp");
    return saved ? JSON.parse(saved) : null;
  });

  // Current active clock-in session for logged employee
  const [activeClockIn, setActiveClockIn] = useState<string | null>(() => {
    return localStorage.getItem("pfbd_active_clock_in") || null;
  });

  // Save states to LocalStorage
  useEffect(() => {
    localStorage.setItem("pfbd_customers", JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem("pfbd_employees", JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem("pfbd_contracts", JSON.stringify(contracts));
  }, [contracts]);

  useEffect(() => {
    localStorage.setItem("pfbd_invoices", JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem("pfbd_subscriptions", JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem("pfbd_inventory", JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem("pfbd_work_sessions", JSON.stringify(workSessions));
  }, [workSessions]);

  useEffect(() => {
    if (loggedEmp) {
      localStorage.setItem("pfbd_logged_emp", JSON.stringify(loggedEmp));
    } else {
      localStorage.removeItem("pfbd_logged_emp");
    }
  }, [loggedEmp]);

  useEffect(() => {
    if (activeClockIn) {
      localStorage.setItem("pfbd_active_clock_in", activeClockIn);
    } else {
      localStorage.removeItem("pfbd_active_clock_in");
    }
  }, [activeClockIn]);

  // Handle unique Employee Portal URL Link access
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const portalUser = params.get("portal") || params.get("employeePortal");
    if (portalUser) {
      const found = employees.find(
        emp => emp.username && emp.username.toLowerCase() === portalUser.toLowerCase()
      );
      if (found) {
        setActiveSubTab("HR");
        setHrRole("employee");
        setEmpLoginUser(found.username || "");
        setPortalAccessNotification(L({
          en: `Access granted via customized employee portal link for: ${found.name}`,
          ar: `تم منح الدخول عبر رابط بوابة الموظف المخصص لـ: ${found.name}`,
          fr: `Accès accordé via le lien portail personnalisé pour : ${found.name}`,
          es: `Acceso concedido mediante enlace personalizado para: ${found.name}`
        }));
        setLoggedEmp(null);
      }
    }
  }, [employees, L]);

  // --- CRM Quick Adder State ---
  const [newCrmName, setNewCrmName] = useState("");
  const [newCrmBrand, setNewCrmBrand] = useState("Play Fit");
  const [newCrmVal, setNewCrmVal] = useState("");

  const handleAddCrm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCrmName.trim()) return;

    const newCust: Customer = {
      id: `c-${Date.now()}`,
      name: newCrmName,
      brand: newCrmBrand,
      email: `${newCrmName.toLowerCase().replace(/\s+/g, "")}@example.com`,
      phone: "+2010" + Math.floor(10000000 + Math.random() * 90000000),
      contractVal: Number(newCrmVal) || 20000,
      status: "Prospect"
    };

    setCustomers([...customers, newCust]);
    setNewCrmName("");
    setNewCrmVal("");
  };

  // --- HR INTERACTIVE MODULE STATE ---
  const [hrSearchQuery, setHrSearchQuery] = useState("");
  const [hrBrandFilter, setHrBrandFilter] = useState("ALL");
  const [hrStatusFilter, setHrStatusFilter] = useState("ALL");

  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  const [isHrModalOpen, setIsHrModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [hrRole, setHrRole] = useState<"manager" | "employee">("manager");

  const [isManualShiftModalOpen, setIsManualShiftModalOpen] = useState(false);
  const [manualShiftForm, setManualShiftForm] = useState({
    employeeId: "",
    date: "",
    startTime: "09:00",
    endTime: "17:00",
    notes: ""
  });

  const [shiftNotes, setShiftNotes] = useState("");
  const [empLoginUser, setEmpLoginUser] = useState("");
  const [empLoginPass, setEmpLoginPass] = useState("");
  const [empLoginError, setEmpLoginError] = useState("");
  const [portalAccessNotification, setPortalAccessNotification] = useState<string | null>(null);
  const [previewImageModal, setPreviewImageModal] = useState<{ url: string; title: string } | null>(null);

  const [empForm, setEmpForm] = useState<Partial<Employee>>({
    name: "",
    brand: hrBrands[0],
    role: "",
    salary: 10000,
    status: "Active",
    phone: "",
    whatsapp: "",
    email: "",
    paymentMethod: "Instapay",
    address: "",
    birthDate: "",
    nationalId: "",
    nationalIdPhotoFront: "",
    nationalIdPhotoBack: "",
    username: "",
    password: "",
    hourlyRate: 100
  });

  const resetEmpForm = () => {
    setEmpForm({
      name: "",
      brand: hrBrands[0],
      role: "",
      salary: 10000,
      status: "Active",
      phone: "",
      whatsapp: "",
      email: "",
      paymentMethod: "Instapay",
      address: "",
      birthDate: "",
      nationalId: "",
      nationalIdPhotoFront: "",
      nationalIdPhotoBack: "",
      username: "",
      password: "",
      hourlyRate: 100
    });
  };

  const handleOpenAddModal = () => {
    setIsEditing(false);
    resetEmpForm();
    setIsHrModalOpen(true);
  };

  const handleOpenEditModal = (emp: Employee) => {
    setIsEditing(true);
    setEmpForm(emp);
    setIsHrModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, side: "front" | "back") => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressedBase64 = await compressImageFile(file, 1200, 1200, 0.78);
        if (side === "front") {
          setEmpForm(prev => ({ ...prev, nationalIdPhotoFront: compressedBase64 }));
        } else {
          setEmpForm(prev => ({ ...prev, nationalIdPhotoBack: compressedBase64 }));
        }
      } catch (err) {
        console.error("Photo compression error, falling back to direct reader:", err);
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          if (side === "front") {
            setEmpForm(prev => ({ ...prev, nationalIdPhotoFront: base64String }));
          } else {
            setEmpForm(prev => ({ ...prev, nationalIdPhotoBack: base64String }));
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleSubmitEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empForm.name || !empForm.role || !empForm.salary) {
      alert(L({
        en: "Please enter Name, Role and Salary.",
        ar: "يرجى إدخال الاسم والمسمى الوظيفي والراتب.",
        fr: "Veuillez saisir le nom, le poste et le salaire.",
        es: "Por favor ingrese Nombre, Cargo y Salario."
      }));
      return;
    }

    const generatedUsername = empForm.username?.trim() || empForm.name.toLowerCase().trim().replace(/[^a-z0-9]/g, "").slice(0, 15) || `emp${Date.now()}`;
    const generatedPassword = empForm.password?.trim() || "123";
    const generatedHourlyRate = Number(empForm.hourlyRate) || 100;

    const completedEmpForm = {
      ...empForm,
      username: generatedUsername,
      password: generatedPassword,
      hourlyRate: generatedHourlyRate
    };

    if (isEditing && completedEmpForm.id) {
      const updatedList = employees.map(emp => 
        emp.id === completedEmpForm.id ? { ...emp, ...completedEmpForm } as Employee : emp
      );
      setEmployees(updatedList);
      
      if (selectedEmp && selectedEmp.id === completedEmpForm.id) {
        setSelectedEmp({ ...selectedEmp, ...completedEmpForm } as Employee);
      }
    } else {
      const newEmp: Employee = {
        id: `e-${Date.now()}`,
        name: completedEmpForm.name || "",
        brand: completedEmpForm.brand || hrBrands[0],
        role: completedEmpForm.role || "",
        salary: Number(completedEmpForm.salary) || 0,
        status: (completedEmpForm.status as "Active" | "On Leave") || "Active",
        phone: completedEmpForm.phone || "",
        whatsapp: completedEmpForm.whatsapp || "",
        email: completedEmpForm.email || "",
        paymentMethod: completedEmpForm.paymentMethod || "Cash",
        address: completedEmpForm.address || "",
        birthDate: completedEmpForm.birthDate || "",
        nationalId: completedEmpForm.nationalId || "",
        nationalIdPhotoFront: completedEmpForm.nationalIdPhotoFront || "",
        nationalIdPhotoBack: completedEmpForm.nationalIdPhotoBack || "",
        username: completedEmpForm.username,
        password: completedEmpForm.password,
        hourlyRate: completedEmpForm.hourlyRate
      };
      setEmployees([newEmp, ...employees]);
    }

    setIsHrModalOpen(false);
    resetEmpForm();
  };

  const handleDeleteEmployee = (id: string) => {
    if (confirm(L({
      en: "Are you sure you want to remove this employee from your HR payroll?",
      ar: "هل أنت متأكد من إزالة هذا الموظف من كشوف المرتبات؟",
      fr: "Êtes-vous sûr de vouloir retirer cet employé de la paie ?",
      es: "¿Está seguro de eliminar a este empleado de la nómina?"
    }))) {
      setEmployees(employees.filter(emp => emp.id !== id));
      setSelectedEmp(null);
    }
  };

  const handleCopyPortalLink = (emp: Employee) => {
    const username = emp.username || emp.name.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
    const link = `${window.location.origin}${window.location.pathname}?portal=${encodeURIComponent(username)}`;
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link)
        .then(() => {
          alert(L({
            en: `Employee portal link copied successfully!\n\nThe employee can login and clock in/out directly via this link:\n${link}`,
            ar: `تم نسخ رابط بوابة الموظف بنجاح!\n\nيمكن للموظف تسجيل الدخول والحضور والانصراف مباشرة عبر هذا الرابط:\n${link}`,
            fr: `Lien du portail employé copié avec succès !\n\nL'employé peut se connecter et pointer directement via ce lien :\n${link}`,
            es: `¡Enlace del portal del empleado copiado con éxito!\n\nEl empleado puede iniciar sesión y fichar directamente mediante este enlace:\n${link}`
          }));
        })
        .catch(() => {
          prompt(L({
            en: "Please copy the employee portal link manually below:",
            ar: "يرجى نسخ رابط بوابة الموظف يدوياً أدناه:",
            fr: "Veuillez copier manuellement le lien du portail ci-dessous :",
            es: "Por favor copie manualmente el enlace del portal a continuación:"
          }), link);
        });
    } else {
      prompt(L({
        en: "Please copy the employee portal link manually below:",
        ar: "يرجى نسخ رابط بوابة الموظف يدوياً أدناه:",
        fr: "Veuillez copier manuellement le lien du portail ci-dessous :",
        es: "Por favor copie manualmente el enlace del portal a continuación:"
      }), link);
    }
  };

  const handleSimulatePortalAccess = (emp: Employee) => {
    const username = emp.username || emp.name.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
    setActiveSubTab("HR");
    setHrRole("employee");
    setEmpLoginUser(username);
    setLoggedEmp(null);
    setPortalAccessNotification(L({
      en: `[Simulated Portal Access] Opened portal for: ${emp.name}`,
      ar: `[معاينة بوابة الموظف] تم فتح البوابة لـ: ${emp.name}`,
      fr: `[Accès Portail Simulé] Portail ouvert pour : ${emp.name}`,
      es: `[Acceso Simulado] Portal abierto para: ${emp.name}`
    }));
    
    setSelectedEmp(null);
    setTimeout(() => {
      document.getElementById("employee-portal-root")?.scrollIntoView({ behavior: "smooth" });
    }, 150);
  };

  const handleAddManualShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualShiftForm.employeeId || !manualShiftForm.date) {
      alert(L({
        en: "Please select both an employee and a shift date.",
        ar: "يرجى اختيار الموظف وتاريخ الوردية.",
        fr: "Veuillez sélectionner un employé et une date.",
        es: "Por favor seleccione un empleado y una fecha."
      }));
      return;
    }

    const emp = employees.find(empObj => empObj.id === manualShiftForm.employeeId);
    if (!emp) return;

    const clockInStr = `${manualShiftForm.date}T${manualShiftForm.startTime}:00`;
    const clockOutStr = `${manualShiftForm.date}T${manualShiftForm.endTime}:00`;
    const clockIn = new Date(clockInStr);
    const clockOut = new Date(clockOutStr);
    
    let hours = (clockOut.getTime() - clockIn.getTime()) / (1000 * 3600);
    if (hours < 0) {
      hours += 24;
    }

    const newSession: WorkSession = {
      id: `ws-${Date.now()}`,
      employeeId: emp.id,
      employeeName: emp.name,
      clockIn: clockIn.toISOString(),
      clockOut: clockOut.toISOString(),
      totalHours: Number(hours.toFixed(2)),
      notes: manualShiftForm.notes || L({
        en: "Shift logged manually by management",
        ar: "وردية مسجلة يدوياً من الإدارة",
        fr: "Quart enregistré manuellement par la direction",
        es: "Turno registrado manualmente por gerencia"
      })
    };

    setWorkSessions([newSession, ...workSessions]);
    setIsManualShiftModalOpen(false);
    setManualShiftForm({
      employeeId: "",
      date: "",
      startTime: "09:00",
      endTime: "17:00",
      notes: ""
    });
  };

  const handleDeleteShift = (id: string) => {
    if (confirm(L({
      en: "Are you sure you want to delete this shift entry?",
      ar: "هل أنت متأكد من حذف سجل الوردية هذا؟",
      fr: "Êtes-vous sûr de vouloir supprimer ce quart ?",
      es: "¿Está seguro de eliminar este registro de turno?"
    }))) {
      setWorkSessions(workSessions.filter(s => s.id !== id));
    }
  };

  const hrMetrics = React.useMemo(() => {
    const totalStaff = employees.length;
    const activeStaff = employees.filter(e => e.status === "Active").length;
    const onLeaveStaff = employees.filter(e => e.status === "On Leave").length;
    const totalPayroll = employees.reduce((sum, e) => sum + e.salary, 0);
    const directStaff = employees.filter(e => e.brand.includes("Direct") || e.brand.includes("Management")).length;
    return { totalStaff, activeStaff, onLeaveStaff, totalPayroll, directStaff };
  }, [employees]);

  const filteredEmployees = React.useMemo(() => {
    return employees.filter(emp => {
      const matchSearch = 
        emp.name.toLowerCase().includes(hrSearchQuery.toLowerCase()) ||
        emp.role.toLowerCase().includes(hrSearchQuery.toLowerCase()) ||
        emp.phone.includes(hrSearchQuery) ||
        emp.nationalId.includes(hrSearchQuery);
      
      const matchBrand = hrBrandFilter === "ALL" || emp.brand === hrBrandFilter;
      const matchStatus = hrStatusFilter === "ALL" || emp.status === hrStatusFilter;
      return matchSearch && matchBrand && matchStatus;
    });
  }, [employees, hrSearchQuery, hrBrandFilter, hrStatusFilter]);

  return (
    <div className="space-y-6" id="enterprise-erp-root" dir={dir}>
      {/* Mini-ERP Main Tabs Navigation */}
      <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-xs" id="erp-tab-navigation">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveSubTab("HR")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "HR" 
                ? "bg-[#0B1F3A] text-white shadow-xs" 
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
            id="tab-btn-hr"
          >
            <UserCheck className="w-4 h-4" />
            <span>{L({ en: "HR & Staff", ar: "الموارد البشرية والموظفون", fr: "RH & Personnel", es: "RRHH y Personal" })}</span>
          </button>

          <button
            onClick={() => setActiveSubTab("CRM")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "CRM" 
                ? "bg-[#0B1F3A] text-white shadow-xs" 
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
            id="tab-btn-crm"
          >
            <Users className="w-4 h-4" />
            <span>{L({ en: "CRM Lead Board", ar: "لوحة العملاء المحتملين (CRM)", fr: "Tableau CRM Prospects", es: "Tablero CRM Prospectos" })}</span>
          </button>

          <button
            onClick={() => setActiveSubTab("Contracts")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "Contracts" 
                ? "bg-[#0B1F3A] text-white shadow-xs" 
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
            id="tab-btn-contracts"
          >
            <FileSignature className="w-4 h-4" />
            <span>{L({ en: "Contracts Directory", ar: "سجل العقود", fr: "Répertoire des Contrats", es: "Directorio de Contratos" })}</span>
          </button>

          <button
            onClick={() => setActiveSubTab("Invoices")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "Invoices" 
                ? "bg-[#0B1F3A] text-white shadow-xs" 
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
            id="tab-btn-invoices"
          >
            <Receipt className="w-4 h-4" />
            <span>{L({ en: "Invoicing Panel", ar: "لوحة الفواتير", fr: "Panneau de Facturation", es: "Panel de Facturación" })}</span>
          </button>

          <button
            onClick={() => setActiveSubTab("Subscriptions")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "Subscriptions" 
                ? "bg-[#0B1F3A] text-white shadow-xs" 
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
            id="tab-btn-subscriptions"
          >
            <Repeat className="w-4 h-4" />
            <span>{L({ en: "SaaS Subscriptions", ar: "اشتراكات البرمجيات والخدمات", fr: "Abonnements SaaS", es: "Suscripciones SaaS" })}</span>
          </button>

          <button
            onClick={() => setActiveSubTab("Inventory")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "Inventory" 
                ? "bg-[#0B1F3A] text-white shadow-xs" 
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
            id="tab-btn-inventory"
          >
            <Package className="w-4 h-4" />
            <span>{L({ en: "Brand Inventory", ar: "مخزون الفروع والعلامات", fr: "Inventaire des Marques", es: "Inventario de Marcas" })}</span>
          </button>
        </div>
      </div>

      {/* SUB-PANEL CONTENT CONTAINER */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs" id="erp-sub-content">
        {/* --- 1. NEW INTERACTIVE HR PANEL --- */}
        {activeSubTab === "HR" && (
          <div className="space-y-6" id="panel-hr-interactive">
            {/* View Switching tabs */}
            <div className="flex border-b border-slate-100 gap-6 pb-0" id="hr-role-switcher">
              <button
                type="button"
                onClick={() => setHrRole("manager")}
                className={`pb-3 text-xs font-extrabold transition-all relative cursor-pointer ${
                  hrRole === "manager" 
                    ? "text-[#0B1F3A] border-b-2 border-indigo-600 font-black" 
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {L({ en: "Manager Board", ar: "لوحة الإدارة", fr: "Tableau Direction", es: "Panel Gerencial" })}
              </button>
              <button
                type="button"
                onClick={() => setHrRole("employee")}
                className={`pb-3 text-xs font-extrabold transition-all relative cursor-pointer ${
                  hrRole === "employee" 
                    ? "text-[#0B1F3A] border-b-2 border-indigo-600 font-black" 
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {L({ en: "Employee Self Portal", ar: "بوابة الموظف الذاتية", fr: "Portail Employé", es: "Portal del Empleado" })}
              </button>
            </div>

            {/* -------------------- HR MANAGER VIEW -------------------- */}
            {hrRole === "manager" && (
              <div className="space-y-6" id="hr-manager-dashboard">
                {/* Header with Bilingual Metadata */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-0.5 rounded-full">
                      {L({ en: "Human Resources Platform", ar: "منصة الموارد البشرية", fr: "Plateforme Ressources Humaines", es: "Plataforma de Recursos Humanos" })}
                    </span>
                    <h4 className="text-xl font-black text-[#0B1F3A] mt-1">
                      {L({ en: "Employee HR Directory", ar: "دليل الموظفين والموارد البشرية", fr: "Répertoire RH des Employés", es: "Directorio de Personal y RRHH" })}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {L({
                        en: "Integrated system to manage employee contracts, payroll methods, contacts, WhatsApp links, and national identity profiles.",
                        ar: "نظام متكامل لإدارة عقود الموظفين، طرق صرف الرواتب، جهات الاتصال، روابط واتساب، وملفات الهوية الوطنية.",
                        fr: "Système intégré pour gérer contrats, modes de paie, contacts, liens WhatsApp et pièces d'identité.",
                        es: "Sistema integrado para gestionar contratos, métodos de nómina, contactos, enlaces de WhatsApp e identidad."
                      })}
                    </p>
                  </div>
                  <button
                    onClick={handleOpenAddModal}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 self-stretch md:self-auto justify-center cursor-pointer"
                    id="btn-add-employee"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{L({ en: "Add Employee", ar: "إضافة موظف", fr: "Ajouter un employé", es: "Añadir empleado" })}</span>
                  </button>
                </div>

                {/* HR Analytics Banner */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="hr-stats-row">
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-1">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {L({ en: "Staff Count", ar: "عدد الموظفين", fr: "Effectif Total", es: "Total de Personal" })}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-2xl font-black text-slate-800">{formatNumber(hrMetrics.totalStaff)}</p>
                      <span className="text-xs text-slate-500">{L({ en: "employees", ar: "موظف", fr: "employés", es: "empleados" })}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-1">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {L({ en: "Total Payroll", ar: "إجمالي الرواتب", fr: "Masse Salariale", es: "Nómina Total" })}
                    </p>
                    <div className="flex items-baseline gap-1 text-emerald-700">
                      <p className="text-2xl font-black">{formatCurrency(hrMetrics.totalPayroll)}</p>
                      <span className="text-[10px] text-slate-400 font-medium">{L({ en: "/month", ar: "/شهر", fr: "/mois", es: "/mes" })}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-1">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {L({ en: "Active Staff", ar: "الموظفون النشطون", fr: "Personnel Actif", es: "Personal Activo" })}
                    </p>
                    <div className="flex items-baseline gap-2 text-indigo-600">
                      <p className="text-2xl font-black">{formatNumber(hrMetrics.activeStaff)}</p>
                      <span className="text-xs text-indigo-500">{L({ en: "Active Now", ar: "نشط الآن", fr: "Actifs", es: "Activos" })}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-1">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {L({ en: "Direct Management", ar: "الإدارة المباشرة", fr: "Gestion Directe", es: "Gestión Directa" })}
                    </p>
                    <div className="flex items-baseline gap-2 text-purple-700">
                      <p className="text-2xl font-black">{formatNumber(hrMetrics.directStaff)}</p>
                      <span className="text-xs text-purple-500">{L({ en: "Personal", ar: "إدارة شخصية", fr: "Personnel", es: "Personal" })}</span>
                    </div>
                  </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/50 flex flex-col md:flex-row gap-4 items-center justify-between" id="hr-filters-panel">
                  <div className="relative w-full md:max-w-xs">
                    <Search className="absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder={L({ en: "Search by name, role, ID...", ar: "ابحث بالاسم، الوظيفة، أو الرقم القومي...", fr: "Rechercher par nom, poste, ID...", es: "Buscar por nombre, cargo, ID..." })}
                      value={hrSearchQuery}
                      onChange={(e) => setHrSearchQuery(e.target.value)}
                      className="w-full ps-9 pe-4 py-2 text-xs rounded-lg border border-slate-200 bg-white placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 text-slate-700"
                    />
                  </div>
                  <div className="flex flex-wrap w-full md:w-auto items-center gap-3 justify-end">
                    <div className="space-y-0.5 text-start">
                      <label className="text-[9px] text-slate-400 font-bold uppercase">{L({ en: "Brand", ar: "الكيان / الفرع", fr: "Marque", es: "Marca" })}</label>
                      <select
                        value={hrBrandFilter}
                        onChange={(e) => setHrBrandFilter(e.target.value)}
                        className="block rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 font-semibold focus:outline-hidden"
                      >
                        <option value="ALL">{L({ en: "All Brands", ar: "كل الكيانات", fr: "Toutes les marques", es: "Todas las marcas" })}</option>
                        {hrBrands.map(b => (
                          <option key={b} value={b}>{getBrandLabel(b)}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-0.5 text-start">
                      <label className="text-[9px] text-slate-400 font-bold uppercase">{L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}</label>
                      <select
                        value={hrStatusFilter}
                        onChange={(e) => setHrStatusFilter(e.target.value)}
                        className="block rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 font-semibold focus:outline-hidden"
                      >
                        <option value="ALL">{L({ en: "All Status", ar: "كل الحالات", fr: "Tous les statuts", es: "Todos los estados" })}</option>
                        <option value="Active">{L({ en: "Active", ar: "نشط", fr: "Actif", es: "Activo" })}</option>
                        <option value="On Leave">{L({ en: "On Leave", ar: "في إجازة", fr: "En congé", es: "De permiso" })}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Employees Cards Grid Layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="hr-employees-grid">
                  {filteredEmployees.map(emp => (
                    <div 
                      key={emp.id} 
                      className="bg-white rounded-xl border border-slate-100 hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden"
                    >
                      {/* Card Header & Status */}
                      <div className="p-5 space-y-4">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-sm border border-slate-200/50 shrink-0">
                              {emp.name.trim().charAt(0)}
                            </div>
                            <div className="text-start">
                              <h5 className="font-extrabold text-slate-900 text-sm hover:text-indigo-600 transition-colors line-clamp-1">
                                {emp.name}
                              </h5>
                              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                                {emp.role}
                              </p>
                            </div>
                          </div>
                          
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                            emp.status === "Active" 
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                              : "bg-amber-50 text-amber-700 border border-amber-100"
                          }`}>
                            {emp.status === "Active"
                              ? L({ en: "Active", ar: "نشط", fr: "Actif", es: "Activo" })
                              : L({ en: "On Leave", ar: "في إجازة", fr: "En congé", es: "De permiso" })}
                          </span>
                        </div>

                        {/* Quick Core Info */}
                        <div className="space-y-2 text-xs text-slate-600 border-t border-slate-50 pt-3">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400 text-[10px]">{L({ en: "Associated:", ar: "الانتماء:", fr: "Affilié :", es: "Asociado:" })}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                              emp.brand.includes("Direct") || emp.brand.includes("Management") 
                                ? "bg-purple-50 text-purple-700 border border-purple-100" 
                                : "bg-slate-100 text-slate-700"
                            }`}>
                              {getBrandLabel(emp.brand)}
                            </span>
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400 text-[10px]">{L({ en: "Salary:", ar: "الراتب:", fr: "Salaire :", es: "Salario:" })}</span>
                            <span className="font-black text-rose-600">{formatCurrency(emp.salary)}</span>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-slate-400 text-[10px]">{L({ en: "Pay Method:", ar: "طريقة الصرف:", fr: "Paiement :", es: "Método:" })}</span>
                            <span className="font-semibold text-slate-700 text-[11px] flex items-center gap-1">
                              <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                              {translatePaymentMethod(emp.paymentMethod, language)}
                            </span>
                          </div>
                        </div>

                        {/* Quick Contacts Actions */}
                        <div className="flex gap-2 pt-1 border-t border-slate-50">
                          {emp.phone && (
                            <a 
                              href={`tel:${emp.phone}`}
                              title={L({ en: "Direct Call", ar: "اتصال مباشر", fr: "Appel direct", es: "Llamada directa" })}
                              className="flex-1 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-100 flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-700 transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5 text-indigo-500" />
                              <span>{L({ en: "Call", ar: "اتصال", fr: "Appeler", es: "Llamar" })}</span>
                            </a>
                          )}
                          {emp.whatsapp && (
                            <a 
                              href={`https://wa.me/20${emp.whatsapp.replace(/^0+/, "")}`}
                              target="_blank" 
                              rel="noreferrer"
                              title={L({ en: "WhatsApp Chat", ar: "محادثة واتساب", fr: "Discussion WhatsApp", es: "Chat de WhatsApp" })}
                              className="flex-1 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 flex items-center justify-center gap-1.5 text-[11px] font-bold text-emerald-800 transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                              <span>{L({ en: "WhatsApp", ar: "واتساب", fr: "WhatsApp", es: "WhatsApp" })}</span>
                            </a>
                          )}
                        </div>

                        {/* Unique Employee Portal Link Zone */}
                        <div className="mt-3 bg-indigo-50/40 rounded-xl p-3 border border-indigo-100/40 space-y-2 text-start">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="font-extrabold text-[#0B1F3A] flex items-center gap-1">
                              <Link2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                              <span>{L({ en: "Portal Link", ar: "رابط البوابة", fr: "Lien portail", es: "Enlace del portal" })}</span>
                            </span>
                            <span className="text-[10px] bg-indigo-100 text-indigo-800 font-extrabold px-2 py-0.5 rounded-sm font-mono">
                              {emp.username || L({ en: "Inactive", ar: "غير مفعّل", fr: "Inactif", es: "Inactivo" })}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyPortalLink(emp)}
                              className="py-1.5 rounded-lg bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-[10px] transition-all flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                            >
                              <Copy className="w-3 h-3 shrink-0" />
                              <span>{L({ en: "Copy Link", ar: "نسخ الرابط", fr: "Copier le lien", es: "Copiar enlace" })}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSimulatePortalAccess(emp)}
                              className="py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] transition-all flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>{L({ en: "Test", ar: "اختبار", fr: "Tester", es: "Probar" })}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="bg-slate-50/50 px-5 py-3 border-t border-slate-100 flex gap-2 justify-between items-center">
                        <button
                          onClick={() => setSelectedEmp(emp)}
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <span>{L({ en: "View Profile", ar: "عرض الملف", fr: "Voir le profil", es: "Ver perfil" })}</span>
                          <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                        </button>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(emp)}
                            className="p-1 text-slate-400 hover:text-indigo-600 transition-colors rounded-sm cursor-pointer"
                            title={L({ en: "Edit Employee", ar: "تعديل الموظف", fr: "Modifier l'employé", es: "Editar empleado" })}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteEmployee(emp.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 transition-colors rounded-sm cursor-pointer"
                            title={L({ en: "Delete Employee", ar: "حذف الموظف", fr: "Supprimer l'employé", es: "Eliminar empleado" })}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {filteredEmployees.length === 0 && (
                    <div className="col-span-full py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <Inbox className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <p className="text-sm font-bold text-slate-500">{L({ en: "No employees match search filter criteria.", ar: "لا يوجد موظفون يطابقون معايير البحث.", fr: "Aucun employé ne correspond aux critères de recherche.", es: "Ningún empleado coincide con los criterios de búsqueda." })}</p>
                      <p className="text-xs text-slate-400 mt-1">{L({ en: "Click \"Add Employee\" to create a new profile.", ar: "انقر على \"إضافة موظف\" لإنشاء ملف جديد.", fr: "Cliquez sur \"Ajouter un employé\" pour créer un nouveau profil.", es: "Haga clic en \"Agregar empleado\" para crear un nuevo perfil." })}</p>
                    </div>
                  )}
                </div>

                {/* --- Timesheet Billing & Hours Management Section for Manager --- */}
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/60 space-y-6 mt-8" id="manager-timesheet-section">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
                    <div className="text-start">
                      <h5 className="text-sm font-black text-slate-800 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-indigo-600" />
                        <span>{L({ en: "Timesheets & Variable Payroll Management", ar: "إدارة سجلات الحضور والرواتب المتغيرة", fr: "Gestion des feuilles de temps et paie variable", es: "Gestión de horarios y nómina variable" })}</span>
                      </h5>
                      <p className="text-xs text-slate-500">{L({ en: "Review employee timesheets clocked from their self-service portal, and calculate variable payroll based on hourly rates.", ar: "مراجعة سجلات دوام الموظفين من بوابتهم الذاتية وحساب الأجور المتغيرة بناءً على سعر الساعة.", fr: "Consultez les horaires enregistrés depuis le portail employé et calculez la paie variable selon le taux horaire.", es: "Revise los horarios registrados desde el portal del empleado y calcule la nómina variable según las tarifas por hora." })}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsManualShiftModalOpen(true)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 self-stretch sm:self-auto justify-center transition-colors shadow-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{L({ en: "Add Manual Shift", ar: "إضافة مناوبة يدوية", fr: "Ajouter un quart manuel", es: "Agregar turno manual" })}</span>
                    </button>
                  </div>

                  {/* Grid of Dynamic payroll summaries based on clocked hours */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="timesheet-payroll-grid">
                    {employees.map(emp => {
                      const empShifts = workSessions.filter(s => s.employeeId === emp.id);
                      const totalHrs = empShifts.reduce((sum, s) => sum + (s.totalHours || 0), 0);
                      const totalEarned = Number((totalHrs * (emp.hourlyRate || 100)).toFixed(0));

                      return (
                        <div key={emp.id} className="bg-white p-4 rounded-xl border border-slate-200/50 flex justify-between items-center shadow-xs">
                          <div className="space-y-1 text-start">
                            <p className="text-xs font-extrabold text-slate-800">{emp.name.split(" ")[0]} {emp.name.split(" ")[1] || ""}</p>
                            <p className="text-[10px] text-slate-400 font-bold">{emp.role}</p>
                            <div className="flex gap-2 text-[10px] text-slate-500 mt-1">
                              <span>{L({ en: "Hourly Rate:", ar: "سعر الساعة:", fr: "Taux horaire :", es: "Tarifa por hora:" })} <b className="text-slate-700">{formatCurrency(emp.hourlyRate || 100)}</b></span>
                            </div>
                          </div>
                          <div className="text-end">
                            <p className="text-[11px] text-slate-400 font-semibold">{L({ en: `Total Due (${formatNumber(empShifts.length)} shifts)`, ar: `المستحق (${formatNumber(empShifts.length)} مناوبة)`, fr: `Total dû (${formatNumber(empShifts.length)} quarts)`, es: `Total adeudado (${formatNumber(empShifts.length)} turnos)` })}</p>
                            <p className="text-sm font-black text-emerald-700 mt-0.5">{formatCurrency(totalEarned)}</p>
                            <p className="text-[9px] text-indigo-600 font-extrabold font-mono">{totalHrs.toFixed(1)} {L({ en: "hrs logged", ar: "ساعة مسجلة", fr: "h enregistrées", es: "h registradas" })}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Detailed shift records ledger */}
                  <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden" id="timesheet-all-shifts">
                    <div className="p-4 bg-slate-50 border-b border-slate-200/60 text-start">
                      <h6 className="text-xs font-bold text-slate-700">{L({ en: "All Work Sessions Log", ar: "سجل كافة جلسات العمل", fr: "Journal de toutes les sessions de travail", es: "Registro de todas las sesiones de trabajo" })}</h6>
                    </div>
                    {workSessions.length === 0 ? (
                      <p className="p-6 text-xs text-slate-400 italic text-center">{L({ en: "No work shifts or session records logged yet.", ar: "لا توجد مناوبات أو جلسات عمل مسجلة بعد.", fr: "Aucun quart de travail ou session enregistré pour le moment.", es: "Aún no hay turnos o sesiones de trabajo registradas." })}</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-start border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 font-bold uppercase">
                              <th className="p-3 text-start">{L({ en: "Employee", ar: "الموظف", fr: "Employé", es: "Empleado" })}</th>
                              <th className="p-3 text-start">{L({ en: "Clock In", ar: "وقت الحضور", fr: "Arrivée", es: "Entrada" })}</th>
                              <th className="p-3 text-start">{L({ en: "Clock Out", ar: "وقت الانصراف", fr: "Départ", es: "Salida" })}</th>
                              <th className="p-3 text-center">{L({ en: "Total Hours", ar: "إجمالي الساعات", fr: "Heures totales", es: "Horas totales" })}</th>
                              <th className="p-3 text-start">{L({ en: "Hourly Rate", ar: "سعر الساعة", fr: "Taux horaire", es: "Tarifa/hora" })}</th>
                              <th className="p-3 text-start">{L({ en: "Amount Earned", ar: "المبلغ المستحق", fr: "Montant gagné", es: "Monto ganado" })}</th>
                              <th className="p-3 text-start">{L({ en: "Shift Notes & Tasks", ar: "ملاحظات ومهام المناوبة", fr: "Notes et tâches", es: "Notas y tareas" })}</th>
                              <th className="p-3 text-center">{L({ en: "Actions", ar: "إجراءات", fr: "Actions", es: "Acciones" })}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {workSessions.map(s => {
                              const dateStr = new Date(s.clockIn).toLocaleDateString(locale, {month: 'numeric', day: 'numeric', year: '2-digit'});
                              const inStr = new Date(s.clockIn).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'});
                              const outStr = s.clockOut ? new Date(s.clockOut).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'}) : L({ en: "Active Now", ar: "قيد العمل الآن", fr: "Actif maintenant", es: "Activo ahora" });
                              const empObj = employees.find(e => e.id === s.employeeId);
                              const rate = empObj?.hourlyRate || 100;
                              const shiftPay = s.totalHours ? Number((s.totalHours * rate).toFixed(0)) : 0;
                              
                              return (
                                <tr key={s.id} className="hover:bg-slate-50/50">
                                  <td className="p-3 font-semibold text-slate-800 text-start">
                                    {s.employeeName}
                                    <span className="block text-[9px] font-normal text-slate-400 font-mono">{L({ en: "Date:", ar: "التاريخ:", fr: "Date :", es: "Fecha:" })} {dateStr}</span>
                                  </td>
                                  <td className="p-3 text-slate-500 text-start">{inStr}</td>
                                  <td className="p-3 text-slate-500 text-start">{outStr}</td>
                                  <td className="p-3 text-center font-bold text-[#0B1F3A]">{s.totalHours ? `${s.totalHours} ${L({ en: "hrs", ar: "ساعة", fr: "h", es: "h" })}` : "-"}</td>
                                  <td className="p-3 text-slate-500 text-start">{formatCurrency(rate)}</td>
                                  <td className="p-3 font-black text-emerald-700 text-start">{formatCurrency(shiftPay)}</td>
                                  <td className="p-3 text-slate-500 text-start max-w-xs truncate" title={s.notes}>{s.notes || "-"}</td>
                                  <td className="p-3 text-center">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteShift(s.id)}
                                      className="text-rose-600 hover:text-rose-800 p-1 transition-colors cursor-pointer"
                                      title={L({ en: "Delete Shift Log", ar: "حذف سجل المناوبة", fr: "Supprimer le journal", es: "Eliminar registro" })}
                                    >
                                      <Trash2 className="w-4 h-4 mx-auto" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* -------------------- EMPLOYEE PORTAL VIEW -------------------- */}
            {hrRole === "employee" && (
              <div className="space-y-6" id="employee-portal-root">
                {!loggedEmp ? (
                  /* Employee Login Card */
                  <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-slate-100 p-8 shadow-xl space-y-6">
                    <div className="text-center space-y-2">
                      <div className="bg-indigo-50 text-indigo-600 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
                        <UserCheck className="w-6 h-6" />
                      </div>
                      <h4 className="text-lg font-black text-slate-800">{L({ en: "Employee Self-Service Portal", ar: "بوابة الخدمة الذاتية للموظف", fr: "Portail Libre-Service Employé", es: "Portal de Autoservicio del Empleado" })}</h4>
                      <p className="text-xs text-slate-400">{L({ en: "Clock in/out, view your logged sessions, and edit your profile details.", ar: "سجل حضورك وانصرافك، واستعرض جلسات عملك، وحدث بياناتك الشخصية.", fr: "Enregistrez vos arrivées/départs, consultez vos sessions et modifiez votre profil.", es: "Registre entradas/salidas, consulte sus sesiones y edite su perfil." })}</p>
                    </div>

                    {portalAccessNotification && (
                      <div className="bg-indigo-50 border border-indigo-100 text-indigo-900 text-xs p-3.5 rounded-xl font-bold text-center flex flex-col items-center gap-1.5 relative">
                        <button
                          type="button"
                          onClick={() => setPortalAccessNotification(null)}
                          className="absolute end-2.5 top-2.5 text-indigo-400 hover:text-indigo-600 transition-colors animate-pulse cursor-pointer"
                          title={L({ en: "Close", ar: "إغلاق", fr: "Fermer", es: "Cerrar" })}
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <span className="flex items-center gap-1.5 text-[#0B1F3A]">
                          <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                          <span>{portalAccessNotification}</span>
                        </span>
                        <span className="text-[10px] text-slate-500 font-normal leading-relaxed">{L({ en: "The employee username has been automatically populated. Enter your portal password to login.", ar: "تم تعبئة اسم المستخدم تلقائياً. أدخل كلمة مرور البوابة لتسجيل الدخول.", fr: "Le nom d'utilisateur a été prérempli automatiquement. Entrez votre mot de passe pour vous connecter.", es: "El nombre de usuario se completó automáticamente. Ingrese su contraseña para iniciar sesión." })}</span>
                      </div>
                    )}

                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const found = employees.find(emp => emp.username === empLoginUser && emp.password === empLoginPass);
                      if (found) {
                        setLoggedEmp(found);
                        setEmpLoginError("");
                        setEmpLoginUser("");
                        setEmpLoginPass("");
                      } else {
                        setEmpLoginError(L({ en: "Invalid username or password.", ar: "اسم المستخدم أو كلمة المرور غير صحيحة.", fr: "Nom d'utilisateur ou mot de passe invalide.", es: "Usuario o contraseña inválidos." }));
                      }
                    }} className="space-y-4">
                      {empLoginError && (
                        <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs p-3 rounded-lg font-bold text-center">
                          {empLoginError}
                        </div>
                      )}
                      
                      <div className="space-y-1 text-start">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">{L({ en: "Username", ar: "اسم المستخدم", fr: "Nom d'utilisateur", es: "Usuario" })}</label>
                        <input
                          type="text"
                          required
                          autoComplete="username"
                          value={empLoginUser}
                          onChange={(e) => setEmpLoginUser(e.target.value)}
                          placeholder={L({ en: "Enter username", ar: "أدخل اسم المستخدم", fr: "Entrez votre identifiant", es: "Ingrese su usuario" })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden text-start font-mono"
                        />
                      </div>
                      <div className="space-y-1 text-start">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">{L({ en: "Password", ar: "كلمة المرور", fr: "Mot de passe", es: "Contraseña" })}</label>
                        <input
                          type="password"
                          required
                          autoComplete="current-password"
                          value={empLoginPass}
                          onChange={(e) => setEmpLoginPass(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden text-start"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-2.5 rounded-lg transition-colors shadow-sm cursor-pointer"
                      >
                        {L({ en: "Log In to Portal", ar: "تسجيل الدخول للبوابة", fr: "Se connecter au portail", es: "Iniciar sesión en el portal" })}
                      </button>
                    </form>
                  </div>
                ) : (
                  /* Logged-In Employee Panel */
                  <div className="space-y-6" id="employee-dashboard">
                    {/* Welcome Header */}
                    <div className="bg-slate-900 text-white rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="text-start">
                        <h4 className="text-lg font-black text-white">{loggedEmp.name}</h4>
                        <p className="text-xs text-slate-400 font-semibold">{L({ en: "Welcome to your self-service portal. Manage your daily work shifts and log your daily attendance.", ar: "مرحباً بك في بوابتك الذاتية. أدر مناوباتك اليومية وسجل حضورك اليومي.", fr: "Bienvenue sur votre portail libre-service. Gérez vos quarts de travail et votre présence quotidienne.", es: "Bienvenido a su portal de autoservicio. Gestione sus turnos diarios y registre su asistencia." })}</p>
                      </div>
                      <button
                        onClick={() => {
                          setLoggedEmp(null);
                        }}
                        className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-1.5 z-10 self-start md:self-auto cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{L({ en: "Log Out", ar: "تسجيل الخروج", fr: "Déconnexion", es: "Cerrar sesión" })}</span>
                      </button>
                    </div>

                    {/* Core Employee Portal Sections */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Section A: Punch Clock & Shift tracking */}
                      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
                        <div className="border-b border-slate-50 pb-3 text-start">
                          <h5 className="text-xs font-black text-slate-800 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-indigo-600" />
                            <span>{L({ en: "Smart Punch Clock", ar: "ساعة الحضور والانصراف الذكية", fr: "Pointeuse intelligente", es: "Reloj de fichaje inteligente" })}</span>
                          </h5>
                          <p className="text-[11px] text-slate-400 mt-0.5">{L({ en: "Start your shift upon arrival and log your departure to automatically calculate logged hours.", ar: "ابدأ مناوبتك عند الوصول وسجل الانصراف لحساب ساعات العمل المسجلة تلقائياً.", fr: "Démarrez votre quart à votre arrivée et enregistrez votre départ pour calculer automatiquement vos heures.", es: "Inicie su turno al llegar y registre su salida para calcular automáticamente las horas trabajadas." })}</p>
                        </div>

                        {/* Analog/Digital Visual clock */}
                        <div className="bg-slate-50 rounded-2xl p-6 text-center space-y-3 border border-slate-100">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{L({ en: "Shift Clock", ar: "ساعة المناوبة", fr: "Horloge de service", es: "Reloj de turno" })}</p>
                          <div className="text-3xl font-black text-slate-800 font-mono tracking-widest">
                            {new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <p className="text-[11px] text-indigo-600 font-semibold">{new Date().toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>

                        {/* Interactive Clock In/Out buttons */}
                        <div className="space-y-4">
                          {!activeClockIn ? (
                            <div className="space-y-3">
                              <button
                                type="button"
                                onClick={() => {
                                  const now = new Date().toISOString();
                                  setActiveClockIn(now);
                                }}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm py-3 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <CheckCircle className="w-5 h-5 animate-pulse" />
                                <span>{L({ en: "Clock In - Start Shift", ar: "تسجيل حضور - بدء المناوبة", fr: "Pointer l'arrivée - Démarrer", es: "Fichar entrada - Iniciar turno" })}</span>
                              </button>
                              <p className="text-[10px] text-slate-400 text-center">{L({ en: "Clicking this button will register your shift starting time today.", ar: "النقر على هذا الزر سيسجل وقت بدء مناوبتك اليوم.", fr: "Cliquer sur ce bouton enregistrera l'heure de début de votre quart aujourd'hui.", es: "Hacer clic en este botón registrará la hora de inicio de su turno hoy." })}</p>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-100/50 space-y-1 text-center">
                                <p className="text-[10px] text-amber-800 font-bold uppercase">{L({ en: "Shift in Progress", ar: "المناوبة قيد العمل", fr: "Quart en cours", es: "Turno en curso" })}</p>
                                <p className="text-xs font-semibold text-slate-700">{L({ en: "Clocked In at:", ar: "وقت الحضور:", fr: "Arrivée à :", es: "Entrada a las:" })} <span className="font-mono text-amber-700 font-black">{new Date(activeClockIn).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'})}</span></p>
                                <p className="text-[10px] text-slate-500 mt-1">
                                  {L({ en: "Elapsed Time:", ar: "الوقت المنقضي:", fr: "Temps écoulé :", es: "Tiempo transcurrido:" })} {((new Date().getTime() - new Date(activeClockIn).getTime()) / (1000 * 3600)).toFixed(1)} {L({ en: "hrs", ar: "ساعة", fr: "h", es: "h" })}
                                </p>
                              </div>

                              <div className="space-y-1 text-start">
                                <label className="text-[11px] font-bold text-slate-500">{L({ en: "Shift Notes & Today's Tasks (Optional)", ar: "ملاحظات المناوبة ومهام اليوم (اختياري)", fr: "Notes du quart et tâches du jour (optionnel)", es: "Notas del turno y tareas de hoy (opcional)" })}</label>
                                <textarea
                                  placeholder={L({ en: "e.g. Completed inventory count, trained 4 clients...", ar: "مثال: إتمام جرد المخزون، تدريب 4 عملاء...", fr: "ex. Inventaire terminé, 4 clients entraînés...", es: "ej. Conteo de inventario completado, 4 clientes entrenados..." })}
                                  value={shiftNotes}
                                  onChange={(e) => setShiftNotes(e.target.value)}
                                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden min-h-[60px]"
                                />
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  const clockOutTime = new Date().toISOString();
                                  const totalHrs = Number(((new Date().getTime() - new Date(activeClockIn).getTime()) / (1000 * 3600)).toFixed(2)) || 0.1;
                                  
                                  const newSession: WorkSession = {
                                    id: `ws-${Date.now()}`,
                                    employeeId: loggedEmp.id,
                                    employeeName: loggedEmp.name,
                                    clockIn: activeClockIn,
                                    clockOut: clockOutTime,
                                    totalHours: totalHrs,
                                    notes: shiftNotes || L({ en: "Completed shift successfully", ar: "تم إتمام المناوبة بنجاح", fr: "Quart terminé avec succès", es: "Turno completado con éxito" })
                                  };
                                  setWorkSessions([newSession, ...workSessions]);
                                  setActiveClockIn(null);
                                  setShiftNotes("");
                                }}
                                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-black text-sm py-3 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <LogOut className="w-5 h-5" />
                                <span>{L({ en: "Clock Out - End Shift", ar: "تسجيل انصراف - إنهاء المناوبة", fr: "Pointer le départ - Terminer", es: "Fichar salida - Finalizar turno" })}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Section B: Personal Data Form & Documents Update */}
                      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
                        <div className="border-b border-slate-50 pb-3 text-start">
                          <h5 className="text-xs font-black text-slate-800 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-indigo-600" />
                            <span>{L({ en: "Personal Profile Update", ar: "تحديث الملف الشخصي", fr: "Mise à jour du profil personnel", es: "Actualización del perfil personal" })}</span>
                          </h5>
                          <p className="text-[11px] text-slate-400 mt-0.5">{L({ en: "Edit your contact details and upload national ID files for HR verification.", ar: "عدل بيانات التواصل وارفع صور الهوية الوطنية لمراجعة الموارد البشرية.", fr: "Modifiez vos coordonnées et téléversez votre pièce d'identité pour vérification RH.", es: "Edite sus datos de contacto y suba su documento de identidad para verificación de RR. HH." })}</p>
                        </div>

                        <form onSubmit={(e) => {
                          e.preventDefault();
                          const updated = employees.map(emp => emp.id === loggedEmp.id ? loggedEmp : emp);
                          setEmployees(updated);
                          alert(L({ en: "Profile & ID documents saved successfully!", ar: "تم حفظ الملف الشخصي ومستندات الهوية بنجاح!", fr: "Profil et documents d'identité enregistrés avec succès !", es: "¡Perfil y documentos de identidad guardados con éxito!" }));
                        }} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-start">
                            <div className="space-y-1 text-start">
                              <label className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "Phone Number", ar: "رقم الهاتف", fr: "Téléphone", es: "Teléfono" })}</label>
                              <input
                                type="text"
                                value={loggedEmp.phone || ""}
                                onChange={(e) => setLoggedEmp({ ...loggedEmp, phone: e.target.value })}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                              />
                            </div>
                            <div className="space-y-1 text-start">
                              <label className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "WhatsApp Number", ar: "رقم الواتساب", fr: "Numéro WhatsApp", es: "Número de WhatsApp" })}</label>
                              <input
                                type="text"
                                value={loggedEmp.whatsapp || ""}
                                onChange={(e) => setLoggedEmp({ ...loggedEmp, whatsapp: e.target.value })}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                              />
                            </div>
                            <div className="space-y-1 text-start">
                              <label className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "Email Address", ar: "البريد الإلكتروني", fr: "Adresse e-mail", es: "Correo electrónico" })}</label>
                              <input
                                type="email"
                                value={loggedEmp.email || ""}
                                onChange={(e) => setLoggedEmp({ ...loggedEmp, email: e.target.value })}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                              />
                            </div>
                            <div className="space-y-1 text-start">
                              <label className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "Date of Birth", ar: "تاريخ الميلاد", fr: "Date de naissance", es: "Fecha de nacimiento" })}</label>
                              <input
                                type="date"
                                value={loggedEmp.birthDate || ""}
                                onChange={(e) => setLoggedEmp({ ...loggedEmp, birthDate: e.target.value })}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                              />
                            </div>
                          </div>

                          <div className="space-y-1 text-start">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "National ID (14 digits)", ar: "الرقم القومي (14 رقم)", fr: "Carte nationale (14 chiffres)", es: "ID nacional (14 dígitos)" })}</label>
                            <input
                              type="text"
                              maxLength={14}
                              value={loggedEmp.nationalId || ""}
                              onChange={(e) => setLoggedEmp({ ...loggedEmp, nationalId: e.target.value })}
                              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-mono"
                            />
                          </div>

                          <div className="space-y-1 text-start">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "Residential Address", ar: "عنوان السكن", fr: "Adresse résidentielle", es: "Dirección residencial" })}</label>
                            <input
                              type="text"
                              value={loggedEmp.address || ""}
                              onChange={(e) => setLoggedEmp({ ...loggedEmp, address: e.target.value })}
                              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                            />
                          </div>

                          {/* National ID Front / Back photo upload directly from portal */}
                          <div className="grid grid-cols-2 gap-4 pt-2 text-start">
                            <div className="space-y-1">
                              <label className="text-[9px] font-bold text-slate-400">{L({ en: "National ID Front image", ar: "صورة البطاقة (الأمام)", fr: "ID nationale (Recto)", es: "ID nacional (Frente)" })}</label>
                              <div className="border border-dashed border-slate-200 rounded-lg p-2 text-center bg-slate-50 relative min-h-[80px] flex flex-col justify-center items-center">
                                {loggedEmp.nationalIdPhotoFront ? (
                                  <div className="w-full space-y-1">
                                    <img src={loggedEmp.nationalIdPhotoFront} className="max-h-[40px] mx-auto object-contain rounded" referrerPolicy="no-referrer" />
                                    <button type="button" onClick={() => setLoggedEmp({ ...loggedEmp, nationalIdPhotoFront: "" })} className="text-[9px] text-rose-600 hover:underline">{L({ en: "Remove", ar: "حذف", fr: "Supprimer", es: "Eliminar" })}</button>
                                  </div>
                                ) : (
                                  <div>
                                    <span className="text-[9px] text-slate-400 block font-bold">{L({ en: "Choose Image", ar: "اختر صورة", fr: "Choisir une image", es: "Elegir imagen" })}</span>
                                    <input type="file" accept="image/*" onChange={async (e) => {
                                      const f = e.target.files?.[0];
                                      if (f) {
                                        try {
                                          const compressed = await compressImageFile(f, 1200, 1200, 0.78);
                                          setLoggedEmp(prev => prev ? { ...prev, nationalIdPhotoFront: compressed } : null);
                                        } catch (err) {
                                          const r = new FileReader();
                                          r.onloadend = () => setLoggedEmp(prev => prev ? { ...prev, nationalIdPhotoFront: r.result as string } : null);
                                          r.readAsDataURL(f);
                                        }
                                      }
                                    }} className="absolute inset-0 opacity-0 cursor-pointer" />
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-bold text-slate-400">{L({ en: "National ID Back image", ar: "صورة البطاقة (الخلف)", fr: "ID nationale (Verso)", es: "ID nacional (Reverso)" })}</label>
                              <div className="border border-dashed border-slate-200 rounded-lg p-2 text-center bg-slate-50 relative min-h-[80px] flex flex-col justify-center items-center">
                                {loggedEmp.nationalIdPhotoBack ? (
                                  <div className="w-full space-y-1">
                                    <img src={loggedEmp.nationalIdPhotoBack} className="max-h-[40px] mx-auto object-contain rounded" referrerPolicy="no-referrer" />
                                    <button type="button" onClick={() => setLoggedEmp({ ...loggedEmp, nationalIdPhotoBack: "" })} className="text-[9px] text-rose-600 hover:underline">{L({ en: "Remove", ar: "حذف", fr: "Supprimer", es: "Eliminar" })}</button>
                                  </div>
                                ) : (
                                  <div>
                                    <span className="text-[9px] text-slate-400 block font-bold">{L({ en: "Choose Image", ar: "اختر صورة", fr: "Choisir une image", es: "Elegir imagen" })}</span>
                                    <input type="file" accept="image/*" onChange={async (e) => {
                                      const f = e.target.files?.[0];
                                      if (f) {
                                        try {
                                          const compressed = await compressImageFile(f, 1200, 1200, 0.78);
                                          setLoggedEmp(prev => prev ? { ...prev, nationalIdPhotoBack: compressed } : null);
                                        } catch (err) {
                                          const r = new FileReader();
                                          r.onloadend = () => setLoggedEmp(prev => prev ? { ...prev, nationalIdPhotoBack: r.result as string } : null);
                                          r.readAsDataURL(f);
                                        }
                                      }
                                    }} className="absolute inset-0 opacity-0 cursor-pointer" />
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs py-2 rounded-lg transition-colors cursor-pointer"
                          >
                            {L({ en: "Save Profile Changes", ar: "حفظ تغييرات الملف الشخصي", fr: "Enregistrer les modifications", es: "Guardar cambios del perfil" })}
                          </button>
                        </form>
                      </div>
                    </div>

                    {/* Section C: Shift Ledger for this employee */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4">
                      <div className="border-b border-slate-50 pb-2 flex justify-between items-center text-start">
                        <div>
                          <h5 className="text-xs font-black text-slate-800">{L({ en: "My Registered Shifts Ledger", ar: "سجل مناوباتي المسجلة", fr: "Mon registre de quarts enregistrés", es: "Mi registro de turnos" })}</h5>
                          <p className="text-[11px] text-slate-400">{L({ en: "All shifts you have clocked in/out of from your personal portal.", ar: "جميع المناوبات التي سجلت فيها الحضور والانصراف من بوابتك.", fr: "Tous les quarts enregistrés depuis votre portail personnel.", es: "Todos los turnos registrados desde su portal personal." })}</p>
                        </div>
                        <div className="text-end">
                          <p className="text-[10px] text-slate-400">{L({ en: "Your Hourly Rate", ar: "سعر الساعة الخاص بك", fr: "Votre taux horaire", es: "Su tarifa por hora" })}</p>
                          <p className="text-xs font-black text-emerald-700">{formatCurrency(loggedEmp.hourlyRate || 100)} / {L({ en: "hr", ar: "ساعة", fr: "h", es: "h" })}</p>
                        </div>
                      </div>

                      {workSessions.filter(s => s.employeeId === loggedEmp.id).length === 0 ? (
                        <p className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-xl text-center border border-dashed border-slate-200">{L({ en: "You have no logged shifts or session records yet.", ar: "ليس لديك أي مناوبات مسجلة بعد.", fr: "Vous n'avez encore aucun quart enregistré.", es: "Aún no tiene turnos registrados." })}</p>
                      ) : (
                        <div className="border border-slate-100 rounded-xl overflow-x-auto">
                          <table className="w-full text-start border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-500 font-bold uppercase">
                                <th className="p-3 text-start">{L({ en: "Date", ar: "التاريخ", fr: "Date", es: "Fecha" })}</th>
                                <th className="p-3 text-start">{L({ en: "Clock In", ar: "الحضور", fr: "Arrivée", es: "Entrada" })}</th>
                                <th className="p-3 text-start">{L({ en: "Clock Out", ar: "الانصراف", fr: "Départ", es: "Salida" })}</th>
                                <th className="p-3 text-center">{L({ en: "Total Hours", ar: "الساعات", fr: "Heures", es: "Horas" })}</th>
                                <th className="p-3 text-end">{L({ en: "Shift Earnings (Est.)", ar: "المستحق التقديري", fr: "Gains estimés", es: "Ganancias est." })}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {workSessions
                                .filter(s => s.employeeId === loggedEmp.id)
                                .map(s => {
                                  const dateStr = new Date(s.clockIn).toLocaleDateString(locale, { weekday: 'short', month: 'numeric', day: 'numeric'});
                                  const inStr = new Date(s.clockIn).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'});
                                  const outStr = s.clockOut ? new Date(s.clockOut).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'}) : L({ en: "Active Now", ar: "قيد العمل الآن", fr: "Actif maintenant", es: "Activo ahora" });
                                  const shiftPay = s.totalHours ? Number((s.totalHours * (loggedEmp.hourlyRate || 100)).toFixed(0)) : 0;
                                  return (
                                    <tr key={s.id} className="hover:bg-slate-50/50">
                                      <td className="p-3 font-semibold text-slate-800 text-start">{dateStr}</td>
                                      <td className="p-3 text-slate-500 text-start">{inStr}</td>
                                      <td className="p-3 text-slate-500 text-start">{outStr}</td>
                                      <td className="p-3 text-center font-bold text-slate-700">{s.totalHours || "-"} {L({ en: "hrs", ar: "ساعة", fr: "h", es: "h" })}</td>
                                      <td className="p-3 font-black text-emerald-700 text-end">{formatCurrency(shiftPay)}</td>
                                    </tr>
                                  );
                                })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* --- EMPLOYEE PROFILE FILE MODAL (MANAGER ONLY) --- */}
            {selectedEmp && (
              <div dir={dir} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
                <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90dvh]">
                  {/* Modal Header */}
                  <div className="p-6 border-b border-slate-100 flex justify-between items-start gap-4 bg-[#0B1F3A] text-white">
                    <div className="space-y-1 text-start">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-indigo-500/25 border border-indigo-400/30 rounded text-[10px] font-bold uppercase tracking-wider">
                          {getBrandLabel(selectedEmp.brand)}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          selectedEmp.status === "Active" ? "bg-emerald-500/30 text-emerald-200" : "bg-amber-500/30 text-amber-200"
                        }`}>
                          {selectedEmp.status === "Active"
                            ? L({ en: "Active", ar: "نشط", fr: "Actif", es: "Activo" })
                            : L({ en: "On Leave", ar: "في إجازة", fr: "En congé", es: "De permiso" })}
                        </span>
                      </div>
                      <h3 className="text-lg font-black">{selectedEmp.name}</h3>
                      <p className="text-xs text-slate-300">{selectedEmp.role}</p>
                    </div>
                    <button 
                      onClick={() => setSelectedEmp(null)}
                      className="p-1 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 space-y-6 text-slate-700 text-sm text-start overflow-y-auto">
                    {/* Grid Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Section 1: Contact info & Pay */}
                      <div className="space-y-4">
                        <h6 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-1.5">{L({ en: "Employment & Contact Info", ar: "بيانات التوظيف والتواصل", fr: "Emploi et coordonnées", es: "Información laboral y contacto" })}</h6>
                        
                        <div className="space-y-3">
                          <div className="flex items-center gap-2.5">
                            <Phone className="w-4 h-4 text-indigo-500 shrink-0" />
                            <div>
                              <p className="text-[10px] text-slate-400">{L({ en: "Phone Number", ar: "رقم الهاتف", fr: "Téléphone", es: "Teléfono" })}</p>
                              <p className="font-semibold text-slate-800">{selectedEmp.phone || L({ en: "Not Registered", ar: "غير مسجل", fr: "Non enregistré", es: "No registrado" })}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <MessageSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                            <div>
                              <p className="text-[10px] text-slate-400">{L({ en: "WhatsApp Number", ar: "رقم الواتساب", fr: "Numéro WhatsApp", es: "Número de WhatsApp" })}</p>
                              <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                                {selectedEmp.whatsapp || L({ en: "Not Registered", ar: "غير مسجل", fr: "Non enregistré", es: "No registrado" })}
                                {selectedEmp.whatsapp && (
                                  <a 
                                    href={`https://wa.me/20${selectedEmp.whatsapp.replace(/^0+/, "")}`}
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="text-emerald-600 hover:underline flex items-center gap-0.5 text-xs font-bold"
                                  >
                                    ({L({ en: "Chat", ar: "محادثة", fr: "Discuter", es: "Chat" })} <ExternalLink className="w-3 h-3" />)
                                  </a>
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                            <div>
                              <p className="text-[10px] text-slate-400">{L({ en: "Email Address", ar: "البريد الإلكتروني", fr: "Adresse e-mail", es: "Correo electrónico" })}</p>
                              <p className="font-medium text-slate-800">{selectedEmp.email || L({ en: "Not Registered", ar: "غير مسجل", fr: "Non enregistré", es: "No registrado" })}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <CreditCard className="w-4 h-4 text-[#0B1F3A] shrink-0" />
                            <div>
                              <p className="text-[10px] text-slate-500">{L({ en: "Payroll Details", ar: "تفاصيل الراتب", fr: "Détails de paie", es: "Detalles de nómina" })}</p>
                              <p className="font-bold text-slate-900">{formatCurrency(selectedEmp.salary)} <span className="text-xs font-medium text-slate-500">({translatePaymentMethod(selectedEmp.paymentMethod, language)})</span></p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Personal details */}
                      <div className="space-y-4">
                        <h6 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-1.5">{L({ en: "Personal Details", ar: "البيانات الشخصية", fr: "Informations personnelles", es: "Datos personales" })}</h6>
                        
                        <div className="space-y-3">
                          <div className="flex items-center gap-2.5">
                            <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                            <div>
                              <p className="text-[10px] text-slate-400">{L({ en: "Residential Address", ar: "عنوان السكن", fr: "Adresse résidentielle", es: "Dirección residencial" })}</p>
                              <p className="font-medium text-slate-800">{selectedEmp.address || L({ en: "Not Registered", ar: "غير مسجل", fr: "Non enregistré", es: "No registrado" })}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
                            <div>
                              <p className="text-[10px] text-slate-400">{L({ en: "Date of Birth", ar: "تاريخ الميلاد", fr: "Date de naissance", es: "Fecha de nacimiento" })}</p>
                              <p className="font-semibold text-slate-800">{selectedEmp.birthDate || L({ en: "Not Registered", ar: "غير مسجل", fr: "Non enregistré", es: "No registrado" })}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <FileText className="w-4 h-4 text-purple-500 shrink-0" />
                            <div>
                              <p className="text-[10px] text-slate-400">{L({ en: "National ID Number", ar: "الرقم القومي", fr: "Numéro d'identité nationale", es: "Número de identidad nacional" })}</p>
                              <p className="font-mono font-bold text-slate-800 tracking-wider">
                                {selectedEmp.nationalId || L({ en: "Not Registered", ar: "غير مسجل", fr: "Non enregistré", es: "No registrado" })}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* National ID Photo Display Zone */}
                    <div className="space-y-3 border-t border-slate-100 pt-5 text-start">
                      <div className="flex justify-between items-center">
                        <h6 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{L({ en: "National ID Photo Attachment", ar: "مرفقات صور البطاقة", fr: "Pièces jointes d'identité", es: "Adjuntos de identificación nacional" })}</h6>
                        {!selectedEmp.nationalIdPhotoFront && (
                          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">{L({ en: "No image uploaded", ar: "لا توجد صورة مرفوعة", fr: "Aucune image téléversée", es: "No hay imagen subida" })}</span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Front Side ID */}
                        <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 flex flex-col items-center justify-center min-h-[160px] text-center overflow-hidden relative group">
                          {selectedEmp.nationalIdPhotoFront ? (
                            <div className="w-full h-full space-y-2">
                              <div className="flex items-center justify-between">
                                <p className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "Front Side", ar: "الوجه الأمامي", fr: "Recto", es: "Frente" })}</p>
                                <button
                                  type="button"
                                  onClick={() => setPreviewImageModal({ url: selectedEmp.nationalIdPhotoFront!, title: `${selectedEmp.name} - ${L({ en: "National ID (Front)", ar: "البطاقة (الأمام)", fr: "Carte nationale (Recto)", es: "ID Nacional (Frente)" })}` })}
                                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                                >
                                  <ZoomIn className="w-3 h-3" /> {L({ en: "View Full Size", ar: "عرض بالحجم الكامل", fr: "Voir en plein écran", es: "Ver tamaño completo" })}
                                </button>
                              </div>
                              <div 
                                onClick={() => setPreviewImageModal({ url: selectedEmp.nationalIdPhotoFront!, title: `${selectedEmp.name} - ${L({ en: "National ID (Front)", ar: "البطاقة (الأمام)", fr: "Carte nationale (Recto)", es: "ID Nacional (Frente)" })}` })}
                                className="cursor-pointer group relative overflow-hidden rounded-lg"
                              >
                                <img 
                                  src={selectedEmp.nationalIdPhotoFront} 
                                  alt={L({ en: "National ID Front", ar: "الوجه الأمامي للبطاقة", fr: "Identité recto", es: "ID frente" })} 
                                  referrerPolicy="no-referrer"
                                  className="w-full max-h-[140px] object-contain rounded-lg border border-slate-200 bg-white group-hover:scale-105 transition-transform" 
                                />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <span className="bg-slate-900/80 text-white text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1">
                                    <ZoomIn className="w-3 h-3" /> {L({ en: "Zoom", ar: "تكبير", fr: "Zoomer", es: "Ampliar" })}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="text-slate-400 space-y-1">
                              <ImageIcon className="w-8 h-8 mx-auto opacity-40" />
                              <p className="text-xs font-bold">{L({ en: "No front side image", ar: "لا توجد صورة أمامية", fr: "Aucune image recto", es: "Sin imagen frontal" })}</p>
                              <p className="text-[10px] text-slate-400">{L({ en: "Edit employee to upload", ar: "عدّل الموظف لرفع الصورة", fr: "Modifiez l'employé pour téléverser", es: "Edite al empleado para subir" })}</p>
                            </div>
                          )}
                        </div>

                        {/* Back Side ID */}
                        <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 flex flex-col items-center justify-center min-h-[160px] text-center overflow-hidden relative group">
                          {selectedEmp.nationalIdPhotoBack ? (
                            <div className="w-full h-full space-y-2">
                              <div className="flex items-center justify-between">
                                <p className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "Back Side", ar: "الوجه الخلفي", fr: "Verso", es: "Reverso" })}</p>
                                <button
                                  type="button"
                                  onClick={() => setPreviewImageModal({ url: selectedEmp.nationalIdPhotoBack!, title: `${selectedEmp.name} - ${L({ en: "National ID (Back)", ar: "البطاقة (الخلف)", fr: "Carte nationale (Verso)", es: "ID Nacional (Reverso)" })}` })}
                                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                                >
                                  <ZoomIn className="w-3 h-3" /> {L({ en: "View Full Size", ar: "عرض بالحجم الكامل", fr: "Voir en plein écran", es: "Ver tamaño completo" })}
                                </button>
                              </div>
                              <div 
                                onClick={() => setPreviewImageModal({ url: selectedEmp.nationalIdPhotoBack!, title: `${selectedEmp.name} - ${L({ en: "National ID (Back)", ar: "البطاقة (الخلف)", fr: "Carte nationale (Verso)", es: "ID Nacional (Reverso)" })}` })}
                                className="cursor-pointer group relative overflow-hidden rounded-lg"
                              >
                                <img 
                                  src={selectedEmp.nationalIdPhotoBack} 
                                  alt={L({ en: "National ID Back", ar: "الوجه الخلفي للبطاقة", fr: "Identité verso", es: "ID reverso" })} 
                                  referrerPolicy="no-referrer"
                                  className="w-full max-h-[140px] object-contain rounded-lg border border-slate-200 bg-white group-hover:scale-105 transition-transform" 
                                />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <span className="bg-slate-900/80 text-white text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1">
                                    <ZoomIn className="w-3 h-3" /> {L({ en: "Zoom", ar: "تكبير", fr: "Zoomer", es: "Ampliar" })}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="text-slate-400 space-y-1">
                              <ImageIcon className="w-8 h-8 mx-auto opacity-40" />
                              <p className="text-xs font-bold">{L({ en: "No back side image", ar: "لا توجد صورة خلفية", fr: "Aucune image verso", es: "Sin imagen trasera" })}</p>
                              <p className="text-[10px] text-slate-400">{L({ en: "Edit employee to upload", ar: "عدّل الموظف لرفع الصورة", fr: "Modifiez l'employé pour téléverser", es: "Edite al empleado para subir" })}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Employee Portal Login Credentials & Shift Log inside View Profile */}
                    <div className="space-y-4 border-t border-slate-100 pt-5 text-start">
                      <h6 className="text-xs font-bold text-[#0B1F3A] uppercase tracking-widest flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-indigo-600" />
                        <span>{L({ en: "Employee Portal Access & Logs", ar: "بيانات دخول البوابة وسجل العمل", fr: "Accès portail employé et journaux", es: "Acceso al portal y registros" })}</span>
                      </h6>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-indigo-50/40 p-4 rounded-xl border border-indigo-100/50">
                        <div>
                          <p className="text-[10px] text-slate-500 font-semibold">{L({ en: "Portal Username", ar: "اسم مستخدم البوابة", fr: "Identifiant portail", es: "Usuario del portal" })}</p>
                          <p className="text-sm font-black text-slate-800 font-mono mt-0.5">{selectedEmp.username || L({ en: "Not set yet", ar: "غير محدد بعد", fr: "Non défini", es: "No establecido" })}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500 font-semibold">{L({ en: "Portal Password", ar: "كلمة مرور البوابة", fr: "Mot de passe portail", es: "Contraseña del portal" })}</p>
                          <p className="text-sm font-black text-slate-800 font-mono mt-0.5">{selectedEmp.password || L({ en: "Not set yet", ar: "غير محدد بعد", fr: "Non défini", es: "No establecido" })}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500 font-semibold">{L({ en: "Hourly Rate", ar: "سعر الساعة", fr: "Taux horaire", es: "Tarifa por hora" })}</p>
                          <p className="text-sm font-black text-emerald-700 mt-0.5">{formatCurrency(selectedEmp.hourlyRate || 100)} / {L({ en: "hr", ar: "ساعة", fr: "h", es: "h" })}</p>
                        </div>
                      </div>

                      {/* Active Copy Portal Link in Profile Modal */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 text-start">
                        <div className="space-y-1">
                          <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 justify-start">
                            <Link2 className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span>{L({ en: "Unique Employee Self-Service Portal Link", ar: "الرابط الفريد لبوابة الخدمة الذاتية للموظف", fr: "Lien unique du portail libre-service employé", es: "Enlace único al portal de autoservicio" })}</span>
                          </p>
                          <p className="text-[11px] text-slate-500 font-medium">{L({ en: "This link allows the employee to log in directly to clock-in/out, log work hours, and view their payroll statements.", ar: "يتيح هذا الرابط للموظف تسجيل الدخول مباشرة لتسجيل الحضور والانصراف وساعات العمل واستعراض كشوفات الراتب.", fr: "Ce lien permet à l'employé de se connecter pour pointer, enregistrer ses heures et consulter ses relevés.", es: "Este enlace permite al empleado iniciar sesión para fichar, registrar horas y ver sus recibos." })}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyPortalLink(selectedEmp)}
                            className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span>{L({ en: "Copy Link", ar: "نسخ الرابط", fr: "Copier le lien", es: "Copiar enlace" })}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSimulatePortalAccess(selectedEmp)}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            <span>{L({ en: "Live Portal Test", ar: "اختبار حي للبوابة", fr: "Test du portail en direct", es: "Prueba en vivo del portal" })}</span>
                          </button>
                        </div>
                      </div>

                      {/* Display work sessions history for this specific employee */}
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Work Shifts History", ar: "سجل مناوبات العمل", fr: "Historique des quarts de travail", es: "Historial de turnos de trabajo" })}</span>
                          <span className="text-[10px] text-indigo-600 font-semibold">{L({ en: "Latest Operations", ar: "أحدث العمليات", fr: "Dernières opérations", es: "Últimas operaciones" })}</span>
                        </p>
                        
                        {workSessions.filter(s => s.employeeId === selectedEmp.id).length === 0 ? (
                          <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-lg border border-dashed border-slate-200 text-center">{L({ en: "No clock-in/out records found for this employee yet.", ar: "لم يتم تسجيل حضور أو انصراف لهذا الموظف بعد.", fr: "Aucun enregistrement d'arrivée/départ pour cet employé.", es: "Aún no hay registros de entrada/salida para este empleado." })}</p>
                        ) : (
                          <div className="border border-slate-100 rounded-lg overflow-x-auto max-h-[200px] overflow-y-auto">
                            <table className="w-full text-start border-collapse text-xs">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase">
                                  <th className="p-2 text-start">{L({ en: "Date", ar: "التاريخ", fr: "Date", es: "Fecha" })}</th>
                                  <th className="p-2 text-start">{L({ en: "Clock In", ar: "الحضور", fr: "Arrivée", es: "Entrada" })}</th>
                                  <th className="p-2 text-start">{L({ en: "Clock Out", ar: "الانصراف", fr: "Départ", es: "Salida" })}</th>
                                  <th className="p-2 text-center">{L({ en: "Hours", ar: "الساعات", fr: "Heures", es: "Horas" })}</th>
                                  <th className="p-2 text-start">{L({ en: "Earned", ar: "المستحق", fr: "Gagné", es: "Ganado" })}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {workSessions
                                  .filter(s => s.employeeId === selectedEmp.id)
                                  .map(s => {
                                    const dateStr = new Date(s.clockIn).toLocaleDateString(locale, {month: 'numeric', day: 'numeric'});
                                    const clockInTime = new Date(s.clockIn).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'});
                                    const clockOutTime = s.clockOut ? new Date(s.clockOut).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'}) : L({ en: "Active Now", ar: "قيد العمل الآن", fr: "Actif maintenant", es: "Activo ahora" });
                                    const earned = s.totalHours ? Number((s.totalHours * (selectedEmp.hourlyRate || 100)).toFixed(0)) : 0;
                                    return (
                                      <tr key={s.id} className="hover:bg-slate-50 text-slate-700">
                                        <td className="p-2 font-semibold text-start">{dateStr}</td>
                                        <td className="p-2 text-start text-slate-500">{clockInTime}</td>
                                        <td className="p-2 text-start text-slate-500">{clockOutTime}</td>
                                        <td className="p-2 text-center font-bold text-[#0B1F3A]">{s.totalHours || "-"} {L({ en: "hrs", ar: "ساعة", fr: "h", es: "h" })}</td>
                                        <td className="p-2 font-black text-emerald-700 text-start">{formatCurrency(earned)}</td>
                                      </tr>
                                    );
                                  })
                                }
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="p-6 border-t border-slate-100 bg-slate-50 flex flex-wrap gap-2 justify-between items-center text-start">
                    <button
                      onClick={() => {
                        handleOpenEditModal(selectedEmp);
                      }}
                      className="bg-[#0B1F3A] hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit className="w-4 h-4" />
                      <span>{L({ en: "Edit Profile", ar: "تعديل الملف", fr: "Modifier le profil", es: "Editar perfil" })}</span>
                    </button>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          handleDeleteEmployee(selectedEmp.id);
                        }}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs py-2 px-4 rounded-lg border border-rose-100 transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>{L({ en: "Terminate Employment", ar: "إنهاء الخدمة", fr: "Mettre fin au contrat", es: "Finalizar empleo" })}</span>
                      </button>
                      <button
                        onClick={() => setSelectedEmp(null)}
                        className="bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 font-bold text-xs py-2 px-4 rounded-lg transition-colors cursor-pointer"
                      >
                        {L({ en: "Close", ar: "إغلاق", fr: "Fermer", es: "Cerrar" })}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* --- MANUAL SHIFT ENTRY MODAL --- */}
            {isManualShiftModalOpen && (
              <div dir={dir} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
                <div className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 text-start">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-[#0B1F3A] text-white">
                    <div>
                      <h3 className="text-sm font-black">{L({ en: "Add Manual Shift", ar: "إضافة مناوبة يدوية", fr: "Ajouter un quart manuel", es: "Agregar turno manual" })}</h3>
                      <p className="text-[11px] text-slate-300">{L({ en: "Log a previous working shift or overtime for an employee.", ar: "تسجيل مناوبة عمل سابقة أو ساعات إضافية للموظف.", fr: "Enregistrez un quart précédent ou des heures supplémentaires.", es: "Registre un turno anterior u horas extras para un empleado." })}</p>
                    </div>
                    <button 
                      onClick={() => setIsManualShiftModalOpen(false)}
                      className="p-1 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form onSubmit={handleAddManualShift} className="p-6 space-y-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500 uppercase">{L({ en: "Select Employee", ar: "اختر الموظف", fr: "Sélectionner l'employé", es: "Seleccionar empleado" })}</label>
                      <select
                        required
                        value={manualShiftForm.employeeId}
                        onChange={(e) => setManualShiftForm({ ...manualShiftForm, employeeId: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                      >
                        <option value="">{L({ en: "-- Choose Employee --", ar: "-- اختر موظفاً --", fr: "-- Choisir un employé --", es: "-- Elegir empleado --" })}</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>{emp.name} ({getBrandLabel(emp.brand)})</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500 uppercase">{L({ en: "Date", ar: "التاريخ", fr: "Date", es: "Fecha" })}</label>
                      <input
                        type="date"
                        required
                        value={manualShiftForm.date}
                        onChange={(e) => setManualShiftForm({ ...manualShiftForm, date: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">{L({ en: "Start Time", ar: "وقت البدء", fr: "Heure de début", es: "Hora de inicio" })}</label>
                        <input
                          type="time"
                          required
                          value={manualShiftForm.startTime}
                          onChange={(e) => setManualShiftForm({ ...manualShiftForm, startTime: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">{L({ en: "End Time", ar: "وقت الانتهاء", fr: "Heure de fin", es: "Hora de fin" })}</label>
                        <input
                          type="time"
                          required
                          value={manualShiftForm.endTime}
                          onChange={(e) => setManualShiftForm({ ...manualShiftForm, endTime: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500 uppercase">{L({ en: "Shift Notes & Tasks", ar: "ملاحظات ومهام المناوبة", fr: "Notes et tâches du quart", es: "Notas y tareas del turno" })}</label>
                      <textarea
                        value={manualShiftForm.notes}
                        onChange={(e) => setManualShiftForm({ ...manualShiftForm, notes: e.target.value })}
                        placeholder={L({ en: "e.g., Covered shift, recorded extra hours...", ar: "مثال: تغطية مناوبة، ساعات عمل إضافية...", fr: "ex. Remplacement effectué, heures sup...", es: "ej. Turno cubierto, horas extras registradas..." })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        rows={2}
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-2.5 rounded-lg transition-colors shadow-sm mt-2 cursor-pointer"
                    >
                      {L({ en: "Save & Add to Payroll", ar: "حفظ وإضافة للرواتب", fr: "Enregistrer et ajouter à la paie", es: "Guardar y agregar a nómina" })}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* --- ADD / EDIT EMPLOYEE MODAL --- */}
            {isHrModalOpen && (
              <div dir={dir} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4">
                <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 text-start">
                  {/* Header */}
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-[#0B1F3A] text-white">
                    <div>
                      <h3 className="text-base font-black">
                        {isEditing
                          ? L({ en: "Edit Staff Info", ar: "تعديل بيانات الموظف", fr: "Modifier les infos de l'employé", es: "Editar información del personal" })
                          : L({ en: "Add New Staff Member", ar: "إضافة موظف جديد", fr: "Ajouter un nouveau membre du personnel", es: "Agregar nuevo miembro del personal" })}
                      </h3>
                      <p className="text-xs text-slate-300">{L({ en: "Enter essential information and upload physical document attachments.", ar: "أدخل البيانات الأساسية وارفع مرفقات المستندات الرسمية.", fr: "Saisissez les informations essentielles et téléversez les justificatifs.", es: "Ingrese la información esencial y suba los documentos adjuntos." })}</p>
                    </div>
                    <button 
                      onClick={() => setIsHrModalOpen(false)}
                      className="p-1 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmitEmployee} className="p-6 space-y-6">
                    {/* Primary Grid info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-start">
                      {/* Name */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Full Name", ar: "الاسم الكامل", fr: "Nom complet", es: "Nombre completo" })}</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder={L({ en: "e.g., John Doe", ar: "مثال: أحمد محمد", fr: "ex. Jean Dupont", es: "ej. Juan Pérez" })}
                          value={empForm.name || ""}
                          onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* Role */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Role Title", ar: "المسمى الوظيفي", fr: "Intitulé du poste", es: "Título del puesto" })}</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder={L({ en: "e.g., Lead Accountant / Brand Manager", ar: "مثال: محاسب رئيسي / مدير علامة", fr: "ex. Chef comptable / Responsable", es: "ej. Contador principal / Gerente" })}
                          value={empForm.role || ""}
                          onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* Brand Affiliation */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Affiliated Brand", ar: "العلامة التجارية التابعة", fr: "Marque affiliée", es: "Marca afiliada" })}</span>
                        </label>
                        <select
                          value={empForm.brand || hrBrands[0]}
                          onChange={(e) => setEmpForm({ ...empForm, brand: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        >
                          {hrBrands.map(b => (
                            <option key={b} value={b}>{getBrandLabel(b)}</option>
                          ))}
                        </select>
                      </div>

                      {/* Monthly Salary */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Monthly Salary (EGP)", ar: "الراتب الشهري (ج.م)", fr: "Salaire mensuel (EGP)", es: "Salario mensual (EGP)" })}</span>
                        </label>
                        <input
                          type="number"
                          required
                          min="0"
                          placeholder="12000"
                          value={empForm.salary || ""}
                          onChange={(e) => setEmpForm({ ...empForm, salary: Number(e.target.value) })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-bold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* Portal Login Credentials Section */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Portal Username", ar: "اسم مستخدم البوابة", fr: "Identifiant portail", es: "Usuario del portal" })}</span>
                        </label>
                        <input
                          type="text"
                          placeholder={L({ en: "e.g., john_doe", ar: "مثال: john_doe", fr: "ex. jean_dupont", es: "ej. juan_perez" })}
                          value={empForm.username || ""}
                          onChange={(e) => setEmpForm({ ...empForm, username: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden text-start"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Portal Password", ar: "كلمة مرور البوابة", fr: "Mot de passe portail", es: "Contraseña del portal" })}</span>
                        </label>
                        <input
                          type="text"
                          placeholder={L({ en: "e.g., secure123", ar: "مثال: secure123", fr: "ex. secure123", es: "ej. secure123" })}
                          value={empForm.password || ""}
                          onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden text-start"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Hourly Rate (EGP)", ar: "سعر الساعة (ج.م)", fr: "Taux horaire (EGP)", es: "Tarifa por hora (EGP)" })}</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          placeholder="150"
                          value={empForm.hourlyRate || ""}
                          onChange={(e) => setEmpForm({ ...empForm, hourlyRate: Number(e.target.value) })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-bold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* Phone Number */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Phone Number", ar: "رقم الهاتف", fr: "Téléphone", es: "Teléfono" })}</span>
                        </label>
                        <input
                          type="tel"
                          placeholder="01012345678"
                          value={empForm.phone || ""}
                          onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* WhatsApp Number */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "WhatsApp No.", ar: "رقم الواتساب", fr: "N° WhatsApp", es: "N.º de WhatsApp" })}</span>
                        </label>
                        <input
                          type="tel"
                          placeholder="01012345678"
                          value={empForm.whatsapp || ""}
                          onChange={(e) => setEmpForm({ ...empForm, whatsapp: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* Email Address */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Email Address", ar: "البريد الإلكتروني", fr: "Adresse e-mail", es: "Correo electrónico" })}</span>
                        </label>
                        <input
                          type="email"
                          placeholder="example@name.com"
                          value={empForm.email || ""}
                          onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* Salary Payment Method */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Payment Method", ar: "طريقة الصرف", fr: "Mode de paiement", es: "Método de pago" })}</span>
                        </label>
                        <select
                          value={empForm.paymentMethod || "Cash"}
                          onChange={(e) => setEmpForm({ ...empForm, paymentMethod: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        >
                          <option value="Cash">{translatePaymentMethod("Cash", language)}</option>
                          <option value="Bank Transfer">{translatePaymentMethod("Bank Transfer", language)}</option>
                          <option value="Instapay">{translatePaymentMethod("Instapay", language)}</option>
                          <option value="Vodafone Cash">{translatePaymentMethod("Vodafone Cash", language)}</option>
                          <option value="Postal Office">{translatePaymentMethod("Postal Office", language)}</option>
                        </select>
                      </div>

                      {/* National ID */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "National ID (14 digits)", ar: "الرقم القومي (14 رقم)", fr: "Carte nationale (14 chiffres)", es: "ID Nacional (14 dígitos)" })}</span>
                        </label>
                        <input
                          type="text"
                          maxLength={14}
                          placeholder="29510120102456"
                          value={empForm.nationalId || ""}
                          onChange={(e) => setEmpForm({ ...empForm, nationalId: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-mono font-bold tracking-wider focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* Date of Birth */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Date of Birth", ar: "تاريخ الميلاد", fr: "Date de naissance", es: "Fecha de nacimiento" })}</span>
                        </label>
                        <input
                          type="date"
                          value={empForm.birthDate || ""}
                          onChange={(e) => setEmpForm({ ...empForm, birthDate: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* Physical Address */}
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Physical Address", ar: "عنوان السكن بالتفصيل", fr: "Adresse physique", es: "Dirección física" })}</span>
                        </label>
                        <input
                          type="text"
                          placeholder={L({ en: "e.g., El-Taseen St, Villa 204, New Cairo, Egypt", ar: "مثال: شارع التسعين، فيلا 204، التجمع الخامس", fr: "ex. Rue El-Taseen, Villa 204, Nouveau Caire", es: "ej. Calle El-Taseen, Villa 204, Nuevo Cairo" })}
                          value={empForm.address || ""}
                          onChange={(e) => setEmpForm({ ...empForm, address: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      {/* Work Status Toggle */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase flex justify-between">
                          <span>{L({ en: "Employment Status", ar: "حالة التوظيف", fr: "Statut d'emploi", es: "Estado laboral" })}</span>
                        </label>
                        <select
                          value={empForm.status || "Active"}
                          onChange={(e) => setEmpForm({ ...empForm, status: e.target.value as "Active" | "On Leave" })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-hidden"
                        >
                          <option value="Active">{L({ en: "Active", ar: "نشط", fr: "Actif", es: "Activo" })}</option>
                          <option value="On Leave">{L({ en: "On Leave", ar: "في إجازة", fr: "En congé", es: "De permiso" })}</option>
                        </select>
                      </div>
                    </div>

                    {/* National ID Photo upload interface (front / back) */}
                    <div className="space-y-3 pt-4 border-t border-slate-100 text-start">
                      <h5 className="text-xs font-bold text-slate-600 uppercase tracking-wide">{L({ en: "National ID Attachments", ar: "مرفقات الهوية الوطنية", fr: "Pièces jointes d'identité", es: "Adjuntos de identificación nacional" })}</h5>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Front upload */}
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">{L({ en: "ID Front", ar: "الوجه الأمامي للبطاقة", fr: "Recto de la carte", es: "Frente de la identificación" })}</label>
                          <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center bg-slate-50 text-center hover:bg-slate-100/50 transition-colors cursor-pointer relative min-h-[140px]">
                            {empForm.nationalIdPhotoFront ? (
                              <div className="space-y-2 w-full h-full">
                                <img 
                                  src={empForm.nationalIdPhotoFront} 
                                  alt={L({ en: "Front Card Preview", ar: "معاينة الوجه الأمامي", fr: "Aperçu recto", es: "Vista previa frontal" })} 
                                  className="mx-auto max-h-[80px] object-contain rounded-lg border border-slate-200 bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => setEmpForm(prev => ({ ...prev, nationalIdPhotoFront: "" }))}
                                  className="text-[10px] font-bold text-rose-600 hover:underline flex items-center gap-1 mx-auto cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" /> {L({ en: "Delete Photo", ar: "حذف الصورة", fr: "Supprimer la photo", es: "Eliminar foto" })}
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                                <p className="text-xs font-bold text-slate-500">{L({ en: "Choose file or drag here", ar: "اختر ملفاً أو اسحبه هنا", fr: "Choisir un fichier ou glisser ici", es: "Elegir archivo o arrastrar aquí" })}</p>
                                <p className="text-[9px] text-slate-400">{L({ en: "National ID Front", ar: "البطاقة (الأمام)", fr: "ID Nationale Recto", es: "ID Nacional Frente" })}</p>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handlePhotoUpload(e, "front")}
                                  className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Back upload */}
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">{L({ en: "ID Back", ar: "الوجه الخلفي للبطاقة", fr: "Verso de la carte", es: "Reverso de la identificación" })}</label>
                          <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center bg-slate-50 text-center hover:bg-slate-100/50 transition-colors cursor-pointer relative min-h-[140px]">
                            {empForm.nationalIdPhotoBack ? (
                              <div className="space-y-2 w-full h-full">
                                <img 
                                  src={empForm.nationalIdPhotoBack} 
                                  alt={L({ en: "Back Card Preview", ar: "معاينة الوجه الخلفي", fr: "Aperçu verso", es: "Vista previa trasera" })} 
                                  className="mx-auto max-h-[80px] object-contain rounded-lg border border-slate-200 bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => setEmpForm(prev => ({ ...prev, nationalIdPhotoBack: "" }))}
                                  className="text-[10px] font-bold text-rose-600 hover:underline flex items-center gap-1 mx-auto cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" /> {L({ en: "Delete Photo", ar: "حذف الصورة", fr: "Supprimer la photo", es: "Eliminar foto" })}
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                                <p className="text-xs font-bold text-slate-500">{L({ en: "Choose file or drag here", ar: "اختر ملفاً أو اسحبه هنا", fr: "Choisir un fichier ou glisser ici", es: "Elegir archivo o arrastrar aquí" })}</p>
                                <p className="text-[9px] text-slate-400">{L({ en: "National ID Back", ar: "البطاقة (الخلف)", fr: "ID Nationale Verso", es: "ID Nacional Reverso" })}</p>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handlePhotoUpload(e, "back")}
                                  className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer buttons */}
                    <div className="border-t border-slate-100 pt-5 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsHrModalOpen(false)}
                        className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 font-bold text-xs py-2 px-4 rounded-lg transition-colors cursor-pointer"
                      >
                        {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                      </button>
                      <button
                        type="submit"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2 px-6 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>{L({ en: "Save Employee", ar: "حفظ بيانات الموظف", fr: "Enregistrer l'employé", es: "Guardar empleado" })}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- 2. CRM LEAD BOARD PANEL --- */}
        {activeSubTab === "CRM" && (
          <div className="space-y-6 text-start" id="panel-crm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h4 className="text-base font-bold text-[#0B1F3A]">{L({ en: "Customer Relationship Management (CRM)", ar: "إدارة علاقات العملاء (CRM)", fr: "Gestion de la relation client (CRM)", es: "Gestión de relaciones con clientes (CRM)" })}</h4>
                <p className="text-xs text-slate-500">{L({ en: "Track prospective client pipeline, corporate contact emails, and estimated contract values.", ar: "متابعة العملاء المحتملين وبريد الشركات وقيمة العقود التقديرية.", fr: "Suivez le pipeline des prospects, les e-mails de contact et la valeur estimée des contrats.", es: "Siga el pipeline de prospectos, correos corporativos y valor estimado de contratos." })}</p>
              </div>
            </div>

            {/* Quick Prospect Adder */}
            <form onSubmit={handleAddCrm} className="p-4 bg-slate-50 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-4 items-end border border-slate-100/50">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "Lead Name", ar: "اسم العميل المحتمل", fr: "Nom du prospect", es: "Nombre del prospecto" })}</label>
                <input 
                  type="text" 
                  placeholder={L({ en: "Client Name...", ar: "اسم العميل...", fr: "Nom du client...", es: "Nombre del cliente..." })} 
                  value={newCrmName} 
                  onChange={(e) => setNewCrmName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "Target Brand", ar: "العلامة المستهدفة", fr: "Marque cible", es: "Marca objetivo" })}</label>
                <select 
                  value={newCrmBrand} 
                  onChange={(e) => setNewCrmBrand(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                >
                  {systemBrands.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">{L({ en: "Estimated Deal (EGP)", ar: "القيمة التقديرية (ج.م)", fr: "Contrat estimé (EGP)", es: "Acuerdo estimado (EGP)" })}</label>
                <input 
                  type="number" 
                  placeholder="50000" 
                  value={newCrmVal} 
                  onChange={(e) => setNewCrmVal(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-[#1565C0] hover:bg-blue-800 text-white font-bold text-xs py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {L({ en: "Add Lead", ar: "إضافة عميل محتمل", fr: "Ajouter un prospect", es: "Agregar prospecto" })}
              </button>
            </form>

            {/* CRM Customer List */}
            <div className="border border-slate-100 rounded-xl overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[9px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4 text-start">{L({ en: "Customer", ar: "العميل", fr: "Client", es: "Cliente" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Affiliated Brand", ar: "العلامة التابعة", fr: "Marque affiliée", es: "Marca afiliada" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Contact Info", ar: "بيانات التواصل", fr: "Coordonnées", es: "Contacto" })}</th>
                    <th className="py-3 px-4 text-end">{L({ en: "Contract Deal Val", ar: "قيمة العقد", fr: "Valeur du contrat", es: "Valor del contrato" })}</th>
                    <th className="py-3 px-4 text-center">{L({ en: "Pipeline Status", ar: "حالة المسار", fr: "Statut du pipeline", es: "Estado del pipeline" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {customers.map(cust => (
                    <tr key={cust.id} className="hover:bg-slate-50/20">
                      <td className="py-3 px-4 font-bold text-slate-900">{cust.name}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded text-[10px]">{cust.brand}</span>
                      </td>
                      <td className="py-3 px-4 space-y-0.5">
                        <p className="text-slate-500 font-medium">{cust.email}</p>
                        <p className="text-[10px] text-slate-400">{cust.phone}</p>
                      </td>
                      <td className="py-3 px-4 text-end font-bold text-[#0B1F3A]">{formatCurrency(cust.contractVal)}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          cust.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"
                        }`}>
                          {cust.status === "Active"
                            ? L({ en: "Active", ar: "نشط", fr: "Actif", es: "Activo" })
                            : cust.status === "Prospect"
                            ? L({ en: "Prospect", ar: "محتمل", fr: "Prospect", es: "Prospecto" })
                            : L({ en: "Closed", ar: "مغلق", fr: "Fermé", es: "Cerrado" })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- 3. CONTRACTS PANEL --- */}
        {activeSubTab === "Contracts" && (
          <div className="space-y-6 text-start" id="panel-contracts">
            <div>
              <h4 className="text-base font-bold text-[#0B1F3A]">{L({ en: "Corporate Contracts Registry", ar: "سجل العقود المؤسسية", fr: "Registre des contrats d'entreprise", es: "Registro de contratos corporativos" })}</h4>
              <p className="text-xs text-slate-500">{L({ en: "Track business client service agreements, durations, and financial yields.", ar: "متابعة اتفاقيات خدمات العملاء ومدتها والعوائد المالية.", fr: "Suivez les accords de service clients, les durées et les rendements financiers.", es: "Siga acuerdos de servicio con clientes, duraciones y rendimientos financieros." })}</p>
            </div>
            <div className="border border-slate-100 rounded-xl overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[9px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4 text-start">{L({ en: "Client Name", ar: "اسم العميل", fr: "Nom du client", es: "Nombre del cliente" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Agreement / Contract Title", ar: "عنوان العقد / الاتفاقية", fr: "Titre du contrat", es: "Título del contrato" })}</th>
                    <th className="py-3 px-4 text-end">{L({ en: "Financial Value", ar: "القيمة المالية", fr: "Valeur financière", es: "Valor financiero" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Term Duration", ar: "مدة العقد", fr: "Durée du terme", es: "Duración" })}</th>
                    <th className="py-3 px-4 text-center">{L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {contracts.map(contract => (
                    <tr key={contract.id} className="hover:bg-slate-50/20">
                      <td className="py-3 px-4 font-bold text-slate-900">{contract.clientName}</td>
                      <td className="py-3 px-4 font-medium text-slate-500">{contract.title}</td>
                      <td className="py-3 px-4 text-end font-bold text-[#0B1F3A]">{formatCurrency(contract.value)}</td>
                      <td className="py-3 px-4 text-[11px] text-slate-500">
                        {contract.startDate} {L({ en: "to", ar: "إلى", fr: "au", es: "a" })} {contract.endDate}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase">
                          {contract.status === "Active"
                            ? L({ en: "Active", ar: "ساري", fr: "Actif", es: "Activo" })
                            : contract.status === "Expired"
                            ? L({ en: "Expired", ar: "منتهي", fr: "Expiré", es: "Vencido" })
                            : L({ en: "Draft", ar: "مسودة", fr: "Brouillon", es: "Borrador" })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- 4. INVOICES PANEL --- */}
        {activeSubTab === "Invoices" && (
          <div className="space-y-6 text-start" id="panel-invoices">
            <div>
              <h4 className="text-base font-bold text-[#0B1F3A]">{L({ en: "Customer Billing & Invoices", ar: "فواتير العملاء والتحصيل", fr: "Facturation clients", es: "Facturación de clientes" })}</h4>
              <p className="text-xs text-slate-500">{L({ en: "Invoice ledgers, payment schedules, and outstanding client debts.", ar: "دفاتر الفواتير وجداول السداد والمديونيات المستحقة.", fr: "Registres de factures, échéanciers et créances en cours.", es: "Registros de facturas, calendarios de pago y saldos pendientes." })}</p>
            </div>
            <div className="border border-slate-100 rounded-xl overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[9px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4 text-start">{L({ en: "Invoice #", ar: "رقم الفاتورة", fr: "N° Facture", es: "N.º Factura" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Affiliated Brand", ar: "العلامة التابعة", fr: "Marque affiliée", es: "Marca afiliada" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Client Name", ar: "اسم العميل", fr: "Nom du client", es: "Nombre del cliente" })}</th>
                    <th className="py-3 px-4 text-end">{L({ en: "Billing Amount", ar: "قيمة الفاتورة", fr: "Montant facturé", es: "Monto facturado" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Due Date", ar: "تاريخ الاستحقاق", fr: "Date d'échéance", es: "Fecha de vencimiento" })}</th>
                    <th className="py-3 px-4 text-center">{L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50/20">
                      <td className="py-3 px-4 font-bold text-[#0B1F3A]">{inv.invoiceNo}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded text-[10px]">{inv.brand}</span>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-500">{inv.clientName}</td>
                      <td className="py-3 px-4 text-end font-bold text-slate-900">{formatCurrency(inv.amount)}</td>
                      <td className="py-3 px-4 text-[11px] text-slate-500">{inv.dueDate}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          inv.status === "Paid" 
                            ? "bg-emerald-50 text-emerald-700" 
                            : inv.status === "Overdue"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-700"
                        }`}>
                          {inv.status === "Paid"
                            ? L({ en: "Paid", ar: "مدفوعة", fr: "Payée", es: "Pagada" })
                            : inv.status === "Overdue"
                            ? L({ en: "Overdue", ar: "متأخرة", fr: "En retard", es: "Vencida" })
                            : L({ en: "Unpaid", ar: "غير مدفوعة", fr: "Impayée", es: "Sin pagar" })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- 5. SUBSCRIPTIONS PANEL --- */}
        {activeSubTab === "Subscriptions" && (
          <div className="space-y-6 text-start" id="panel-subscriptions">
            <div>
              <h4 className="text-base font-bold text-[#0B1F3A]">{L({ en: "Recurring SaaS & Service Subscriptions", ar: "الاشتراكات الدورية والخدمات السحابية", fr: "Abonnements SaaS et services récurrents", es: "Suscripciones SaaS y servicios recurrentes" })}</h4>
              <p className="text-xs text-slate-500">{L({ en: "Monitor monthly platforms, hosting parameters, and digital licensing costs.", ar: "مراقبة المنصات الشهرية وتكاليف الاستضافة والتراخيص الرقمية.", fr: "Surveillez les plateformes mensuelles, l'hébergement et les licences numériques.", es: "Supervise plataformas mensuales, alojamiento y costos de licencias digitales." })}</p>
            </div>
            <div className="border border-slate-100 rounded-xl overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[9px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4 text-start">{L({ en: "Licensed Service", ar: "الخدمة المرخصة", fr: "Service sous licence", es: "Servicio con licencia" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Supporting Brand", ar: "العلامة الداعمة", fr: "Marque associée", es: "Marca asociada" })}</th>
                    <th className="py-3 px-4 text-end">{L({ en: "Subscription Cost", ar: "تكلفة الاشتراك", fr: "Coût de l'abonnement", es: "Costo de suscripción" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Next Payment Date", ar: "تاريخ الدفع القادم", fr: "Prochain paiement", es: "Próximo pago" })}</th>
                    <th className="py-3 px-4 text-center">{L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {subscriptions.map(sub => (
                    <tr key={sub.id} className="hover:bg-slate-50/20">
                      <td className="py-3 px-4 font-bold text-slate-900">{sub.service}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded text-[10px]">{sub.brand}</span>
                      </td>
                      <td className="py-3 px-4 text-end font-bold text-rose-600">{formatCurrency(sub.cost)} / {sub.billingCycle}</td>
                      <td className="py-3 px-4 text-[11px] text-slate-500">{sub.nextRenewal}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[9px] font-bold uppercase">
                          {sub.status === "Active"
                            ? L({ en: "Active", ar: "نشط", fr: "Actif", es: "Activo" })
                            : L({ en: "Paused", ar: "متوقف مؤقتاً", fr: "En pause", es: "En pausa" })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- 6. INVENTORY CONTROL PANEL --- */}
        {activeSubTab === "Inventory" && (
          <div className="space-y-6 text-start" id="panel-inventory">
            <div>
              <h4 className="text-base font-bold text-[#0B1F3A]">{L({ en: "Product & Brand Inventory Controls", ar: "مراقبة المخزون والمنتجات", fr: "Contrôle des stocks et produits", es: "Control de inventario y productos" })}</h4>
              <p className="text-xs text-slate-500">{L({ en: "Manage real-time supply levels, reorder thresholds, and unit values for retail brands.", ar: "إدارة مستويات التوريد الفورية وحدود إعادة الطلب وقيم الوحدات للعلامات التجارية.", fr: "Gérez les niveaux de stock en temps réel, les seuils de réapprovisionnement et les valeurs unitaires.", es: "Gestione niveles de suministro en tiempo real, umbrales de reposición y precios unitarios." })}</p>
            </div>
            <div className="border border-slate-100 rounded-xl overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[9px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4 text-start">{L({ en: "Stock Product Item", ar: "صنف المنتج", fr: "Article en stock", es: "Artículo en inventario" })}</th>
                    <th className="py-3 px-4 text-start">{L({ en: "Sponsoring Brand", ar: "العلامة الراعية", fr: "Marque associée", es: "Marca asociada" })}</th>
                    <th className="py-3 px-4 text-end">{L({ en: "Current Stock Level", ar: "المخزون الحالي", fr: "Niveau actuel", es: "Stock actual" })}</th>
                    <th className="py-3 px-4 text-end">{L({ en: "Reorder Threshold", ar: "حد إعادة الطلب", fr: "Seuil de réappro.", es: "Umbral de reposición" })}</th>
                    <th className="py-3 px-4 text-end">{L({ en: "Unit Price", ar: "سعر الوحدة", fr: "Prix unitaire", es: "Precio unitario" })}</th>
                    <th className="py-3 px-4 text-center">{L({ en: "Stock Safety", ar: "سلامة المخزون", fr: "État du stock", es: "Estado del stock" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {inventory.map(item => {
                    const isLowStock = item.stockLevel <= item.threshold;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/20">
                        <td className="py-3 px-4 font-bold text-slate-900">{item.name}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded text-[10px]">{item.brand}</span>
                        </td>
                        <td className={`py-3 px-4 text-end font-bold ${isLowStock ? "text-rose-600" : "text-slate-800"}`}>
                          {formatNumber(item.stockLevel)} {L({ en: "units", ar: "وحدة", fr: "unités", es: "unidades" })}
                        </td>
                        <td className="py-3 px-4 text-end text-slate-500 font-medium">{formatNumber(item.threshold)} {L({ en: "units", ar: "وحدة", fr: "unités", es: "unidades" })}</td>
                        <td className="py-3 px-4 text-end font-bold text-[#0B1F3A]">{formatCurrency(item.unitPrice)}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                            isLowStock ? "bg-rose-50 text-rose-700 animate-pulse" : "bg-emerald-50 text-emerald-700"
                          }`}>
                            {isLowStock && <AlertCircle className="w-3 h-3 shrink-0" />}
                            {isLowStock
                              ? L({ en: "Low Stock Alert", ar: "تنبيه انخفاض المخزون", fr: "Alerte stock bas", es: "Alerta de stock bajo" })
                              : L({ en: "Safe Stock", ar: "مخزون آمن", fr: "Stock sûr", es: "Stock seguro" })}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* --- HIGH RESOLUTION PHOTO LIGHTBOX / VIEWER MODAL --- */}
      {previewImageModal && (
        <div 
          dir={dir}
          onClick={() => setPreviewImageModal(null)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-700 animate-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]"
          >
            <div className="p-4 bg-[#0B1F3A] text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <h4 className="text-sm font-black">{previewImageModal.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImageModal(null)}
                className="p-1 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 bg-slate-900 flex items-center justify-center overflow-auto max-h-[78vh]">
              <img 
                src={previewImageModal.url} 
                alt={previewImageModal.title} 
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto max-w-full object-contain rounded-lg shadow-lg border border-slate-700 bg-white"
              />
            </div>
            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">{L({ en: "Clear physical document copy stored securely in employee records.", ar: "نسخة مستند واضحة محفوظة بأمان في سجلات الموظف.", fr: "Copie de document conservée en sécurité dans les dossiers employés.", es: "Copia de documento almacenada de forma segura en registros de empleados." })}</span>
              <button
                type="button"
                onClick={() => setPreviewImageModal(null)}
                className="px-4 py-1.5 bg-[#0B1F3A] hover:bg-slate-800 text-white rounded-lg font-bold transition-colors cursor-pointer"
              >
                {L({ en: "Close Preview", ar: "إغلاق المعاينة", fr: "Fermer l'aperçu", es: "Cerrar vista previa" })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
