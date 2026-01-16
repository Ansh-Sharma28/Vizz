import { createContext, useContext, useRef, useState } from "react"

const AudioCtx = createContext(null)

export function AudioProvider({ children }) {
  const audioRef = useRef(null)
  const analyserRef = useRef(null)
  const dataRef = useRef(null)
  const audioContextRef = useRef(null)
  const FADE_DURATION = 0.8
  const [isPlaying, setIsPlaying] = useState(false)
  const [playlist, setPlaylist] = useState([])
  const [currentIndex, setCurrentIndex] = useState(null)

  const playSong = async (index, autoplay = true) => {
  const song = playlist[index]
  if (!song) return

  const ctx =
    audioContextRef.current ||
    (audioContextRef.current = new AudioContext())

  const analyser = ctx.createAnalyser()
  analyser.fftSize = 512

  const gainNode = ctx.createGain()
  gainNode.gain.value = 0

  const audio = new Audio(URL.createObjectURL(song.file))
  audio.crossOrigin = "anonymous"

  const source = ctx.createMediaElementSource(audio)

  source.connect(analyser)
  analyser.connect(gainNode)
  gainNode.connect(ctx.destination)

  const now = ctx.currentTime

  // Fade in
  gainNode.gain.setValueAtTime(0, now)
  gainNode.gain.linearRampToValueAtTime(1, now + FADE_DURATION)

  // Fade out previous
  if (audioRef.current && audioRef.current.gainNode) {
    const old = audioRef.current
    old.gainNode.gain.cancelScheduledValues(now)
    old.gainNode.gain.setValueAtTime(old.gainNode.gain.value, now)
    old.gainNode.gain.linearRampToValueAtTime(0, now + FADE_DURATION)

    setTimeout(() => {
      old.pause()
    }, FADE_DURATION * 1000)
  }

  audio.onended = () => handleNext()

  dataRef.current = new Uint8Array(analyser.frequencyBinCount)
  analyserRef.current = analyser

  audio.gainNode = gainNode
  audioRef.current = audio
  setCurrentIndex(index)

  if (autoplay) {
    await audio.play()
    setIsPlaying(true)
  }
}


  const togglePlay = async () => {
    if (!audioRef.current) return

    if (audioRef.current.paused) {
      await audioRef.current.play()
      setIsPlaying(true)
    } else {
      audioRef.current.pause()
      setIsPlaying(false)
    }
  }

  const handleNext = () => {
    if (playlist.length === 0) return
    const next = currentIndex === null
      ? 0
      : (currentIndex + 1) % playlist.length
    playSong(next)
  }

  const handlePrev = () => {
    if (playlist.length === 0) return
    const prev =
      currentIndex === null
        ? 0
        : (currentIndex - 1 + playlist.length) % playlist.length
    playSong(prev)
  }

  const addToPlaylist = (song) => {
  setPlaylist((prev) => {
    const next = [...prev, song]

    if (prev.length === 0) {
      // Play the song directly, NOT from playlist state
      playSong(0, song)
    }

    return next
  })
}



  const removeFromPlaylist = (index) => {
    setPlaylist((prev) => {
      const next = prev.filter((_, i) => i !== index)

      if (index === currentIndex) {
        audioRef.current?.pause()
        setIsPlaying(false)
        setCurrentIndex(null)
      } else if (index < currentIndex) {
        setCurrentIndex((i) => i - 1)
      }

      return next
    })
  }

  return (
    <AudioCtx.Provider
      value={{
        analyserRef,
        dataRef,
        audioRef,
        playlist,
        currentIndex,
        isPlaying,
        playSong,
        togglePlay,
        handlePrev,
        handleNext,
        addToPlaylist,
        removeFromPlaylist,
      }}
    >
      {children}
    </AudioCtx.Provider>
  )
}

export const useAudio = () => useContext(AudioCtx)
