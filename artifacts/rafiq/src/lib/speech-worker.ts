/// <reference lib="webworker" />
import engineUrl from 'espeak-ng/dist/espeak-ng.js?url';
import wasmUrl from 'espeak-ng/dist/espeak-ng.wasm?url';

// Both assets are emitted by Vite on our own origin, never fetched from a CDN.
const engine = import(/* @vite-ignore */ engineUrl);
const binary = fetch(wasmUrl).then((response) => {
  if (!response.ok) throw new Error('Speech engine download failed');
  return response.arrayBuffer();
});
// Report failures to the caller, not as unhandled promise rejections.
void engine.catch(() => {});
void binary.catch(() => {});
let queue = Promise.resolve();

self.onmessage = ({ data }: MessageEvent<{ id: number; text: string }>) => {
  queue = queue.then(async () => {
    try {
      const [{ default: createEngine }, wasmBinary] = await Promise.all([engine, binary]);
      const module = await createEngine({
        wasmBinary,
        arguments: ['-v', 'ar', '-s', '140', '-w', 'speech.wav', '--', data.text],
        print: () => {},
        printErr: () => {},
      });
      const wav = module.FS.readFile('speech.wav') as Uint8Array;
      const buffer = wav.slice().buffer;
      self.postMessage({ id: data.id, buffer }, { transfer: [buffer] });
    } catch {
      self.postMessage({ id: data.id, error: 'Local speech generation failed' });
    }
  });
};