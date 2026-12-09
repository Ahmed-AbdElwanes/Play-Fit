import React, { useEffect, useMemo, useState } from "react";
import { BodyZoneScores } from "../../types/sportsScience";
import {
  BODY_ZONE_META,
  BodyZoneKey,
  BodyZoneMeta,
  getBodyZoneLabel,
  getBodyZoneSub,
} from "../../utils/athleteEvolutionMath";
import { useLanguage } from "../../i18n";
import AthleticHumanBody3D, {
  RegionPerformanceDatum,
  getRegionStatusFromScore,
} from "./AthleticHumanBody3D";
import {
  BODY_REGION_ORDER,
  BodyRegionId,
} from "./athleticAnatomyMesh";

interface Props {
  baselineZones: BodyZoneScores;
  projectedZones: BodyZoneScores | null;
  selectedHorizonMonths: number; // 0 = baseline
  selectedZone: BodyZoneKey | null;
  onSelectZone: (zone: BodyZoneKey) => void;
  isArabic?: boolean;
  athleteName: string;
}

const REGION_TO_ZONE: Partial<Record<BodyRegionId, BodyZoneKey>> = {
  head: "mental",
  chest: "cardioRecovery",
  shoulders: "upperStrength",
  arms: "upperStrength",
  core: "coreAgility",
  hips: "coreAgility",
  quadriceps: "explosiveLegs",
  knees: "explosiveLegs",
  calves: "technicalFootwork",
  feet: "technicalFootwork",
};

const ZONE_TO_PRIMARY_REGION: Record<BodyZoneKey, BodyRegionId> = {
  mental: "head",
  cardioRecovery: "chest",
  upperStrength: "shoulders",
  coreAgility: "core",
  explosiveLegs: "quadriceps",
  technicalFootwork: "feet",
};

export default function AthleteBodyDiagram({
  baselineZones,
  projectedZones,
  selectedHorizonMonths,
  selectedZone,
  onSelectZone,
  athleteName,
}: Props) {
  const { language, dir, t, L, formatNumber } = useLanguage();
  const isFuture = selectedHorizonMonths > 0 && projectedZones !== null;
  const activeZones = isFuture && projectedZones ? projectedZones : baselineZones;

  const [selectedRegion, setSelectedRegion] = useState<BodyRegionId | null>(() =>
    selectedZone ? ZONE_TO_PRIMARY_REGION[selectedZone] : "chest"
  );

  // Sync external zone selection (e.g. clicking zone cards below) into 3D model highlight
  useEffect(() => {
    if (selectedZone) {
      setSelectedRegion((prev) => {
        if (prev && REGION_TO_ZONE[prev] === selectedZone) return prev;
        return ZONE_TO_PRIMARY_REGION[selectedZone];
      });
    }
  }, [selectedZone]);

  const regionsData = useMemo(() => {
    const map = {} as Record<BodyRegionId, RegionPerformanceDatum>;
    for (const regionId of BODY_REGION_ORDER) {
      const zoneKey = REGION_TO_ZONE[regionId];
      if (!zoneKey) {
        map[regionId] = {
          regionId,
          score: null,
          percentage: null,
          status: "not_assessed",
          delta: null,
        };
        continue;
      }

      const rawBase = baselineZones[zoneKey];
      const rawActive = activeZones[zoneKey];
      const validActive =
        typeof rawActive === "number" && Number.isFinite(rawActive)
          ? Math.round(rawActive)
          : null;
      const validBase =
        typeof rawBase === "number" && Number.isFinite(rawBase)
          ? Math.round(rawBase)
          : null;

      const zoneMeta = BODY_ZONE_META.find((m) => m.key === zoneKey);
      const subtitle = zoneMeta
        ? `${getBodyZoneLabel(zoneMeta, language)} · ${getBodyZoneSub(zoneMeta, language)}`
        : undefined;

      map[regionId] = {
        regionId,
        score: validActive,
        percentage: validActive,
        status: getRegionStatusFromScore(validActive),
        delta:
          isFuture && validActive !== null && validBase !== null
            ? validActive - validBase
            : null,
        subtitle,
      };
    }
    return map;
  }, [activeZones, baselineZones, isFuture, language]);

  const handleSelectRegion = (regionId: BodyRegionId) => {
    setSelectedRegion(regionId);
    const mappedZone = REGION_TO_ZONE[regionId];
    if (mappedZone) {
      onSelectZone(mappedZone);
    }
  };

  const renderCalloutCard = (meta: BodyZoneMeta) => {
    const rawBase = baselineZones[meta.key];
    const rawActive = activeZones[meta.key];
    const hasScore = typeof rawActive === "number" && Number.isFinite(rawActive);
    const baseScore = typeof rawBase === "number" && Number.isFinite(rawBase) ? rawBase : 0;
    const activeScore = hasScore ? rawActive : 0;
    const delta = hasScore ? activeScore - baseScore : 0;
    const isSelected = selectedZone === meta.key;

    const status = getRegionStatusFromScore(hasScore ? activeScore : null);
    const statusColor =
      status === "excellent"
        ? "#10B981"
        : status === "moderate"
        ? "#FACC15"
        : status === "weak"
        ? "#EF4444"
        : "#64748B";

    return (
      <button
        key={meta.key}
        type="button"
        onClick={() => onSelectZone(meta.key)}
        dir={dir}
        className={`w-full text-start p-3.5 rounded-2xl border transition-all cursor-pointer ${
          isSelected
            ? "bg-[#063628] border-yellow-400 shadow-lg"
            : "bg-[#031510]/90 border-emerald-400/15 hover:border-emerald-400/40 hover:bg-[#05241b]"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: statusColor }}
              />
              <span className="text-xs font-black text-white truncate">
                {getBodyZoneLabel(meta, language)}
              </span>
            </div>
            <p className="text-[10px] text-slate-300 mt-0.5 truncate">
              {getBodyZoneSub(meta, language)}
            </p>
          </div>

          <div className="text-end shrink-0 tabular-nums">
            {hasScore ? (
              <>
                <div className="flex items-baseline justify-end gap-1">
                  <span
                    className="text-lg font-black font-mono leading-none"
                    style={{ color: statusColor }}
                  >
                    {formatNumber(activeScore)}%
                  </span>
                </div>
                {isFuture && delta !== 0 && (
                  <span
                    className={`text-[10px] font-mono font-bold block mt-0.5 ${
                      delta > 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {delta > 0 ? `+${formatNumber(delta)}%` : `${formatNumber(delta)}%`}
                  </span>
                )}
              </>
            ) : (
              <span className="text-[11px] font-bold text-slate-400">
                {L({
                  en: "Not Assessed",
                  ar: "غير مُقيّم",
                  fr: "Non évalué",
                  es: "No evaluado",
                })}
              </span>
            )}
          </div>
        </div>

        {/* Comparison Progress Track */}
        <div className="mt-2.5 space-y-1">
          <div className="relative h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            {hasScore && (
              <>
                <div
                  className="absolute inset-y-0 start-0 rounded-full bg-white/25 transition-all duration-500"
                  style={{ width: `${baseScore}%` }}
                />
                <div
                  className="absolute inset-y-0 start-0 rounded-full transition-all duration-500"
                  style={{
                    width: `${activeScore}%`,
                    backgroundColor: statusColor,
                    opacity: isFuture ? 0.95 : 0.85,
                  }}
                />
              </>
            )}
          </div>
          {isFuture && hasScore && (
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 tabular-nums">
              <span>{t("ssBaseShortColon", { val: baseScore })}</span>
              <span className="text-slate-200 font-bold">
                {t("ssTargetShortColon", { val: activeScore })}
              </span>
            </div>
          )}
        </div>
      </button>
    );
  };

  const headerBadge = (
    <span className="px-2.5 py-1 rounded-lg bg-[#031510] border border-emerald-400/20 text-[11px] font-mono font-bold text-emerald-300 tabular-nums">
      {isFuture
        ? t("ssHorizonPrefix", { h: selectedHorizonMonths })
        : t("ssCurrentStatusWord")}
    </span>
  );

  return (
    <div className="space-y-4">
      <AthleticHumanBody3D
        regions={regionsData}
        selectedRegion={selectedRegion}
        onSelectRegion={handleSelectRegion}
        athleteName={athleteName}
        headerTitle={t("ssDigitalTwinHeader", { name: athleteName })}
        headerSubtitle={
          isFuture
            ? t("ssProjectedStateMonths", { m: selectedHorizonMonths })
            : t("ssBaselineStateSubtitle")
        }
        headerBadge={headerBadge}
      />

      {/* 6 System Performance Zone Comparison Cards */}
      <div className="rounded-3xl border border-emerald-950/70 bg-[#041d15] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
          <span>
            {L({
              en: "Core Performance Zones",
              ar: "نطاقات الأداء الرئيسية",
              fr: "Zones clés de performance",
              es: "Zonas clave de rendimiento",
            })}
          </span>
          <span className="text-slate-400 font-normal">
            {L({
              en: "Click a zone to inspect & highlight on 3D model",
              ar: "اضغط على أي نطاق لعرضه على المجسم ثلاثي الأبعاد",
              fr: "Cliquez sur une zone pour l'afficher en 3D",
              es: "Haz clic en una zona para destacarla en 3D",
            })}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BODY_ZONE_META.map(renderCalloutCard)}
        </div>
      </div>
    </div>
  );
}
