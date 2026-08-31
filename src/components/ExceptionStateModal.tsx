import React from 'react';
import { AlertOctagon, WifiOff, MapPinOff, MicOff, AlertCircle, RefreshCw, X, ShieldAlert } from 'lucide-react';
import { ExceptionType } from '../types/navigation';

interface ExceptionStateModalProps {
  exceptionType: ExceptionType;
  onClose: () => void;
  onRetry: () => void;
}

export const ExceptionStateModal: React.FC<ExceptionStateModalProps> = ({
  exceptionType,
  onClose,
  onRetry,
}) => {
  if (exceptionType === 'none') return null;

  const getExceptionDetails = () => {
    switch (exceptionType) {
      case 'gps_failed':
        return {
          icon: <MapPinOff className="w-12 h-12 text-amber-400" />,
          title: 'GPS 위치를 확인할 수 없습니다',
          desc: '터널 안이거나 GPS 신호가 약한 지역일 수 있습니다. 기본 위치로 안전 안내를 계속합니다.',
          retryText: 'GPS 신호 다시 찾기',
        };
      case 'permission_denied':
        return {
          icon: <MapPinOff className="w-12 h-12 text-rose-400" />,
          title: '위치 권한이 필요합니다',
          desc: '안전한 실시간 주행 안내를 위해 브라우저의 위치 권한 허용이 필요합니다.',
          retryText: '위치 권한 다시 요청',
        };
      case 'network_offline':
        return {
          icon: <WifiOff className="w-12 h-12 text-rose-400" />,
          title: '인터넷 연결이 끊어졌습니다',
          desc: '네트워크 연결이 불안정합니다. 다운로드된 오프라인 안심 지도로 전환하여 안내합니다.',
          retryText: '네트워크 다시 연결',
        };
      case 'no_search_result':
        return {
          icon: <AlertCircle className="w-12 h-12 text-amber-400" />,
          title: '검색된 목적지가 없습니다',
          desc: '장소 이름의 띄어쓰기를 확인하시거나 음성 마이크 버튼을 눌러 다시 말씀해주세요.',
          retryText: '다시 검색하기',
        };
      case 'voice_failed':
        return {
          icon: <MicOff className="w-12 h-12 text-rose-400" />,
          title: '음성을 인식하지 못했습니다',
          desc: '주변 소음이 심하거나 마이크가 꺼져있을 수 있습니다. 큰 소리로 천천히 다시 말씀해주세요.',
          retryText: '음성 다시 말하기',
        };
      case 'no_route_found':
        return {
          icon: <AlertOctagon className="w-12 h-12 text-rose-400" />,
          title: '안심 경로를 찾을 수 없습니다',
          desc: '해당 지역에 전면 도로 통제나 진입 불가 구간이 있습니다. 우회 가능한 다른 도로를 확인하세요.',
          retryText: '경로 다시 탐색',
        };
      case 'no_risk_data':
        return {
          icon: <ShieldAlert className="w-12 h-12 text-amber-400" />,
          title: '실시간 위험 정보 확인 중',
          desc: '경찰청 UTIC 위험 데이터 수신이 지연되고 있습니다. 기본 교통안전 수칙을 준수하세요.',
          retryText: '위험 정보 다시 수신',
        };
      case 'api_error':
        return {
          icon: <AlertOctagon className="w-12 h-12 text-rose-400" />,
          title: '지도 서비스 일시 오류',
          desc: '지도 서버 응답이 지연되고 있습니다. 잠시 후 자동으로 정상 복구됩니다.',
          retryText: '서비스 다시 시도',
        };
      case 'route_deviated':
        return {
          icon: <RefreshCw className="w-12 h-12 text-amber-400 animate-spin" />,
          title: '경로 이탈 감지',
          desc: '원래 경로를 벗어나셨습니다. 안전한 우회 경로로 즉시 다시 안내합니다.',
          retryText: '안심 경로 재탐색',
        };
      default:
        return {
          icon: <AlertCircle className="w-12 h-12 text-amber-400" />,
          title: '안내 확인 필요',
          desc: '시스템 상태를 확인 중입니다.',
          retryText: '확인',
        };
    }
  };

  const details = getExceptionDetails();

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-5 text-white">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-amber-400 bg-amber-950 px-2.5 py-1 rounded-full border border-amber-800">
            예외 상태 테스트 알림
          </span>
          <button
            onClick={onClose}
            id="close-exception-modal-btn"
            className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto border border-slate-700 shadow-md">
          {details.icon}
        </div>

        <div>
          <h2 className="text-2xl font-black text-white">{details.title}</h2>
          <p className="text-sm sm:text-base font-bold text-slate-300 mt-2 leading-relaxed">
            {details.desc}
          </p>
        </div>

        <div className="space-y-2 pt-2">
          <button
            onClick={onRetry}
            id="retry-exception-btn"
            className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-black text-lg py-4 px-6 rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 min-h-[52px]"
          >
            <RefreshCw className="w-5 h-5 stroke-[2.5]" />
            <span>{details.retryText}</span>
          </button>

          <button
            onClick={onClose}
            id="dismiss-exception-btn"
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 px-4 rounded-xl text-sm border border-slate-700 min-h-[44px]"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
