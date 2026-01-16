import { useRef, useState } from "react"

export function useAudioAnalyser() {
  const audioRef = useRef(null)
  const analyserRef = useRef(null)
  const dataRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const initAudio = async (file) => {
    const audioContext = new AudioContext()
    const analyser = audioContext.createAnalyser()
    analyser.fftSize = 512

    const audio = new Audio(URL.createObjectURL(file))
    const source = audioContext.createMediaElementSource(audio)

    source.connect(analyser)
    analyser.connect(audioContext.destination)

    dataRef.current = new Uint8Array(analyser.frequencyBinCount)
    analyserRef.current = analyser
    audioRef.current = audio

    await audio.play()
    setIsPlaying(true)
  }

  const togglePlay = () => {
    if (!audioRef.current) return

    if (audioRef.current.paused) {
      audioRef.current.play()
      setIsPlaying(true)
    } else {
      audioRef.current.pause()
      setIsPlaying(false)
    }
  }

  return {
    initAudio,
    analyserRef,
    dataRef,
    togglePlay,
    isPlaying,
  }
}
