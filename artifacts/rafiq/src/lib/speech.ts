let generation = 0;
let context: AudioContext | null = null;
let source: AudioBufferSourceNode | null = null;
let worker: Worker | null = null;
let cleanup: (() => void) | null = null;

// Keep vocalization on the cards; speech engines receive unvocalized text.
export function getPhoneticText(text: string): string {
  return text.replace(/[\u064B-\u0652]/g, '').trim();
}

function preferredArabicVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  return voices
    .filter((voice) => /^ar(?:[-_]|$)/i.test(voice.lang))
    .sort((a, b) => {
      const rank = (voice: SpeechSynthesisVoice) =>
        (/\b(?:Google|Microsoft)\b/i.test(voice.name) ? 100 : 0)
        + (/\b(?:Neural|Natural)\b/i.test(voice.name) ? 40 : 0)
        + (/\bMicrosoft\b.*\b(?:Salma|Shakir)\b/i.test(voice.name) ? 30 : 0)
        + (/^ar[-_]sa$/i.test(voice.lang) ? 20 : 0)
        + (voice.localService ? 5 : 0)
        + (/\bOnline\b/i.test(voice.name) ? 2 : 0);
      return rank(b) - rank(a);
    })[0];
}

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./speech-worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = async ({ data }: MessageEvent<{ id: number; buffer?: ArrayBuffer }>) => {
      if (data.id !== generation || !data.buffer || !context) return;
      try {
        const decoded = await context.decodeAudioData(data.buffer);
        if (data.id !== generation) return;
        await context.resume();
        if (data.id !== generation) return;
        source = context.createBufferSource();
        source.buffer = decoded;
        source.connect(context.destination);
        source.start();
      } catch { /* Device/browser policy: never display a playback banner. */ }
    };
    worker.onerror = (event) => {
      event.preventDefault();
      worker?.terminate();
      worker = null; // A subsequent user gesture can retry.
    };
  }
  return worker;
}

// Call synchronously inside the first user gesture, before any async work.
export function unlockSpeechAudio(): void {
  try {
    const AudioContextClass = window.AudioContext
      ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    context ??= new AudioContextClass();
    void context.resume().catch(() => {});
    const silent = context.createBufferSource();
    silent.buffer = context.createBuffer(1, 1, context.sampleRate);
    silent.connect(context.destination);
    silent.start();
    getWorker();
  } catch { /* Audio may be disabled by the browser. */ }
}

export function cancelSpeech(): void {
  generation++;
  cleanup?.();
  cleanup = null;
  try { window.speechSynthesis?.cancel(); } catch { /* Browser policy. */ }
  try { source?.stop(); source?.disconnect(); } catch { /* Already stopped. */ }
  source = null;
}

export function playCardAudio(text: string): void {
  unlockSpeechAudio();
  cancelSpeech();
  const phoneticText = getPhoneticText(text);
  if (!phoneticText) return;
  const request = generation;
  const active = () => request === generation;
  let fellBack = false;
  function playEmbedded() {
    if (!active() || fellBack) return;
    fellBack = true;
    cleanup?.();
    cleanup = null;
    try { window.speechSynthesis?.cancel(); } catch { /* Browser policy. */ }
    try { getWorker().postMessage({ id: request, text: phoneticText }); } catch { /* Keep board usable. */ }
  }

  let onlineStarted = false;
  function playOnline() {
    if (!active() || onlineStarted) return;
    onlineStarted = true;
    cleanup?.();
    cleanup = null;
    try { window.speechSynthesis?.cancel(); } catch { /* Browser policy. */ }
    if (!navigator.onLine) { playEmbedded(); return; }
    // Short requests avoid truncating longer sentences at the public endpoint.
    const chunks = phoneticText.match(/[\s\S]{1,150}(?:\s|$)|[\s\S]{1,150}/gu) ?? [];
    let index = 0;
    function next() {
      if (!active() || fellBack) return;
      cleanup?.();
      cleanup = null;
      if (index >= chunks.length) return;
      try {
        const audio = new Audio(
          'https://translate.google.com/translate_tts?ie=UTF-8&q='
          + encodeURIComponent(chunks[index++]!.trim()) + '&tl=ar&client=tw-ob',
        );
        const timer = window.setTimeout(playEmbedded, 5000);
        cleanup = () => {
          window.clearTimeout(timer);
          audio.onplaying = null;
          audio.onended = null;
          audio.onerror = null;
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
        };
        audio.onplaying = () => window.clearTimeout(timer);
        audio.onended = next;
        audio.onerror = playEmbedded;
        void audio.play().catch(() => {
          if (active()) playEmbedded();
        });
      } catch { playEmbedded(); }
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
      const voice = preferredArabicVoice(synth.getVoices());
      if (!voice) { playOnline(); return; }
      const utterance = new SpeechSynthesisUtterance(phoneticText);
      utterance.lang = 'ar-SA';
      utterance.voice = voice;
      utterance.rate = 0.85;
      utterance.pitch = 1.1;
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