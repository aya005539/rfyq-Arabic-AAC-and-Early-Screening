interface ResponsiveVoice {
  voiceSupport(): boolean;
  speak(text: string, voice: string, options: { rate: number; pitch: number; onerror?: () => void }): void;
  cancel(): void;
}

declare global {
  interface Window {
    responsiveVoice?: ResponsiveVoice;
  }
}

let generation = 0;

export function cancelSpeech(): void {
  generation++;
  try { window.responsiveVoice?.cancel(); } catch (error) { console.warn('ResponsiveVoice cancellation failed', error); }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

export function playCardAudio(text: string): void {
  cancelSpeech();
  if (!text.trim()) return;
  const request = generation;
  let nativeStarted = false;
  const nativeFallback = () => {
    if (request !== generation || nativeStarted) return;
    nativeStarted = true;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.onerror = (event) => console.warn('Arabic speech unavailable:', event.error);
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn('Speech playback is not supported by this browser.');
    }
  };
  try {
    if (window.responsiveVoice?.voiceSupport()) {
      window.responsiveVoice.speak(text, 'Arabic Female', {
        rate: 0.85,
        pitch: 1,
        onerror: nativeFallback,
      });
      return;
    }
  } catch (error) {
    console.warn('ResponsiveVoice unavailable; trying native speech.', error);
  }
  nativeFallback();
}