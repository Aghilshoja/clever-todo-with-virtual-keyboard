let audioContext;

export const initializeAudio = () => {
  if (!audioContext) {
    audioContext = new AudioContext();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
};

const playTone = (frequency, startTime, duration, volume = 0.08) => {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, startTime);

  gainNode.gain.setValueAtTime(0, startTime);
  gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
};

export const playSuccessSound = () => {
  initializeAudio();

  const now = audioContext.currentTime;

  playTone(660, now, 0.09);
  playTone(880, now + 0.09, 0.12);
};

export const playFailureSound = () => {
  initializeAudio();

  const now = audioContext.currentTime;

  playTone(440, now, 0.12);
  playTone(330, now + 0.13, 0.16);
};
