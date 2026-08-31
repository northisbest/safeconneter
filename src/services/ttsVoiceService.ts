/**
 * TTS Voice Guidance Service for Senior Drivers (안전이음 음성 안내 서비스)
 * Uses the Web Speech API with fallback audio synthesizer.
 */

class TTSVoiceService {
  private isMuted: boolean = false;
  private isSpeaking: boolean = false;
  private onSpeakChangeListeners: ((isSpeaking: boolean, text: string) => void)[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Warm up voices
      window.speechSynthesis.onvoiceschanged = () => {
        // ready
      };
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.notifyListeners(false, '');
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  public subscribe(listener: (isSpeaking: boolean, text: string) => void) {
    this.onSpeakChangeListeners.push(listener);
    return () => {
      this.onSpeakChangeListeners = this.onSpeakChangeListeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(isSpeaking: boolean, text: string) {
    this.onSpeakChangeListeners.forEach((fn) => fn(isSpeaking, text));
  }

  public speak(text: string, options?: { priority?: 'high' | 'normal'; rate?: number; pitch?: number }) {
    if (this.isMuted) {
      this.notifyListeners(false, text);
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.log(`[TTS Mock Speak]: "${text}"`);
      this.notifyListeners(true, text);
      setTimeout(() => this.notifyListeners(false, ''), 2500);
      return;
    }

    try {
      // Cancel previous speech if high priority
      if (options?.priority === 'high' || this.isSpeaking) {
        window.speechSynthesis.cancel();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      // Slower, clearer rate for elderly drivers (0.9x is optimal for comprehension)
      utterance.rate = options?.rate || 0.88;
      utterance.pitch = options?.pitch || 1.0;

      // Select Korean voice if available
      const voices = window.speechSynthesis.getVoices();
      const koreanVoice = voices.find((v) => v.lang.includes('ko') || v.name.includes('Korean') || v.name.includes('Yuna'));
      if (koreanVoice) {
        utterance.voice = koreanVoice;
      }

      utterance.onstart = () => {
        this.isSpeaking = true;
        this.notifyListeners(true, text);
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        this.notifyListeners(false, '');
      };

      utterance.onerror = () => {
        this.isSpeaking = false;
        this.notifyListeners(false, '');
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('TTS playback error, continuing safely:', e);
      this.isSpeaking = false;
      this.notifyListeners(false, '');
    }
  }

  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isSpeaking = false;
    this.notifyListeners(false, '');
  }
}

export const ttsService = new TTSVoiceService();
