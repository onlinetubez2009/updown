
// Advanced Sound Manager using Web Audio API
// Includes SFX and a synthesized Background Music Sequencer

class AudioManager {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;
  musicGain: GainNode | null = null;
  sfxGain: GainNode | null = null;
  
  private isMuted: boolean = false;
  private volume: number = 0.5;
  private isMusicPlaying: boolean = false;
  
  // Sequencer State
  private nextNoteTime: number = 0;
  private currentNote: number = 0;
  private tempo: number = 110;
  private timerID: number | null = null;
  private lookahead: number = 25.0; // ms
  private scheduleAheadTime: number = 0.1; // s

  constructor() {
    // Lazy initialization handled in init()
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Master Volume
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      // Music Bus
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.3; // Lower default for music
      this.musicGain.connect(this.masterGain);

      // SFX Bus
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 1.0;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(0);
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx!.currentTime, 0.01);
    }
  }

  toggleMute(mute: boolean) {
    this.isMuted = mute;
    this.setVolume(this.volume);
  }

  // --- SFX ENGINE ---

  playTone(freq: number, type: OscillatorType, duration: number, startTime: number = 0, vol: number = 0.1) {
    if (!this.ctx || !this.sfxGain) this.init();
    if (!this.ctx || !this.sfxGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);
    
    gain.gain.setValueAtTime(vol, this.ctx.currentTime + startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + startTime + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(this.ctx.currentTime + startTime);
    osc.stop(this.ctx.currentTime + startTime + duration);
  }

  click() { this.playTone(800, 'sine', 0.05, 0, 0.05); }
  
  buy() {
    this.playTone(600, 'triangle', 0.1);
    this.playTone(1200, 'sine', 0.2, 0.05);
  }
  
  short() {
    this.playTone(600, 'triangle', 0.1);
    this.playTone(300, 'sine', 0.2, 0.05);
  }
  
  win() {
    this.playTone(523.25, 'square', 0.1, 0); // C5
    this.playTone(659.25, 'square', 0.1, 0.1); // E5
    this.playTone(783.99, 'square', 0.2, 0.2); // G5
    this.playTone(1046.50, 'square', 0.4, 0.3); // C6
  }
  
  loss() {
    this.playTone(392.00, 'sawtooth', 0.1, 0); // G4
    this.playTone(311.13, 'sawtooth', 0.1, 0.1); // Eb4
    this.playTone(261.63, 'sawtooth', 0.4, 0.2); // C4
  }
  
  shield() {
    this.playTone(200, 'sine', 0.1, 0);
    this.playTone(400, 'sine', 0.1, 0.1);
    this.playTone(800, 'sine', 0.3, 0.2);
  }
  
  event() {
    this.playTone(100, 'sawtooth', 0.5, 0, 0.1);
    this.playTone(150, 'sawtooth', 0.5, 0.1, 0.1);
  }
  
  powerup() {
    this.playTone(400, 'sine', 0.1, 0);
    this.playTone(800, 'sine', 0.1, 0.1);
    this.playTone(1600, 'square', 0.3, 0.2);
  }

  // --- MUSIC SEQUENCER ---

  startMusic() {
    if (this.isMusicPlaying) return;
    this.init();
    this.isMusicPlaying = true;
    this.nextNoteTime = this.ctx!.currentTime + 0.1;
    this.currentNote = 0;
    this.scheduler();
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.timerID) window.clearTimeout(this.timerID);
  }

  private scheduler() {
    if (!this.isMusicPlaying || !this.ctx) return;

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.currentNote, this.nextNoteTime);
      this.nextNote();
    }
    this.timerID = window.setTimeout(() => this.scheduler(), this.lookahead);
  }

  private nextNote() {
    const secondsPerBeat = 60.0 / this.tempo;
    this.nextNoteTime += 0.25 * secondsPerBeat; // 16th notes
    this.currentNote++;
    if (this.currentNote === 32) { // 2 bar loop
        this.currentNote = 0;
    }
  }

  private scheduleNote(beatNumber: number, time: number) {
    if (!this.musicGain || !this.ctx) return;

    // Simple "Business/Trading" Loop
    // Bass line (Every quarter note)
    if (beatNumber % 4 === 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.musicGain);

        // Bass Sequence: C - C - F - G
        let freq = 130.81; // C3
        if (beatNumber >= 16 && beatNumber < 24) freq = 174.61; // F3
        if (beatNumber >= 24) freq = 196.00; // G3

        osc.frequency.value = freq / 2; // Drop octave
        osc.type = 'square';
        
        // Envelope
        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);
        
        // Lowpass filter for bass
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        osc.disconnect();
        osc.connect(filter);
        filter.connect(gain);

        osc.start(time);
        osc.stop(time + 0.4);
    }

    // Hi-hat / Ticker sound (Every 8th note)
    if (beatNumber % 2 === 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.musicGain);
        
        osc.type = 'sawtooth';
        osc.frequency.value = 8000;
        
        // Very short blip
        gain.gain.setValueAtTime(0.02, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
        
        osc.start(time);
        osc.stop(time + 0.05);
    }

    // Melody (Syncopated pentatonic)
    const melodyMap: {[key: number]: number} = {
        0: 523.25, // C5
        6: 587.33, // D5
        10: 659.25, // E5
        14: 783.99, // G5
        18: 523.25,
        22: 659.25,
        26: 783.99,
        30: 1046.50 // C6
    };

    if (melodyMap[beatNumber]) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.musicGain);
        
        osc.type = 'sine';
        osc.frequency.value = melodyMap[beatNumber];
        
        gain.gain.setValueAtTime(0.05, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
        
        osc.start(time);
        osc.stop(time + 0.3);
    }
  }
}

export const soundManager = new AudioManager();

// Facade for backward compatibility
export const playSound = {
  click: () => soundManager.click(),
  buy: () => soundManager.buy(),
  short: () => soundManager.short(),
  win: () => soundManager.win(),
  loss: () => soundManager.loss(),
  shield: () => soundManager.shield(),
  event: () => soundManager.event(),
  powerup: () => soundManager.powerup(),
  startMusic: () => soundManager.startMusic(),
  stopMusic: () => soundManager.stopMusic(),
};
