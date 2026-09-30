import engineUrl from 'espeak-ng/dist/espeak-ng.js?url';
import wasmUrl from 'espeak-ng/dist/espeak-ng.wasm?url';

type Engine = {
  FS: { readFile(path: string): Uint8Array };
};
type EngineFactory = (options: {
  wasmBinary: ArrayBuffer;
  arguments: string[];
  print: () => void;
  printErr: () => void;
}) => Promise<Engine>;

let engineFactory: Promise<EngineFactory> | undefined;
let wasmBinary: Promise<ArrayBuffer> | undefined;
let latestId = 0;
let queue: Promise<void> = Promise.resolve();

function getFactory(): Promise<EngineFactory> {
  return engineFactory ??= import(/* @vite-ignore */ engineUrl).then((module: { default: EngineFactory }) => module.default);
}

function getWasm(): Promise<ArrayBuffer> {
  return wasmBinary ??= fetch(wasmUrl).then((response) => {
    if (!response.ok) throw new Error(`Arabic speech engine download failed: HTTP ${response.status}`);
    return response.arrayBuffer();
  });
}

self.onmessage = (event: MessageEvent<{ id: number; text: string }>) => {
  const { id, text } = event.data;
  latestId = id;
  queue = queue.catch(() => {}).then(async () => {
    try {
      const [createEngine, binary] = await Promise.all([getFactory(), getWasm()]);
      if (id !== latestId) return;
      const module = await createEngine({
        wasmBinary: binary,
        arguments: ['-v', 'ar', '-s', '140', '-w', 'speech.wav', '--', text],
        print: () => {},
        printErr: () => {},
      });
      if (id !== latestId) return;
      const wav = module.FS.readFile('speech.wav');
      const data = wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength) as ArrayBuffer;
      self.postMessage({ id, wav: data }, { transfer: [data] });
    } catch (error) {
      self.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
    }
  });
};