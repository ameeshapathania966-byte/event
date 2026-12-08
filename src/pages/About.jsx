import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Target,
  Users,
  ShieldCheck,
  Zap,
  CalendarDays,
  Heart,
  Search,
  TicketCheck,
  ArrowRight,
  LoaderCircle,
} from 'lucide-react'

import { SectionHead } from './Home.jsx'

const API_URL = 'https://event-yw9j.onrender.com/api'

const features = [
  {
    icon: Search,
    title: 'Discover Events',
    description:
      'Explore events across different categories and find experiences that match your interests.',
  },
  {
    icon: TicketCheck,
    title: 'Easy Registration',
    description:
      'Register for your favourite events through a simple and convenient process.',
  },
  {
    icon: Heart,
    title: 'Save Your Favourites',
    description:
      'Keep track of events you love and find them easily whenever you need them.',
  },
]

const values = [
  {
    icon: Zap,
    title: 'Simplicity',
    description:
      'We make discovering and registering for events straightforward.',
  },
  {
    icon: ShieldCheck,
    title: 'Trust',
    description:
      'We aim to provide clear and useful event information for our community.',
  },
  {
    icon: Users,
    title: 'Community',
    description:
      'We help people connect through shared interests and experiences.',
  },
]

function formatNumber(value) {
  return new Intl.NumberFormat('en-IN').format(value)
}

export default function About() {
  const [stats, setStats] = useState({
    events: 0,
    upcoming: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const loadStats = async () => {
      try {
        setLoading(true)
        setError(false)

        const response = await fetch(`${API_URL}/events`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Unable to fetch events')
        }

        const result = await response.json()

        // Supports common API response formats:
        // { events: [...] }, { data: [...] }, or [...]
        const events = Array.isArray(result)
          ? result
          : Array.isArray(result.events)
            ? result.events
            : Array.isArray(result.data)
              ? result.data
              : []

        const now = new Date()

        const upcomingEvents = events.filter((event) => {
          if (!event.date) return false

          const eventDate = new Date(event.date)

          if (Number.isNaN(eventDate.getTime())) return false

          if (event.time) {
            const time = String(event.time).trim()
            const match = time.match(
              /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i
            )

            if (match) {
              let hours = Number(match[1])
              const minutes = Number(match[2])
              const period = match[3]?.toUpperCase()

              if (period === 'PM' && hours < 12) hours += 12
              if (period === 'AM' && hours === 12) hours = 0

              eventDate.setHours(hours, minutes, 0, 0)
            }
          }

          return eventDate >= now
        })

        setStats({
          events: events.length,
          upcoming: upcomingEvents.length,
        })
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('ABOUT PAGE ERROR:', err)
          setError(true)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadStats()

    return () => controller.abort()
  }, [])

  return (
    <main className="container page about-page">
      {/* Hero */}
      <section className="card about-hero">
        <span className="badge badge-cat">
          <CalendarDays size={14} />
          About EventSphere
        </span>

        <h1>
          Discover events.
          <br />
          <span>Make memories.</span>
        </h1>

        <p className="muted narrow">
          EventSphere brings people and experiences together. Discover
          interesting events, register for activities you love, and
          make every moment count.
        </p>

        <div className="about-actions">
          <Link to="/events" className="btn btn-primary">
            Explore Events <ArrowRight size={17} />
          </Link>

          <Link to="/contact" className="btn btn-ghost">
            Contact Us
          </Link>
        </div>
      </section>

      {/* Live statistics */}
      <section className="stats rounded about-stats">
        <div className="grid-4">
          <div>
            <strong>
              {loading ? (
                <LoaderCircle className="about-loader" size={22} />
              ) : error ? (
                '—'
              ) : (
                formatNumber(stats.events)
              )}
            </strong>
            <span>Total Events</span>
          </div>

          <div>
            <strong>
              {loading ? (
                <LoaderCircle className="about-loader" size={22} />
              ) : error ? (
                '—'
              ) : (
                formatNumber(stats.upcoming)
              )}
            </strong>
            <span>Upcoming Events</span>
          </div>

          <div>
            <strong>
              <Users size={25} />
            </strong>
            <span>Community Focused</span>
          </div>

          <div>
            <strong>
              <Heart size={25} />
            </strong>
            <span>Made for Experiences</span>
          </div>
        </div>

        {error && (
          <p className="muted about-error">
            Live event statistics are temporarily unavailable.
            Please check your backend connection.
          </p>
        )}
      </section>

      {/* Mission */}
      <section className="section">
        <SectionHead title="Our Mission" />

        <div className="card mission about-mission">
          <span className="cat-icon">
            <Target size={28} />
          </span>

          <div>
            <h2>Making every event easier to discover</h2>
            <p className="muted">
              Our mission is to simplify event discovery and help
              people find opportunities to learn, connect, participate,
              and celebrate together. EventSphere provides one place
              to explore events and manage your event interests.
            </p>
          </div>
        </div>
      </section>

      {/* Project introduction */}
      <section className="section">
        <SectionHead title="What Is EventSphere?" />

        <div className="card about-story">
          <p className="muted">
            EventSphere is an event management platform designed to
            make the event experience more convenient for attendees
            and organizers. Users can browse available events, view
            event details, register for events, and save favourites.
          </p>

          <p className="muted">
            The platform brings important event information together
            in an accessible interface. Its goal is to reduce the effort
            involved in finding events and make participation easier.
          </p>

          <p className="muted">
            Live event statistics on this page are retrieved from the
            EventSphere backend, so the event counts reflect the data
            returned by the events API rather than fixed demo numbers.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <SectionHead title="Why Choose EventSphere?" />

        <div className="grid-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article className="card feature" key={title}>
              <span className="cat-icon">
                <Icon size={23} />
              </span>

              <h3>{title}</h3>
              <p className="muted">{description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="section">
        <SectionHead title="What We Believe In" />

        <div className="grid-3">
          {values.map(({ icon: Icon, title, description }) => (
            <article className="card feature" key={title}>
              <span className="cat-icon">
                <Icon size={23} />
              </span>

              <h3>{title}</h3>
              <p className="muted">{description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="card about-cta">
        <CalendarDays size={32} />

        <h2>Your next experience starts here.</h2>

        <p className="muted">
          Explore upcoming events and discover something worth
          attending.
        </p>

        <Link to="/events" className="btn btn-primary">
          Browse Events <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  )
}
