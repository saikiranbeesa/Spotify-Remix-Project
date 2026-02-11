import {useState, useEffect} from 'react'
import {useHistory} from 'react-router-dom'
import Cookies from 'js-cookie'
import {FaEye, FaEyeSlash} from 'react-icons/fa'
import './index.css'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const history = useHistory()

  useEffect(() => {
    const token = Cookies.get('jwt_token')
    if (token !== undefined) {
      history.replace('/')
    }
  }, [history])

  const submitForm = async e => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg('')

    const userDetails = {username, password}
    const options = {
      method: 'POST',
      body: JSON.stringify(userDetails),
    }

    const response = await fetch('https://apis.ccbp.in/login', options)
    const data = await response.json()

    if (response.ok) {
      Cookies.set('jwt_token', data.jwt_token, {expires: 30})
      history.replace('/')
    } else {
      setErrorMsg(data.error_msg)
      setIsLoading(false)

      // trigger shake animation
      const form = document.querySelector('.login-form')
      form.classList.remove('shake')
      setTimeout(() => form.classList.add('shake'), 10)
    }
  }

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={submitForm}>
        <img
          src="https://assets.ccbp.in/frontend/react-js/spotify-remix-login-music.png"
          alt="login website logo"
          className="login-logo"
        />

        <h1 className="login-heading">Spotify Remix</h1>

        <label className="label" htmlFor="username">
          Username
        </label>
        <input
          id="username"
          type="text"
          className="login-input login-margin"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />

        <label className="label" htmlFor="password">
          Password
        </label>

        <div className="password-wrapper">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            className="login-input-pass password-input"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <button
            className="eye-icon"
            type="button"
            onClick={() => setShowPassword(prev => !prev)}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>

        <button type="submit" className="login-button" disabled={isLoading}>
          {isLoading ? <span className="spinner">{null}</span> : 'Login'}
        </button>

        {errorMsg && <p className="error-msg">{errorMsg}</p>}
      </form>
    </div>
  )
}

export default Login
