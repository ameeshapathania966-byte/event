import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'

import EventCard from '../components/EventCard/EventCard.jsx'
import SearchBar from '../components/SearchBar/SearchBar.jsx'
import CategoryFilter from '../components/CategoryFilter/CategoryFilter.jsx'
import { SkeletonGrid } from '../components/Loader/Loader.jsx'

const API_URL = 'https://event-yw9j.onrender.com/api/events'

const sorters = {
  date: (a, b) =>
    new Date(a.date) - new Date(b.date),

  name: (a, b) =>
    a.title.localeCompare(b.title),

  popularity: (a, b) =>
    (b.attendees || 0) - (a.attendees || 0),
}

export default function Events() {
  const [params] = useSearchParams()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(
    params.get('category') || 'All'
  )

  const [sortBy, setSortBy] = useState('date')

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ===============================
  // FETCH EVENTS FROM BACKEND
  // ===============================
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(API_URL)

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || 'Failed to fetch events'
          )
        }

        // MongoDB _id → frontend id
        const formattedEvents = (data.events || []).map(
          (event) => ({
            ...event,
            id: event._id,
          })
        )

        setEvents(formattedEvents)
      } catch (error) {
        console.error('FETCH EVENTS ERROR:', error)

        setError(
          error.message ||
          'Unable to load events'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  // ===============================
  // FILTER + SORT
  // ===============================
  const results = [...events]
    .filter(
      (event) =>
        category === 'All' ||
        event.category === category
    )
    .filter((event) => {
      const q = query.trim().toLowerCase()

      if (!q) return true

      return [
        event.title,
        event.location,
        event.category,
      ].some(
        (field) =>
          field &&
          field
            .toLowerCase()
            .includes(q)
      )
    })
    .sort(sorters[sortBy])

  // ===============================
  // RESET FILTERS
  // ===============================
  const reset = () => {
    setQuery('')
    setCategory('All')
  }

  return (
    <div className="container page">

      <header className="page-head">
        <h1>Discover Events</h1>

        <p className="muted">
          Search, filter and find the perfect event for you.
        </p>
      </header>

      <div className="toolbar">

        <SearchBar
          value={query}
          onChange={setQuery}
        />

        <label className="select-wrap">
          <span className="sr-only">
            Sort by
          </span>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value)
            }
          >
            <option value="date">
              Sort: Date
            </option>

            <option value="name">
              Sort: Name
            </option>

            <option value="popularity">
              Sort: Popularity
            </option>
          </select>
        </label>

      </div>

      <CategoryFilter
        active={category}
        onChange={setCategory}
      />

      {/* ERROR */}
      {error && (
        <div className="empty">
          <SearchX size={48} />

          <h2>
            Failed to load events
          </h2>

          <p className="muted">
            {error}
          </p>

          <button
            className="btn btn-primary"
            onClick={() =>
              window.location.reload()
            }
          >
            Try Again
          </button>
        </div>
      )}

      {/* RESULT */}
      {!error && (
        <>
          <p className="muted result-count">
            {results.length} event
            {results.length !== 1 && 's'} found
          </p>

          {loading ? (
            <SkeletonGrid />
          ) : results.length ? (
            <div className="grid">
              {results.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                />
              ))}
            </div>
          ) : (
            <div className="empty">

              <SearchX size={48} />

              <h2>
                No events found
              </h2>

              <p className="muted">
                Try a different search term or category.
              </p>

              <button
                className="btn btn-primary"
                onClick={reset}
              >
                Clear filters
              </button>

            </div>
          )}
        </>
      )}

    </div>
  )
}
