import { useEffect, useState } from 'react'

import { Link } from 'react-router-dom'

import {
  Cpu,
  Music,
  Trophy,
  Wrench,
  Briefcase,
  GraduationCap,
  Clapperboard,
  Search,
  Ticket,
  Heart,
  Bell,
  ArrowRight,
  Star,
  Loader2
} from 'lucide-react'

import EventCard from '../components/EventCard/EventCard.jsx'

import { banner, avatar } from '../utils/img.js'


// ==========================================
// API URLS
// ==========================================

const EVENTS_API = 'https://event-yw9j.onrender.com/api/events'

const STATS_API = 'https://event-yw9j.onrender.com/api/stats'

const REVIEWS_API = 'https://event-yw9j.onrender.com/api/reviews'


// ==========================================
// CATEGORY ICONS
// ==========================================

const catIcons = {
  Technology: Cpu,
  Music: Music,
  Sports: Trophy,
  Workshop: Wrench,
  Business: Briefcase,
  Education: GraduationCap,
  Entertainment: Clapperboard
}


// ==========================================
// FEATURES
// ==========================================

const features = [
  [
    Search,
    'Discover Events',
    'Search and filter hundreds of curated events.'
  ],
  [
    Ticket,
    'Easy Registration',
    'Reserve your spot in under a minute.'
  ],
  [
    Heart,
    'Save Favorites',
    'Keep a shortlist that is always with you.'
  ],
  [
    Bell,
    'Event Reminders',
    'Live countdowns so you never miss out.'
  ]
]


// ==========================================
// HOME PAGE
// ==========================================

export default function Home() {

  // ==========================================
  // EVENTS STATE
  // ==========================================

  const [events, setEvents] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')


  // ==========================================
  // STATS STATE
  // ==========================================

  const [stats, setStats] = useState({
    events: 0,
    attendees: 0,
    organizers: 0,
    cities: 0
  })

  const [statsLoading, setStatsLoading] = useState(true)


  // ==========================================
  // REVIEWS STATE
  // ==========================================

  const [reviews, setReviews] = useState([])

  const [reviewsLoading, setReviewsLoading] = useState(true)


  // ==========================================
  // FETCH EVENTS
  // ==========================================

  useEffect(() => {

    const fetchEvents = async () => {

      try {

        setLoading(true)

        setError('')


        const response = await fetch(EVENTS_API)

        const data = await response.json()


        if (!response.ok) {

          throw new Error(
            data.message || 'Failed to fetch events'
          )

        }


        const formattedEvents = (
          data.events || []
        ).map((event) => ({

          ...event,

          // MongoDB _id → frontend id
          id: event._id,

          // Safety defaults
          highlights: event.highlights || [],

          speakers: event.speakers || [],

          schedule: event.schedule || [],

          gallery: event.gallery || []

        }))


        setEvents(formattedEvents)

      } catch (error) {

        console.error(
          'HOME EVENTS ERROR:',
          error
        )


        setError(
          error.message ||
          'Failed to load events'
        )

      } finally {

        setLoading(false)

      }

    }


    fetchEvents()

  }, [])


  // ==========================================
  // FETCH REAL-TIME STATS
  // ==========================================

  useEffect(() => {

    const fetchStats = async () => {

      try {

        setStatsLoading(true)


        const response = await fetch(STATS_API)

        const data = await response.json()


        if (!response.ok) {

          throw new Error(
            data.message ||
            'Failed to fetch statistics'
          )

        }


        if (data.success && data.stats) {

          setStats({

            events: data.stats.events || 0,

            attendees: data.stats.attendees || 0,

            organizers: data.stats.organizers || 0,

            cities: data.stats.cities || 0

          })

        }

      } catch (error) {

        console.error(
          'HOME STATS ERROR:',
          error
        )

      } finally {

        setStatsLoading(false)

      }

    }


    fetchStats()


    // Refresh stats every 30 seconds

    const interval = setInterval(
      fetchStats,
      30000
    )


    return () => clearInterval(interval)

  }, [])


  // ==========================================
  // FETCH REAL-TIME REVIEWS
  // ==========================================

  useEffect(() => {

    const fetchReviews = async () => {

      try {

        setReviewsLoading(true)


        const response = await fetch(
          REVIEWS_API
        )


        const data = await response.json()


        if (!response.ok) {

          throw new Error(
            data.message ||
            'Failed to fetch reviews'
          )

        }


        if (data.success) {

          setReviews(
            data.reviews || []
          )

        }

      } catch (error) {

        console.error(
          'HOME REVIEWS ERROR:',
          error
        )

      } finally {

        setReviewsLoading(false)

      }

    }


    fetchReviews()


    // Refresh reviews every 30 seconds

    const interval = setInterval(
      fetchReviews,
      30000
    )


    return () => clearInterval(interval)

  }, [])


  // ==========================================
  // UPCOMING EVENTS
  // ==========================================

  const upcoming = [...events].sort(
    (a, b) =>
      new Date(a.date) -
      new Date(b.date)
  )


  // ==========================================
  // FORMAT REVIEW DATE
  // ==========================================

  const formatReviewDate = (date) => {

    if (!date) return ''

    try {

      return new Date(date).toLocaleDateString(
        'en-IN',
        {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }
      )

    } catch {

      return ''

    }

  }


  // ==========================================
  // RENDER
  // ==========================================

  return (

    <>

      {/* ==========================================
          HERO
      ========================================== */}

      <section className="hero">

        <div className="container hero-grid">

          <div>

            <span className="pill">
              ✦ Your next experience awaits
            </span>


            <h1>

              Discover{' '}

              <span className="gradient-text">

                Experiences

              </span>{' '}

              Worth Remembering

            </h1>


            <p className="lead">

              EventSphere helps you discover and
              explore upcoming conferences,
              concerts, workshops and more —
              all in one beautifully simple place.

            </p>


            <div className="btn-row">

              <Link
                to="/events"
                className="btn btn-primary"
              >

                Explore Events

                <ArrowRight size={16} />

              </Link>


              <Link
                to="/about"
                className="btn btn-ghost"
              >

                Discover More

              </Link>

            </div>

          </div>


          <div
            className="hero-visual"
            aria-hidden="true"
          >

            <img
              className="hv hv-1"
              src={banner(
                'hero-a',
                'Future Tech Summit'
              )}
              alt=""
            />


            <img
              className="hv hv-2"
              src={banner(
                'hero-b',
                'Music Festival'
              )}
              alt=""
            />


            <div className="glass hv-chip">

              <strong>
                2,400+
              </strong>

              <span>
                attending this month
              </span>

            </div>

          </div>

        </div>

      </section>



      {/* ==========================================
          FEATURED EVENTS
      ========================================== */}

      <section className="section container">

        <SectionHead
          title="Featured Events"
          sub="Hand-picked experiences you don't want to miss."
        />


        {loading ? (

          <div className="empty">

            <Loader2
              className="spin"
              size={36}
            />

            <p className="muted">
              Loading featured events...
            </p>

          </div>

        ) : error ? (

          <div className="empty">

            <h2>
              Unable to load events
            </h2>

            <p className="muted">
              {error}
            </p>

          </div>

        ) : events.length ? (

          <div className="grid">

            {events
              .slice(0, 6)
              .map((event) => (

                <EventCard
                  key={event.id}
                  event={event}
                />

              ))}

          </div>

        ) : (

          <div className="empty">

            <h2>
              No events available
            </h2>

            <p className="muted">
              Events will appear here once
              they are added.
            </p>

          </div>

        )}

      </section>



      {/* ==========================================
          CATEGORIES
      ========================================== */}

      <section className="section alt">

        <div className="container">

          <SectionHead
            title="Event Categories"
            sub="Find something that fits your passion."
          />


          <div className="cat-grid">

            {Object.entries(catIcons).map(
              ([name, Icon]) => (

                <Link
                  key={name}
                  to={`/events?category=${name}`}
                  className="card cat-card"
                >

                  <span className="cat-icon">

                    <Icon size={24} />

                  </span>

                  {name}

                </Link>

              )
            )}

          </div>

        </div>

      </section>



      {/* ==========================================
          UPCOMING EVENTS
      ========================================== */}

      <section className="section container">

        <SectionHead
          title="Upcoming Events"
          sub="Happening soon — reserve your spot."
        />


        {!loading && !error && (

          upcoming.length ? (

            <div className="grid">

              {upcoming
                .slice(0, 6)
                .map((event) => (

                  <EventCard
                    key={event.id}
                    event={event}
                  />

                ))}

            </div>

          ) : (

            <div className="empty">

              <h2>
                No upcoming events
              </h2>

              <p className="muted">
                Check back soon for new events.
              </p>

            </div>

          )

        )}

      </section>



      {/* ==========================================
          FEATURES
      ========================================== */}

      <section className="section alt">

        <div className="container">

          <SectionHead
            title="Why EventSphere?"
          />


          <div className="grid-4">

            {features.map(
              ([Icon, title, description]) => (

                <div
                  key={title}
                  className="card feature"
                >

                  <span className="cat-icon">

                    <Icon size={22} />

                  </span>


                  <h3>
                    {title}
                  </h3>


                  <p className="muted">
                    {description}
                  </p>

                </div>

              )
            )}

          </div>

        </div>

      </section>



      {/* ==========================================
          REAL-TIME STATS
      ========================================== */}

      <section className="stats">

        <div className="container grid-4">


          {/* EVENTS */}

          <div>

            <strong>

              {statsLoading
                ? '...'
                : `${stats.events}+`}

            </strong>

            <span>
              Events
            </span>

          </div>


          {/* ATTENDEES */}

          <div>

            <strong>

              {statsLoading
                ? '...'
                : `${stats.attendees}+`}

            </strong>

            <span>
              Attendees
            </span>

          </div>


          {/* ORGANIZERS */}

          <div>

            <strong>

              {statsLoading
                ? '...'
                : `${stats.organizers}+`}

            </strong>

            <span>
              Organizers
            </span>

          </div>


          {/* CITIES */}

          <div>

            <strong>

              {statsLoading
                ? '...'
                : `${stats.cities}+`}

            </strong>

            <span>
              Cities
            </span>

          </div>


        </div>

      </section>



      {/* ==========================================
          LOVED BY ATTENDEES & ORGANIZERS
          REAL MONGODB REVIEWS
      ========================================== */}

      <section className="section container">

        <SectionHead
          title="Loved by attendees & organizers"
          sub="Real experiences shared by our EventSphere community."
        />


        {reviewsLoading ? (

          <div className="empty">

            <Loader2
              className="spin"
              size={36}
            />

            <p className="muted">
              Loading reviews...
            </p>

          </div>

        ) : reviews.length === 0 ? (

          <div className="empty">

            <Star
              size={36}
            />

            <h2>
              No reviews yet
            </h2>

            <p className="muted">
              Be the first attendee to share
              your EventSphere experience.
            </p>

          </div>

        ) : (

          <div className="grid-3">

            {reviews
              .slice(0, 3)
              .map((review) => (

                <figure
                  key={review._id}
                  className="card testimonial"
                >


                  {/* ==================================
                      RATING
                  ================================== */}

                  <div className="stars">

                    {[
                      ...Array(5)
                    ].map((_, index) => (

                      <Star
                        key={index}
                        size={14}

                        fill={
                          index <
                          Number(review.rating)
                            ? 'currentColor'
                            : 'none'
                        }

                        opacity={
                          index <
                          Number(review.rating)
                            ? 1
                            : 0.3
                        }

                      />

                    ))}

                  </div>


                  {/* ==================================
                      REVIEW
                  ================================== */}

                  <blockquote>

                    “{review.comment}”

                  </blockquote>


                  {/* ==================================
                      USER
                  ================================== */}

                  <figcaption>

                    <img
                      src={avatar(
                        review.user?.name ||
                        'EventSphere User'
                      )}
                      alt={
                        review.user?.name ||
                        'EventSphere User'
                      }
                    />


                    <div>

                      <strong>

                        {review.user?.name ||
                          'EventSphere User'}

                      </strong>


                      <span className="muted">

                        {review.user?.role === 'admin'
                          ? 'Event Organizer'
                          : 'Attendee'}

                      </span>


                      {/* EVENT NAME */}

                      {review.event?.title && (

                        <small className="muted">

                          {review.event.title}

                        </small>

                      )}


                      {/* REVIEW DATE */}

                      {review.createdAt && (

                        <small className="muted">

                          {formatReviewDate(
                            review.createdAt
                          )}

                        </small>

                      )}

                    </div>

                  </figcaption>


                </figure>

              ))}

          </div>

        )}

      </section>



      {/* ==========================================
          CTA
      ========================================== */}

      <section className="container">

        <div className="cta">

          <h2>

            Ready to discover your next
            experience?

          </h2>


          <Link
            to="/events"
            className="btn btn-light"
          >

            Explore Events

          </Link>

        </div>

      </section>

    </>

  )

}



// ==========================================
// SECTION HEADER
// ==========================================

export function SectionHead({
  title,
  sub
}) {

  return (

    <div className="section-head">

      <h2>
        {title}
      </h2>


      {sub && (

        <p className="muted">
          {sub}
        </p>

      )}

    </div>

  )

}
