import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faPause, faForward, faBackward } from "@fortawesome/free-solid-svg-icons";
import { useAudio } from "../AudioContext";

export default function AudioControls() {
  const { togglePlay, isPlaying, handlePrev, handleNext } = useAudio();

  return (
    <div className="audio-controls">
      <button onClick={handlePrev}>
        <FontAwesomeIcon icon={faBackward} />
      </button>

      <button className="play-btn" onClick={togglePlay}>
        <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} />
      </button>

      <button onClick={handleNext}>
        <FontAwesomeIcon icon={faForward} />
      </button>
    </div>
  );
}
