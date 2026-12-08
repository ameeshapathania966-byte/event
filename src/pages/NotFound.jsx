import { Link } from 'react-router-dom'
export default function NotFound() {
  return <div className="container empty page"><div className="big-404">404</div><h1>Page not found</h1><p className="muted">The page you're looking for doesn't exist or has moved.</p><Link to="/" className="btn btn-primary">Back to Home</Link></div>
}
