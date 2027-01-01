// Separate document so the main app retains connect-src 'none' and disallows WASM.
import { Wllama } from '@wllama/wllama/esm/index.js';
import wasm from '@wllama/wllama/esm/single-thread/wllama.wasm?url';
const silent = () => {};
window.addEventListener(
  'message',
  async (e) => {
    if (parent === window || !e.ports[0] || e.origin !== location.origin) return;
    const { file, question, context } = e.data || {};
    if (!(file instanceof Blob) || typeof context !== 'string' || typeof question !== 'string')
      return;
    try {
      const runtime = new Wllama(
        { 'single-thread/wllama.wasm': new URL(wasm, location.href).href },
        {
          suppressNativeLog: true,
          logger: { debug: silent, log: silent, warn: silent, error: silent },
        },
      );
      await runtime.loadModel([file], { n_threads: 1, n_ctx: 2048 });
      const text = await runtime.createChatCompletion(
        [
          {
            role: 'system',
            content:
              'You are a project planning assistant. Give three short practical suggestions in English. Do not claim to have searched online.',
          },
          {
            role: 'user',
            content:
              (context ? 'Background: ' + context.slice(0, 1200) + '\n' : '') +
              question.slice(0, 1500),
          },
        ],
        { nPredict: 160, sampling: { temp: 0.35 } },
      );
      await runtime.exit();
      e.ports[0].postMessage({ text });
    } catch {
      e.ports[0].postMessage({ error: true });
    }
  },
  { once: true },
);
