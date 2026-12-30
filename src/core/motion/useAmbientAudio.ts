import { ref } from 'vue'

/**
 * 以 Web Audio API 程式即時合成低頻山谷微風與溫潤共振聲景，
 * 無需外部音檔即可提供開關式環境音體驗。
 */

const MUTED_GAIN_LEVEL = 0.0001
const ACTIVE_MASTER_GAIN_LEVEL = 0.28
const NOISE_BUFFER_DURATION_SEC = 3
const BROWN_NOISE_STEP_WEIGHT = 0.02
const BROWN_NOISE_DAMPING_DIVISOR = 1.02
const BROWN_NOISE_OUTPUT_GAIN = 2.4
const WIND_FILTER_Q_FACTOR = 0.85
const WIND_NOISE_GAIN_LEVEL = 0.16
const DRONE_GAIN_LEVEL = 0.018
const SUMMER_WIND_FILTER_HZ = 340
const WINTER_WIND_FILTER_HZ = 520
const SUMMER_DRONE_FREQ_HZ = 110
const WINTER_DRONE_FREQ_HZ = 130.8
const FADE_OUT_TIME_CONSTANT_SEC = 0.25
const FADE_IN_TIME_CONSTANT_SEC = 0.45
const SEASON_TUNE_TIME_CONSTANT_SEC = 0.5

const isAudioEnabled = ref(false)

let audioContext: AudioContext | null = null
let masterGain: GainNode | null = null
let windFilter: BiquadFilterNode | null = null
let droneOscillator: OscillatorNode | null = null
let isInitialized = false

function buildSoundGraph(): void {
  const AudioCtx = window.AudioContext

  if (!AudioCtx) {
    return
  }

  audioContext = new AudioCtx()
  masterGain = audioContext.createGain()
  masterGain.gain.value = MUTED_GAIN_LEVEL
  masterGain.connect(audioContext.destination)

  const bufferSize = audioContext.sampleRate * NOISE_BUFFER_DURATION_SEC
  const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate)
  const output = noiseBuffer.getChannelData(0)
  let lastOut = 0

  for (let i = 0; i < bufferSize; i += 1) {
    const white = Math.random() * 2 - 1
    const nextSample = (lastOut + BROWN_NOISE_STEP_WEIGHT * white) / BROWN_NOISE_DAMPING_DIVISOR

    lastOut = nextSample
    output[i] = nextSample * BROWN_NOISE_OUTPUT_GAIN
  }

  const noiseSource = audioContext.createBufferSource()

  noiseSource.buffer = noiseBuffer
  noiseSource.loop = true

  windFilter = audioContext.createBiquadFilter()
  windFilter.type = 'bandpass'
  windFilter.frequency.value = SUMMER_WIND_FILTER_HZ
  windFilter.Q.value = WIND_FILTER_Q_FACTOR

  const noiseGain = audioContext.createGain()

  noiseGain.gain.value = WIND_NOISE_GAIN_LEVEL

  noiseSource.connect(windFilter)
  windFilter.connect(noiseGain)
  noiseGain.connect(masterGain)
  noiseSource.start()

  droneOscillator = audioContext.createOscillator()
  droneOscillator.type = 'sine'
  droneOscillator.frequency.value = SUMMER_DRONE_FREQ_HZ

  const droneGain = audioContext.createGain()

  droneGain.gain.value = DRONE_GAIN_LEVEL

  droneOscillator.connect(droneGain)
  droneGain.connect(masterGain)
  droneOscillator.start()

  isInitialized = true
}

export function useAmbientAudio() {
  async function toggleAmbientAudio(): Promise<void> {
    if (!isInitialized) {
      buildSoundGraph()
    }
    if (!audioContext || !masterGain) {
      return
    }

    if (audioContext.state === 'suspended') {
      await audioContext.resume()
    }

    const now = audioContext.currentTime

    if (isAudioEnabled.value) {
      masterGain.gain.cancelScheduledValues(now)
      masterGain.gain.setTargetAtTime(MUTED_GAIN_LEVEL, now, FADE_OUT_TIME_CONSTANT_SEC)
      isAudioEnabled.value = false

      return
    }

    masterGain.gain.cancelScheduledValues(now)
    masterGain.gain.setTargetAtTime(ACTIVE_MASTER_GAIN_LEVEL, now, FADE_IN_TIME_CONSTANT_SEC)
    isAudioEnabled.value = true
  }

  function tuneSeasonResonance(season: 'summer' | 'winter'): void {
    if (!audioContext || !windFilter || !droneOscillator) {
      return
    }
    const now = audioContext.currentTime
    const targetFilterHz = season === 'summer' ? SUMMER_WIND_FILTER_HZ : WINTER_WIND_FILTER_HZ
    const targetDroneHz = season === 'summer' ? SUMMER_DRONE_FREQ_HZ : WINTER_DRONE_FREQ_HZ

    windFilter.frequency.setTargetAtTime(targetFilterHz, now, SEASON_TUNE_TIME_CONSTANT_SEC)
    droneOscillator.frequency.setTargetAtTime(targetDroneHz, now, SEASON_TUNE_TIME_CONSTANT_SEC)
  }

  return {
    isAudioEnabled,
    toggleAmbientAudio,
    tuneSeasonResonance,
  }
}
