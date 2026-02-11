import './index.css'

const Loader = () => (
  <div className="loader-container" data-testid="loader">
    <img
      src="https://assets.ccbp.in/frontend/react-js/spotify-remix-login-music.png"
      className="loading-image-logo"
      alt="website logo"
    />
    <h1 className="loading-text">Loading...</h1>
  </div>
)

export default Loader
