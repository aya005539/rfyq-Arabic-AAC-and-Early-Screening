interface ResponsiveVoice {
  speak(text: string, voice: string, options: {
    rate: number;
    pitch: number;
    onerror?: () => void;
  }): void;
  cancel(): void;
}

declare global {
  interface Window {
    responsiveVoice?: ResponsiveVoice;
  }
}

let generation = 0;
let currentUtterance: SpeechSynthesisUtterance | null = null;

// Visible labels keep their tashkeel; both speech paths receive clean text.
export function getPhoneticText(text: string): string {
  return text.replace(/[\u064B-\u0652]/g, '').trim();
}

export function cancelSpeech(): void {
  generation++;
  if (currentUtterance) currentUtterance.onerror = null;
  currentUtterance = null;
  try { window.responsiveVoice?.cancel(); } catch { /* Browser policy. */ }
  try { window.speechSynthesis?.cancel(); } catch { /* Browser policy. */ }
}

export function playCardAudio(text: string): void {
  cancelSpeech();
  const cleanText = getPhoneticText(text);
  if (!cleanText) return;
  const request = generation;
  let nativeStarted = false;
  const nativeFallback = () => {
    if (request !== generation || nativeStarted) return;
    nativeStarted = true;
    try {
      window.responsiveVoice?.cancel();
    } catch { /* Native speech can still be available. */ }
    try {
      if (!window.speechSynthesis || !('SpeechSynthesisUtterance' in window)) return;
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85;
      utterance.pitch = 1;
      const voices = window.speechSynthesis.getVoices().filter((voice) => /^ar(?:[-_]|$)/i.test(voice.lang));
      const voice = voices.find((v) => /^ar[-_]sa$/i.test(v.lang)) ?? voices[0];
      if (voice) utterance.voice = voice;
      utterance.onerror = () => { /* No on-screen playback warnings. */ };
      currentUtterance = utterance;
      window.speechSynthesis.speak(utterance);
    } catch { /* Audio blocked/unavailable: keep the board usable. */ }
  };
  try {
    if (typeof window.responsiveVoice?.speak === 'function') {
      window.responsiveVoice.speak(cleanText, 'Arabic Female', {
        rate: 0.85,
        pitch: 1,
        onerror: nativeFallback,
      });
      return;
    }
  } catch { /* Loading or provider failure: try the native voice. */ }
  nativeFallback();
}