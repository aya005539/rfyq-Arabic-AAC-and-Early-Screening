let generation = 0;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let arabicVoice: SpeechSynthesisVoice | undefined;

// Only audio text is cleaned; visible labels retain their tashkeel.
export function getPhoneticText(text: string): string {
  return text.replace(/[\u064B-\u0652]/g, '').trim();
}

// Refresh at initialization, on voiceschanged, and on every user gesture.
export function getArabicVoice(): SpeechSynthesisVoice | undefined {
  try {
    const voices = window.speechSynthesis?.getVoices() ?? [];
    arabicVoice = voices.find((voice) => /^ar[-_]sa$/i.test(voice.lang))
      ?? voices.find((voice) => voice.lang.toLowerCase().startsWith('ar'));
  } catch {
    arabicVoice = undefined;
  }
  return arabicVoice;
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => { getArabicVoice(); };
  getArabicVoice();
}

export function cancelSpeech(): void {
  generation++;
  if (currentUtterance) {
    currentUtterance.onend = null;
    currentUtterance.onerror = null;
  }
  currentUtterance = null;
  try { window.speechSynthesis?.cancel(); } catch { /* Browser policy. */ }
}

export function playCardAudio(text: string): void {
  const cleanText = getPhoneticText(text);
  const synth = window.speechSynthesis;
  if (!cleanText || !synth || !('SpeechSynthesisUtterance' in window)) return;
  try {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'ar-SA';
    const voice = getArabicVoice();
    if (voice) utterance.voice = voice;
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    // Stay within the click/tap call stack: waiting for voices can lose
    // user activation on mobile. The language hint works without a voice object.
    cancelSpeech();
    const request = generation;
    const finished = () => {
      if (request === generation) currentUtterance = null;
    };
    utterance.onend = finished;
    utterance.onerror = finished;
    currentUtterance = utterance;
    try { synth.resume(); } catch { /* Still attempt speech if resume is unavailable. */ }
    synth.speak(utterance);
  } catch {
    currentUtterance = null;
    // Unsupported or blocked speech must not interrupt the AAC board.
  }
}