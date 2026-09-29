import { useEffect, useState } from 'react';

export type SpeechStatus = 'checking' | 'ready' | 'no-arabic' | 'unsupported';

function arabicVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === 'ar-SA') ?? voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
}

export function useSpeechStatus(): SpeechStatus {
  const [status, setStatus] = useState<SpeechStatus>('checking');
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatus('unsupported');
      return;
    }
    const check = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) return;
      setStatus(arabicVoice() ? 'ready' : 'no-arabic');
    };
    check();
    window.speechSynthesis.addEventListener('voiceschanged', check);
    const t = window.setTimeout(() => setStatus((s) => (s === 'checking' ? (arabicVoice() ? 'ready' : 'no-arabic') : s)), 2000);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', check);
      window.clearTimeout(t);
    };
  }, []);
  return status;
}

/** Speaks Arabic text using native ar-SA voice. Returns false if impossible. */
export function speak(text: string): boolean {
  if (!('speechSynthesis' in window)) return false;
  const voice = arabicVoice();
  if (!voice) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ar-SA';
  u.voice = voice;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
  return true;
}
