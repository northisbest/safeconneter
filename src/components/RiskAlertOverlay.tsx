import React from 'react';
import { AlertTriangle, ShieldAlert, HardHat, TrendingDown, GitCommit, AlertOctagon, CheckCircle2, Volume2, Shield } from 'lucide-react';
import { RiskPoint } from '../types/navigation';
import { uticRiskService } from '../services/uticRiskService';

interface RiskAlertOverlayProps {
  risk: RiskPoint;
  onDismiss?: () => void;
}

export const RiskAlertOverlay: React.FC<RiskAlertOverlayProps> = ({ risk, onDismiss }) => {
  const badge = uticRiskService.getRiskBadgeStyle(risk.type);

  const getHazardIcon = () => {
    switch (risk.type) {
      case 'accident_prone':
        return <AlertTriangle className="w-10 h-10 text-white animate-bounce" />;
      case 'school_zone':
        return <ShieldAlert className="w-10 h-10 text-slate-950 animate-bounce" />;
      case 'construction':
        return <HardHat className="w-10 h-10 text-slate-950 animate-bounce" />;
      case 'steep_slope':
        return <TrendingDown className="w-10 h-10 text-white animate-bounce" />;
      case 'sharp_curve':
        return <GitCommit className="w-10 h-10 text-white animate-bounce" />;
      default:
        return <AlertOctagon className="w-10 h-10 text-white animate-bounce" />;
    }
  };

  return (
    <div
      id="active-risk-alert-overlay"
      className="absolute top-2 left-2 right-2 z-30 animate-slideDown"
    >
      <div
        className={`${badge.bg} text-white rounded-3xl p-4 sm:p-5 shadow-2xl border-4 ${
          risk.severity === 'high' ? 'border-white animate-pulse' : 'border-amber-300'
        }`}
      >
        {/* Top Tag & Distance */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-black/30 backdrop-blur-sm text-white text-xs sm:text-sm font-black px-3 py-1 rounded-full uppercase tracking-wider">
              주의하세요
            </span>
            <span className="bg-white text-slate-950 text-xs sm:text-sm font-black px-3 py-1 rounded-full shadow-sm">
              {risk.triggerDistanceM}m 앞
            </span>
          </div>

          {risk.speedLimit && (
            <div className="w-12 h-12 rounded-full border-4 border-red-600 bg-white text-slate-950 flex flex-col items-center justify-center font-black shadow-lg">
              <span className="text-[9px] leading-none">제한</span>
              <span className="text-base leading-none font-black">{risk.speedLimit}</span>
            </div>
          )}
        </div>

        {/* Hazard Title & Icon */}
        <div className="flex items-center gap-3.5 my-3">
          <div className="w-16 h-16 rounded-2xl bg-black/25 flex items-center justify-center shrink-0 shadow-inner">
            {getHazardIcon()}
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              {risk.title}
            </h2>
            <p className="text-sm sm:text-base font-bold text-white/90 mt-0.5">
              {risk.subTitle}
            </p>
          </div>
        </div>

        {/* Action Prompt (High Contrast, Bold) */}
        <div className="bg-black/40 rounded-2xl p-3 sm:p-4 border border-white/20 flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-white text-slate-950 flex items-center justify-center shrink-0 font-black">
            !
          </div>
          <p className="font-extrabold text-base sm:text-lg text-white leading-snug">
            {risk.suggestedAction}
          </p>
        </div>
      </div>
    </div>
  );
};
