import React, { useState, useMemo } from "react";
import {
  Printer,
  Download,
  Briefcase,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  Percent,
  Dumbbell,
  Building2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import {
  Transaction,
  Debt,
  PlayFitBranch,
  PlayFitSubscriber,
  BrandInternalTransaction,
  BrandMonthlyReport,
} from "../types";
import { useLanguage } from "../i18n";

interface ReportsViewProps {
  transactions: Transaction[];
  debts: Debt[];
  brands: string[];
  expenseCategories: string[];
  incomeCategories: string[];
  playfitBranches?: PlayFitBranch[];
  playfitSubscribers?: PlayFitSubscriber[];
  brandInternalTransactions?: BrandInternalTransaction[];
  brandMonthlyReports?: BrandMonthlyReport[];
}

type ReportType = "Daily" | "Weekly" | "Monthly" | "Quarterly" | "Yearly";

interface MetricsType {
  income: number;
  expenses: number;
  netProfit: number;
  margin: number;
  brandIncome: Record<string, number>;
  brandExpense: Record<string, number>;
  catIncome: Record<string, number>;
  catExpense: Record<string, number>;
  cashFlowMethods: Record<string, { in: number; out: number; net: number }>;
}

export default function ReportsView({
  transactions,
  brands,
  expenseCategories,
  incomeCategories,
  playfitBranches = [],
  playfitSubscribers = [],
}: ReportsViewProps) {
  const { t, L, locale, formatNumber, formatCurrency } = useLanguage();
  const [reportType, setReportType] = useState<ReportType>("Monthly");
  const [timeframe, setTimeframe] = useState(
    new Date().toLocaleDateString("en-CA").substring(0, 7)
  );
  const [reportStatus, setReportStatus] = useState<"Paid" | "All" | "Pending" | "Cancelled">(
    "Paid"
  );
  const [reportBranchFilter, setReportBranchFilter] = useState<string>("all");

  const todayStr = new Date().toLocaleDateString("en-CA");
  const currentTimeFormatted = useMemo(
    () =>
      new Date().toLocaleTimeString(locale, {
        hour: "2-digit",
        minute: "2-digit",
      }),
    [locale]
  );

  const reportScopeLabel = (type: ReportType): string => {
    switch (type) {
      case "Daily":
        return t("scopeDaily");
      case "Weekly":
        return t("scopeWeekly");
      case "Monthly":
        return t("scopeMonthly");
      case "Quarterly":
        return t("scopeQuarterly");
      case "Yearly":
        return t("scopeYearly");
    }
  };

  // Dynamically generated selectable timeframes depending on ReportType & transactions list
  const timeframeOptions = useMemo(() => {
    if (reportType === "Daily") {
      const uniqueDates = Array.from(new Set(transactions.map((tx) => tx.date)))
        .sort()
        .reverse();
      if (uniqueDates.length === 0) {
        return [{ label: todayStr, value: todayStr }];
      }
      return uniqueDates.map((d) => {
        const dateObj = new Date(d);
        const formatted = isNaN(dateObj.getTime())
          ? d
          : dateObj.toLocaleDateString(locale, {
              month: "short",
              day: "numeric",
              year: "numeric",
            });
        return { label: formatted, value: d };
      });
    } else if (reportType === "Weekly") {
      return [
        {
          label: L({
            en: "Week 31 (Jul 26 - Aug 01, 2026)",
            ar: "الأسبوع 31 (26 يوليو - 01 أغسطس 2026)",
            fr: "Semaine 31 (26 juil. - 01 août 2026)",
            es: "Semana 31 (26 jul - 01 ago 2026)",
          }),
          value: "week-31",
        },
        {
          label: L({
            en: "Week 30 (Jul 19 - Jul 25, 2026)",
            ar: "الأسبوع 30 (19 - 25 يوليو 2026)",
            fr: "Semaine 30 (19 - 25 juil. 2026)",
            es: "Semana 30 (19 - 25 jul 2026)",
          }),
          value: "week-30",
        },
        {
          label: L({
            en: "Week 29 (Jul 12 - Jul 18, 2026)",
            ar: "الأسبوع 29 (12 - 18 يوليو 2026)",
            fr: "Semaine 29 (12 - 18 juil. 2026)",
            es: "Semana 29 (12 - 18 jul 2026)",
          }),
          value: "week-29",
        },
        {
          label: L({
            en: "Week 28 (Jul 05 - Jul 11, 2026)",
            ar: "الأسبوع 28 (05 - 11 يوليو 2026)",
            fr: "Semaine 28 (05 - 11 juil. 2026)",
            es: "Semana 28 (05 - 11 jul 2026)",
          }),
          value: "week-28",
        },
      ];
    } else if (reportType === "Monthly") {
      const uniqueMonths = Array.from(new Set(transactions.map((tx) => tx.date.substring(0, 7))))
        .filter((m) => m.length === 7)
        .sort()
        .reverse();

      if (uniqueMonths.length === 0) {
        const currentMonth = todayStr.substring(0, 7);
        return [{ label: currentMonth, value: currentMonth }];
      }
      return uniqueMonths.map((m) => {
        const [year, month] = m.split("-");
        const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1);
        const label = isNaN(dateObj.getTime())
          ? m
          : dateObj.toLocaleDateString(locale, { month: "long", year: "numeric" });
        return { label, value: m };
      });
    } else if (reportType === "Quarterly") {
      const uniqueYears = Array.from(new Set(transactions.map((tx) => tx.date.substring(0, 4))))
        .filter((y) => y.length === 4)
        .sort()
        .reverse();
      if (uniqueYears.length === 0) uniqueYears.push(todayStr.substring(0, 4));

      const quarters: { label: string; value: string }[] = [];
      uniqueYears.forEach((y) => {
        quarters.push(
          { label: `Q3 ${y} (07-09)`, value: `${y}-Q3` },
          { label: `Q2 ${y} (04-06)`, value: `${y}-Q2` },
          { label: `Q1 ${y} (01-03)`, value: `${y}-Q1` },
          { label: `Q4 ${y} (10-12)`, value: `${y}-Q4` }
        );
      });
      return quarters;
    } else {
      const uniqueYears = Array.from(new Set(transactions.map((tx) => tx.date.substring(0, 4))))
        .filter((y) => y.length === 4)
        .sort()
        .reverse();
      if (uniqueYears.length === 0) {
        const currentYear = todayStr.substring(0, 4);
        return [{ label: currentYear, value: currentYear }];
      }
      return uniqueYears.map((y) => ({ label: y, value: y }));
    }
  }, [reportType, transactions, todayStr, locale, L]);

  React.useEffect(() => {
    if (timeframeOptions.length > 0) {
      const hasOption = timeframeOptions.some((opt) => opt.value === timeframe);
      if (!hasOption) {
        setTimeframe(timeframeOptions[0].value);
      }
    }
  }, [reportType, timeframeOptions, timeframe]);

  const reportTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (reportStatus !== "All" && tx.status !== reportStatus) return false;

      if (reportBranchFilter !== "all") {
        if (reportBranchFilter === "general") {
          if (tx.branchId && tx.branchId !== "general") return false;
        } else {
          if (tx.branchId !== reportBranchFilter) return false;
        }
      }

      if (reportType === "Daily") {
        return tx.date === timeframe;
      } else if (reportType === "Weekly") {
        if (timeframe === "week-31") {
          return tx.date >= "2026-07-26" && tx.date <= "2026-08-01";
        }
        if (timeframe === "week-30") {
          return tx.date >= "2026-07-19" && tx.date <= "2026-07-25";
        }
        if (timeframe === "week-29") {
          return tx.date >= "2026-07-12" && tx.date <= "2026-07-18";
        }
        if (timeframe === "week-28") {
          return tx.date >= "2026-07-05" && tx.date <= "2026-07-11";
        }
        return false;
      } else if (reportType === "Monthly") {
        return tx.date.startsWith(timeframe);
      } else if (reportType === "Quarterly") {
        const parts = timeframe.split("-Q");
        if (parts.length !== 2) return false;
        const year = parts[0];
        const quarter = parts[1];
        const monthNum = parseInt(tx.date.split("-")[1]);
        const yearStr = tx.date.split("-")[0];
        if (yearStr !== year) return false;
        if (quarter === "1") return monthNum >= 1 && monthNum <= 3;
        if (quarter === "2") return monthNum >= 4 && monthNum <= 6;
        if (quarter === "3") return monthNum >= 7 && monthNum <= 9;
        if (quarter === "4") return monthNum >= 10 && monthNum <= 12;
        return false;
      } else {
        return tx.date.startsWith(timeframe);
      }
    });
  }, [transactions, reportType, timeframe, reportStatus, reportBranchFilter]);

  const metrics = useMemo<MetricsType>(() => {
    let income = 0;
    let expenses = 0;

    const brandIncome: Record<string, number> = {};
    const brandExpense: Record<string, number> = {};
    const catIncome: Record<string, number> = {};
    const catExpense: Record<string, number> = {};

    brands.forEach((b) => {
      brandIncome[b] = 0;
      brandExpense[b] = 0;
    });

    expenseCategories.forEach((c) => {
      catExpense[c] = 0;
    });
    incomeCategories.forEach((c) => {
      catIncome[c] = 0;
    });

    const cashFlowMethods: Record<string, { in: number; out: number; net: number }> = {
      Cash: { in: 0, out: 0, net: 0 },
      Bank: { in: 0, out: 0, net: 0 },
      Wallet: { in: 0, out: 0, net: 0 },
      Instapay: { in: 0, out: 0, net: 0 },
      Visa: { in: 0, out: 0, net: 0 },
    };

    reportTransactions.forEach((tx) => {
      const amt = tx.amount;
      if (tx.type === "Income") {
        income += amt;
        brandIncome[tx.brand] = (brandIncome[tx.brand] || 0) + amt;
        catIncome[tx.category] = (catIncome[tx.category] || 0) + amt;
        if (cashFlowMethods[tx.paymentMethod]) cashFlowMethods[tx.paymentMethod].in += amt;
      } else {
        expenses += amt;
        brandExpense[tx.brand] = (brandExpense[tx.brand] || 0) + amt;
        catExpense[tx.category] = (catExpense[tx.category] || 0) + amt;
        if (cashFlowMethods[tx.paymentMethod]) cashFlowMethods[tx.paymentMethod].out += amt;
      }
    });

    Object.keys(cashFlowMethods).forEach((method) => {
      cashFlowMethods[method].net = cashFlowMethods[method].in - cashFlowMethods[method].out;
    });

    const netProfit = income - expenses;
    const margin = income > 0 ? (netProfit / income) * 100 : 0;

    return {
      income,
      expenses,
      netProfit,
      margin,
      brandIncome,
      brandExpense,
      catIncome,
      catExpense,
      cashFlowMethods,
    };
  }, [reportTransactions, brands, expenseCategories, incomeCategories]);

  const handleExportCSV = () => {
    let csvContent = "\uFEFF";
    csvContent += `${t("reportScopeLabel")}: ${reportScopeLabel(reportType)} (${timeframe})\n\n`;
    csvContent += `${t("totalRevenueCard")},${formatCurrency(metrics.income)}\n`;
    csvContent += `${t("totalExpenditureCard")},${formatCurrency(metrics.expenses)}\n`;
    csvContent += `${t("netProfitYieldCard")},${formatCurrency(metrics.netProfit)}\n`;
    csvContent += `${t("netProfitMarginCard")},${metrics.margin.toFixed(1)}%\n\n`;
    csvContent += `${t("ventureYieldTitle")}\n`;
    csvContent += `${t("colBrandName")},${t("colRevGenerated")},${t("colExpPaid")},${t("colNetYield")}\n`;
    brands.forEach((b) => {
      const inc = metrics.brandIncome[b] || 0;
      const exp = metrics.brandExpense[b] || 0;
      csvContent += `"${b}",${inc},${exp},${inc - exp}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Financial_Report_${reportType}_${timeframe}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="reports-view-root">
      {/* 1. Report Selector & Controls */}
      <div
        className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4"
        id="report-controls-panel"
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{t("reportsTitle")}</h3>
            <p className="text-xs text-slate-500">{t("reportsSubtitle")}</p>
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {t("downloadCsvBtn")}
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-all shadow-sm cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {t("printReportBtn")}
            </button>
          </div>
        </div>

        {/* Configuration Selectors */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-50"
          id="report-selections"
        >
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 uppercase">
              {t("reportScopeLabel")}
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {(["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"] as ReportType[]).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setReportType(type)}
                    className={`py-1.5 px-1 rounded-md text-[10px] font-bold tracking-wider text-center border transition-all cursor-pointer ${
                      reportType === type
                        ? "bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-xs"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {reportScopeLabel(type)}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 uppercase">
              {t("timeIntervalLabel")}
            </label>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-semibold"
            >
              {timeframeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 uppercase flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>{t("branchScopeLabel")}</span>
            </label>
            <select
              value={reportBranchFilter}
              onChange={(e) => setReportBranchFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-bold"
            >
              <option value="all">{t("allBranchesHqOpt")}</option>
              <option value="general">🏢 {t("hqOnlyOpt")}</option>
              {playfitBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  📍 {t("branchOptPrefix", { name: b.name })}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 uppercase">
              {t("txStatusLabel")}
            </label>
            <select
              value={reportStatus}
              onChange={(e) => setReportStatus(e.target.value as any)}
              className="w-full rounded-lg border border-[#0B1F3A] bg-slate-50 text-slate-900 font-extrabold px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            >
              <option value="Paid">{t("statusPaidOnlyOpt")}</option>
              <option value="All">{t("statusAllOpt")}</option>
              <option value="Pending">{t("statusPendingOnlyOpt")}</option>
              <option value="Cancelled">{t("statusCancelledOnlyOpt")}</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. THE VISUAL STATEMENT (PRINTABLE BLOCK) */}
      <div
        className="bg-white border border-slate-100 rounded-xl p-8 shadow-xs space-y-8 print:p-0 print:border-none print:shadow-none"
        id="printable-statement-block"
      >
        {/* Document Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-6">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2.5 py-0.5 rounded-full">
              {t("execAuditBadge")}
            </span>
            <h2 className="text-2xl font-bold text-[#0B1F3A]">{t("systemTitle")}</h2>
            <p className="text-xs text-slate-500">{t("reportSystemSub")}</p>
          </div>
          <div className="text-start md:text-end text-xs text-slate-500 space-y-0.5">
            <p className="font-bold text-slate-700">
              {t("statementPeriodLabel")}{" "}
              <span className="font-normal text-slate-600">
                {reportScopeLabel(reportType)} ({timeframe})
              </span>
            </p>
            <p>
              {t("generatedOnLabel")} {todayStr} • {currentTimeFormatted}
            </p>
            <p>{t("currencyLabelFull")}</p>
          </div>
        </div>

        {/* 4 Summary KPIs Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6" id="report-kpi-row">
          <div
            className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100"
            id="rep-income"
          >
            <div className="flex justify-between text-slate-500 text-[10px] uppercase font-bold tracking-wider">
              <span>{t("totalRevenueCard")}</span>
              <ArrowUpRight className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xl font-bold text-slate-900">{formatCurrency(metrics.income)}</p>
          </div>

          <div
            className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100"
            id="rep-expense"
          >
            <div className="flex justify-between text-slate-500 text-[10px] uppercase font-bold tracking-wider">
              <span>{t("totalExpenditureCard")}</span>
              <ArrowDownRight className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-xl font-bold text-slate-900">{formatCurrency(metrics.expenses)}</p>
          </div>

          <div
            className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100"
            id="rep-profit"
          >
            <div className="flex justify-between text-slate-500 text-[10px] uppercase font-bold tracking-wider">
              <span>{t("netProfitYieldCard")}</span>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <p
              className={`text-xl font-bold ${
                metrics.netProfit >= 0 ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {formatCurrency(metrics.netProfit)}
            </p>
          </div>

          <div
            className="p-4 bg-slate-50 rounded-xl space-y-1 border border-slate-100"
            id="rep-margin"
          >
            <div className="flex justify-between text-slate-500 text-[10px] uppercase font-bold tracking-wider">
              <span>{t("netProfitMarginCard")}</span>
              <Percent className="w-4 h-4 text-slate-500" />
            </div>
            <p className="text-xl font-bold text-[#0B1F3A]">{metrics.margin.toFixed(1)}%</p>
          </div>
        </div>

        {/* Brand Yield Comparisons Table */}
        <div className="space-y-3" id="report-brand-yield-table">
          <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-blue-700" />
            {t("ventureYieldTitle")}
          </h4>
          <div className="border border-slate-100 rounded-xl overflow-hidden">
            {/* Mobile Cards (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {brands.map((brand) => {
                const inc = metrics.brandIncome[brand] || 0;
                const exp = metrics.brandExpense[brand] || 0;
                const net = inc - exp;
                const marg = inc > 0 ? (net / inc) * 100 : 0;
                return (
                  <div key={brand} className="p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{brand}</span>
                      <span className={`font-black font-mono ${net >= 0 ? "text-slate-900" : "text-rose-600"}`}>
                        {formatCurrency(net)}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] bg-slate-50 rounded-lg p-2">
                      <div>
                        <span className="text-slate-400 block text-[9px]">{t("colRevGenerated")}</span>
                        <strong className="text-emerald-700 font-mono">{formatCurrency(inc)}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">{t("colExpPaid")}</span>
                        <strong className="text-rose-600 font-mono">{formatCurrency(exp)}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">{t("colProfitMargin")}</span>
                        <strong className="text-slate-700 font-mono">{inc > 0 ? `${marg.toFixed(1)}%` : "0.0%"}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[9px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-6 text-start">{t("colBrandName")}</th>
                    <th className="py-3 px-4 text-start">{t("colRevGenerated")}</th>
                    <th className="py-3 px-4 text-start">{t("colExpPaid")}</th>
                    <th className="py-3 px-4 text-start">{t("colProfitMargin")}</th>
                    <th className="py-3 px-6 text-end">{t("colNetYield")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {brands.map((brand) => {
                    const inc = metrics.brandIncome[brand] || 0;
                    const exp = metrics.brandExpense[brand] || 0;
                    const net = inc - exp;
                    const marg = inc > 0 ? (net / inc) * 100 : 0;
                    return (
                      <tr key={brand} className="hover:bg-slate-50/20">
                        <td className="py-3 px-6 font-bold text-slate-800">{brand}</td>
                        <td className="py-3 px-4 text-emerald-700 font-semibold">
                          {formatCurrency(inc)}
                        </td>
                        <td className="py-3 px-4 text-rose-600 font-semibold">
                          {formatCurrency(exp)}
                        </td>
                        <td className="py-3 px-4 text-slate-500 font-medium">
                          {inc > 0 ? `${marg.toFixed(1)}%` : "0.0%"}
                        </td>
                        <td
                          className={`py-3 px-6 text-end font-bold ${
                            net >= 0 ? "text-slate-900" : "text-rose-600"
                          }`}
                        >
                          {formatCurrency(net)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Category Breakdown Grids */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8" id="report-categories-grid">
          {/* Expense Categories */}
          <div className="space-y-3" id="rep-expense-breakdown">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-rose-600" />
              {t("expByCategoryTitle")}
            </h4>
            <div className="border border-slate-100 rounded-xl overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[9px] uppercase font-bold tracking-wider">
                    <th className="py-2.5 px-4 text-start">{t("expCategoryCol")}</th>
                    <th className="py-2.5 px-4 text-end">{t("totalOutflowCol")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {Object.keys(metrics.catExpense)
                    .filter((cat) => metrics.catExpense[cat] > 0)
                    .map((cat) => {
                      const val = metrics.catExpense[cat];
                      return (
                        <tr key={cat}>
                          <td className="py-2.5 px-4 font-semibold text-slate-700">{cat}</td>
                          <td className="py-2.5 px-4 text-end font-bold text-rose-600">
                            {formatCurrency(val)}
                          </td>
                        </tr>
                      );
                    })}
                  {Object.keys(metrics.catExpense).reduce(
                    (sum, cat) => sum + metrics.catExpense[cat],
                    0
                  ) === 0 && (
                    <tr>
                      <td colSpan={2} className="py-4 text-center text-slate-400">
                        {t("noExpInterval")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Income Categories */}
          <div className="space-y-3" id="rep-income-breakdown">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-emerald-600" />
              {t("revByCategoryTitle")}
            </h4>
            <div className="border border-slate-100 rounded-xl overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[9px] uppercase font-bold tracking-wider">
                    <th className="py-2.5 px-4 text-start">{t("incCategoryCol")}</th>
                    <th className="py-2.5 px-4 text-end">{t("totalInflowCol")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {Object.keys(metrics.catIncome)
                    .filter((cat) => metrics.catIncome[cat] > 0)
                    .map((cat) => {
                      const val = metrics.catIncome[cat];
                      return (
                        <tr key={cat}>
                          <td className="py-2.5 px-4 font-semibold text-slate-700">{cat}</td>
                          <td className="py-2.5 px-4 text-end font-bold text-emerald-700">
                            {formatCurrency(val)}
                          </td>
                        </tr>
                      );
                    })}
                  {Object.keys(metrics.catIncome).reduce(
                    (sum, cat) => sum + metrics.catIncome[cat],
                    0
                  ) === 0 && (
                    <tr>
                      <td colSpan={2} className="py-4 text-center text-slate-400">
                        {t("noIncInterval")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* PLAY FIT AUDIT & BRANCH OPERATIONAL RECONCILIATION SECTION */}
        <div
          className="space-y-4 pt-6 border-t border-slate-200"
          id="report-playfit-audit-section"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-emerald-600" />
                <span>{t("playfitAuditSectionTitle")}</span>
              </h4>
              <p className="text-xs text-slate-500">{t("playfitAuditSectionSub")}</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 self-start sm:self-auto flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t("firestoreMatchedBadge")}</span>
            </span>
          </div>

          {/* Quick PlayFit Audit KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-4 space-y-1">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                {t("playfitBranchesTile")}
              </span>
              <p className="text-xl font-black text-emerald-900 font-mono">
                {formatNumber(playfitBranches.length)}{" "}
                <span className="text-xs font-normal font-sans">{t("branchesUnit")}</span>
              </p>
              <p className="text-[10px] text-emerald-700">{t("allRegisteredInSys")}</p>
            </div>

            <div className="bg-blue-50/60 border border-blue-200/80 rounded-xl p-4 space-y-1">
              <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">
                {t("totalPlayersTile")}
              </span>
              <p className="text-xl font-black text-blue-900 font-mono">
                {formatNumber(playfitSubscribers.length)}{" "}
                <span className="text-xs font-normal font-sans">{t("subscribersUnit")}</span>
              </p>
              <p className="text-[10px] text-blue-700">
                {formatNumber(playfitSubscribers.filter((s) => s.status === "نشط").length)}{" "}
                {t("active")} •{" "}
                {formatNumber(playfitSubscribers.filter((s) => s.status === "مجمد").length)}{" "}
                {t("frozen")}
              </p>
            </div>

            <div className="bg-teal-50/60 border border-teal-200/80 rounded-xl p-4 space-y-1">
              <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider block">
                {t("totalSubFeesTile")}
              </span>
              <p className="text-lg font-black text-teal-900 font-mono">
                {formatCurrency(
                  playfitSubscribers.reduce((sum, s) => sum + (s.fee || 0), 0)
                )}
              </p>
              <p className="text-[10px] text-teal-700">
                {t("collectedLabel")}{" "}
                {formatCurrency(
                  playfitSubscribers.reduce((sum, s) => sum + (s.paidAmount || 0), 0)
                )}
              </p>
            </div>

            <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-4 space-y-1">
              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                {t("pendingInstallmentsTile")}
              </span>
              <p className="text-lg font-black text-amber-900 font-mono">
                {formatCurrency(
                  playfitSubscribers.reduce((sum, s) => sum + (s.remainingAmount || 0), 0)
                )}
              </p>
              <p className="text-[10px] text-amber-700">{t("dueFromSubscribers")}</p>
            </div>
          </div>

          {/* Branches Detailed Audit Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            {/* Mobile Cards (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {playfitBranches.map((br) => {
                const brSubs = playfitSubscribers.filter((s) => s.branchId === br.id);
                const active = brSubs.filter((s) => s.status === "نشط").length;
                const collected = brSubs.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
                const rem = brSubs.reduce((sum, s) => sum + (s.remainingAmount || 0), 0);
                return (
                  <div key={br.id} className="p-3.5 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{t("branchOptPrefix", { name: br.name })}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {br.city} · {br.managerName}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                        {formatNumber(active)} / {formatNumber(brSubs.length)} {t("active")}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-lg p-2 text-[11px]">
                      <div>
                        <span className="text-slate-400 block text-[9px]">{t("colActualCollected")}</span>
                        <strong className="font-mono text-emerald-700">{formatCurrency(collected)}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">{t("colRemainingBalance")}</span>
                        <strong className="font-mono text-amber-700">{formatCurrency(rem)}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4 text-start">{t("colBranch")}</th>
                    <th className="py-3 px-4 text-center">{t("colCity")}</th>
                    <th className="py-3 px-4 text-center">{t("colBranchManager")}</th>
                    <th className="py-3 px-4 text-center">{t("colSubsCount")}</th>
                    <th className="py-3 px-4 text-center">{t("colActiveSubs")}</th>
                    <th className="py-3 px-4 text-end">{t("colActualCollected")}</th>
                    <th className="py-3 px-4 text-end">{t("colRemainingBalance")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                  {playfitBranches.map((br) => {
                    const brSubs = playfitSubscribers.filter((s) => s.branchId === br.id);
                    const active = brSubs.filter((s) => s.status === "نشط").length;
                    const collected = brSubs.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
                    const rem = brSubs.reduce((sum, s) => sum + (s.remainingAmount || 0), 0);
                    return (
                      <tr key={br.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{t("branchOptPrefix", { name: br.name })}</span>
                        </td>
                        <td className="py-3 px-4 text-center text-slate-600">{br.city}</td>
                        <td className="py-3 px-4 text-center text-slate-700 font-medium">
                          {br.managerName}
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-slate-900">
                          {formatNumber(brSubs.length)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {formatNumber(active)} {t("active")}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-end font-bold text-emerald-700 font-mono">
                          {formatCurrency(collected)}
                        </td>
                        <td className="py-3 px-4 text-end font-bold font-mono text-amber-700">
                          {formatCurrency(rem)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Audit Notes */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 leading-relaxed space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{t("auditNotesHeading")}</span>
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-700 text-[11px] ms-2">
              <li>{t("auditNoteLine1")}</li>
              <li>{t("auditNoteLine2")}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
