let pending: (() => void) | null = null;
let voiceTimer: ReturnType<typeof setTimeout> | undefined;

export function selectArabicVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  // Match Arabic language tags, not unrelated tags containing "ar" (e.g. "mar").
  const arabic = voices.filter((voice) => /^ar(?:[-_]|$)/i.test(voice.lang));
  return arabic.find((voice) => /google/i.test(voice.name) && /arabic|العرب/i.test(voice.name))
    ?? arabic.find((voice) => /microsoft/i.test(voice.name) && /salma|shakir|naayf/i.test(voice.name))
    ?? arabic[0];
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => {
    // Only the latest pending request is allowed to start playback.
    if (selectArabicVoice(window.speechSynthesis.getVoices())) pending?.();
  };
  window.speechSynthesis.getVoices(); // Trigger asynchronous browser voice discovery.
}

// Keep visible tashkeel; remove it only from spoken text.
export function getPhoneticText(text: string): string {
  return text.replace(/[\u064B-\u0652]/g, '').trim();
}

export function cancelSpeech(): void {
  pending = null;
  clearTimeout(voiceTimer);
  voiceTimer = undefined;
  window.speechSynthesis?.cancel();
}

export function speak(text: string): void {
  const cleanedText = getPhoneticText(text);
  if (!cleanedText || !window.speechSynthesis || !('SpeechSynthesisUtterance' in window)) return;

  cancelSpeech();
  const synth = window.speechSynthesis;
  const play = () => {
    pending = null;
    clearTimeout(voiceTimer);
    voiceTimer = undefined;
    const voice = selectArabicVoice(synth.getVoices());
    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    if (voice) {
      utterance.voice = voice;
    } else {
      console.warn('No Arabic speech voice is available. Requesting ar-SA from the browser; Arabic pronunciation is not guaranteed.');
    }
    synth.cancel();
    synth.speak(utterance);
  };
  if (selectArabicVoice(synth.getVoices())) {
    play();
  } else {
    // A browser may initially expose no voices, or only a partial language list.
    pending = play;
    voiceTimer = setTimeout(play, 1500);
  }
}