/** The new-order signal: two short tones made here, so there is no sound file to load. */
export interface Sound {
  play(): void;
  enable(): void;
  blocked(): boolean;
  subscribe(listener: () => void): () => void;
}

export function createSound(): Sound {
  const listeners = new Set<() => void>();
  let context: AudioContext | null = null;
  const notify = () => listeners.forEach((l) => l());

  function open(): AudioContext | null {
    if (!context && typeof AudioContext !== 'undefined') {
      context = new AudioContext();
      context.onstatechange = notify;
    }
    return context;
  }

  return {
    play() {
      const audio = open();
      if (!audio || audio.state !== 'running') return notify();
      for (const start of [0, 0.25]) {
        const tone = audio.createOscillator();
        tone.frequency.value = 880;
        tone.connect(audio.destination);
        tone.start(audio.currentTime + start);
        tone.stop(audio.currentTime + start + 0.18);
      }
    },
    enable() {
      void open()?.resume().then(notify);
    },
    blocked: () => {
      const audio = open();
      return Boolean(audio && audio.state !== 'running');
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
