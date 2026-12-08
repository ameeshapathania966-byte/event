import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  HeartOff,
  Loader2
} from 'lucide-react'

import EventCard from '../components/EventCard/EventCard.jsx'
import { useApp } from '../context/AppContext.jsx'


const API_URL = 'https://event-yw9j.onrender.com/api'


export default function Favorites() {

  const {
    token,
    isAuthenticated,
    favorites,
    favoritesLoading,
    fetchFavorites
  } = useApp()


  const [favoriteEvents, setFavoriteEvents] =
    useState([])

  const [loading, setLoading] =
    useState(true)


  // ==========================================
  // FETCH FAVORITE EVENTS
  // ==========================================

  const loadFavoriteEvents = async () => {

    if (!isAuthenticated || !token) {
      setFavoriteEvents([])
      setLoading(false)
      return
    }


    try {

      setLoading(true)


      const response = await fetch(
        `${API_URL}/favorites/my`,
        {
          method: 'GET',

          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )


      const data =
        await response.json()


      if (!response.ok) {

        throw new Error(
          data.message ||
          'Failed to load favorites'
        )

      }


      // Backend response:
      //
      // favorites: [
      //   {
      //     _id,
      //     event: {...}
      //   }
      // ]

      const events =
        (data.favorites || [])
          .filter(
            (item) => item.event
          )
          .map(
            (item) => {

              const event =
                item.event

              return {
                ...event,

                // EventCard expects id
                id: event._id
              }

            }
          )


      setFavoriteEvents(events)


    } catch (error) {

      console.error(
        'FETCH FAVORITE EVENTS ERROR:',
        error
      )

      setFavoriteEvents([])

    } finally {

      setLoading(false)

    }

  }


  // ==========================================
  // LOAD FAVORITES
  // ==========================================

  useEffect(() => {

    loadFavoriteEvents()

  }, [
    isAuthenticated,
    token,
    favorites,
    favoritesLoading
  ])


  // ==========================================
  // NOT LOGGED IN
  // ==========================================

  if (!isAuthenticated) {

    return (

      <div className="container page">

        <div className="empty">

          <HeartOff size={48} />

          <h2>
            Login Required
          </h2>

          <p className="muted">
            Please login to view your favorite events.
          </p>

          <Link
            to="/login"
            className="btn btn-primary"
          >
            Login
          </Link>

        </div>

      </div>

    )

  }


  // ==========================================
  // LOADING
  // ==========================================

  if (loading || favoritesLoading) {

    return (

      <div className="container page">

        <div className="empty">

          <Loader2
            size={40}
            className="spin"
          />

          <h2>
            Loading favorites...
          </h2>

          <p className="muted">
            Please wait while we fetch your favorite events.
          </p>

        </div>

      </div>

    )

  }


  // ==========================================
  // EMPTY
  // ==========================================

  if (favoriteEvents.length === 0) {

    return (

      <div className="container page">

        <header className="page-head">

          <h1>
            Your Favorites
          </h1>

          <p className="muted">
            Events you've saved for later.
          </p>

        </header>


        <div className="empty">

          <HeartOff size={48} />

          <h2>
            No favorite events yet
          </h2>

          <p className="muted">
            Tap the heart on any event to save it here.
          </p>

          <Link
            to="/events"
            className="btn btn-primary"
          >
            Explore Events
          </Link>

        </div>

      </div>

    )

  }


  // ==========================================
  // FAVORITE EVENTS
  // ==========================================

  return (

    <div className="container page">

      <header className="page-head">

        <h1>
          Your Favorites
        </h1>

        <p className="muted">
          Events you've saved for later.
        </p>

      </header>


      <div className="grid">

        {favoriteEvents.map((event) => (

          <EventCard
            key={event.id}
            event={event}
          />

        ))}

      </div>

    </div>

  )
}
