let generation = 0;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let stopWaiting: (() => void) | null = null;

// Only audio text is cleaned; visible labels retain their tashkeel.
export function getPhoneticText(text: string): string {
  return text.replace(/[\u064B-\u0652]/g, '').trim();
}

export function cancelSpeech(): void {
  generation++;
  stopWaiting?.();
  stopWaiting = null;
  if (currentUtterance) {
    currentUtterance.onend = null;
    currentUtterance.onerror = null;
  }
  currentUtterance = null;
  try { window.speechSynthesis?.cancel(); } catch { /* Browser policy. */ }
}

export function playCardAudio(text: string): void {
  cancelSpeech();
  const cleanText = getPhoneticText(text);
  const synth = window.speechSynthesis;
  if (!cleanText || !synth || !('SpeechSynthesisUtterance' in window)) return;
  const request = generation;
  let spoken = false;

  function speakIfReady(finalAttempt = false): boolean {
    if (request !== generation || spoken) return true;
    try {
      const voices = synth.getVoices();
      const voice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (!voice && !finalAttempt) return false;
      spoken = true;
      stopWaiting?.();
      stopWaiting = null;
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'ar-SA';
      if (voice) utterance.voice = voice;
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      const finished = () => {
        if (request === generation) currentUtterance = null;
      };
      utterance.onend = finished;
      utterance.onerror = finished;
      currentUtterance = utterance;
      synth.speak(utterance);
      return true;
    } catch {
      // Unavailable or blocked speech never interrupts the communication board.
      return false;
    }
  }

  if (speakIfReady()) return;
  // Voice lists can arrive after page load, even after non-Arabic voices appear.
  const previousHandler = synth.onvoiceschanged;
  const handler: NonNullable<SpeechSynthesis['onvoiceschanged']> = function (event) {
    try { previousHandler?.call(synth, event); } finally { speakIfReady(); }
  };
  const timer = window.setTimeout(() => {
    stopWaiting?.();
    stopWaiting = null;
    // Some browsers never expose a voice list; let ar-SA request the OS default.
    speakIfReady(true);
  }, 1500);
  stopWaiting = () => {
    window.clearTimeout(timer);
    if (synth.onvoiceschanged === handler) synth.onvoiceschanged = previousHandler;
  };
  synth.onvoiceschanged = handler;
  speakIfReady(); // Close the gap between the initial query and registration.
}