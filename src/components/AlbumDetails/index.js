import {Component} from 'react'
import Cookies from 'js-cookie'
import {FaPlay, FaPause} from 'react-icons/fa'
import {MdOutlineArrowBack} from 'react-icons/md'
import Loader from '../Loader'
import FailureView from '../FailureView'
import Sidebar from '../Sidebar'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class AlbumDetails extends Component {
  state = {
    apiStatus: apiStatusConstants.initial,
    album: null,
    activeTrack: null,
    audio: null,
    progress: 0,
    volume: 0.7,
    isPlaying: false,
  }

  componentDidMount() {
    this.getAlbumDetails()
  }

  componentWillUnmount() {
    const {audio} = this.state
    if (audio) {
      audio.pause()
      audio.src = ''
    }
  }

  getAlbumDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})

    const {match} = this.props
    const {id} = match.params
    const token = Cookies.get('jwt_token')

    const url = `https://apis2.ccbp.in/spotify-clone/album-details/${id}`
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await fetch(url, options)

    if (response.ok) {
      const data = await response.json()
      const updated = {
        name: data.name,
        artist: data.artists[0].name,
        image: data.images[0].url,
        tracks: data.tracks.items.map((t, index) => ({
          id: t.id,
          trackNumber: index + 1,
          name: t.name,
          duration: t.duration_ms,
          previewUrl: t.preview_url,
          popularity: Math.floor(Math.random() * 10) + 1, // mock popularity
        })),
      }

      this.setState({
        album: updated,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  playTrack = track => {
    const {audio, activeTrack, volume} = this.state

    // Same track → toggle play/pause
    if (activeTrack && activeTrack.id === track.id) {
      if (audio.paused) {
        audio.play()
        this.setState({isPlaying: true})
      } else {
        audio.pause()
        this.setState({isPlaying: false})
      }
      return
    }

    // Stop previous audio
    if (audio) {
      audio.pause()
      audio.src = ''
    }

    if (!track.previewUrl) {
      console.log('Preview not available')
      return
    }

    const newAudio = new Audio(track.previewUrl)
    newAudio.volume = volume

    newAudio.addEventListener('timeupdate', () => {
      const progressValue = (newAudio.currentTime / newAudio.duration) * 100
      this.setState({progress: progressValue})
    })

    newAudio.play()

    this.setState({
      activeTrack: track,
      audio: newAudio,
      isPlaying: true,
    })
  }

  changeSeekBar = event => {
    const {value} = event.target
    const {audio} = this.state

    if (audio && audio.duration) {
      audio.currentTime = (audio.duration * value) / 100
      this.setState({progress: value})
    }
  }

  changeVolume = event => {
    const {value} = event.target
    const {audio} = this.state
    if (audio) audio.volume = value
    this.setState({volume: value})
  }

  renderPopularityBars = count => {
    const bars = Array.from({length: count})

    return (
      <div className="popularity-bars">
        {bars.map(index => (
          <div key={index} className="bar" />
        ))}
      </div>
    )
  }

  renderPlayer = () => {
    const {activeTrack, progress, volume, album} = this.state
    if (!activeTrack) return null

    const format = ms => {
      const totalSec = Math.floor(ms / 1000)
      const m = Math.floor(totalSec / 60)
      const s = totalSec % 60
      return `${m}:${s < 10 ? `0${s}` : s}`
    }

    const {isPlaying} = this.state

    return (
      <div className="player-bar">
        <div className="player-left">
          <img src={album.image} alt="album" className="player-thumb" />
          <div>
            <p className="player-title">{activeTrack.name}</p>
            <p className="player-artist">{album.artist}</p>
          </div>
        </div>

        <div className="player-center">
          <button
            type="button"
            className="play-btn"
            onClick={() => this.playTrack(activeTrack)}
          >
            {isPlaying ? (
              <FaPause className="play-icon" />
            ) : (
              <FaPlay className="play-icon" />
            )}
          </button>

          <p className="time-text">
            {format(activeTrack.duration * (progress / 100))}/
            {format(activeTrack.duration)}
          </p>

          <input
            type="range"
            className="seek-slider"
            value={progress}
            onChange={this.changeSeekBar}
          />
        </div>

        <div className="player-right">
          <span className="volume-icon">🔊</span>
          <input
            type="range"
            className="volume-slider"
            value={volume}
            min="0"
            max="1"
            step="0.01"
            onChange={this.changeVolume}
          />
        </div>
      </div>
    )
  }

  renderSuccess = () => {
    const {album, activeTrack} = this.state
    const {history} = this.props

    return (
      <div className="album-bg">
        <Sidebar />

        <div className="album-content">
          <button
            type="button"
            className="back-btn"
            onClick={() => history.goBack()}
          >
            <MdOutlineArrowBack className="back-icon" />
            <p className="backButton">Back</p>
          </button>

          <div className="album-header">
            <img src={album.image} alt="album cover" className="album-cover" />
            <div>
              <p className="album-tag">New Releases</p>
              <h1 className="album-title">{album.name}</h1>
              <p className="album-artist">{album.artist}</p>
            </div>
          </div>

          <div className="album-table-head">
            <p>#</p>
            <p>Track</p>
            <p>Time</p>
            <p>Artist</p>
            <p>Popularity</p>
          </div>

          <ul className="album-list">
            {album.tracks.map(track => (
              <li
                key={track.id}
                className={
                  activeTrack && activeTrack.id === track.id
                    ? 'album-row active-glow'
                    : 'album-row'
                }
                onClick={() => this.playTrack(track)}
              >
                <p className="index">{track.trackNumber}</p>
                <p className="track-name">{track.name}</p>
                <p className="track-album">
                  {Math.floor(track.duration / 60000)}:
                  {Math.floor((track.duration % 60000) / 1000)
                    .toString()
                    .padStart(2, '0')}
                </p>
                <p className="artist-name">{album.artist}</p>
                <div className="track-level">
                  {this.renderPopularityBars(track.popularity)}
                </div>
              </li>
            ))}
          </ul>

          {this.renderPlayer()}
        </div>
      </div>
    )
  }

  render() {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.success:
        return this.renderSuccess()
      case apiStatusConstants.failure:
        return <FailureView />
      case apiStatusConstants.inProgress:
        return <Loader />
      default:
        return null
    }
  }
}

export default AlbumDetails
