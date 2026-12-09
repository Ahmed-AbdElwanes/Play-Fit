import React, { useState } from "react";
import { 
  Radio, 
  Copy, 
  Check, 
  Users, 
  RefreshCw, 
  X, 
  Zap, 
  ShieldCheck, 
  Globe, 
  Share2,
  Building,
  Briefcase,
  Receipt,
  FileText,
  ExternalLink,
  Smartphone,
  Info
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useLanguage } from "../i18n";

interface LiveShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  connectedClients: number;
  isConnected: boolean;
  onForceSync?: () => void;
}

export default function LiveShareModal({
  isOpen,
  onClose,
  connectedClients,
  isConnected,
  onForceSync
}: LiveShareModalProps) {
  const { t, formatNumber } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showQR, setShowQR] = useState(true);

  if (!isOpen) return null;

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(currentUrl);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = currentUrl;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const handleManualSync = () => {
    setIsRefreshing(true);
    if (onForceSync) onForceSync();
    setTimeout(() => setIsRefreshing(false), 800);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200" 
      id="live-share-modal-overlay"
      onClick={onClose}
    >
      <div 
        className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
        id="live-share-modal-container"
      >
        {/* Header */}
        <div className="bg-[#0B1F3A] text-white p-5 sm:p-6 relative flex justify-between items-start shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight">{t("liveShareTitle")}</h3>
                <span className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {t("liveShareBadge")}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {t("liveShareSubtitle")}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 p-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
            title={t("close")}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto" id="live-share-modal-body">
          {/* Live Connection Status & User Count Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Status Card */}
            <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${
              isConnected 
                ? "bg-emerald-50/70 border-emerald-200 text-emerald-900" 
                : "bg-amber-50/70 border-amber-200 text-amber-900"
            }`}>
              <div className={`w-3 h-3 rounded-full shrink-0 ${
                isConnected ? "bg-emerald-500 animate-ping" : "bg-amber-500"
              }`} />
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">{t("directConnStatus")}</span>
                <p className="text-xs font-bold font-sans truncate">
                  {isConnected ? t("connectedToCloudServer") : t("reconnectingStatus")}
                </p>
              </div>
            </div>

            {/* Active Users Card */}
            <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/70 text-blue-900 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">{t("activeUsersLabel")}</span>
                  <p className="text-xs font-bold truncate">
                    {formatNumber(connectedClients)} {connectedClients === 1 ? t("singleActiveDevice") : t("multiActiveDevices")}
                  </p>
                </div>
              </div>
              <button 
                onClick={handleManualSync}
                className="p-2 hover:bg-blue-100 rounded-lg text-blue-700 transition-all cursor-pointer shrink-0"
                title={t("forceManualSyncTooltip")}
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-blue-800" : ""}`} />
              </button>
            </div>
          </div>

          {/* QR Code & Mobile Scan Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                {t("qrPhoneScanTitle")}
              </span>
              <button 
                onClick={() => setShowQR(!showQR)}
                className="text-xs text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
              >
                {showQR ? t("hideQR") : t("showQR")}
              </button>
            </div>

            {showQR && (
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-3.5 rounded-lg border border-slate-100">
                <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-xs shrink-0">
                  <QRCodeSVG 
                    value={currentUrl} 
                    size={115}
                    level="M"
                    includeMargin={false}
                  />
                </div>
                <div className="text-xs text-slate-600 space-y-1.5 text-center sm:text-start">
                  <p className="font-bold text-slate-800">
                    {t("qrHeadline")}
                  </p>
                  <p className="text-slate-500 leading-relaxed">
                    {t("qrDesc")}
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                    <a
                      href={currentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md transition-colors text-[11px]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {t("openInNewWindow")}
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Direct Share Link Box */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Share2 className="w-4 h-4 text-blue-600" />
              {t("directAppLinkLabel")}
            </label>
            <p className="text-xs text-slate-500">
              {t("directAppLinkDesc")}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <input 
                type="text" 
                readOnly 
                value={currentUrl} 
                dir="ltr"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-700 focus:outline-hidden"
              />
              <button
                onClick={handleCopyLink}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-xs shrink-0 ${
                  copied 
                    ? "bg-emerald-600 text-white" 
                    : "bg-[#1565C0] hover:bg-blue-800 text-white"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    {t("copiedSuccess")}
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    {t("copyLinkBtn")}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Helpful Mobile Access Guide */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1 leading-relaxed">
              <span className="font-bold text-amber-950 block">{t("shareGuideTitle")}</span>
              <p>{t("shareGuideBody")}</p>
            </div>
          </div>

          {/* Features Synchronized Overview */}
          <div className="border-t border-slate-100 pt-3 space-y-2.5">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              {t("instantSyncDataTitle")}
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-700">
                <Receipt className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t("syncItemLedger")}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-700">
                <Briefcase className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{t("syncItemBrands")}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-700">
                <Building className="w-4 h-4 text-purple-600 shrink-0" />
                <span>{t("syncItemDebts")}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-700">
                <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{t("syncItemERP")}</span>
              </div>
            </div>
          </div>

          {/* Security & Isolation Note */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-slate-600">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 block">{t("securityPrivacyTitle")}</span>
              {t("securityPrivacyDesc")}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-100 p-3.5 sm:p-4 flex justify-between items-center text-xs shrink-0">
          <span className="text-slate-400 font-medium flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" />
            Express & WebSockets Multi-User Engine
          </span>
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
          >
            {t("close")}
          </button>
        </div>
      </div>
    </div>
  );
}
