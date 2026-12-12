/**
 * Start a `suspend`ed AudioContext on the next user gesture.
 *
 * @module @sailfish/startaudiocontext
 */

/** The subset of `AudioContext` this helper needs; real contexts satisfy it. */
export interface AudioContextLike extends EventTarget {
  readonly state: AudioContextState;
  resume(): Promise<void>;
}

const DOCUMENT_EVENTS = [
  'mousedown',
  'mouseup',
  'keydown',
  'keyup',
  'touchstart',
  'touchend'
] as const;

export type DocumentEvent = (typeof DOCUMENT_EVENTS)[number];

/**
 * Resume `context` from the first user gesture that reaches `document.body`.
 * The listeners remove themselves once the context reports `running`.
 */
const startAudioContext = (context: AudioContextLike): void => {
  if (context.state === 'running') {
    // nothing to do
    return;
  }

  function dispose(): void {
    context.removeEventListener('statechange', onStateChange);
    for (const event of DOCUMENT_EVENTS) {
      document.body.removeEventListener(event, onUserGesture);
    }
  }

  function onStateChange(): void {
    if (context.state === 'running') {
      dispose();
    }
  }

  function onUserGesture(): void {
    void context.resume();
  }

  context.addEventListener('statechange', onStateChange);
  for (const event of DOCUMENT_EVENTS) {
    document.body.addEventListener(event, onUserGesture);
  }
};

export default startAudioContext;
