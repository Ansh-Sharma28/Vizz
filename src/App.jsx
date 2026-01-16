import { Canvas } from "@react-three/fiber"
import Scene from "./components/Scene"
import AudioUploader from "./components/AudioUploader"
import AudioControls from "./components/AudioControls"
import { AudioProvider } from "./AudioContext"
import "../src/index.css"

export default function App() {
  return (
    <AudioProvider>
      <AudioUploader />
      <AudioControls />

      <div id="three-container">
  <Canvas>
    <Scene />
  </Canvas>
</div>

    </AudioProvider>
  )
}
