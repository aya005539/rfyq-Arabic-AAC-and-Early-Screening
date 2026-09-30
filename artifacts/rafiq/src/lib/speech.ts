// Keep visible tashkeel; remove it only from spoken text.
export function getPhoneticText(text: string): string {
  return text.replace(/[\u064B-\u0652]/g, '').trim();
}

export function cancelSpeech(): void {
  window.speechSynthesis?.cancel();
}

export function speak(text: string): void {
  const cleanedText = getPhoneticText(text);
  if (!cleanedText || !window.speechSynthesis || !('SpeechSynthesisUtterance' in window)) return;

  const utterance = new SpeechSynthesisUtterance(cleanedText);
  utterance.lang = 'ar-SA';
  utterance.rate = 0.85;
  utterance.pitch = 1.0;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}