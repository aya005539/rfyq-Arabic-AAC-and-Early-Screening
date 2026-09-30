// Native speech first. The keyless online endpoint is best-effort, not
// a guaranteed service. Blocked playback must never interrupt the AAC board.
let generation = 0;
let audio: HTMLAudioElement | null = null;
let cleanup: (() => void) | null = null;

export function cancelSpeech(): void {
  generation++;
  cleanup?.();
  cleanup = null;
  try { window.speechSynthesis?.cancel(); } catch { /* Browser policy. */ }
  if (audio) {
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    audio = null;
  }
}

export function playCardAudio(text: string): void {
  cancelSpeech();
  if (!text.trim()) return;
  const request = generation;
  const active = () => request === generation;
  let fellBack = false;

  function playOnline() {
    if (!active() || fellBack) return;
    fellBack = true;
    cleanup?.();
    cleanup = null;
    try { window.speechSynthesis?.cancel(); } catch { /* Browser policy. */ }
    if (!navigator.onLine) return;
    // Keep requests short enough for the public endpoint; preserve sentence order.
    const chunks = text.match(/[\s\S]{1,150}(?:\s|$)|[\s\S]{1,150}/gu) ?? [];
    let index = 0;
    function next() {
      if (!active() || index >= chunks.length) return;
      try {
        const player = new Audio(
          'https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q='
          + encodeURIComponent(chunks[index++]!),
        );
        audio = player;
        player.onended = next;
        player.onerror = () => { /* No on-screen error for blocked audio. */ };
        void player.play().catch(() => { /* Autoplay/network rejection is nonfatal. */ });
      } catch { /* Audio unavailable: keep the visual board usable. */ }
    }
    next();
  }

  const synth = window.speechSynthesis;
  if (!synth || !('SpeechSynthesisUtterance' in window)) {
    playOnline();
    return;
  }
  function tryNative() {
    if (!active()) return;
    cleanup?.();
    cleanup = null;
    try {
      const voices = synth.getVoices().filter((v) => /^ar(?:[-_]|$)/i.test(v.lang));
      const voice = voices.find((v) => v.localService && /^ar[-_]sa$/i.test(v.lang))
        ?? voices.find((v) => v.localService) ?? voices[0];
      if (!voice) { playOnline(); return; }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.voice = voice;
      utterance.rate = 0.85;
      utterance.pitch = 1;
      const timer = window.setTimeout(playOnline, 2500);
      cleanup = () => {
        window.clearTimeout(timer);
        utterance.onstart = null;
        utterance.onerror = null;
        utterance.onend = null;
      };
      utterance.onstart = () => window.clearTimeout(timer);
      utterance.onerror = playOnline;
      utterance.onend = () => { cleanup?.(); cleanup = null; };
      synth.speak(utterance);
    } catch { playOnline(); }
  }
  // Some browsers populate voices asynchronously.
  try {
    if (synth.getVoices().length) { tryNative(); return; }
    const loaded = () => { if (synth.getVoices().length) tryNative(); };
    const timer = window.setTimeout(tryNative, 800);
    synth.addEventListener('voiceschanged', loaded);
    cleanup = () => {
      window.clearTimeout(timer);
      synth.removeEventListener('voiceschanged', loaded);
    };
  } catch { playOnline(); }
}