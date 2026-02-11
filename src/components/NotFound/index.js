import {Link} from 'react-router-dom'
import Sidebar from '../Sidebar'
import './index.css'

const NotFound = () => (
  <div className="NotFound-container">
    <Sidebar />
    <div>
      <button type="button" className="back-btn">
        <Link to="/" className="Editor-link">
          Home Page
        </Link>
      </button>

      <div className="not-found-bg-container">
        <img
          src="https://res.cloudinary.com/dqrtznrtf/image/upload/v1769600529/Frame_154_ca1khk.png"
          className="NotFound-img"
          alt="page not found"
        />
      </div>
    </div>
  </div>
)

export default NotFound
