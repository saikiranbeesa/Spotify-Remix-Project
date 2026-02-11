import {Link, withRouter} from 'react-router-dom'
import Cookies from 'js-cookie'
import './index.css'
import {IoMdLogOut} from 'react-icons/io'

const Sidebar = props => {
  const {history} = props

  const onLogout = () => {
    Cookies.remove('jwt_token')
    history.replace('/login')
  }

  return (
    <div className="sidebar-container">
      <Link to="/" className="sidebar-logo-link">
        <img
          src="https://assets.ccbp.in/frontend/react-js/spotify-remix-login-music.png"
          alt="website logo"
          className="sidebar-logo"
        />
      </Link>

      <button className="sidebar-logout-btn" type="button" onClick={onLogout}>
        <IoMdLogOut fill="gray" size="2em" />
        Logout
      </button>
    </div>
  )
}

export default withRouter(Sidebar)
