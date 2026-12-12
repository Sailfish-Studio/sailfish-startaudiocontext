# @sailfish/startaudiocontext

Resume a suspended `AudioContext` on the next user gesture. A drop-in
replacement for `StartAudioContext` that avoids polling, so it doesn't spam the
console.

The context is resumed from the first `mousedown`, `mouseup`, `keydown`,
`keyup`, `touchstart` or `touchend` event on `document.body`. Once the context
reports `running`, all listeners remove themselves.

## Usage

```ts
import StartAudioContext from '@sailfish/startaudiocontext';

const audioContext = new AudioContext();
StartAudioContext(audioContext);
```

Calling it on an already-running context is a no-op.

## Scripts

```bash
bun run typecheck   # tsc --noEmit
bun run test        # vitest run
```

This package ships TypeScript source: `src/index.ts` is both the runtime entry
point and the type entry point, so consumers transpile it with their own
toolchain (Vite, Node's native type stripping, Bun) instead of receiving a
stale prebuilt bundle.
