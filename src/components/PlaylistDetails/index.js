import {Component} from 'react'
import Cookies from 'js-cookie'
import {FaPlay, FaPause} from 'react-icons/fa'
import {MdOutlineArrowBack} from 'react-icons/md'
import Loader from '../Loader'
import FailureView from '../FailureView'
import Sidebar from '../Sidebar'
import './index.css'

const apiStatusConstants = {
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'PROGRESS',
  initial: 'INITIAL',
}

class PlaylistDetails extends Component {
  state = {
    apiStatus: apiStatusConstants.initial,
    playlist: null,
    activeTrack: null,
    audio: null,
    progress: 0,
    volume: 0.7,
    isPlaying: false,
  }

  componentDidMount() {
    this.getPlaylistDetails()
  }

  componentWillUnmount() {
    const {audio} = this.state
    if (audio) {
      audio.pause()
      audio.src = ''
    }
  }

  getPlaylistDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})

    const {match} = this.props
    const {id} = match.params
    const token = Cookies.get('jwt_token')

    const url = `https://apis2.ccbp.in/spotify-clone/playlists-details/${id}`
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await fetch(url, options)
    if (response.ok === true) {
      const data = await response.json()
      console.log(data)
      const playlistDetails = {
        name: data.name,
        description: data.description,
        image: data.images[0].url,
        tracks: data.tracks.items.slice(0, 8).map(item => ({
          id: item.track.id,
          name: item.track.name,
          album: item.track.album.name,
          artists: item.track.artists[0].name,
          duration: item.track.duration_ms,
          addedAt: item.added_at,
          previewUrl: item.track.preview_url,
          addedDate: item.track.album.release_date,
        })),
      }

      this.setState({
        playlist: playlistDetails,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  playTrack = track => {
    const {audio, activeTrack, volume} = this.state

    // If same track → toggle play/pause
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

    // If different track → stop old audio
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

    if (audio) {
      audio.volume = value
    }

    this.setState({volume: value})
  }

  formatTimeAgo = dateString => {
    const date = new Date(dateString) // "2023-08-14"
    const now = new Date()

    const diffMs = now - date
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays < 1) return 'Today'
    if (diffDays === 1) return '1 day ago'
    if (diffDays < 30) return `${diffDays} days ago`

    const diffMonths = Math.floor(diffDays / 30)
    if (diffMonths === 1) return '1 month ago'
    if (diffMonths < 12) return `${diffMonths} months ago`

    const diffYears = Math.floor(diffMonths / 12)
    return diffYears === 1 ? '1 year ago' : `${diffYears} years ago`
  }

  renderBottomPlayer = () => {
    const {activeTrack, progress, playlist, volume} = this.state
    if (!activeTrack) return null

    const formatTime = ms => {
      const totalSeconds = Math.floor(ms / 1000)
      const minutes = Math.floor(totalSeconds / 60)
      const seconds = totalSeconds % 60
      return `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`
    }

    const {isPlaying} = this.state

    return (
      <div className="player-bar">
        <div className="player-left">
          <img
            src={playlist.image}
            alt="playing track"
            className="player-thumb"
          />
          <div>
            <p className="player-title">{activeTrack.name}</p>
            <p className="player-artist">{activeTrack.artists}</p>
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
            {formatTime(activeTrack.duration * (progress / 100))} /
            {formatTime(activeTrack.duration)}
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

  renderSuccessView = () => {
    const {playlist, activeTrack} = this.state
    const {history} = this.props

    return (
      <div className="pd-bg">
        <Sidebar />
        <div className="pd-content">
          <button
            type="button"
            className="back-btn"
            onClick={() => history.goBack()}
          >
            <MdOutlineArrowBack className="back-icon" />
            <p className="backButton">Back</p>
          </button>

          <div className="pd-header">
            <img src={playlist.image} alt="album" className="pd-cover" />
            <div>
              <p className="pd-editor">Editor&apos;s picks</p>
              <h1 className="pd-title">{playlist.name}</h1>
              <p className="pd-description">{playlist.description}</p>
            </div>
          </div>

          <div className="pd-table-header">
            <p>#</p>
            <p>Track</p>
            <p>Album</p>
            <p>Time</p>
            <p>Artist</p>
            <p>Added</p>
          </div>

          <ul className="pd-list">
            {playlist.tracks.map((track, index) => (
              <li
                key={track.id}
                className={
                  activeTrack && activeTrack.id === track.id
                    ? 'pd-row active-glow'
                    : 'pd-row'
                }
                onClick={() => this.playTrack(track)}
              >
                <p className="index">{index + 1}</p>
                <div className="largeView">
                  <p>{track.name}</p>
                  <p>{track.album}</p>
                </div>
                <p className="index">{track.name}</p>
                <p className="index">{track.album}</p>
                <p>
                  {Math.floor(track.duration / 60000)}:
                  {Math.floor((track.duration % 60000) / 1000)
                    .toString()
                    .padStart(2, '0')}
                </p>
                <p className="index">{track.artists}</p>
                <div className="index">
                  <p className="index">{this.formatTimeAgo(track.addedDate)}</p>
                </div>
              </li>
            ))}
          </ul>

          {this.renderBottomPlayer()}
        </div>
      </div>
    )
  }

  render() {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.success:
        return this.renderSuccessView()
      case apiStatusConstants.failure:
        return <FailureView />
      case apiStatusConstants.inProgress:
        return <Loader />
      default:
        return null
    }
  }
}

export default PlaylistDetails
