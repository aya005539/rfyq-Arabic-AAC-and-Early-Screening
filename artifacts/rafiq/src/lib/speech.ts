let requestId = 0;
let cleanupNative: (() => void) | undefined;
let audioContext: AudioContext | undefined;
let source: AudioBufferSourceNode | undefined;
let worker: Worker | undefined;
let cancelWorker: ((reason: Error) => void) | undefined;

// Unlock WebAudio during a user gesture, before any asynchronous voice discovery.
function unlockAudio(): AudioContext | undefined {
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') void audioContext.resume().catch((error) => console.error('Could not unlock Arabic audio:', error));
    return audioContext;
  } catch (error) {
    console.error('WebAudio is unavailable:', error);
    return undefined;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlockAudio, { once: true, capture: true });
}

export function selectArabicVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const arabic = voices.filter((voice) => /^ar(?:[-_]|$)/i.test(voice.lang));
  return arabic.find((voice) => /google/i.test(voice.name) && /arabic|العرب/i.test(voice.name))
    ?? arabic.find((voice) => /microsoft/i.test(voice.name) && /salma|shakir|naayf/i.test(voice.name))
    ?? arabic.find((voice) => /^ar[-_]SA$/i.test(voice.lang))
    ?? arabic[0];
}

// Leave the visible, vocalized card labels intact.
export function getPhoneticText(text: string): string {
  return text.replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, ' ').trim();
}

export function cancelSpeech(): void {
  requestId++;
  cleanupNative?.();
  cleanupNative = undefined;
  window.speechSynthesis?.cancel();
  source?.stop();
  source = undefined;
  cancelWorker?.(new Error('Speech request superseded'));
}

function synthesizeLocally(text: string, id: number): Promise<ArrayBuffer> {
  if (!worker) {
    worker = new Worker(new URL('./speech.worker.ts', import.meta.url), { type: 'module' });
    worker.onerror = (event) => {
      console.error('Local Arabic speech worker failed:', event.message);
      cancelWorker?.(new Error(event.message || 'Local Arabic speech worker failed'));
      worker?.terminate();
      worker = undefined;
    };
  }
  return new Promise((resolve, reject) => {
    const currentWorker = worker!;
    const fail = (reason: Error) => {
      currentWorker.removeEventListener('message', onMessage);
      if (cancelWorker === fail) cancelWorker = undefined;
      reject(reason);
    };
    cancelWorker = fail;
    const onMessage = (event: MessageEvent<{ id: number; wav?: ArrayBuffer; error?: string }>) => {
      if (event.data.id !== id) return;
      currentWorker.removeEventListener('message', onMessage);
      if (cancelWorker === fail) cancelWorker = undefined;
      if (event.data.error) reject(new Error(event.data.error));
      else if (event.data.wav) resolve(event.data.wav);
      else reject(new Error('Arabic synthesizer returned no audio'));
    };
    currentWorker.addEventListener('message', onMessage);
    currentWorker.postMessage({ id, text });
  });
}

async function playLocal(text: string, id: number): Promise<void> {
  try {
    const context = audioContext ?? unlockAudio();
    if (!context) throw new Error('WebAudio is unavailable');
    const wav = await synthesizeLocally(text, id);
    if (requestId !== id) return;
    const buffer = await context.decodeAudioData(wav);
    if (requestId !== id) return;
    const next = context.createBufferSource();
    next.buffer = buffer;
    next.connect(context.destination);
    source = next;
    next.onended = () => { if (source === next) source = undefined; };
    next.start();
  } catch (error) {
    if (requestId === id) console.error('Local Arabic speech playback failed:', error);
  }
}

export function speak(text: string): void {
  unlockAudio(); // Must happen synchronously in the click handler.
  cancelSpeech();
  const cleanedText = getPhoneticText(text);
  if (!cleanedText) return;
  const id = requestId;
  const synth = window.speechSynthesis;
  if (!synth || !('SpeechSynthesisUtterance' in window)) {
    void playLocal(cleanedText, id);
    return;
  }

  let discoveryTimer: ReturnType<typeof setTimeout> | undefined;
  let startTimer: ReturnType<typeof setTimeout> | undefined;
  let utterance: SpeechSynthesisUtterance | undefined;
  const cleanup = () => {
    clearTimeout(discoveryTimer);
    clearTimeout(startTimer);
    synth.removeEventListener('voiceschanged', onVoicesChanged);
    if (utterance) {
      utterance.onstart = null;
      utterance.onerror = null;
      utterance.onend = null;
    }
    if (cleanupNative === cleanup) cleanupNative = undefined;
  };
  const fallback = () => {
    if (requestId !== id) return;
    cleanup();
    synth.cancel();
    void playLocal(cleanedText, id);
  };
  const start = () => {
    if (requestId !== id) return;
    const voice = selectArabicVoice(synth.getVoices());
    if (!voice) return fallback();
    clearTimeout(discoveryTimer);
    synth.removeEventListener('voiceschanged', onVoicesChanged);
    try {
      utterance = new SpeechSynthesisUtterance(cleanedText);
      utterance.lang = voice.lang;
      utterance.voice = voice;
      utterance.rate = 0.85;
      utterance.pitch = 1;
      utterance.onstart = () => { clearTimeout(startTimer); };
      utterance.onerror = fallback;
      utterance.onend = cleanup;
      synth.cancel();
      startTimer = setTimeout(fallback, 2000);
      synth.speak(utterance);
    } catch (error) {
      console.error('Native Arabic speech failed:', error);
      fallback();
    }
  };
  const onVoicesChanged = () => {
    if (selectArabicVoice(synth.getVoices())) start();
  };
  cleanupNative = cleanup;
  if (selectArabicVoice(synth.getVoices())) start();
  else {
    synth.addEventListener('voiceschanged', onVoicesChanged);
    discoveryTimer = setTimeout(fallback, 1200);
  }
}