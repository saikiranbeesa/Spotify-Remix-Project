import {Component} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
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

class CategoryPlaylists extends Component {
  state = {
    apiStatus: apiStatusConstants.initial,
    categoryName: '',
    categoryList: null,
  }

  componentDidMount() {
    this.getCategoryDetails()
  }

  getCategoryDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})

    const {match} = this.props
    const {id} = match.params
    const token = Cookies.get('jwt_token')

    const url = `https://apis2.ccbp.in/spotify-clone/category-playlists/${id}`
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await fetch(url, options)

    if (response.ok) {
      const data = await response.json()
      this.setState({
        categoryList: data.playlists.items,
        categoryName: data.name || 'Category Playlists',
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderSuccess = () => {
    const {categoryList, categoryName} = this.state
    const {history} = this.props

    return (
      <div className="category-bg">
        <Sidebar />

        <div className="category-content">
          <button
            type="button"
            className="back-btn"
            onClick={() => history.goBack()}
          >
            <MdOutlineArrowBack className="back-icon" />
            <p className="backButton">Back</p>
          </button>

          <h1 className="category-heading">{categoryName}</h1>

          <ul className="category-list">
            {categoryList.map(eachItem => (
              <li className="category-listItem" key={eachItem.id}>
                <Link to={`/playlist/${eachItem.id}`} className="category-link">
                  <img
                    src={eachItem.images[0].url}
                    className="category-image"
                    alt={eachItem.name}
                  />

                  <div className="category-text-wrapper">
                    <p className="category-title">{eachItem.name}</p>
                    <p className="tracks-heading">
                      {eachItem.tracks.total} Tracks
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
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
        return <FailureView retry={this.getCategoryDetails} />

      case apiStatusConstants.inProgress:
        return <Loader />

      default:
        return null
    }
  }
}

export default CategoryPlaylists
