import { useAudio } from "../AudioContext"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faTrash } from "@fortawesome/free-solid-svg-icons"

export default function AudioUploader() {
  const {
    playlist,
    currentIndex,
    playSong,
    addToPlaylist,
    removeFromPlaylist,
  } = useAudio()

  const handleUpload = (file) => {
    if (!file) return
    addToPlaylist({ name: file.name, file })
  }

  // Build display list with stable indices
  const displayed = playlist.map((song, index) => ({
    song,
    index,
  }))

  if (currentIndex !== null) {
    const current = displayed.splice(currentIndex, 1)[0]
    displayed.unshift(current)
  }

  return (
    <div className="audio-uploader">
      <label className="upload-btn">
        Upload Song
        <input
          type="file"
          accept="audio/*"
          hidden
          onChange={(e) => handleUpload(e.target.files[0])}
        />
      </label>

      {displayed.length > 0 && (
        <div className="playlist">
          <h4>Playlist</h4>
          <ul>
            {displayed.map(({ song, index }, i) => (
              <li key={index} className={index === currentIndex ? "playing" : ""}>
                <span
                  className="song-name"
                  title={song.name}
                  onClick={() => playSong(index)}
                >
                  {song.name.length > 20
                    ? song.name.slice(0, 20) + "..."
                    : song.name}
                </span>
                <button onClick={() => removeFromPlaylist(index)}>
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
