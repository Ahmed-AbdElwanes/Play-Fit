import React, { useState, useMemo } from "react";
import { 
  Users, 
  UserPlus, 
  Building2, 
  Search, 
  Filter, 
  Plus, 
  Pencil, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  DollarSign, 
  Phone, 
  Calendar, 
  Dumbbell, 
  CreditCard, 
  Eye, 
  X, 
  Printer, 
  FileText,
  ChevronRight,
  ShieldCheck,
  Receipt
} from "lucide-react";
import { 
  PlayFitBranch, 
  PlayFitSubscriber, 
  PlayFitSubscriberStatus, 
  PlayFitPayment,
  Transaction
} from "../types";
import { useLanguage, translateSubscriberStatus, translatePaymentMethod } from "../i18n";

interface PlayFitSubscribersViewProps {
  playfitBranches: PlayFitBranch[];
  setPlayfitBranches: React.Dispatch<React.SetStateAction<PlayFitBranch[]>>;
  playfitSubscribers: PlayFitSubscriber[];
  setPlayfitSubscribers: React.Dispatch<React.SetStateAction<PlayFitSubscriber[]>>;
  onAddTransaction?: (tx: Omit<Transaction, "id">) => void;
  triggerToast?: (msg: string, type: "success" | "error" | "info") => void;
}

export default function PlayFitSubscribersView({
  playfitBranches,
  setPlayfitBranches,
  playfitSubscribers,
  setPlayfitSubscribers,
  onAddTransaction,
  triggerToast = () => {}
}: PlayFitSubscribersViewProps) {
  const { language, L, dir, formatNumber, formatCurrency } = useLanguage();

  // Filters & Search
  const [selectedBranchId, setSelectedBranchId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sportFilter, setSportFilter] = useState<string>("all");

  // Modals state
  const [showAddSubModal, setShowAddSubModal] = useState(false);
  const [editingSub, setEditingSub] = useState<PlayFitSubscriber | null>(null);
  const [recordingPaymentSub, setRecordingPaymentSub] = useState<PlayFitSubscriber | null>(null);
  const [viewingSubDetails, setViewingSubDetails] = useState<PlayFitSubscriber | null>(null);

  const [showAddBranchModal, setShowAddBranchModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState<PlayFitBranch | null>(null);

  // Subscriber Form State
  const [subName, setSubName] = useState("");
  const [subBranchId, setSubBranchId] = useState("");
  const [subPhotoUrl, setSubPhotoUrl] = useState("");
  const [subPhone, setSubPhone] = useState("");
  const [subWhatsapp, setSubWhatsapp] = useState("");
  const [subSport, setSubSport] = useState("CrossFit & Fitness (كروس فيت)");
  const [subPlan, setSubPlan] = useState("اشتراك شهري (1 شهر)");
  const [subStartDate, setSubStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [subEndDate, setSubEndDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split("T")[0];
  });
  const [subFee, setSubFee] = useState("1500");
  const [subPaid, setSubPaid] = useState("1500");
  const [subStatus, setSubStatus] = useState<PlayFitSubscriberStatus>("نشط");
  const [subGender, setSubGender] = useState<"ذكر" | "أنثى">("ذكر");
  const [subAge, setSubAge] = useState("25");
  const [subNotes, setSubNotes] = useState("");

  // Branch Form State
  const [branchName, setBranchName] = useState("");
  const [branchCity, setBranchCity] = useState("القاهرة");
  const [branchPhone, setBranchPhone] = useState("");
  const [branchManager, setBranchManager] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchStatus, setBranchStatus] = useState<"Active" | "Inactive">("Active");

  // Payment Form State
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("Cash");
  const [payDate, setPayDate] = useState(new Date().toISOString().split("T")[0]);
  const [payReceipt, setPayReceipt] = useState("");
  const [payNote, setPayNote] = useState("سداد قسط اشتراك");

  const currentBranch = useMemo(() => {
    if (selectedBranchId === "all") return null;
    return playfitBranches.find(b => b.id === selectedBranchId) || null;
  }, [selectedBranchId, playfitBranches]);

  // Filtered subscribers
  const filteredSubscribers = useMemo(() => {
    return playfitSubscribers.filter(sub => {
      if (selectedBranchId !== "all" && sub.branchId !== selectedBranchId) return false;
      if (statusFilter !== "all" && sub.status !== statusFilter) return false;
      if (sportFilter !== "all" && !sub.sport.toLowerCase().includes(sportFilter.toLowerCase())) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = sub.name.toLowerCase().includes(q);
        const matchesPhone = sub.phone.includes(q) || (sub.whatsapp && sub.whatsapp.includes(q));
        const matchesSport = sub.sport.toLowerCase().includes(q);
        const matchesPlan = sub.planName.toLowerCase().includes(q);
        const matchesBranch = sub.branchName.toLowerCase().includes(q);
        if (!matchesName && !matchesPhone && !matchesSport && !matchesPlan && !matchesBranch) {
          return false;
        }
      }

      return true;
    });
  }, [playfitSubscribers, selectedBranchId, statusFilter, sportFilter, searchQuery]);

  // Overall Statistics
  const stats = useMemo(() => {
    const list = selectedBranchId === "all" ? playfitSubscribers : playfitSubscribers.filter(s => s.branchId === selectedBranchId);
    const total = list.length;
    const active = list.filter(s => s.status === "نشط").length;
    const frozen = list.filter(s => s.status === "مجمد").length;
    const expired = list.filter(s => s.status === "منتهي الصلاحية").length;
    const totalFees = list.reduce((sum, s) => sum + (s.fee || 0), 0);
    const totalPaid = list.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
    const totalRemaining = list.reduce((sum, s) => sum + (s.remainingAmount || 0), 0);

    return { total, active, frozen, expired, totalFees, totalPaid, totalRemaining };
  }, [playfitSubscribers, selectedBranchId]);

  // Handle Photo Upload
  const handlePhotoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setSubPhotoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Save new subscriber
  const handleSaveSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) {
      alert(L({
        en: "Please enter the athlete name",
        ar: "يرجى إدخال اسم اللاعب",
        fr: "Veuillez saisir le nom de l'athlète",
        es: "Por favor ingrese el nombre del atleta"
      }));
      return;
    }

    const branch = playfitBranches.find(b => b.id === (subBranchId || playfitBranches[0]?.id));
    const feeNum = parseFloat(subFee) || 0;
    const paidNum = parseFloat(subPaid) || 0;
    const remNum = Math.max(0, feeNum - paidNum);

    const initialPayments: PlayFitPayment[] = [];
    if (paidNum > 0) {
      initialPayments.push({
        id: `pay-${Date.now().toString().slice(-6)}`,
        date: subStartDate,
        amount: paidNum,
        method: "Cash",
        receiptNumber: `REC-${Date.now().toString().slice(-4)}`,
        note: L({
          en: "Subscription registration payment",
          ar: "دفعة تسجيل اشتراك",
          fr: "Paiement d'inscription à l'abonnement",
          es: "Pago de registro de suscripción"
        })
      });
    }

    const newSub: PlayFitSubscriber = {
      id: `pf-sub-${Date.now().toString().slice(-6)}`,
      branchId: branch?.id || playfitBranches[0]?.id || "pf-br-01",
      branchName: branch?.name || playfitBranches[0]?.name || L({
        en: "Main Branch",
        ar: "الفرع الرئيسي",
        fr: "Agence Principale",
        es: "Sede Principal"
      }),
      name: subName.trim(),
      photoUrl: subPhotoUrl.trim() || undefined,
      phone: subPhone.trim() || "01000000000",
      whatsapp: subWhatsapp.trim() || subPhone.trim() || "01000000000",
      sport: subSport.trim() || L({
        en: "Fitness & Sports",
        ar: "لياقة بدنية ورياضة",
        fr: "Fitness & Sport",
        es: "Fitness y Deportes"
      }),
      planName: subPlan.trim() || L({
        en: "Monthly Membership",
        ar: "اشتراك شهري",
        fr: "Abonnement Mensuel",
        es: "Suscripción Mensual"
      }),
      startDate: subStartDate,
      endDate: subEndDate,
      fee: feeNum,
      paidAmount: paidNum,
      remainingAmount: remNum,
      status: subStatus,
      gender: subGender,
      age: subAge ? parseInt(subAge) || 20 : 20,
      paymentHistory: initialPayments,
      notes: subNotes.trim(),
      createdAt: new Date().toISOString().split("T")[0]
    };

    setPlayfitSubscribers(prev => [newSub, ...prev]);

    // Automatically record an Income transaction in the Daily Ledger
    if (paidNum > 0 && onAddTransaction) {
      onAddTransaction({
        date: subStartDate,
        time: new Date().toTimeString().split(" ")[0].substring(0, 5),
        brand: "Play Fit",
        branchId: newSub.branchId,
        branchName: newSub.branchName,
        subscriberId: newSub.id,
        subscriberName: newSub.name,
        category: "Memberships & Subscriptions",
        type: "Income",
        amount: paidNum,
        paymentMethod: "Cash",
        description: L({
          en: `New athlete subscription: ${newSub.name} (${newSub.branchName}) - Plan ${newSub.planName}`,
          ar: `اشتراك لاعب جديد: ${newSub.name} (${newSub.branchName}) - باقة ${newSub.planName}`,
          fr: `Nouvel abonnement athlète : ${newSub.name} (${newSub.branchName}) - Forfait ${newSub.planName}`,
          es: `Nueva suscripción de atleta: ${newSub.name} (${newSub.branchName}) - Plan ${newSub.planName}`
        }),
        status: "Paid"
      });
    }

    setShowAddSubModal(false);
    setSubName("");
    setSubPhone("");
    setSubWhatsapp("");
    setSubPhotoUrl("");
    setSubNotes("");
    triggerToast(L({
      en: `Subscriber "${newSub.name}" registered successfully in ${newSub.branchName}`,
      ar: `تم تسجيل المشترك "${newSub.name}" بنجاح في ${newSub.branchName}`,
      fr: `L'abonné « ${newSub.name} » a été enregistré dans ${newSub.branchName}`,
      es: `Suscriptor "${newSub.name}" registrado con éxito en ${newSub.branchName}`
    }), "success");
  };

  // Update existing subscriber
  const handleUpdateSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSub) return;

    const fee = editingSub.fee || 0;
    const paid = editingSub.paidAmount || 0;
    const rem = Math.max(0, fee - paid);

    const updated: PlayFitSubscriber = {
      ...editingSub,
      remainingAmount: rem
    };

    setPlayfitSubscribers(prev => prev.map(s => s.id === updated.id ? updated : s));
    setEditingSub(null);
    triggerToast(L({
      en: `Saved changes for subscriber "${updated.name}"`,
      ar: `تم حفظ تعديل المشترك "${updated.name}"`,
      fr: `Modifications enregistrées pour l'abonné « ${updated.name} »`,
      es: `Cambios guardados para el suscriptor "${updated.name}"`
    }), "success");
  };

  // Delete subscriber
  const handleDeleteSubscriber = (subId: string, name: string) => {
    if (window.confirm(L({
      en: `Are you sure you want to delete subscriber "${name}"?`,
      ar: `هل أنت متأكد من حذف المشترك "${name}"؟`,
      fr: `Êtes-vous sûr de vouloir supprimer l'abonné « ${name} » ?`,
      es: `¿Está seguro de que desea eliminar al suscriptor "${name}"?`
    }))) {
      setPlayfitSubscribers(prev => prev.filter(s => s.id !== subId));
      triggerToast(L({
        en: `Deleted subscriber profile "${name}"`,
        ar: `تم حذف ملف المشترك "${name}"`,
        fr: `Profil d'abonné « ${name} » supprimé`,
        es: `Perfil del suscriptor "${name}" eliminado`
      }), "success");
    }
  };

  // Record Installment Payment
  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordingPaymentSub) return;
    const amountNum = parseFloat(payAmount);
    if (!amountNum || amountNum <= 0) {
      alert(L({
        en: "Please enter a valid amount",
        ar: "يرجى إدخال مبلغ صحيح",
        fr: "Veuillez saisir un montant valide",
        es: "Por favor ingrese un monto válido"
      }));
      return;
    }

    const newPayment: PlayFitPayment = {
      id: `pay-${Date.now().toString().slice(-6)}`,
      date: payDate,
      amount: amountNum,
      method: payMethod,
      receiptNumber: payReceipt.trim() || `REC-${Date.now().toString().slice(-4)}`,
      note: payNote.trim() || L({
        en: "Installment payment",
        ar: "سداد قسط",
        fr: "Paiement d'échéance",
        es: "Pago de cuota"
      })
    };

    const newPaid = (recordingPaymentSub.paidAmount || 0) + amountNum;
    const newRem = Math.max(0, (recordingPaymentSub.fee || 0) - newPaid);

    const updatedSub: PlayFitSubscriber = {
      ...recordingPaymentSub,
      paidAmount: newPaid,
      remainingAmount: newRem,
      paymentHistory: [newPayment, ...(recordingPaymentSub.paymentHistory || [])],
      status: newRem === 0 && recordingPaymentSub.status === "منتهي الصلاحية" ? "نشط" : recordingPaymentSub.status
    };

    setPlayfitSubscribers(prev => prev.map(s => s.id === updatedSub.id ? updatedSub : s));

    // Also register in ledger
    if (onAddTransaction) {
      onAddTransaction({
        date: payDate,
        time: new Date().toTimeString().split(" ")[0].substring(0, 5),
        brand: "Play Fit",
        branchId: recordingPaymentSub.branchId,
        branchName: recordingPaymentSub.branchName,
        subscriberId: recordingPaymentSub.id,
        subscriberName: recordingPaymentSub.name,
        category: "Memberships & Subscriptions",
        type: "Income",
        amount: amountNum,
        paymentMethod: payMethod as any,
        description: L({
          en: `Installment payment: ${recordingPaymentSub.name} (${recordingPaymentSub.branchName}) - Receipt #${newPayment.receiptNumber}`,
          ar: `سداد قسط اشتراك: ${recordingPaymentSub.name} (${recordingPaymentSub.branchName}) - إيصال #${newPayment.receiptNumber}`,
          fr: `Paiement d'échéance : ${recordingPaymentSub.name} (${recordingPaymentSub.branchName}) - Reçu #${newPayment.receiptNumber}`,
          es: `Pago de cuota: ${recordingPaymentSub.name} (${recordingPaymentSub.branchName}) - Recibo #${newPayment.receiptNumber}`
        }),
        status: "Paid"
      });
    }

    setRecordingPaymentSub(null);
    setPayAmount("");
    setPayReceipt("");
    triggerToast(L({
      en: `Recorded payment of ${formatCurrency(amountNum)} for ${recordingPaymentSub.name}`,
      ar: `تم تسجيل سداد مبلغ ${formatCurrency(amountNum)} للاعب ${recordingPaymentSub.name}`,
      fr: `Paiement de ${formatCurrency(amountNum)} enregistré pour ${recordingPaymentSub.name}`,
      es: `Pago de ${formatCurrency(amountNum)} registrado para ${recordingPaymentSub.name}`
    }), "success");
  };

  // Branch CRUD
  const handleSaveBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim()) {
      alert(L({
        en: "Please enter the branch name",
        ar: "يرجى إدخال اسم الفرع",
        fr: "Veuillez saisir le nom de l'agence",
        es: "Por favor ingrese el nombre de la sede"
      }));
      return;
    }

    if (editingBranch) {
      setPlayfitBranches(prev => prev.map(b => b.id === editingBranch.id ? {
        ...editingBranch,
        name: branchName.trim(),
        city: branchCity,
        phone: branchPhone.trim(),
        managerName: branchManager.trim(),
        address: branchAddress.trim(),
        status: branchStatus
      } : b));
      setEditingBranch(null);
      triggerToast(L({
        en: `Updated branch "${branchName}"`,
        ar: `تم تعديل فرع "${branchName}"`,
        fr: `Agence « ${branchName} » mise à jour`,
        es: `Sede "${branchName}" actualizada`
      }), "success");
    } else {
      const newBr: PlayFitBranch = {
        id: `pf-br-${Date.now().toString().slice(-6)}`,
        name: branchName.trim(),
        city: branchCity,
        phone: branchPhone.trim(),
        managerName: branchManager.trim() || L({
          en: "General Manager",
          ar: "المدير العام",
          fr: "Directeur Général",
          es: "Gerente General"
        }),
        address: branchAddress.trim() || branchCity,
        status: branchStatus,
        createdAt: new Date().toISOString().split("T")[0]
      };
      setPlayfitBranches(prev => [...prev, newBr]);
      setShowAddBranchModal(false);
      triggerToast(L({
        en: `New branch "${newBr.name}" added successfully`,
        ar: `تم إضافة الفرع الجديد "${newBr.name}" بنجاح`,
        fr: `Nouvelle agence « ${newBr.name} » ajoutée avec succès`,
        es: `Nueva sede "${newBr.name}" agregada con éxito`
      }), "success");
    }

    setBranchName("");
    setBranchPhone("");
    setBranchManager("");
    setBranchAddress("");
  };

  const handleDeleteBranch = (branchId: string, name: string) => {
    if (playfitBranches.length <= 1) {
      alert(L({
        en: "Cannot delete the only remaining branch in the club.",
        ar: "لا يمكن حذف الفرع الوحيد المتبقي بالنادي.",
        fr: "Impossible de supprimer la seule agence restante du club.",
        es: "No se puede eliminar la única sede restante del club."
      }));
      return;
    }
    if (window.confirm(L({
      en: `Are you sure you want to delete branch "${name}"?`,
      ar: `هل أنت متأكد من حذف فرع "${name}"؟`,
      fr: `Êtes-vous sûr de vouloir supprimer l'agence « ${name} » ?`,
      es: `¿Está seguro de que desea eliminar la sede "${name}"?`
    }))) {
      setPlayfitBranches(prev => prev.filter(b => b.id !== branchId));
      if (selectedBranchId === branchId) setSelectedBranchId("all");
      triggerToast(L({
        en: `Deleted branch "${name}"`,
        ar: `تم حذف فرع "${name}"`,
        fr: `Agence « ${name} » supprimée`,
        es: `Sede "${name}" eliminada`
      }), "success");
    }
  };

  return (
    <div className="space-y-6" id="playfit-subscribers-view" dir={dir}>
      {/* 1. Header Banner & Quick Branch Selector */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-black">
              <Dumbbell className="w-3.5 h-3.5" />
              <span>{L({
                en: "Play Fit Clubs & Academies Management System",
                ar: "منظومة إدارة أندية وأكاديميات بلاي فيت",
                fr: "Système de Gestion des Clubs & Académies Play Fit",
                es: "Sistema de Gestión de Clubes y Academias Play Fit"
              })}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {currentBranch
                ? L({
                    en: `Subscribers & Athletes Management • ${currentBranch.name}`,
                    ar: `إدارة المشتركين واللاعبين • ${currentBranch.name}`,
                    fr: `Gestion des Abonnés & Athlètes • ${currentBranch.name}`,
                    es: `Gestión de Suscriptores y Atletas • ${currentBranch.name}`
                  })
                : L({
                    en: "Play Fit Branches & Athletes Management",
                    ar: "إدارة فروع ولاعبي نادي بلاي فيت",
                    fr: "Gestion des Agences & Athlètes Play Fit",
                    es: "Gestión de Sedes y Atletas Play Fit"
                  })}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {L({
                en: "Comprehensive registry for all club members and athletes, membership renewals, installment & dues tracking, and instant payment receipts.",
                ar: "سجل شامل لجميع أعضاء النادي واللاعبين، تجديد الاشتراكات، متابعة الأقساط والمستحقات، وإصدار إيصالات السداد اللحظية.",
                fr: "Registre complet de tous les membres et athlètes, renouvellement d'abonnements, suivi des échéances et reçus de paiement instantanés.",
                es: "Registro integral de todos los miembros y atletas, renovación de suscripciones, seguimiento de cuotas y emisión instantánea de recibos."
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setBranchName("");
                setBranchCity(L({ en: "Cairo", ar: "القاهرة", fr: "Le Caire", es: "El Cairo" }));
                setBranchPhone("");
                setBranchManager("");
                setBranchAddress("");
                setBranchStatus("Active");
                setEditingBranch(null);
                setShowAddBranchModal(true);
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800/80 hover:bg-slate-700 text-white border border-slate-700 transition-all flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>{L({
                en: "+ Add Club Branch",
                ar: "+ إضافة فرع للنادي",
                fr: "+ Ajouter une agence",
                es: "+ Añadir sede del club"
              })}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (playfitBranches.length === 0) {
                  alert(L({
                    en: "Notice: Please add a club branch first to link athletes and subscribers accurately.",
                    ar: "تنبيه: يجب إضافة فرع للنادي أولاً لربط اللاعبين والمشتركين به بدقة.",
                    fr: "Avis : Veuillez d'abord ajouter une agence pour associer les athlètes.",
                    es: "Aviso: Debe agregar una sede del club primero para vincular a los atletas."
                  }));
                  setBranchName("");
                  setBranchCity(L({ en: "Cairo", ar: "القاهرة", fr: "Le Caire", es: "El Cairo" }));
                  setBranchPhone("");
                  setBranchManager("");
                  setBranchAddress("");
                  setBranchStatus("Active");
                  setEditingBranch(null);
                  setShowAddBranchModal(true);
                  return;
                }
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
              className="px-5 py-2.5 rounded-xl text-xs font-black bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 transform hover:-translate-y-0.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>{L({
                en: "+ Register New Athlete",
                ar: "+ تسجيل لاعب جديد",
                fr: "+ Inscrire un athlète",
                es: "+ Registrar nuevo atleta"
              })}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>{L({ en: "Total Athletes", ar: "إجمالي اللاعبين", fr: "Total Athlètes", es: "Total Atletas" })}</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">
            {formatNumber(stats.total)}{" "}
            <span className="text-xs text-slate-400 font-normal">
              {L({ en: "members", ar: "عضو", fr: "membres", es: "miembros" })}
            </span>
          </p>
          <p className="text-[10px] text-slate-500">
            {L({ en: "Registered at club", ar: "مسجلين بالنادي", fr: "Inscrits au club", es: "Registrados en el club" })}
          </p>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>{L({ en: "Active Plans", ar: "الاشتراكات النشطة", fr: "Abonnements Actifs", es: "Suscripciones Activas" })}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-600 font-mono">{formatNumber(stats.active)}</p>
          <p className="text-[10px] text-emerald-700 font-medium">
            {L({ en: "Ongoing training", ar: "سارية وجارية التمارين", fr: "Entraînements en cours", es: "Entrenamientos activos" })}
          </p>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>{L({ en: "Frozen & Expired", ar: "المجمد والمنتهي", fr: "Suspendus & Expirés", es: "Congelados y Vencidos" })}</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-xl font-black text-amber-600 font-mono">
            {formatNumber(stats.frozen)}{" "}
            <span className="text-xs text-rose-500">
              ({formatNumber(stats.expired)} {L({ en: "expired", ar: "منتهي", fr: "expirés", es: "vencidos" })})
            </span>
          </p>
          <p className="text-[10px] text-slate-500">
            {L({ en: "Need follow-up & renewal", ar: "يحتاجون متابعة وتجديد", fr: "Suivi & renouvellement requis", es: "Requieren seguimiento" })}
          </p>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>{L({ en: "Total Subscription Fees", ar: "إجمالي رسوم الاشتراكات", fr: "Total des Cotisations", es: "Total de Cuotas" })}</span>
            <DollarSign className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-lg font-black text-slate-900 font-mono">{formatCurrency(stats.totalFees)}</p>
          <p className="text-[10px] text-slate-500">
            {L({ en: "Total contracts value", ar: "القيمة الإجمالية للعقود", fr: "Valeur totale des contrats", es: "Valor total de contratos" })}
          </p>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>{L({ en: "Actual Collected", ar: "المحصل الفعلي", fr: "Encaissé Réel", es: "Recaudado Real" })}</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-lg font-black text-emerald-600 font-mono">{formatCurrency(stats.totalPaid)}</p>
          <p className="text-[10px] text-emerald-700 font-medium">
            {L({ en: "Collected into treasury", ar: "تم تحصيلها في الخزينة", fr: "Encaissé en trésorerie", es: "Recaudado en tesorería" })}
          </p>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>{L({ en: "Remaining Dues", ar: "أقساط متبقية", fr: "Échéances Restantes", es: "Cuotas Pendientes" })}</span>
            <AlertCircle className="w-4 h-4 text-amber-600" />
          </div>
          <p className={`text-lg font-black font-mono ${stats.totalRemaining > 0 ? "text-amber-600" : "text-emerald-600"}`}>
            {formatCurrency(stats.totalRemaining)}
          </p>
          <p className="text-[10px] text-slate-500">
            {L({ en: "Due from members", ar: "مستحقة على الأعضاء", fr: "Dû par les membres", es: "Pendiente de socios" })}
          </p>
        </div>
      </div>

      {/* 3. Filter Toolbar & Branch Navigation Tabs */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Branch Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600 me-1">
              {L({ en: "Filter Branch:", ar: "تصفية الفرع:", fr: "Filtrer par agence :", es: "Filtrar sede:" })}
            </span>
            <button
              type="button"
              onClick={() => setSelectedBranchId("all")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedBranchId === "all"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {L({
                en: `All Branches (${formatNumber(playfitSubscribers.length)})`,
                ar: `جميع الفروع (${formatNumber(playfitSubscribers.length)})`,
                fr: `Toutes les agences (${formatNumber(playfitSubscribers.length)})`,
                es: `Todas las sedes (${formatNumber(playfitSubscribers.length)})`
              })}
            </button>
            {playfitBranches.map(br => {
              const count = playfitSubscribers.filter(s => s.branchId === br.id).length;
              return (
                <button
                  key={br.id}
                  type="button"
                  onClick={() => setSelectedBranchId(br.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedBranchId === br.id
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{br.name} ({formatNumber(count)})</span>
                </button>
              );
            })}
          </div>

          {/* Quick status filter */}
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-hidden focus:border-emerald-600"
            >
              <option value="all">{L({ en: "All Statuses", ar: "كل الحالات", fr: "Tous les statuts", es: "Todos los estados" })}</option>
              <option value="نشط">{L({ en: "Active Only", ar: "نشط فقط", fr: "Actifs uniquement", es: "Solo activos" })}</option>
              <option value="مجمد">{L({ en: "Frozen Only", ar: "مجمد فقط", fr: "Suspendus uniquement", es: "Solo congelados" })}</option>
              <option value="منتهي الصلاحية">{translateSubscriberStatus("منتهي الصلاحية", language)}</option>
            </select>
          </div>
        </div>

        {/* Search & Sport Filter */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-3 border-t border-slate-100">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-3" />
            <input
              type="text"
              placeholder={L({
                en: "Search by name, phone, sport, or plan...",
                ar: "ابحث بالاسم، رقم الهاتف، نوع الرياضة أو الخطة...",
                fr: "Rechercher par nom, téléphone, sport ou forfait...",
                es: "Buscar por nombre, teléfono, deporte o plan..."
              })}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full ps-10 pe-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:border-emerald-600 focus:bg-white"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs text-rose-600 hover:underline px-2 cursor-pointer"
            >
              {L({ en: "Clear Search", ar: "إلغاء البحث", fr: "Effacer", es: "Limpiar búsqueda" })}
            </button>
          )}
        </div>
      </div>

      {/* 4. Branches Overview (Collapsible / Summary) */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-600" />
            <span>{L({
              en: `Registered Club Branches (${formatNumber(playfitBranches.length)})`,
              ar: `فروع النادي المسجلة (${formatNumber(playfitBranches.length)} فرع)`,
              fr: `Agences du club enregistrées (${formatNumber(playfitBranches.length)})`,
              es: `Sedes del club registradas (${formatNumber(playfitBranches.length)})`
            })}</span>
          </h3>
          <span className="text-[11px] text-slate-500 font-mono">
            {L({ en: "Play Fit Central Hub", ar: "نظام بلاي فيت المركزي", fr: "Système Central Play Fit", es: "Sistema Central Play Fit" })}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {playfitBranches.map(br => {
            const brSubs = playfitSubscribers.filter(s => s.branchId === br.id);
            const activeCount = brSubs.filter(s => s.status === "نشط").length;
            const collected = brSubs.reduce((sum, s) => sum + (s.paidAmount || 0), 0);

            return (
              <div 
                key={br.id}
                className={`bg-white border rounded-xl p-4 space-y-2 transition-all ${
                  selectedBranchId === br.id ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs" : "border-slate-200/90"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-emerald-600" />
                      <span>{br.name}</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {br.city} • {L({ en: "Phone:", ar: "هاتف:", fr: "Tél :", es: "Tel:" })} {br.phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBranch(br);
                        setBranchName(br.name);
                        setBranchCity(br.city);
                        setBranchPhone(br.phone);
                        setBranchManager(br.managerName);
                        setBranchAddress(br.address);
                        setBranchStatus(br.status);
                        setShowAddBranchModal(true);
                      }}
                      className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title={L({ en: "Edit branch details", ar: "تعديل بيانات الفرع", fr: "Modifier l'agence", es: "Editar datos de sede" })}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBranch(br.id, br.name)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title={L({ en: "Delete branch", ar: "حذف الفرع", fr: "Supprimer l'agence", es: "Eliminar sede" })}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center pt-1 text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      {L({ en: "Subscribers", ar: "المشتركون", fr: "Abonnés", es: "Suscriptores" })}
                    </span>
                    <strong className="text-slate-900 font-mono">
                      {formatNumber(activeCount)} {L({ en: "active", ar: "نشط", fr: "actifs", es: "activos" })} / {formatNumber(brSubs.length)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      {L({ en: "Collected", ar: "المحصل", fr: "Encaissé", es: "Recaudado" })}
                    </span>
                    <strong className="text-emerald-700 font-mono">{formatCurrency(collected)}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Subscribers Master Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs space-y-0">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <span>{L({
                en: `Athletes & Subscribers Table (${formatNumber(filteredSubscribers.length)})`,
                ar: `جدول اللاعبين والمشتركين (${formatNumber(filteredSubscribers.length)} لاعب)`,
                fr: `Tableau des Athlètes & Abonnés (${formatNumber(filteredSubscribers.length)})`,
                es: `Tabla de Atletas y Suscriptores (${formatNumber(filteredSubscribers.length)})`
              })}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {L({
                en: "Click any athlete to view profile details, pay an installment, or edit membership",
                ar: "انقر على أي لاعب لعرض بياناته أو سداد قسط أو تعديل الاشتراك",
                fr: "Cliquez sur un athlète pour voir sa fiche, payer une échéance ou modifier son abonnement",
                es: "Haga clic en cualquier atleta para ver sus datos, pagar una cuota o editar la suscripción"
              })}
            </p>
          </div>
        </div>

        {filteredSubscribers.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-3">
            <Users className="w-12 h-12 mx-auto text-slate-300" />
            <p className="text-sm font-bold">
              {L({
                en: "No records match your current search criteria.",
                ar: "لا توجد سجلات تطابق معايير البحث الحالية.",
                fr: "Aucun enregistrement ne correspond à vos critères de recherche.",
                es: "No hay registros que coincidan con los criterios de búsqueda."
              })}
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedBranchId("all");
                setStatusFilter("all");
              }}
              className="text-xs text-emerald-600 font-bold hover:underline cursor-pointer"
            >
              {L({ en: "Reset Filters", ar: "إعادة ضبط الفلاتر", fr: "Réinitialiser les filtres", es: "Restablecer filtros" })}
            </button>
          </div>
        ) : (
          <>
          {/* Mobile Card List (< md) */}
          <div className="md:hidden divide-y divide-slate-100">
            {filteredSubscribers.map(sub => (
              <div key={sub.id} className="p-4 space-y-3 hover:bg-slate-50/70 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                      {sub.photoUrl ? (
                        <img src={sub.photoUrl} alt={sub.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs font-black text-slate-500">{sub.name.substring(0, 2)}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-black text-slate-900 text-xs truncate">{sub.name}</h4>
                      <p className="text-[11px] text-slate-500 font-mono">{sub.phone}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                        {sub.branchName} · {sub.sport}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                    sub.status === "نشط"
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      : sub.status === "مجمد"
                      ? "bg-amber-100 text-amber-800 border border-amber-200"
                      : "bg-rose-100 text-rose-800 border border-rose-200"
                  }`}>
                    {translateSubscriberStatus(sub.status, language)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-slate-50 rounded-xl p-2.5 border border-slate-100 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">{L({ en: "Fee", ar: "الاشتراك", fr: "Cotis.", es: "Cuota" })}</span>
                    <strong className="font-mono text-slate-900">{formatCurrency(sub.fee || 0)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">{L({ en: "Paid", ar: "المسدد", fr: "Payé", es: "Pagado" })}</span>
                    <strong className="font-mono text-emerald-700">{formatCurrency(sub.paidAmount || 0)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">{L({ en: "Due", ar: "المتبقي", fr: "Reste", es: "Pend." })}</span>
                    <strong className={`font-mono ${sub.remainingAmount > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                      {formatCurrency(sub.remainingAmount || 0)}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[10px] font-mono text-slate-500">
                    {L({ en: "Ends:", ar: "ينتهي:", fr: "Fin :", es: "Fin:" })} {sub.endDate}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {sub.remainingAmount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRecordingPaymentSub(sub);
                          setPayAmount(sub.remainingAmount.toString());
                          setPayReceipt(`REC-${Date.now().toString().slice(-4)}`);
                        }}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[11px] font-bold transition-all shadow-xs cursor-pointer min-h-[38px]"
                      >
                        {L({ en: "Pay Due", ar: "سداد قسط", fr: "Payer", es: "Pagar" })}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setViewingSubDetails(sub)}
                      className="p-2 text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                      title={L({ en: "View athlete ID card", ar: "عرض بطاقة اللاعب والكارنيه", fr: "Voir la carte d'athlète", es: "Ver carné del atleta" })}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSub(sub)}
                      className="p-2 text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                      title={L({ en: "Edit athlete details", ar: "تعديل بيانات اللاعب", fr: "Modifier l'athlète", es: "Editar datos del atleta" })}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubscriber(sub.id, sub.name)}
                      className="p-2 text-slate-500 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                      title={L({ en: "Delete athlete", ar: "حذف اللاعب", fr: "Supprimer l'athlète", es: "Eliminar atleta" })}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">{L({ en: "Athlete", ar: "اللاعب", fr: "Athlète", es: "Atleta" })}</th>
                  <th className="py-3 px-4">{L({ en: "Branch", ar: "الفرع", fr: "Agence", es: "Sede" })}</th>
                  <th className="py-3 px-4">{L({ en: "Sport & Plan", ar: "الرياضة والخطة", fr: "Sport & Forfait", es: "Deporte y Plan" })}</th>
                  <th className="py-3 px-4">{L({ en: "End Date", ar: "تاريخ الانتهاء", fr: "Date de fin", es: "Fecha de fin" })}</th>
                  <th className="py-3 px-4 text-end">{L({ en: "Fee", ar: "قيمة الاشتراك", fr: "Cotisation", es: "Cuota" })}</th>
                  <th className="py-3 px-4 text-end">{L({ en: "Paid", ar: "المسدد", fr: "Payé", es: "Pagado" })}</th>
                  <th className="py-3 px-4 text-end">{L({ en: "Remaining (Dues)", ar: "المتبقي (أقساط)", fr: "Restant (Échéances)", es: "Restante (Cuotas)" })}</th>
                  <th className="py-3 px-4 text-center">{L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}</th>
                  <th className="py-3 px-4 text-center">{L({ en: "Actions", ar: "الإجراءات", fr: "Actions", es: "Acciones" })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                {filteredSubscribers.map(sub => {
                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Name & Photo */}
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                            {sub.photoUrl ? (
                              <img src={sub.photoUrl} alt={sub.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-xs font-black text-slate-500">{sub.name.substring(0, 2)}</span>
                            )}
                          </div>
                          <div>
                            <div className="font-black text-slate-900">{sub.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">{sub.phone}</div>
                          </div>
                        </div>
                      </td>

                      {/* Branch */}
                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{sub.branchName}</span>
                        </span>
                      </td>

                      {/* Sport & Plan */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{sub.sport}</div>
                        <div className="text-[10px] text-slate-500">{sub.planName}</div>
                      </td>

                      {/* End Date */}
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                        {sub.endDate}
                      </td>

                      {/* Fee */}
                      <td className="py-3.5 px-4 text-end font-mono font-bold text-slate-900">
                        {formatCurrency(sub.fee || 0)}
                      </td>

                      {/* Paid */}
                      <td className="py-3.5 px-4 text-end font-mono font-bold text-emerald-700">
                        {formatCurrency(sub.paidAmount || 0)}
                      </td>

                      {/* Remaining */}
                      <td className="py-3.5 px-4 text-end font-mono font-bold">
                        <span className={sub.remainingAmount > 0 ? "text-amber-600" : "text-emerald-600"}>
                          {formatCurrency(sub.remainingAmount || 0)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          sub.status === "نشط"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            : sub.status === "مجمد"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-rose-100 text-rose-800 border border-rose-200"
                        }`}>
                          {translateSubscriberStatus(sub.status, language)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {sub.remainingAmount > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setRecordingPaymentSub(sub);
                                setPayAmount(sub.remainingAmount.toString());
                                setPayReceipt(`REC-${Date.now().toString().slice(-4)}`);
                              }}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[10px] font-bold transition-all shadow-xs cursor-pointer"
                              title={L({ en: "Pay installment", ar: "سداد قسط أو دفعة", fr: "Payer une échéance", es: "Pagar cuota" })}
                            >
                              {L({ en: "Pay Due", ar: "سداد قسط", fr: "Payer", es: "Pagar" })}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setViewingSubDetails(sub)}
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title={L({ en: "View athlete ID card", ar: "عرض بطاقة اللاعب والكارنيه", fr: "Voir la carte d'athlète", es: "Ver carné del atleta" })}
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingSub(sub)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title={L({ en: "Edit athlete details", ar: "تعديل بيانات اللاعب", fr: "Modifier l'athlète", es: "Editar datos del atleta" })}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteSubscriber(sub.id, sub.name)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title={L({ en: "Delete athlete", ar: "حذف اللاعب", fr: "Supprimer l'athlète", es: "Eliminar atleta" })}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* MODAL 1: ADD NEW SUBSCRIBER */}
      {showAddSubModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div dir={dir} className="bg-white rounded-3xl p-4 sm:p-8 max-w-xl w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl border border-slate-100 text-start animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-600" />
                <span>{L({
                  en: "Register New Athlete in Play Fit",
                  ar: "تسجيل لاعب جديد في بلاي فيت",
                  fr: "Inscrire un nouvel athlète à Play Fit",
                  es: "Registrar nuevo atleta en Play Fit"
                })}</span>
              </h3>
              <button onClick={() => setShowAddSubModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubscriber} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Full Athlete Name *", ar: "اسم اللاعب الرباعي *", fr: "Nom complet de l'athlète *", es: "Nombre completo del atleta *" })}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={L({ en: "e.g., Youssef Ahmed Mahmoud", ar: "مثال: يوسف أحمد محمود", fr: "ex : Youssef Ahmed", es: "ej.: Youssef Ahmed" })}
                    value={subName}
                    onChange={e => setSubName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Club Branch *", ar: "فرع النادي *", fr: "Agence du club *", es: "Sede del club *" })}
                  </label>
                  <select
                    value={subBranchId}
                    onChange={e => setSubBranchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600"
                  >
                    {playfitBranches.map(br => (
                      <option key={br.id} value={br.id}>{br.name} ({br.city})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Phone Number *", ar: "رقم الهاتف *", fr: "Téléphone *", es: "Teléfono *" })}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="010XXXXXXXX"
                    value={subPhone}
                    onChange={e => setSubPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "WhatsApp (Contact & Alerts)", ar: "واتساب (للتواصل والإشعارات)", fr: "WhatsApp (Contact & Alertes)", es: "WhatsApp (Contacto y Alertas)" })}
                  </label>
                  <input
                    type="tel"
                    placeholder="010XXXXXXXX"
                    value={subWhatsapp}
                    onChange={e => setSubWhatsapp(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Sport / Activity", ar: "نوع الرياضة / النشاط", fr: "Sport / Activité", es: "Deporte / Actividad" })}
                  </label>
                  <select
                    value={subSport}
                    onChange={e => setSubSport(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600"
                  >
                    <option value="CrossFit & Fitness (كروس فيت)">{L({ en: "CrossFit & Fitness", ar: "CrossFit & Fitness (كروس فيت)", fr: "CrossFit & Fitness", es: "CrossFit y Fitness" })}</option>
                    <option value="Padel Tennis (بادل)">{L({ en: "Padel Tennis", ar: "Padel Tennis (بادل)", fr: "Padel Tennis", es: "Pádel Tenis" })}</option>
                    <option value="Swimming Academy (سباحة)">{L({ en: "Swimming Academy", ar: "Swimming Academy (سباحة)", fr: "Académie de Natation", es: "Academia de Natación" })}</option>
                    <option value="Gym & Bodybuilding (جيم)">{L({ en: "Gym & Bodybuilding", ar: "Gym & Bodybuilding (جيم)", fr: "Gym & Musculation", es: "Gimnasio y Musculación" })}</option>
                    <option value="Football Academy (كرة قدم)">{L({ en: "Football Academy", ar: "Football Academy (كرة قدم)", fr: "Académie de Football", es: "Academia de Fútbol" })}</option>
                    <option value="Martial Arts (فنون قتالية)">{L({ en: "Martial Arts", ar: "Martial Arts (فنون قتالية)", fr: "Arts Martiaux", es: "Artes Marciales" })}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Membership / Plan Type", ar: "نوع العضوية / الخطة", fr: "Type d'abonnement / Forfait", es: "Tipo de membresía / Plan" })}
                  </label>
                  <input
                    type="text"
                    placeholder={L({ en: "e.g., VIP Annual or Monthly Plan", ar: "مثال: عضوية سنوية VIP أو اشتراك شهري", fr: "ex : VIP Annuel ou Mensuel", es: "ej.: Plan Anual VIP o Mensual" })}
                    value={subPlan}
                    onChange={e => setSubPlan(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Total Fee (EGP)", ar: "إجمالي الرسوم (ج.م)", fr: "Cotisation totale (EGP)", es: "Cuota total (EGP)" })}
                  </label>
                  <input
                    type="number"
                    required
                    value={subFee}
                    onChange={e => setSubFee(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-900 focus:outline-hidden focus:border-emerald-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Paid Now (EGP)", ar: "المسدد الآن (ج.م)", fr: "Payé maintenant (EGP)", es: "Pagado ahora (EGP)" })}
                  </label>
                  <input
                    type="number"
                    required
                    value={subPaid}
                    onChange={e => setSubPaid(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-emerald-700 focus:outline-hidden focus:border-emerald-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Remaining (Dues)", ar: "المتبقي (أقساط)", fr: "Restant (Échéances)", es: "Restante (Cuotas)" })}
                  </label>
                  <div className="px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-black text-amber-700 font-mono">
                    {formatCurrency(Math.max(0, (parseFloat(subFee) || 0) - (parseFloat(subPaid) || 0)))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Subscription Start Date", ar: "تاريخ بداية الاشتراك", fr: "Date de début", es: "Fecha de inicio" })}
                  </label>
                  <input
                    type="date"
                    value={subStartDate}
                    onChange={e => setSubStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Subscription End Date", ar: "تاريخ انتهاء الاشتراك", fr: "Date de fin", es: "Fecha de finalización" })}
                  </label>
                  <input
                    type="date"
                    value={subEndDate}
                    onChange={e => setSubEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {L({ en: "Athlete Photo (Upload or URL)", ar: "صورة اللاعب (رفع ملف أو رابط)", fr: "Photo de l'athlète (Fichier ou URL)", es: "Foto del atleta (Archivo o URL)" })}
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileUpload}
                    className="w-full sm:w-auto text-xs text-slate-500 file:me-2 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                  />
                  <input
                    type="text"
                    placeholder={L({ en: "Or paste image URL here", ar: "أو ضع رابط الصورة هنا", fr: "Ou collez l'URL de l'image", es: "O pegue la URL de la imagen" })}
                    value={subPhotoUrl}
                    onChange={e => setSubPhotoUrl(e.target.value)}
                    className="w-full sm:flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddSubModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 cursor-pointer"
                >
                  {L({ en: "Save & Register Athlete", ar: "حفظ وتسجيل اللاعب", fr: "Enregistrer l'athlète", es: "Guardar y registrar atleta" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: RECORD PAYMENT (INSTALLMENT) */}
      {recordingPaymentSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div dir={dir} className="bg-white rounded-3xl p-4 sm:p-8 max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl border border-slate-100 text-start animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <span>{L({
                  en: "Record Installment Payment",
                  ar: "سداد قسط / دفعة للاعب",
                  fr: "Enregistrer un paiement",
                  es: "Registrar pago de cuota"
                })}</span>
              </h3>
              <button onClick={() => setRecordingPaymentSub(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 mb-4 text-xs space-y-1">
              <div className="flex justify-between font-bold text-emerald-950">
                <span>{L({ en: "Athlete:", ar: "اللاعب:", fr: "Athlète :", es: "Atleta:" })}</span>
                <span>{recordingPaymentSub.name}</span>
              </div>
              <div className="flex justify-between text-slate-600 font-mono">
                <span>{L({ en: "Remaining Due:", ar: "المتبقي عليه:", fr: "Solde restant :", es: "Saldo pendiente:" })}</span>
                <span className="font-bold text-amber-700">{formatCurrency(recordingPaymentSub.remainingAmount || 0)}</span>
              </div>
            </div>

            <form onSubmit={handleSavePayment} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {L({ en: "Amount to Pay Now (EGP) *", ar: "المبلغ المراد سداده الآن (ج.م) *", fr: "Montant à payer (EGP) *", es: "Monto a pagar ahora (EGP) *" })}
                </label>
                <input
                  type="number"
                  required
                  placeholder={L({ en: "e.g., 500", ar: "مثال: 500", fr: "ex : 500", es: "ej.: 500" })}
                  value={payAmount}
                  onChange={e => setPayAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base font-black text-emerald-700 focus:outline-hidden focus:border-emerald-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {L({ en: "Payment Method", ar: "طريقة الدفع", fr: "Mode de paiement", es: "Método de pago" })}
                </label>
                <select
                  value={payMethod}
                  onChange={e => setPayMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600"
                >
                  <option value="Cash">{translatePaymentMethod("Cash", language)}</option>
                  <option value="Instapay">{translatePaymentMethod("Instapay", language)}</option>
                  <option value="Visa">{translatePaymentMethod("Visa", language)}</option>
                  <option value="Bank">{translatePaymentMethod("Bank", language)}</option>
                  <option value="Wallet">{translatePaymentMethod("Wallet", language)}</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {L({ en: "Receipt Number", ar: "رقم إيصال الاستلام", fr: "Numéro de reçu", es: "Número de recibo" })}
                </label>
                <input
                  type="text"
                  value={payReceipt}
                  onChange={e => setPayReceipt(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRecordingPaymentSub(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 cursor-pointer"
                >
                  {L({ en: "Confirm Payment", ar: "تأكيد سداد القسط", fr: "Confirmer le paiement", es: "Confirmar pago" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: VIEW SUBSCRIBER CARD / DETAILS */}
      {viewingSubDetails && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div dir={dir} className="bg-white rounded-3xl p-4 sm:p-8 max-w-lg w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl border border-slate-100 text-start animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-emerald-600" />
                <span>{L({
                  en: "Play Fit Athlete Membership Card",
                  ar: "بطاقة عضوية لاعب بلاي فيت",
                  fr: "Carte de Membre Athlète Play Fit",
                  es: "Carné de Membresía Atleta Play Fit"
                })}</span>
              </h3>
              <button onClick={() => setViewingSubDetails(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable ID card block */}
            <div className="bg-gradient-to-br from-slate-900 via-[#0B1F3A] to-emerald-950 text-white rounded-2xl p-6 space-y-4 shadow-xl border border-slate-800">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-800 border-2 border-emerald-400 flex items-center justify-center shrink-0">
                    {viewingSubDetails.photoUrl ? (
                      <img src={viewingSubDetails.photoUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-base font-black text-emerald-400">{viewingSubDetails.name.substring(0, 2)}</span>
                    )}
                  </div>
                  <div>
                    <h4 className="text-base font-black text-white">{viewingSubDetails.name}</h4>
                    <p className="text-xs text-emerald-400 font-medium">{viewingSubDetails.branchName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{viewingSubDetails.phone}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  viewingSubDetails.status === "نشط" ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
                }`}>
                  {translateSubscriberStatus(viewingSubDetails.status, language)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 font-medium">
                <div>
                  <span className="text-slate-400 block text-[10px]">{L({ en: "Sport", ar: "الرياضة", fr: "Sport", es: "Deporte" })}</span>
                  <strong className="text-white">{viewingSubDetails.sport}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">{L({ en: "Plan", ar: "الخطة", fr: "Forfait", es: "Plan" })}</span>
                  <strong className="text-white">{viewingSubDetails.planName}</strong>
                </div>
                <div className="pt-2 border-t border-slate-700">
                  <span className="text-slate-400 block text-[10px]">{L({ en: "Start Date", ar: "تاريخ البداية", fr: "Date de début", es: "Fecha de inicio" })}</span>
                  <span className="font-mono text-slate-300">{viewingSubDetails.startDate}</span>
                </div>
                <div className="pt-2 border-t border-slate-700">
                  <span className="text-slate-400 block text-[10px]">{L({ en: "End Date", ar: "تاريخ الانتهاء", fr: "Date de fin", es: "Fecha de fin" })}</span>
                  <span className="font-mono text-emerald-300 font-bold">{viewingSubDetails.endDate}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span>
                  {L({ en: "Paid:", ar: "المسدد:", fr: "Payé :", es: "Pagado:" })}{" "}
                  <strong className="text-emerald-400 font-mono">{formatCurrency(viewingSubDetails.paidAmount || 0)}</strong>
                </span>
                <span>
                  {L({ en: "Remaining:", ar: "المتبقي:", fr: "Restant :", es: "Restante:" })}{" "}
                  <strong className={viewingSubDetails.remainingAmount > 0 ? "text-amber-400 font-mono" : "text-emerald-400 font-mono"}>
                    {formatCurrency(viewingSubDetails.remainingAmount || 0)}
                  </strong>
                </span>
              </div>
            </div>

            {/* Payment History */}
            <div className="mt-4 space-y-2">
              <h5 className="text-xs font-bold text-slate-800">
                {L({ en: "Payment & Installment History:", ar: "سجل المدفوعات والأقساط المسددة:", fr: "Historique des paiements :", es: "Historial de pagos y cuotas:" })}
              </h5>
              <div className="max-h-32 overflow-y-auto space-y-1.5 pe-1">
                {viewingSubDetails.paymentHistory && viewingSubDetails.paymentHistory.length > 0 ? (
                  viewingSubDetails.paymentHistory.map(p => (
                    <div key={p.id} className="flex justify-between items-center text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div>
                        <span className="font-bold text-slate-800">{p.note || L({ en: "Payment", ar: "سداد", fr: "Paiement", es: "Pago" })}</span>
                        <span className="text-slate-400 ms-2 font-mono">({p.date})</span>
                      </div>
                      <div className="font-mono font-bold text-emerald-700">
                        +{formatCurrency(p.amount || 0)} ({translatePaymentMethod(p.method, language)})
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-slate-400">
                    {L({ en: "No additional payment records logged.", ar: "لا يوجد سجل مدفوعات إضافي مسجل.", fr: "Aucun paiement supplémentaire enregistré.", es: "No hay pagos adicionales registrados." })}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-5 border-t border-slate-100 mt-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{L({ en: "Print Membership Card", ar: "طباعة الكارنيه", fr: "Imprimer la carte", es: "Imprimir carné" })}</span>
              </button>

              <button
                type="button"
                onClick={() => setViewingSubDetails(null)}
                className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                {L({ en: "Close", ar: "إغلاق", fr: "Fermer", es: "Cerrar" })}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: ADD / EDIT BRANCH */}
      {showAddBranchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div dir={dir} className="bg-white rounded-3xl p-4 sm:p-8 max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl border border-slate-100 text-start animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600" />
                <span>{editingBranch
                  ? L({ en: "Edit Club Branch Details", ar: "تعديل بيانات فرع النادي", fr: "Modifier l'agence du club", es: "Editar datos de la sede" })
                  : L({ en: "Add New Play Fit Branch", ar: "إضافة فرع جديد لنادي بلاي فيت", fr: "Ajouter une nouvelle agence Play Fit", es: "Añadir nueva sede Play Fit" })
                }</span>
              </h3>
              <button onClick={() => setShowAddBranchModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBranch} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {L({ en: "Branch Name *", ar: "اسم الفرع *", fr: "Nom de l'agence *", es: "Nombre de la sede *" })}
                </label>
                <input
                  type="text"
                  required
                  placeholder={L({ en: "e.g., Fifth Settlement or Heliopolis", ar: "مثال: فرع التجمع الخامس أو فرع مصر الجديدة", fr: "ex : Fifth Settlement ou Héliopolis", es: "ej.: Fifth Settlement o Heliópolis" })}
                  value={branchName}
                  onChange={e => setBranchName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {L({ en: "City / Governorate", ar: "المدينة / المحافظة", fr: "Ville / Gouvernorat", es: "Ciudad / Gobernación" })}
                </label>
                <input
                  type="text"
                  placeholder={L({ en: "e.g., Cairo or Giza", ar: "مثال: القاهرة أو الجيزة", fr: "ex : Le Caire ou Gizeh", es: "ej.: El Cairo o Guiza" })}
                  value={branchCity}
                  onChange={e => setBranchCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {L({ en: "Branch Phone", ar: "هاتف الفرع", fr: "Téléphone de l'agence", es: "Teléfono de la sede" })}
                </label>
                <input
                  type="tel"
                  placeholder="010XXXXXXXX"
                  value={branchPhone}
                  onChange={e => setBranchPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {L({ en: "Branch Manager Name", ar: "اسم مدير الفرع", fr: "Nom du directeur", es: "Nombre del gerente" })}
                </label>
                <input
                  type="text"
                  placeholder={L({ en: "e.g., Captain Sherif", ar: "مثال: كابتن شريف", fr: "ex : Capitaine Sherif", es: "ej.: Capitán Sherif" })}
                  value={branchManager}
                  onChange={e => setBranchManager(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {L({ en: "Full Address", ar: "العنوان التفصيلي", fr: "Adresse détaillée", es: "Dirección completa" })}
                </label>
                <input
                  type="text"
                  placeholder={L({ en: "e.g., 90th Street, Sports Complex", ar: "مثال: شارع التسعين، مجمع الملاعب", fr: "ex : Rue 90, Complexe sportif", es: "ej.: Calle 90, Complejo deportivo" })}
                  value={branchAddress}
                  onChange={e => setBranchAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddBranchModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 cursor-pointer"
                >
                  {L({ en: "Save Branch", ar: "حفظ الفرع", fr: "Enregistrer l'agence", es: "Guardar sede" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: EDIT SUBSCRIBER */}
      {editingSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div dir={dir} className="bg-white rounded-3xl p-4 sm:p-8 max-w-xl w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl border border-slate-100 text-start animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Pencil className="w-5 h-5 text-emerald-600" />
                <span>{L({
                  en: `Edit Subscriber: ${editingSub.name}`,
                  ar: `تعديل بيانات المشترك: ${editingSub.name}`,
                  fr: `Modifier l'abonné : ${editingSub.name}`,
                  es: `Editar suscriptor: ${editingSub.name}`
                })}</span>
              </h3>
              <button onClick={() => setEditingSub(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubscriber} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Athlete Name", ar: "اسم اللاعب", fr: "Nom de l'athlète", es: "Nombre del atleta" })}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingSub.name}
                    onChange={e => setEditingSub({ ...editingSub, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Branch", ar: "الفرع", fr: "Agence", es: "Sede" })}
                  </label>
                  <select
                    value={editingSub.branchId}
                    onChange={e => {
                      const br = playfitBranches.find(b => b.id === e.target.value);
                      setEditingSub({ ...editingSub, branchId: e.target.value, branchName: br?.name || editingSub.branchName });
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    {playfitBranches.map(br => (
                      <option key={br.id} value={br.id}>{br.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Phone", ar: "الهاتف", fr: "Téléphone", es: "Teléfono" })}
                  </label>
                  <input
                    type="tel"
                    value={editingSub.phone}
                    onChange={e => setEditingSub({ ...editingSub, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}
                  </label>
                  <select
                    value={editingSub.status}
                    onChange={e => setEditingSub({ ...editingSub, status: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    <option value="نشط">{translateSubscriberStatus("نشط", language)}</option>
                    <option value="مجمد">{translateSubscriberStatus("مجمد", language)}</option>
                    <option value="منتهي الصلاحية">{translateSubscriberStatus("منتهي الصلاحية", language)}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Total Fee (EGP)", ar: "إجمالي الرسوم (ج.م)", fr: "Cotisation totale (EGP)", es: "Cuota total (EGP)" })}
                  </label>
                  <input
                    type="number"
                    value={editingSub.fee}
                    onChange={e => setEditingSub({ ...editingSub, fee: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Paid (EGP)", ar: "المسدد (ج.م)", fr: "Payé (EGP)", es: "Pagado (EGP)" })}
                  </label>
                  <input
                    type="number"
                    value={editingSub.paidAmount}
                    onChange={e => setEditingSub({ ...editingSub, paidAmount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Remaining", ar: "المتبقي", fr: "Restant", es: "Restante" })}
                  </label>
                  <div className="px-3.5 py-2.5 bg-slate-100 rounded-xl text-xs font-mono font-bold text-amber-700">
                    {formatCurrency(Math.max(0, (editingSub.fee || 0) - (editingSub.paidAmount || 0)))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "End Date", ar: "تاريخ الانتهاء", fr: "Date de fin", es: "Fecha de fin" })}
                  </label>
                  <input
                    type="date"
                    value={editingSub.endDate}
                    onChange={e => setEditingSub({ ...editingSub, endDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {L({ en: "Sport", ar: "الرياضة", fr: "Sport", es: "Deporte" })}
                  </label>
                  <input
                    type="text"
                    value={editingSub.sport}
                    onChange={e => setEditingSub({ ...editingSub, sport: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingSub(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 cursor-pointer"
                >
                  {L({ en: "Save Changes", ar: "حفظ التعديلات", fr: "Enregistrer", es: "Guardar cambios" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
