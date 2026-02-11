import './index.css'

const FailureView = ({retry = () => {}}) => (
  <div className="failure-container">
    <img
      src="https://res.cloudinary.com/dqrtznrtf/image/upload/v1770037298/Icon_faahc8.png"
      alt="failure view"
      className="failure-img"
    />
    <p className="failure-title">Something went wrong. Please try again</p>
    <button className="retry-btn" type="button" onClick={retry}>
      Try again
    </button>
  </div>
)

export default FailureView
