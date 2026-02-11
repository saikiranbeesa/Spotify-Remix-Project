import {Link} from 'react-router-dom'
import {Component} from 'react'
import Cookies from 'js-cookie'
import Sidebar from '../Sidebar'
import Loader from '../Loader'
import FailureView from '../FailureView'

import './index.css'

const apiStatusConstants = {
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'PROGRESS',
  initial: 'INITIAL',
}

class Home extends Component {
  state = {
    newEditorPicksList: {},
    editorApiStatus: apiStatusConstants.initial,
    genresMoodsList: {},
    genreApiStatus: apiStatusConstants.initial,
    newReleasesList: {},
    newReleseApiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getEditorPicsData()
    this.getGenresData()
    this.getNewReleaseData()
  }

  getEditorPicsData = async () => {
    this.setState({editorApiStatus: apiStatusConstants.inProgress})
    const accessToken = Cookies.get('jwt_token')
    const editorUrl = `https://apis2.ccbp.in/spotify-clone/featured-playlists`
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
    const responseEditorsPicks = await fetch(editorUrl, options)
    const dataEditorsPicks = await responseEditorsPicks.json()
    if (responseEditorsPicks.ok === true) {
      this.setState({
        newEditorPicksList: dataEditorsPicks.playlists.items,
        editorApiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({editorApiStatus: apiStatusConstants.failure})
    }
  }

  renderSuccessViewEditorPicks = () => {
    const {newEditorPicksList} = this.state
    return (
      <ul className="ul-list">
        {newEditorPicksList.map(eachItemDetail => (
          <li className="li-element" key={eachItemDetail.id}>
            <Link to={`/playlist/${eachItemDetail.id}`} className="Editor-link">
              <img
                src={eachItemDetail.images[0].url}
                alt="featured playlist"
                className="image-editor"
              />
              <p className="title-name">{eachItemDetail.name}</p>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  renderSuccessViewGenre = () => {
    const {genresMoodsList} = this.state
    // console.log(genresMoodsList.categories.items)
    return (
      <ul className="ul-list">
        {genresMoodsList.categories.items.map(eachItem => (
          <li className="li-element" key={eachItem.id}>
            <Link
              to={`/category/${eachItem.id}/playlists`}
              className="Editor-link"
            >
              <img
                src={eachItem.icons[0].url}
                alt="category"
                className="image-genre"
              />
              <p className="title-name">{eachItem.name}</p>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  getGenresData = async () => {
    this.setState({genreApiStatus: apiStatusConstants.inProgress})
    const accessToken = Cookies.get('jwt_token')
    const genresUrl = 'https://apis2.ccbp.in/spotify-clone/categories'
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
    const responseGenre = await fetch(genresUrl, options)
    if (responseGenre.ok === true) {
      const dataGenre = await responseGenre.json()
      this.setState({
        genresMoodsList: dataGenre,
        genreApiStatus: apiStatusConstants.success,
      })
      // console.log(dataGenre)
    } else {
      this.setState({genreApiStatus: apiStatusConstants.failure})
    }
  }

  getNewReleaseData = async () => {
    this.setState({newReleseApiStatus: apiStatusConstants.inProgress})
    const token = Cookies.get('jwt_token')
    const profileUrl = 'https://apis2.ccbp.in/spotify-clone/new-releases'
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
    const response = await fetch(profileUrl, options)

    const data = await response.json()
    if (response.ok === true) {
      this.setState({
        newReleasesList: data.albums.items,
        newReleseApiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({newReleseApiStatus: apiStatusConstants.failure})
    }
  }

  renderSuccessViewNewRelease = () => {
    const {newReleasesList} = this.state

    return (
      <ul className="ul-list">
        {newReleasesList.map(eachItem => (
          <li className="li-element" key={eachItem.id}>
            <Link to={`/album/${eachItem.id}`} className="Editor-link">
              <img
                src={eachItem.images[0].url}
                alt="new release album"
                className="image-editor"
              />
              <p className="title-name">{eachItem.name}</p>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  renderFailureView = () => <FailureView />

  renderLoadingView = () => <Loader />

  RenderEditorPicks = () => {
    const {editorApiStatus} = this.state
    switch (editorApiStatus) {
      case apiStatusConstants.success:
        return this.renderSuccessViewEditorPicks()
      case apiStatusConstants.failure:
        return <FailureView retry={this.getEditorPicsData} />
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      default:
        return null
    }
  }

  RenderGenre = () => {
    const {genreApiStatus} = this.state
    switch (genreApiStatus) {
      case apiStatusConstants.success:
        return this.renderSuccessViewGenre()
      case apiStatusConstants.failure:
        return <FailureView retry={this.getGenresData} />
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      default:
        return null
    }
  }

  retryNewRelease = () => {
    this.getNewReleaseData()
  }

  RenderNewRelease = () => {
    const {newReleseApiStatus} = this.state
    switch (newReleseApiStatus) {
      case apiStatusConstants.success:
        return this.renderSuccessViewNewRelease()
      case apiStatusConstants.failure:
        return <FailureView retry={this.getNewReleaseData} />
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      default:
        return null
    }
  }

  render() {
    return (
      <div className="home-main">
        <Sidebar />
        <div className="main-container">
          <div className="list-container">
            <h1 className="container-heading">Editors Picks</h1>
            {this.RenderEditorPicks()}
          </div>
          <div className="list-container">
            <h1 className="container-heading">Genres & Moods</h1>
            {this.RenderGenre()}
          </div>
          <div className="list-container">
            <h1 className="container-heading">New Releases</h1>
            {this.RenderNewRelease()}
          </div>
        </div>
      </div>
    )
  }
}

export default Home
