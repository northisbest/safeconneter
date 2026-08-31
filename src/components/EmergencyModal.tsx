import React from 'react';
import { PhoneCall, AlertTriangle, X, Shield, HeartHandshake, MapPin } from 'lucide-react';
import { CURRENT_LOCATION } from '../data/mockData';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocationName?: string;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  currentLocationName = CURRENT_LOCATION.name,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-4 border-red-500 rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-4 text-white">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
            <span className="text-sm font-black text-red-400">어르신 안심 긴급 지원</span>
          </div>
          <button
            onClick={onClose}
            id="close-emergency-modal-btn"
            className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Alert Icon */}
        <div className="w-20 h-20 rounded-3xl bg-red-500/20 border-2 border-red-500 text-red-400 flex items-center justify-center mx-auto shadow-lg">
          <PhoneCall className="w-10 h-10 animate-bounce" />
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">긴급 안심 전화 연결</h2>
          <p className="text-sm text-slate-300 mt-1">
            위급 상황 시 즉시 연결하거나 현재 위치를 전송하세요.
          </p>
        </div>

        {/* Current Location Note */}
        <div className="bg-slate-800 rounded-2xl p-3 text-left border border-slate-700 text-xs text-slate-300 space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <MapPin className="w-4 h-4" />
            <span>현재 위치 전송 준비 완료</span>
          </div>
          <p className="font-extrabold text-white truncate">{currentLocationName}</p>
        </div>

        {/* Quick Emergency Buttons */}
        <div className="space-y-2.5 pt-1">
          <a
            href="tel:112"
            id="call-112-btn"
            className="w-full bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-black text-xl py-4 px-6 rounded-2xl shadow-xl flex items-center justify-center gap-3 border-2 border-red-400 min-h-[58px]"
          >
            <Shield className="w-6 h-6 stroke-[2.5]" />
            <span>112 경찰 긴급 신고</span>
          </a>

          <a
            href="tel:119"
            id="call-119-btn"
            className="w-full bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white font-black text-xl py-4 px-6 rounded-2xl shadow-xl flex items-center justify-center gap-3 border-2 border-amber-400 min-h-[58px]"
          >
            <AlertTriangle className="w-6 h-6 stroke-[2.5]" />
            <span>119 소방/응급차 호출</span>
          </a>

          <button
            onClick={() => {
              alert(`자녀(가족) 안심 연락처로 현재 위치("${currentLocationName}")가 전송되었습니다.`);
              onClose();
            }}
            id="notify-family-btn"
            className="w-full bg-slate-800 hover:bg-slate-750 active:bg-slate-700 text-emerald-300 font-extrabold text-base py-3.5 px-6 rounded-2xl border border-emerald-600/70 flex items-center justify-center gap-2 min-h-[52px]"
          >
            <HeartHandshake className="w-5 h-5 text-emerald-400" />
            <span>가족(자녀)에게 현재 위치 안심문자 보내기</span>
          </button>
        </div>
      </div>
    </div>
  );
};
