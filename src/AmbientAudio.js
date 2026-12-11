// Interstellar-Inspired ("First Step" / "Stay") Cathedral Pipe-Organ, Warm Cello Pedal & Felted Piano Synthesizer:
// - Vast, sacred, comforting & deeply moving without ever feeling harsh or overly intense
// - Uses a 3.4s procedural Space-Cathedral stereo ConvolverNode reverb + continuous E4/E5 pedal suspension!

const BAR_DURATION = 5.52 // Unhurried, breathing 5.52s cathedral bars (6 notes * 0.92s)

const INTERSTELLAR_PROGRESSION = [
  // 1. Fmaj7 — Warm wonder & horizon opening
  {
    bass: 87.31, // F2
    pad: [174.61, 220.0, 261.63, 329.63], // F3, A3, C4, E4
    motif: [440.0, 659.25, 523.25, 659.25, 440.0, 659.25], // A4, E5, C5, E5, A4, E5
  },
  // 2. Em7 — Floating weightlessly through starlight
  {
    bass: 82.41, // E2
    pad: [164.81, 196.0, 246.94, 329.63], // E3, G3, B3, E4
    motif: [392.0, 659.25, 493.88, 659.25, 392.0, 659.25], // G4, E5, B4, E5, G4, E5
  },
  // 3. Am9 — Deep, moving human longing & cosmic vastness
  {
    bass: 55.0, // A1 (deep comforting cathedral bourdon!)
    pad: [110.0, 164.81, 246.94, 261.63, 329.63], // A2, E3, B3, C4, E4
    motif: [440.0, 659.25, 523.25, 659.25, 493.88, 659.25], // A4, E5, C5, E5, B4, E5
  },
  // 4. G6(add4) — Gentle warmth & hope
  {
    bass: 98.0, // G2
    pad: [196.0, 246.94, 293.66, 329.63], // G3, B3, D4, E4
    motif: [493.88, 659.25, 587.33, 659.25, 493.88, 587.33], // B4, E5, D5, E5, B4, D5
  },
  // 5. Dm9 — Tender nostalgia ("Stay")
  {
    bass: 73.42, // D2
    pad: [146.83, 220.0, 261.63, 329.63], // D3, A3, C4, E4
    motif: [440.0, 659.25, 698.46, 659.25, 523.25, 659.25], // A4, E5, F5, E5, C5, E5
  },
  // 6. Cmaj7/G — Serene homecoming resolution
  {
    bass: 98.0, // G2
    pad: [164.81, 196.0, 261.63, 329.63], // E3, G3, C4, E4
    motif: [392.0, 659.25, 523.25, 659.25, 587.33, 493.88], // G4, E5, C5, E5, D5, B4
  },
]

const UNLOCK_EVENTS = ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart', 'touchend', 'click']

function createCathedralImpulse(ctx, seconds = 3.4) {
  const rate = ctx.sampleRate
  const length = Math.floor(rate * seconds)
  const impulse = ctx.createBuffer(2, length, rate)

  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch)
    let lp = 0
    let seed = ch === 0 ? 192837465 : 918273645
    for (let i = 0; i < length; i += 1) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const white = (seed / 2147483648 - 1) * 0.5
      // One-pole warm damping filter so the reverb tail sounds like a warm wooden/stone cathedral, never harsh!
      lp = lp * 0.78 + white * 0.22
      const t = i / length
      const env = Math.pow(1 - t, 2.65) * Math.min(1, i / (rate * 0.045))
      data[i] = lp * env
    }
  }
  return impulse
}

export class AmbientChordPlayer {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.dryBus = null
    this.wetBus = null
    this.convolver = null
    this.timer = null
    this.barIndex = 0
    this.playing = false
    this.loopStarted = false
    this.unlockHandler = null
    this.visibilityHandler = null
    this.wxReadyHandler = null
  }

  ensureContext() {
    if (this.ctx) return true
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return false
    this.ctx = new AudioCtx()

    this.compressor = this.ctx.createDynamicsCompressor()
    this.compressor.threshold.value = -16
    this.compressor.knee.value = 18
    this.compressor.ratio.value = 4
    this.compressor.attack.value = 0.015
    this.compressor.release.value = 0.22
    this.compressor.connect(this.ctx.destination)

    this.masterGain = this.ctx.createGain()
    this.masterGain.gain.value = 0.34
    this.masterGain.connect(this.compressor)

    this.dryBus = this.ctx.createGain()
    this.dryBus.gain.value = 0.48
    this.dryBus.connect(this.masterGain)

    this.convolver = this.ctx.createConvolver()
    this.convolver.buffer = createCathedralImpulse(this.ctx, 3.4)

    this.wetBus = this.ctx.createGain()
    this.wetBus.gain.value = 0.66
    this.convolver.connect(this.wetBus)
    this.wetBus.connect(this.masterGain)

    return true
  }

  isAudible() {
    return Boolean(this.playing && this.loopStarted && this.ctx && this.ctx.state === 'running')
  }

  unlockFromGesture() {
    if (!this.ensureContext()) return false
    try {
      // Play a synchronous 1-sample silent buffer inside the gesture to unlock iOS Safari hardware audio
      const silent = this.ctx.createBuffer(1, 1, this.ctx.sampleRate)
      const src = this.ctx.createBufferSource()
      src.buffer = silent
      src.connect(this.ctx.destination)
      src.start(0)
    } catch {
      // ignore iOS silent-buffer errors
    }

    if (this.ctx.state === 'running') {
      if (this.playing) this.beginLoop()
      return true
    }

    this.ctx
      .resume()
      .then(() => {
        if (this.playing) this.beginLoop()
      })
      .catch(() => {})
    return true
  }

  beginLoop() {
    if (!this.playing || this.loopStarted || !this.ctx || this.ctx.state !== 'running') return
    this.loopStarted = true
    this.removeUnlockListeners()
    this.scheduleBar()
    this.timer = window.setInterval(() => this.scheduleBar(), BAR_DURATION * 1000)
  }

  attachUnlockListeners() {
    if (this.unlockHandler || typeof window === 'undefined') return
    this.unlockHandler = () => {
      if (!this.playing || !this.ctx) {
        this.removeUnlockListeners()
        return
      }
      this.unlockFromGesture()
    }
    UNLOCK_EVENTS.forEach((evt) => {
      window.addEventListener(evt, this.unlockHandler, { capture: true, passive: true })
    })
    if (typeof document !== 'undefined') {
      this.wxReadyHandler = () => {
        if (this.playing) this.unlockFromGesture()
      }
      document.addEventListener('WeixinJSBridgeReady', this.wxReadyHandler, false)

      this.visibilityHandler = () => {
        if (document.visibilityState === 'visible' && this.playing && this.ctx && this.ctx.state !== 'running') {
          this.ctx
            .resume()
            .then(() => {
              if (this.playing) this.beginLoop()
            })
            .catch(() => {})
        }
      }
      document.addEventListener('visibilitychange', this.visibilityHandler)
    }
  }

  removeUnlockListeners() {
    if (this.unlockHandler && typeof window !== 'undefined') {
      UNLOCK_EVENTS.forEach((evt) => {
        window.removeEventListener(evt, this.unlockHandler, { capture: true })
      })
      this.unlockHandler = null
    }
    if (typeof document !== 'undefined') {
      if (this.wxReadyHandler) {
        document.removeEventListener('WeixinJSBridgeReady', this.wxReadyHandler, false)
        this.wxReadyHandler = null
      }
      if (this.visibilityHandler) {
        document.removeEventListener('visibilitychange', this.visibilityHandler)
        this.visibilityHandler = null
      }
    }
  }

  start() {
    if (this.playing) {
      if (!this.isAudible()) {
        this.unlockFromGesture()
      }
      return true
    }
    if (!this.ensureContext()) return false

    this.playing = true
    this.loopStarted = false

    if (this.ctx.state === 'running') {
      this.beginLoop()
    } else {
      this.unlockFromGesture()
      if (!this.loopStarted) {
        this.attachUnlockListeners()
      }
    }

    return true
  }

  scheduleBar() {
    if (!this.ctx || !this.playing || this.ctx.state !== 'running') return
    const now = this.ctx.currentTime
    const bar = INTERSTELLAR_PROGRESSION[this.barIndex % INTERSTELLAR_PROGRESSION.length]
    this.barIndex += 1

    // -------------------------------------------------------------------------
    // 1. DEEP BOURDON PIPE-ORGAN & WARM CELLO PEDAL (Vast, comforting foundation)
    // -------------------------------------------------------------------------
    const bassFilter = this.ctx.createBiquadFilter()
    bassFilter.type = 'lowpass'
    bassFilter.frequency.setValueAtTime(240, now)

    const bassGain = this.ctx.createGain()
    bassGain.gain.setValueAtTime(0.0001, now)
    bassGain.gain.linearRampToValueAtTime(0.19, now + 1.65)
    bassGain.gain.setValueAtTime(0.17, now + BAR_DURATION - 1.1)
    bassGain.gain.exponentialRampToValueAtTime(0.0008, now + BAR_DURATION + 1.35)

    const bassSub = this.ctx.createOscillator()
    bassSub.type = 'sine'
    bassSub.frequency.setValueAtTime(bar.bass, now)

    const bassCello = this.ctx.createOscillator()
    bassCello.type = 'triangle'
    bassCello.frequency.setValueAtTime(bar.bass * 2, now)
    bassCello.detune.setValueAtTime(3.5, now)
    const celloTrim = this.ctx.createGain()
    celloTrim.gain.value = 0.28

    bassSub.connect(bassFilter)
    bassCello.connect(celloTrim)
    celloTrim.connect(bassFilter)
    bassFilter.connect(bassGain)
    bassGain.connect(this.dryBus)
    bassGain.connect(this.convolver)

    bassSub.start(now)
    bassCello.start(now)
    bassSub.stop(now + BAR_DURATION + 1.4)
    bassCello.stop(now + BAR_DURATION + 1.4)

    // -------------------------------------------------------------------------
    // 2. BREATHING CATHEDRAL FLUTE-ORGAN & BOWED STRINGS PAD (Gentle slow swell)
    // -------------------------------------------------------------------------
    const padFilter = this.ctx.createBiquadFilter()
    padFilter.type = 'lowpass'
    padFilter.frequency.setValueAtTime(620, now)
    padFilter.frequency.linearRampToValueAtTime(1080, now + BAR_DURATION * 0.52)
    padFilter.frequency.linearRampToValueAtTime(580, now + BAR_DURATION + 1.2)
    padFilter.connect(this.dryBus)
    padFilter.connect(this.convolver)

    bar.pad.forEach((freq, idx) => {
      const startAt = now + idx * 0.06
      const voiceGain = this.ctx.createGain()
      voiceGain.gain.setValueAtTime(0.0001, startAt)
      voiceGain.gain.linearRampToValueAtTime(0.068, startAt + 1.95)
      voiceGain.gain.setValueAtTime(0.062, startAt + BAR_DURATION - 1.0)
      voiceGain.gain.exponentialRampToValueAtTime(0.0006, startAt + BAR_DURATION + 1.45)

      // 8' Flute Pipe Stop
      const pipe8 = this.ctx.createOscillator()
      pipe8.type = 'sine'
      pipe8.frequency.setValueAtTime(freq, startAt)

      // Warm Bowed Viol / 4' Octave Shimmer
      const viol = this.ctx.createOscillator()
      viol.type = 'sawtooth'
      viol.frequency.setValueAtTime(freq, startAt)
      viol.detune.setValueAtTime(idx % 2 === 0 ? -4.5 : 4.5, startAt)
      const violTrim = this.ctx.createGain()
      violTrim.gain.value = 0.095

      const flute4 = this.ctx.createOscillator()
      flute4.type = 'triangle'
      flute4.frequency.setValueAtTime(freq * 2, startAt)
      const flute4Trim = this.ctx.createGain()
      flute4Trim.gain.value = 0.085

      pipe8.connect(voiceGain)
      viol.connect(violTrim)
      violTrim.connect(voiceGain)
      flute4.connect(flute4Trim)
      flute4Trim.connect(voiceGain)
      voiceGain.connect(padFilter)

      pipe8.start(startAt)
      viol.start(startAt)
      flute4.start(startAt)
      pipe8.stop(startAt + BAR_DURATION + 1.5)
      viol.stop(startAt + BAR_DURATION + 1.5)
      flute4.stop(startAt + BAR_DURATION + 1.5)
    })

    // -------------------------------------------------------------------------
    // 3. DELICATE FELTED PIANO / STARLIGHT CELESTA MOTIF ("First Step" pulse)
    // -------------------------------------------------------------------------
    const stepDur = BAR_DURATION / bar.motif.length
    bar.motif.forEach((freq, i) => {
      const tNote = now + i * stepDur + 0.08
      const noteFilter = this.ctx.createBiquadFilter()
      noteFilter.type = 'lowpass'
      noteFilter.frequency.setValueAtTime(1450, tNote)

      const noteGain = this.ctx.createGain()
      const vel = i % 2 === 1 ? 0.034 : 0.048 // Soft breathing dynamic accent
      noteGain.gain.setValueAtTime(0.0001, tNote)
      noteGain.gain.linearRampToValueAtTime(vel, tNote + 0.055)
      noteGain.gain.exponentialRampToValueAtTime(0.0005, tNote + 2.35)

      const feltOsc = this.ctx.createOscillator()
      feltOsc.type = 'sine'
      feltOsc.frequency.setValueAtTime(freq, tNote)

      const overtone = this.ctx.createOscillator()
      overtone.type = 'triangle'
      overtone.frequency.setValueAtTime(freq * 2, tNote)
      const overGain = this.ctx.createGain()
      overGain.gain.setValueAtTime(0.08, tNote)
      overGain.gain.exponentialRampToValueAtTime(0.001, tNote + 0.35)

      feltOsc.connect(noteFilter)
      overtone.connect(overGain)
      overGain.connect(noteFilter)
      noteFilter.connect(noteGain)
      noteGain.connect(this.convolver)
      noteGain.connect(this.dryBus)

      feltOsc.start(tNote)
      overtone.start(tNote)
      feltOsc.stop(tNote + 2.4)
      overtone.stop(tNote + 2.4)
    })
  }

  /**
   * Deep, majestic cathedral organ + gravitational sub-bass swell when entering the Black Hole
   * (NO voice broadcast, NO sharp radio beep!)
   */
  playBlackHoleEntry() {
    try {
      if (!this.ensureContext()) return
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {})
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
      const now = this.ctx.currentTime

      // Deep gravitational organ pedal swell (A1 -> D1 sub-bass)
      const subOsc = this.ctx.createOscillator()
      const subGain = this.ctx.createGain()
      subOsc.type = 'sine'
      subOsc.frequency.setValueAtTime(82.41, now)
      subOsc.frequency.exponentialRampToValueAtTime(36.71, now + 2.4)
      subGain.gain.setValueAtTime(0.0001, now)
      subGain.gain.linearRampToValueAtTime(0.14, now + 0.55)
      subGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.7)
      subOsc.connect(subGain)
      subGain.connect(this.masterGain)
      subOsc.start(now)
      subOsc.stop(now + 2.75)
    } catch {
      // Safe fallback
    }
  }

  /**
   * Ethereal chronal cathedral harmonic shimmer when engaging/exiting Kerr CTC Time Reversal
   */
  playTimeReversalShimmer(engaging = true) {
    try {
      if (!this.playing || !this.ensureContext()) return
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {})
      }
      const now = this.ctx.currentTime
      const notes = engaging
        ? [587.33, 523.25, 440.0, 329.63, 659.25]
        : [329.63, 440.0, 523.25, 659.25]

      notes.forEach((freq, idx) => {
        const t0 = now + idx * 0.09
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        const filter = this.ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(1800, t0)

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, t0)
        if (engaging && idx === notes.length - 1) {
          osc.frequency.exponentialRampToValueAtTime(freq * 1.122, t0 + 1.6)
        }

        // Reverse-envelope swell (slow rise -> crisp release) evoking reversed entropy!
        gain.gain.setValueAtTime(0.0001, t0)
        gain.gain.exponentialRampToValueAtTime(0.042, t0 + 0.68)
        gain.gain.exponentialRampToValueAtTime(0.0004, t0 + 1.85)

        osc.connect(filter)
        filter.connect(gain)
        gain.connect(this.convolver)
        gain.connect(this.dryBus)
        osc.start(t0)
        osc.stop(t0 + 1.9)
      })
    } catch {
      // Safe fallback
    }
  }

  stop() {
    this.playing = false
    this.loopStarted = false
    this.removeUnlockListeners()
    if (this.timer) {
      window.clearInterval(this.timer)
      this.timer = null
    }
  }

  dispose() {
    this.stop()
    if (this.ctx) {
      this.ctx.close().catch(() => {})
      this.ctx = null
    }
  }
}
