import {afterEach, describe, expect, it, vi} from 'vitest';
import startAudioContext from '../src/index.ts';

/** Small stand-in for a browser `AudioContext`; jsdom does not implement one. */
class FakeAudioContext extends EventTarget {
  public state: AudioContextState = 'suspended';

  public resume = vi.fn((): Promise<void> => Promise.resolve());

  public markRunning(): void {
    this.state = 'running';
    this.dispatchEvent(new Event('statechange'));
  }
}

const GESTURES = ['mousedown', 'mouseup', 'keydown', 'keyup', 'touchstart', 'touchend'] as const;

const dispatchGesture = (event: (typeof GESTURES)[number] = 'mousedown'): void => {
  document.body.dispatchEvent(new Event(event, {bubbles: true}));
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('startAudioContext', () => {
  it('is a function that installs itself on a context instance', () => {
    const context = new FakeAudioContext();
    expect(typeof startAudioContext).toBe('function');
    expect(startAudioContext(context)).toBeUndefined();
  });

  it('does nothing when the context is already running', () => {
    const context = new FakeAudioContext();
    context.state = 'running';
    startAudioContext(context);
    dispatchGesture();
    expect(context.resume).not.toHaveBeenCalled();
  });

  it('resumes a suspended context on user gestures', () => {
    const context = new FakeAudioContext();
    startAudioContext(context);
    expect(context.resume).not.toHaveBeenCalled();

    dispatchGesture('mousedown');
    expect(context.resume).toHaveBeenCalledTimes(1);

    dispatchGesture('keydown');
    dispatchGesture('touchstart');
    expect(context.resume).toHaveBeenCalledTimes(3);
  });

  it('listens for every documented gesture', () => {
    const context = new FakeAudioContext();
    startAudioContext(context);
    for (const gesture of GESTURES) {
      dispatchGesture(gesture);
    }
    expect(context.resume).toHaveBeenCalledTimes(GESTURES.length);
  });

  it('stops listening after the context reports running', () => {
    const context = new FakeAudioContext();
    startAudioContext(context);

    dispatchGesture();
    expect(context.resume).toHaveBeenCalledTimes(1);

    context.markRunning();
    dispatchGesture();
    expect(context.resume).toHaveBeenCalledTimes(1);
  });

  it('removes both context and document listeners when it is done', () => {
    const context = new FakeAudioContext();
    const documentRemove = vi.spyOn(document.body, 'removeEventListener');
    const contextRemove = vi.spyOn(context, 'removeEventListener');

    startAudioContext(context);
    context.markRunning();

    expect(contextRemove).toHaveBeenCalledWith('statechange', expect.any(Function));
    expect(documentRemove).toHaveBeenCalledTimes(GESTURES.length);
    for (const gesture of GESTURES) {
      expect(documentRemove).toHaveBeenCalledWith(gesture, expect.any(Function));
    }
  });
});
