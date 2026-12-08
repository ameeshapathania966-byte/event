import { memo } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MapPin, Calendar, Clock } from 'lucide-react'
import { useApp } from '../../context/AppContext.jsx'
import { formatDate, formatPrice } from '../../utils/format.js'

function EventCard({ event }) {
  const { favorites, toggleFavorite } = useApp()
  const isFav = favorites.includes(event.id)
  return (
    <article className="card event-card">
      <div className="card-media">
        <img src={event.image} alt={`${event.title} banner`} loading="lazy" />
        <span className="badge badge-cat">{event.category}</span>
        <span className={`badge badge-price ${event.price === 0 ? 'free' : ''}`}>{formatPrice(event.price)}</span>
        <button className={`fav-btn ${isFav ? 'active' : ''}`} onClick={() => toggleFavorite(event)} aria-pressed={isFav} aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}><Heart size={18} fill={isFav ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="card-body">
        <h3>{event.title}</h3>
        <ul className="meta">
          <li><Calendar size={14} />{formatDate(event.date)}</li>
          <li><Clock size={14} />{event.time}</li>
          <li><MapPin size={14} />{event.location}</li>
        </ul>
        <p className="muted clamp">{event.description}</p>
        <Link to={`/events/${event.id}`} className="btn btn-outline btn-block">View Details</Link>
      </div>
    </article>
  )
}
export default memo(EventCard)
