import React, { useState, useMemo, useRef } from "react";
import {
  Plus,
  Search,
  Trash2,
  Edit,
  Download,
  Check,
  X,
  Paperclip,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Building2,
  Users,
  Target,
  DollarSign,
} from "lucide-react";
import {
  Transaction,
  TransactionType,
  PaymentMethod,
  TransactionStatus,
  PlayFitBranch,
  PlayFitSubscriber,
  BrandSalesDeal,
} from "../types";
import { useLanguage, translatePaymentMethod, translateTxStatus } from "../i18n";

interface TransactionsViewProps {
  transactions: Transaction[];
  onAddTransaction: (transaction: Transaction) => void;
  onUpdateTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  brands: string[];
  expenseCategories: string[];
  incomeCategories: string[];
  playfitBranches?: PlayFitBranch[];
  playfitSubscribers?: PlayFitSubscriber[];
  salesDeals?: BrandSalesDeal[];
}

export default function TransactionsView({
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  brands,
  expenseCategories,
  incomeCategories,
  playfitBranches = [],
  playfitSubscribers = [],
  salesDeals = [],
}: TransactionsViewProps) {
  const { language, t, formatNumber } = useLanguage();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState(() =>
    new Date().toTimeString().split(" ")[0].substring(0, 5)
  );
  const [selectedBrand, setSelectedBrand] = useState(brands[0] || "Play Fit");
  const [branchId, setBranchId] = useState<string>("general");
  const [subscriberId, setSubscriberId] = useState<string>("");
  const [dealId, setDealId] = useState<string>("");
  const [transactionType, setTransactionType] = useState<TransactionType>("Income");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [description, setDescription] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [status, setStatus] = useState<TransactionStatus>("Paid");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeCategoryList = useMemo(() => {
    return transactionType === "Income" ? incomeCategories : expenseCategories;
  }, [transactionType, incomeCategories, expenseCategories]);

  React.useEffect(() => {
    if (activeCategoryList.length > 0) {
      setCategory(activeCategoryList[0]);
    }
  }, [transactionType, activeCategoryList]);

  const availableSubscribers = useMemo(() => {
    if (branchId === "general" || !branchId) return playfitSubscribers;
    return playfitSubscribers.filter((s) => s.branchId === branchId);
  }, [playfitSubscribers, branchId]);

  // Filters State (preserving exact DB enum values "Income", "Expense", "Paid", "Pending", "Cancelled", etc.)
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBrand, setFilterBrand] = useState("All");
  const [filterBranch, setFilterBranch] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterMethod, setFilterMethod] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterType, setFilterType] = useState<"All" | "Income" | "Expense">("All");

  const filteredList = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (filterBrand !== "All" && tx.brand !== filterBrand) return false;

        if (filterBranch !== "All") {
          if (filterBranch === "general") {
            if (tx.branchId && tx.branchId !== "general") return false;
          } else {
            if (tx.branchId !== filterBranch) return false;
          }
        }

        if (filterCategory !== "All" && tx.category !== filterCategory) return false;
        if (filterMethod !== "All" && tx.paymentMethod !== filterMethod) return false;
        if (filterStatus !== "All" && tx.status !== filterStatus) return false;
        if (filterType !== "All" && tx.type !== filterType) return false;

        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          return (
            tx.brand.toLowerCase().includes(q) ||
            (tx.branchName && tx.branchName.toLowerCase().includes(q)) ||
            (tx.subscriberName && tx.subscriberName.toLowerCase().includes(q)) ||
            (tx.dealTitle && tx.dealTitle.toLowerCase().includes(q)) ||
            tx.category.toLowerCase().includes(q) ||
            tx.description.toLowerCase().includes(q) ||
            tx.amount.toString().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) return dateCompare;
        return (b.time || "").localeCompare(a.time || "");
      });
  }, [
    transactions,
    filterBrand,
    filterBranch,
    filterCategory,
    filterMethod,
    filterStatus,
    filterType,
    searchQuery,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      alert(t("invalidPositiveAmountAlert"));
      return;
    }

    const chosenBranch =
      branchId === "general" || !branchId
        ? null
        : playfitBranches.find((b) => b.id === branchId);

    const chosenSub = subscriberId
      ? playfitSubscribers.find((s) => s.id === subscriberId)
      : null;
    const chosenDeal = dealId ? salesDeals.find((d) => d.id === dealId) : null;

    const transactionData: Transaction = {
      id: editingId || `t-${Date.now()}`,
      date,
      time,
      brand: selectedBrand,
      branchId: chosenBranch ? chosenBranch.id : "general",
      branchName: chosenBranch ? chosenBranch.name : "عام / المقر الرئيسي",
      subscriberId: chosenSub ? chosenSub.id : undefined,
      subscriberName: chosenSub ? chosenSub.name : undefined,
      dealId: chosenDeal ? chosenDeal.id : undefined,
      dealTitle: chosenDeal ? chosenDeal.dealTitle : undefined,
      category,
      type: transactionType,
      amount: Number(amount),
      paymentMethod,
      description,
      attachmentName: attachmentName || undefined,
      status,
    };

    if (editingId) {
      onUpdateTransaction(transactionData);
      setEditingId(null);
    } else {
      onAddTransaction(transactionData);
    }

    setAmount("");
    setDescription("");
    setAttachmentName("");
    setSubscriberId("");
    setDealId("");
    setShowForm(false);
  };

  const handleEditClick = (tx: Transaction) => {
    setEditingId(tx.id);
    setDate(tx.date);
    setTime(tx.time || "12:00");
    setSelectedBrand(tx.brand);
    setBranchId(tx.branchId || "general");
    setSubscriberId(tx.subscriberId || "");
    setDealId(tx.dealId || "");
    setTransactionType(tx.type);
    setCategory(tx.category);
    setAmount(tx.amount.toString());
    setPaymentMethod(tx.paymentMethod);
    setDescription(tx.description);
    setAttachmentName(tx.attachmentName || "");
    setStatus(tx.status);
    setShowForm(true);
    document.getElementById("transaction-form-anchor")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAttachmentName(e.target.files[0].name);
    }
  };

  const handleExportCSV = () => {
    let csvContent = "\uFEFF";
    csvContent += `${t("dateLabel")},${t("timeLabel")},${t("brandLabel")},${t("branch")},${t(
      "subscriber"
    )},${t("colCategory")},${t("colType")},${t("colAmountEgp")},${t("colPaymentMethod")},${t(
      "colNotes"
    )},${t("status")}\n`;
    filteredList.forEach((tx) => {
      const branchDisp =
        tx.branchId === "general" || !tx.branchId
          ? t("hqEntityTag")
          : tx.branchName || t("branchFallbackTag");
      const row = [
        tx.date,
        tx.time || "12:00",
        `"${(tx.brand || "").replace(/"/g, '""')}"`,
        `"${branchDisp.replace(/"/g, '""')}"`,
        `"${(tx.subscriberName || "").replace(/"/g, '""')}"`,
        `"${tx.category.replace(/"/g, '""')}"`,
        tx.type,
        tx.amount,
        translatePaymentMethod(tx.paymentMethod, language),
        `"${tx.description.replace(/"/g, '""')}"`,
        translateTxStatus(tx.status, language),
      ].join(",");
      csvContent += row + "\n";
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Transactions_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterBrand("All");
    setFilterBranch("All");
    setFilterCategory("All");
    setFilterMethod("All");
    setFilterStatus("All");
    setFilterType("All");
  };

  return (
    <div className="space-y-6" id="transactions-view-root">
      <div id="transaction-form-anchor" />

      {/* FORM: ADD & EDIT TRANSACTION SECTION */}
      <div
        className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden"
        id="transaction-form-wrapper"
      >
        <button
          onClick={() => {
            if (editingId) {
              setEditingId(null);
              setAmount("");
              setDescription("");
              setAttachmentName("");
              setSubscriberId("");
              setDealId("");
            }
            setShowForm(!showForm);
          }}
          className="w-full flex items-center justify-between p-4 sm:p-6 font-bold text-start text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
          id="btn-toggle-transaction-form"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shadow-xs shrink-0">
              <Plus className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-lg font-black text-slate-900 truncate">
                {editingId ? t("editTxHeading") : t("newTxHeading")}
              </h3>
              <p className="text-xs font-normal text-slate-500 line-clamp-1">{t("txFormSubtitle")}</p>
            </div>
          </div>
          {showForm ? (
            <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
          )}
        </button>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="p-4 sm:p-6 border-t border-slate-100 bg-slate-50/50 space-y-5"
            id="add-transaction-form"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {/* Transaction Type Selector */}
              <div className="space-y-1 lg:col-span-3">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  {t("txTypeLabel")}
                </label>
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  <button
                    type="button"
                    onClick={() => setTransactionType("Income")}
                    className={`py-2.5 px-4 rounded-xl text-xs font-black border transition-all text-center cursor-pointer flex items-center justify-center gap-2 ${
                      transactionType === "Income"
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-sm ring-2 ring-emerald-500/20"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <DollarSign className="w-4 h-4" />
                    <span>{t("incomePlusBtn")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransactionType("Expense")}
                    className={`py-2.5 px-4 rounded-xl text-xs font-black border transition-all text-center cursor-pointer flex items-center justify-center gap-2 ${
                      transactionType === "Expense"
                        ? "bg-rose-600 text-white border-rose-600 shadow-sm ring-2 ring-rose-500/20"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <DollarSign className="w-4 h-4" />
                    <span>{t("expenseMinusBtn")}</span>
                  </button>
                </div>
              </div>

              {/* Branch Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t("branchOrEntityLabel")}</span>
                </label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="general">🏢 {t("hqGeneralFullOpt")}</option>
                  {playfitBranches.map((br) => (
                    <option key={br.id} value={br.id}>
                      📍 {t("branchOptPrefix", { name: `${br.name} (${br.city})` })}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-500">
                  {branchId === "general" ? t("hqGeneralHint") : t("branchBoundHint")}
                </p>
              </div>

              {/* Date & Time */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  {t("dateLabel")}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  {t("timeLabel")}
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              {/* Brand */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  {t("brandLabel")}
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  {t("categoryLabel")}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  {activeCategoryList.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  {t("amountEgpLabel")}
                </label>
                <div className="relative">
                  <span className="absolute start-3 top-2 text-slate-400 text-xs font-bold">
                    {t("currency")}
                  </span>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white ps-14 pe-3 py-2 text-xs font-black text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  {t("paymentMethodLabel")}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="Cash">{t("methodCash")}</option>
                  <option value="Bank">{t("methodBank")}</option>
                  <option value="Wallet">{t("methodWallet")}</option>
                  <option value="Instapay">{t("methodInstapay")}</option>
                  <option value="Visa">{t("methodVisa")}</option>
                </select>
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  {t("entryStatusLabel")}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TransactionStatus)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="Paid">{t("statusPaidLabel")}</option>
                  <option value="Pending">{t("statusPendingLabel")}</option>
                  <option value="Cancelled">{t("statusCancelledLabel")}</option>
                </select>
              </div>

              {/* Link to Subscriber */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t("linkPlayerOptLabel")}</span>
                </label>
                <select
                  value={subscriberId}
                  onChange={(e) => setSubscriberId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">{t("noPlayerLinkOpt")}</option>
                  {availableSubscribers.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name} - ({sub.branchName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Link to Sales Deal */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{t("linkDealOptLabel")}</span>
                </label>
                <select
                  value={dealId}
                  onChange={(e) => setDealId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">{t("noDealLinkOpt")}</option>
                  {salesDeals.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.dealTitle} - {d.clientName} ({formatNumber(d.value)} {t("currency")})
                    </option>
                  ))}
                </select>
              </div>

              {/* Attachment */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  {t("attachReceiptLabel")}
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 flex items-center justify-center gap-2 border border-dashed border-slate-300 rounded-xl bg-white py-2 px-3 hover:bg-slate-50 transition-colors text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                    {attachmentName ? t("changeFileBtn") : t("attachImageInvoiceBtn")}
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*,application/pdf"
                  />
                  {attachmentName && (
                    <button
                      type="button"
                      onClick={() => setAttachmentName("")}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-xl cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {attachmentName && (
                  <p className="text-[10px] text-emerald-600 font-semibold truncate flex items-center gap-1 mt-1">
                    <Check className="w-3 h-3" />
                    {t("attachmentPrefix")} {attachmentName}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 uppercase">
                {t("descriptionNotesLabel")}
              </label>
              <textarea
                rows={2}
                placeholder={t("txDescPlaceholder")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 sm:gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setAmount("");
                  setDescription("");
                  setAttachmentName("");
                  setSubscriberId("");
                  setDealId("");
                  setShowForm(false);
                }}
                className="w-full sm:w-auto px-5 py-3 sm:py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer min-h-[44px]"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm cursor-pointer flex items-center justify-center gap-2 min-h-[44px]"
              >
                <Check className="w-4 h-4" />
                <span>{editingId ? t("saveEditsBtn") : t("recordAndPublishTxBtn")}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* SEARCH, FILTERS & CONTROLS */}
      <div
        className="bg-white border border-slate-100 rounded-2xl p-4 sm:p-6 shadow-xs space-y-4"
        id="ledger-controls"
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              <span>{t("centralLedgerTitle", { count: formatNumber(filteredList.length) })}</span>
            </h3>
            <p className="text-xs text-slate-500">{t("centralLedgerSub")}</p>
          </div>
          <div className="flex items-center gap-2 self-stretch sm:self-auto">
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-colors cursor-pointer"
              title={t("exportExcelCsvBtn")}
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>{t("exportExcelCsvBtn")}</span>
            </button>
          </div>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-2">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute start-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder={t("searchTxPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white ps-9 pe-8 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute end-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div>
            <select
              value={filterBranch}
              onChange={(e) => setFilterBranch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">🏢 {t("allBranchesShort")}</option>
              <option value="general">🏛️ {t("hqOnlyShort")}</option>
              {playfitBranches.map((br) => (
                <option key={br.id} value={br.id}>
                  📍 {t("branchOptPrefix", { name: br.name })}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">{t("typeFilterAll")}</option>
              <option value="Income">{t("incomePlusBtn")}</option>
              <option value="Expense">{t("expenseMinusBtn")}</option>
            </select>
          </div>

          <div>
            <select
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">{t("methodFilterAll")}</option>
              <option value="Cash">{t("methodCash")}</option>
              <option value="Bank">{t("methodBank")}</option>
              <option value="Wallet">{t("methodWallet")}</option>
              <option value="Instapay">{t("methodInstapay")}</option>
              <option value="Visa">{t("methodVisa")}</option>
            </select>
          </div>

          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">{t("statusFilterAll")}</option>
              <option value="Paid">{t("statusPaidLabel")}</option>
              <option value="Pending">{t("statusPendingLabel")}</option>
              <option value="Cancelled">{t("statusCancelledLabel")}</option>
            </select>
          </div>
        </div>

        {(filterBrand !== "All" ||
          filterBranch !== "All" ||
          filterCategory !== "All" ||
          filterMethod !== "All" ||
          filterStatus !== "All" ||
          filterType !== "All" ||
          searchQuery) && (
          <div
            className="flex items-center justify-between text-xs bg-emerald-50 text-emerald-800 px-4 py-2 rounded-xl border border-emerald-200"
            id="active-filters-info"
          >
            <span className="font-semibold">{t("activeFiltersBanner")}</span>
            <button
              onClick={handleResetFilters}
              className="font-bold underline cursor-pointer hover:text-emerald-950"
            >
              {t("clearFiltersBtn")}
            </button>
          </div>
        )}
      </div>

      {/* THE DATA TABLE (Mobile Cards + Desktop Table) */}
      <div
        className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs"
        id="ledger-table-container"
      >
        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredList.length > 0 ? (
            filteredList.map((tx) => (
              <div key={tx.id} className="p-4 space-y-3 hover:bg-slate-50/60 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full font-black text-[10px] ${
                          tx.type === "Income"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {tx.type === "Income" ? t("incomePlusBtn") : t("expenseMinusBtn")}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          tx.status === "Paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : tx.status === "Pending"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-500 line-through"
                        }`}
                      >
                        {translateTxStatus(tx.status, language)}
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-slate-900 truncate">{tx.category}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{tx.description}</p>
                  </div>
                  <div className="text-end shrink-0">
                    <div
                      dir="ltr"
                      className={`font-black font-mono text-sm ${
                        tx.type === "Income" ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {tx.type === "Income" ? "+" : "-"} {formatNumber(tx.amount)} {t("currency")}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                      {tx.date} · {tx.time || "12:00"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {tx.branchId === "general" || !tx.branchId ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-bold text-[10px] text-slate-700 bg-slate-100 border border-slate-200">
                        <Building2 className="w-3 h-3 text-slate-500" />
                        <span>{t("hqEntityTag")}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-bold text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200">
                        <Building2 className="w-3 h-3 text-emerald-600" />
                        <span>{tx.branchName || t("branchFallbackTag")}</span>
                      </span>
                    )}
                    <span className="text-slate-600 font-bold text-[10px] px-2 py-0.5 bg-slate-50 rounded-lg border border-slate-100">
                      {translatePaymentMethod(tx.paymentMethod, language)}
                    </span>
                    {tx.subscriberName && (
                      <span className="text-[10px] text-blue-600 font-bold inline-flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {tx.subscriberName}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleEditClick(tx)}
                      className="p-2 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                      title={t("editTxTooltip")}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(t("confirmDeleteTx"))) {
                          onDeleteTransaction(tx.id);
                        }
                      }}
                      className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                      title={t("deleteTxTooltip")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 px-4 text-center text-slate-400 font-medium">
              <div className="flex flex-col items-center justify-center gap-2">
                <Building2 className="w-8 h-8 text-slate-300" />
                <span className="text-sm font-bold text-slate-600">
                  {t("noTxMatchTitle")}
                </span>
                <p className="text-xs text-slate-400">{t("noTxMatchSub")}</p>
                <button
                  onClick={handleResetFilters}
                  className="text-xs text-emerald-700 font-bold hover:underline cursor-pointer mt-1"
                >
                  {t("resetFiltersBtn")}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto w-full">
          <table className="w-full text-start border-collapse" id="ledger-data-table">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                <th className="py-4 px-5 text-start">{t("colDateTime")}</th>
                <th className="py-4 px-4 text-start">{t("colBranchEntity")}</th>
                <th className="py-4 px-4 text-start">{t("colCategory")}</th>
                <th className="py-4 px-4 text-start">{t("colType")}</th>
                <th className="py-4 px-4 text-end">{t("colAmountEgp")}</th>
                <th className="py-4 px-4 text-start">{t("colPaymentMethod")}</th>
                <th className="py-4 px-4 text-start">{t("colNotes")}</th>
                <th className="py-4 px-4 text-center">{t("status")}</th>
                <th className="py-4 px-5 text-center">{t("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredList.length > 0 ? (
                filteredList.map((tx) => (
                  <tr
                    key={tx.id}
                    className="hover:bg-slate-50/60 transition-colors"
                    id={`row-${tx.id}`}
                  >
                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900">{tx.date}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                        {tx.time || "12:00"}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      {tx.branchId === "general" || !tx.branchId ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-bold text-[10px] text-slate-700 bg-slate-100 border border-slate-200">
                          <Building2 className="w-3 h-3 text-slate-500" />
                          <span>{t("hqEntityTag")}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-bold text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200">
                          <Building2 className="w-3 h-3 text-emerald-600" />
                          <span>{tx.branchName || t("branchFallbackTag")}</span>
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <span className="text-slate-800 font-semibold">{tx.category}</span>
                      {tx.subscriberName && (
                        <div className="text-[10px] text-blue-600 font-bold flex items-center gap-1 mt-0.5">
                          <Users className="w-3 h-3" />
                          <span>
                            {t("playerPrefix")} {tx.subscriberName}
                          </span>
                        </div>
                      )}
                      {tx.dealTitle && (
                        <div className="text-[10px] text-indigo-600 font-bold flex items-center gap-1 mt-0.5">
                          <Target className="w-3 h-3" />
                          <span>
                            {t("dealPrefix")} {tx.dealTitle}
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full font-black text-[10px] ${
                          tx.type === "Income"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {tx.type === "Income" ? t("incomePlusBtn") : t("expenseMinusBtn")}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-end font-black font-mono text-sm">
                      <span
                        dir="ltr"
                        className={tx.type === "Income" ? "text-emerald-600" : "text-rose-600"}
                      >
                        {tx.type === "Income" ? "+" : "-"} {formatNumber(tx.amount)} {t("currency")}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="text-slate-700 font-bold text-[11px]">
                        {translatePaymentMethod(tx.paymentMethod, language)}
                      </span>
                    </td>

                    <td className="py-4 px-4 max-w-xs">
                      <p className="truncate text-slate-700 font-medium" title={tx.description}>
                        {tx.description}
                      </p>
                      {tx.attachmentName && (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 mt-1"
                          title={tx.attachmentName}
                        >
                          <Paperclip className="w-2.5 h-2.5" />
                          {t("attachmentPrefix")} {tx.attachmentName}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          tx.status === "Paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : tx.status === "Pending"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-500 line-through"
                        }`}
                      >
                        {tx.status === "Paid" && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                        {tx.status === "Pending" && <AlertCircle className="w-3 h-3 shrink-0" />}
                        {tx.status === "Cancelled" && <X className="w-3 h-3 shrink-0" />}
                        {translateTxStatus(tx.status, language)}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleEditClick(tx)}
                          className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors cursor-pointer"
                          title={t("editTxTooltip")}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(t("confirmDeleteTx"))) {
                              onDeleteTransaction(tx.id);
                            }
                          }}
                          className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors cursor-pointer"
                          title={t("deleteTxTooltip")}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 font-medium">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Building2 className="w-8 h-8 text-slate-300" />
                      <span className="text-sm font-bold text-slate-600">
                        {t("noTxMatchTitle")}
                      </span>
                      <p className="text-xs text-slate-400">{t("noTxMatchSub")}</p>
                      <button
                        onClick={handleResetFilters}
                        className="text-xs text-emerald-700 font-bold hover:underline cursor-pointer mt-1"
                      >
                        {t("resetFiltersBtn")}
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
