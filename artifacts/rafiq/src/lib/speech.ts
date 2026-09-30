const CLOUD_KEY = 'rafiq.cloudSpeechConsent.v1';
const CLOUD_URL = 'https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=';
export const CLOUD_DISCLOSURE = 'عند تفعيل الصوت السحابي، يُرسل نص البطاقة أو الجملة إلى Google لإنشاء الصوت. تتطلب هذه الخدمة اتصالاً بالإنترنت. يمكنكِ إيقافها في أي وقت.';

export function cloudConsent(): boolean {
  return window.localStorage.getItem(CLOUD_KEY) === 'true';
}

export function setCloudConsent(enabled: boolean): void {
  window.localStorage.setItem(CLOUD_KEY, String(enabled));
  if (!enabled) cancelSpeech();
}

export type SpeechNotice = (message: string) => void;
let generation = 0;
let audio: HTMLAudioElement | null = null;
let pendingCleanup: (() => void) | null = null;

export function cancelSpeech(): void {
  generation++;
  pendingCleanup?.();
  pendingCleanup = null;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (audio) {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    audio = null;
  }
}

export function speak(text: string, allowCloud: boolean, notice: SpeechNotice): void {
  cancelSpeech();
  if (!text.trim()) return;
  const request = generation;
  const active = () => generation === request;
  notice('');

  function cloud() {
    if (!active()) return;
    pendingCleanup?.();
    pendingCleanup = null;
    if (!allowCloud) {
      notice('الصوت العربي غير متاح محلياً. فعّلي الصوت السحابي أو ثبّتي صوتاً عربياً على جهازكِ ثم أعيدي المحاولة.');
      return;
    }
    if (!navigator.onLine) {
      notice('لا يوجد اتصال بالإنترنت للصوت السحابي. تحققي من الاتصال ثم أعيدي المحاولة.');
      return;
    }
    let player: HTMLAudioElement;
    try {
      player = new Audio(CLOUD_URL + encodeURIComponent(text));
    } catch {
      notice('تعذّر تهيئة الصوت السحابي. اضغطي مجدداً للمحاولة.');
      return;
    }
    audio = player;
    player.onerror = () => {
      if (active()) notice('تعذّر تشغيل الصوت السحابي. تحققي من الاتصال ثم أعيدي المحاولة.');
    };
    try {
      void player.play().catch(() => {
        if (active()) notice('تعذّر تشغيل الصوت السحابي. اضغطي مجدداً للمحاولة أو تحققي من الاتصال.');
      });
    } catch {
      if (active()) notice('تعذّر تشغيل الصوت السحابي. اضغطي مجدداً للمحاولة.');
    }
  }

  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    cloud();
    return;
  }
  const synth = window.speechSynthesis;
  const tryLocal = () => {
    if (!active()) return;
    const voices = synth.getVoices().filter((v) => v.localService && v.lang.toLowerCase().startsWith('ar'));
    const voice = voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ?? voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (!voice) {
      cloud();
      return;
    }
    let started = false;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.voice = voice;
    utterance.rate = 0.9;
    const timer = window.setTimeout(() => {
      if (!active() || started) return;
      pendingCleanup?.();
      pendingCleanup = null;
      synth.cancel();
      cloud();
    }, 2500);
    pendingCleanup = () => {
      window.clearTimeout(timer);
      utterance.onstart = null;
      utterance.onerror = null;
      utterance.onend = null;
    };
    utterance.onstart = () => {
      if (!active()) return;
      started = true;
      window.clearTimeout(timer);
    };
    utterance.onerror = () => {
      if (active()) cloud();
    };
    utterance.onend = () => {
      if (active()) {
        pendingCleanup?.();
        pendingCleanup = null;
      }
    };
    try {
      synth.speak(utterance);
    } catch {
      cloud();
    }
  };
  if (synth.getVoices().some((v) => v.localService && v.lang.toLowerCase().startsWith('ar'))) {
    tryLocal();
  } else {
    const onVoices = () => {
      if (!synth.getVoices().some((v) => v.localService && v.lang.toLowerCase().startsWith('ar')) || !active()) return;
      pendingCleanup?.();
      pendingCleanup = null;
      tryLocal();
    };
    synth.addEventListener('voiceschanged', onVoices);
    const timer = window.setTimeout(() => {
      if (!active()) return;
      pendingCleanup?.();
      pendingCleanup = null;
      tryLocal();
    }, 1200);
    pendingCleanup = () => {
      window.clearTimeout(timer);
      synth.removeEventListener('voiceschanged', onVoices);
    };
  }
}