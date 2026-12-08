import { useEffect, useState } from 'react'

import {
  useParams,
  Link,
  useNavigate
} from 'react-router-dom'

import {
  Calendar,
  Clock,
  MapPin,
  User,
  Heart,
  CheckCircle2,
  Loader2,
  Check
} from 'lucide-react'

import Countdown from '../components/Countdown/Countdown.jsx'
import Modal from '../components/Modal/Modal.jsx'

import { useApp } from '../context/AppContext.jsx'

import {
  validate,
  required,
  email
} from '../utils/validators.js'

import {
  formatDate,
  formatPrice
} from '../utils/format.js'

import NotFound from './NotFound.jsx'


const API_URL = 'https://event-yw9j.onrender.com/api/events'
const REGISTRATION_API =
  'http://localhost:5000/api/registrations'


export default function EventDetails() {

  const { id } = useParams()

  const navigate = useNavigate()

  const {
    favorites,
    toggleFavorite,
    toast,
    user,
    token,
    isAuthenticated
  } = useApp()


  // ===============================
  // EVENT STATE
  // ===============================

  const [event, setEvent] = useState(null)

  const [loading, setLoading] = useState(true)

  const [fetchError, setFetchError] = useState('')


  // ===============================
  // REGISTRATION STATE
  // ===============================

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    attendees: 1
  })

  const [errors, setErrors] = useState({})

  const [submitting, setSubmitting] = useState(false)

  const [done, setDone] = useState(false)


  // ===============================
  // FETCH SINGLE EVENT
  // ===============================

  useEffect(() => {

    const fetchEvent = async () => {

      try {

        setLoading(true)

        setFetchError('')


        const response = await fetch(
          `${API_URL}/${id}`
        )


        const data = await response.json()


        if (!response.ok) {

          throw new Error(
            data.message ||
            'Event not found'
          )

        }


        // MongoDB _id → frontend id

        const formattedEvent = {

          ...data.event,

          id: data.event._id,

          highlights:
            data.event.highlights || [],

          speakers:
            data.event.speakers || [],

          schedule:
            data.event.schedule || [],

          gallery:
            data.event.gallery || []

        }


        setEvent(formattedEvent)

      } catch (error) {

        console.error(
          'FETCH EVENT ERROR:',
          error
        )


        setFetchError(
          error.message ||
          'Failed to load event'
        )

      } finally {

        setLoading(false)

      }

    }


    fetchEvent()

  }, [id])


  // ===============================
  // AUTO FILL USER DETAILS
  // ===============================

  useEffect(() => {

    if (user) {

      setForm((previous) => ({

        ...previous,

        name:
          user.name ||
          previous.name,

        email:
          user.email ||
          previous.email

      }))

    }

  }, [user])


  // ===============================
  // LOADING
  // ===============================

  if (loading) {

    return (

      <div className="container page">

        <div className="empty">

          <Loader2
            className="spin"
            size={40}
          />

          <h2>
            Loading event...
          </h2>

          <p className="muted">
            Please wait while we fetch the event details.
          </p>

        </div>

      </div>

    )

  }


  // ===============================
  // EVENT NOT FOUND
  // ===============================

  if (!event || fetchError) {

    return <NotFound />

  }


  // ===============================
  // FAVORITE
  // ===============================

  const isFav =
    favorites.includes(event.id)


  // ===============================
  // FORM INPUT
  // ===============================

  const set = (key) => (e) => {

    setForm((previous) => ({

      ...previous,

      [key]: e.target.value

    }))

  }


  // ===============================
  // REGISTRATION
  // ===============================

  const submit = async (e) => {

    e.preventDefault()


    // --------------------------------
    // LOGIN CHECK
    // --------------------------------

    if (!isAuthenticated || !token) {

      toast(
        'Please login to register for an event',
        'error'
      )

      navigate('/login')

      return

    }


    // --------------------------------
    // FORM VALIDATION
    // --------------------------------

    const validationErrors =
      validate(form, {

        name:
          required('Full name'),

        email,

        phone: (value) =>
          /^[+\d][\d\s-]{6,14}$/.test(
            value.trim()
          )
            ? ''
            : 'Enter a valid phone number',

        attendees: (value) =>
          Number(value) >= 1 &&
          Number(value) <= 10
            ? ''
            : 'Choose 1–10 attendees'

      })


    setErrors(validationErrors)


    if (
      Object.keys(validationErrors).length
    ) {

      toast(
        'Please fix the highlighted fields',
        'error'
      )

      return

    }


    // --------------------------------
    // SEND REGISTRATION TO BACKEND
    // --------------------------------

    try {

      setSubmitting(true)


      /*
        IMPORTANT:

        Backend route is:

        POST /api/registrations/event/:eventId

        So event ID goes in URL.
      */

      const response = await fetch(
        `${REGISTRATION_API}/event/${event.id}`,
        {
          method: 'POST',

          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      )


      const data =
        await response.json()


      // --------------------------------
      // BACKEND ERROR
      // --------------------------------

      if (!response.ok) {

        throw new Error(
          data.message ||
          'Registration failed'
        )

      }


      // --------------------------------
      // SUCCESS
      // --------------------------------

      setSubmitting(false)

      setDone(true)

      setErrors({})


      toast(
        'Registration successful!',
        'success'
      )


      setForm({

        name:
          user?.name || '',

        email:
          user?.email || '',

        phone: '',

        attendees: 1

      })


    } catch (error) {

      console.error(
        'REGISTRATION ERROR:',
        error
      )


      setSubmitting(false)


      toast(
        error.message ||
        'Registration failed',
        'error'
      )

    }

  }


  // ===============================
  // FORM FIELD
  // ===============================

  const Field = ({
    k,
    label,
    type = 'text',
    ...rest
  }) => (

    <div
      className={`field ${
        errors[k]
          ? 'has-error'
          : ''
      }`}
    >

      <label htmlFor={k}>
        {label}
      </label>


      <input
        id={k}

        type={type}

        value={form[k]}

        onChange={set(k)}

        aria-invalid={!!errors[k]}

        {...rest}
      />


      {errors[k] && (

        <small className="error">

          {errors[k]}

        </small>

      )}

    </div>

  )


  // ===============================
  // UI
  // ===============================

  return (

    <div className="container page">


      {/* ===============================
          EVENT BANNER
      =============================== */}

      <div className="banner">

        <img
          src={event.image}
          alt={`${event.title} banner`}
        />


        <div className="banner-overlay">

          <span className="badge badge-cat">

            {event.category}

          </span>


          <h1>

            {event.title}

          </h1>

        </div>

      </div>


      <div className="details-grid">


        {/* ===============================
            EVENT INFORMATION
        =============================== */}

        <div>

          <ul className="meta meta-lg">

            <li>

              <Calendar size={16} />

              {formatDate(event.date)}

            </li>


            <li>

              <Clock size={16} />

              {event.time}

            </li>


            <li>

              <MapPin size={16} />

              {event.location}

            </li>


            <li>

              <User size={16} />

              {event.organizer}

            </li>

          </ul>


          <Countdown
            date={event.date}
            time={event.time}
          />


          {/* ABOUT */}

          <h2>
            About this event
          </h2>


          <p className="muted">

            {event.description}

          </p>


          {/* HIGHLIGHTS */}

          {event.highlights.length > 0 && (

            <>

              <h2>
                Highlights
              </h2>


              <ul className="checks">

                {event.highlights.map(
                  (highlight, index) => (

                    <li key={index}>

                      <Check size={16} />

                      {highlight}

                    </li>

                  )
                )}

              </ul>

            </>

          )}


          {/* SPEAKERS */}

          {event.speakers.length > 0 && (

            <>

              <h2>
                Speakers
              </h2>


              <div className="grid-3">

                {event.speakers.map(
                  (speaker, index) => (

                    <div
                      key={
                        speaker.name ||
                        index
                      }

                      className="card speaker"
                    >

                      <img
                        src={speaker.image}
                        alt={speaker.name}
                      />


                      <strong>

                        {speaker.name}

                      </strong>


                      <span className="muted">

                        {speaker.role}

                      </span>

                    </div>

                  )
                )}

              </div>

            </>

          )}


          {/* SCHEDULE */}

          {event.schedule.length > 0 && (

            <>

              <h2>
                Schedule
              </h2>


              <ol className="timeline">

                {event.schedule.map(
                  (item, index) => (

                    <li
                      key={
                        item.time ||
                        index
                      }
                    >

                      <time>

                        {item.time}

                      </time>


                      <span>

                        {item.label}

                      </span>

                    </li>

                  )
                )}

              </ol>

            </>

          )}


          {/* GALLERY */}

          {event.gallery.length > 0 && (

            <>

              <h2>
                Gallery
              </h2>


              <div className="grid-3">

                {event.gallery.map(
                  (image, index) => (

                    <img
                      key={index}

                      className="thumb"

                      src={image}

                      alt={`${event.title} photo ${
                        index + 1
                      }`}

                      loading="lazy"
                    />

                  )
                )}

              </div>

            </>

          )}

        </div>


        {/* ===============================
            REGISTRATION CARD
        =============================== */}

        <aside
          className="card register"
          id="register"
        >


          <div className="price">

            {formatPrice(event.price)}

            <span className="muted">

              {' '}
              / person

            </span>

          </div>


          <form
            onSubmit={submit}
            noValidate
          >


            {Field({

              k: 'name',

              label: 'Full Name',

              autoComplete: 'name'

            })}


            {Field({

              k: 'email',

              label: 'Email',

              type: 'email',

              autoComplete: 'email'

            })}


            {Field({

              k: 'phone',

              label: 'Phone',

              type: 'tel',

              autoComplete: 'tel'

            })}


            <div className="field">

              <label htmlFor="event">

                Event

              </label>


              <input
                id="event"

                value={event.title}

                readOnly

              />

            </div>


            {Field({

              k: 'attendees',

              label: 'Number of attendees',

              type: 'number',

              min: '1',

              max: '10'

            })}


            <button
              type="submit"

              className="btn btn-primary btn-block"

              disabled={submitting}
            >

              {submitting ? (

                <>

                  <Loader2
                    className="spin"
                    size={16}
                  />

                  Registering…

                </>

              ) : (

                'Register Now'

              )}

            </button>


          </form>


          {/* FAVORITE */}

          <button
            type="button"

            className={`btn btn-outline btn-block ${
              isFav ? 'is-fav' : ''
            }`}

            onClick={() =>
              toggleFavorite(event)
            }
          >

            <Heart
              size={16}

              fill={
                isFav
                  ? 'currentColor'
                  : 'none'
              }
            />


            {isFav
              ? 'Saved to Favorites'
              : 'Add to Favorites'}

          </button>


        </aside>

      </div>


      {/* ===============================
          SUCCESS MODAL
      =============================== */}

      <Modal
        open={done}

        onClose={() =>
          setDone(false)
        }

        title="Registration successful"
      >

        <div className="modal-center">


          <CheckCircle2
            size={56}
            className="ok"
          />


          <h2>

            You're in!

          </h2>


          <p className="muted">

            Your spot for{' '}

            <strong>

              {event.title}

            </strong>{' '}

            is saved. See you there.

          </p>


          <Link
            to="/my-registrations"

            className="btn btn-primary"

            onClick={() =>
              setDone(false)
            }
          >

            View My Registrations

          </Link>


        </div>

      </Modal>


    </div>

  )

}
