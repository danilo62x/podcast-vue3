import { defineStore } from 'pinia'
import { ref } from 'vue'

export const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const
export type Speed = (typeof SPEEDS)[number]

export const usePlayerStore = defineStore(
  'pc-player',
  () => {
    /** Episódio na barra do rodapé; `null` esconde o player. */
    const episodeId = ref<number | null>(null)
    /** Posição em segundos — avança por temporizador, não existe áudio real. */
    const positionSec = ref(0)
    /** Duração do episódio carregado, para o temporizador saber onde parar. */
    const durationSec = ref(0)
    const playing = ref(false)
    const speed = ref<Speed>(1)
    /** 0..1 */
    const volume = ref(0.8)
    const muted = ref(false)

    function load(id: number, duration: number, autoplay = true) {
      const sameEpisode = episodeId.value === id
      episodeId.value = id
      durationSec.value = duration
      positionSec.value = sameEpisode ? Math.min(positionSec.value, duration) : 0
      playing.value = autoplay
    }
    function play() {
      if (episodeId.value === null) return
      playing.value = true
    }
    function pause() {
      playing.value = false
    }
    function toggle() {
      if (episodeId.value === null) return
      playing.value = !playing.value
    }
    /** Chamado uma vez por segundo enquanto tocando; avança `speed` segundos. */
    function tick() {
      if (!playing.value || !durationSec.value) return
      const next = positionSec.value + speed.value
      if (next >= durationSec.value) {
        positionSec.value = durationSec.value
        playing.value = false
        return
      }
      positionSec.value = next
    }
    function seek(sec: number) {
      positionSec.value = Math.max(0, Math.min(Math.round(sec), durationSec.value))
    }
    /** Pular 15s para frente ou para trás. */
    function skip(deltaSec: number) {
      seek(positionSec.value + deltaSec)
    }
    function setSpeed(value: Speed) {
      speed.value = value
    }
    function cycleSpeed() {
      const i = SPEEDS.indexOf(speed.value)
      speed.value = SPEEDS[(i + 1) % SPEEDS.length]
    }
    function setVolume(value: number) {
      volume.value = Math.max(0, Math.min(1, value))
      muted.value = value === 0
    }
    function toggleMute() {
      muted.value = !muted.value
    }
    function close() {
      episodeId.value = null
      playing.value = false
      positionSec.value = 0
      durationSec.value = 0
    }

    return {
      episodeId,
      positionSec,
      durationSec,
      playing,
      speed,
      volume,
      muted,
      load,
      play,
      pause,
      toggle,
      tick,
      seek,
      skip,
      setSpeed,
      cycleSpeed,
      setVolume,
      toggleMute,
      close,
    }
  },
  {
    persist: {
      key: 'pc-player',
      pick: ['episodeId', 'positionSec', 'durationSec', 'playing', 'speed', 'volume', 'muted'],
    },
  }
)
