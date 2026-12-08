import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Clock,
  MapPin,
  Star,
  X,
  Loader2,
  CheckCircle2
} from 'lucide-react'

import { useApp } from '../context/AppContext.jsx'


const API_URL =
  'https://event-yw9j.onrender.com/api/registrations'

const REVIEW_API =
  'http://localhost:5000/api/reviews'


export default function MyRegistrations() {

  const {
    token,
    isAuthenticated,
    toast
  } = useApp()


  // ==========================================
  // REGISTRATIONS
  // ==========================================

  const [registrations, setRegistrations] =
    useState([])

  const [loading, setLoading] =
    useState(true)


  // ==========================================
  // REVIEW
  // ==========================================

  const [reviewingId, setReviewingId] =
    useState(null)

  const [rating, setRating] =
    useState(0)

  const [hoverRating, setHoverRating] =
    useState(0)

  const [comment, setComment] =
    useState('')

  const [reviewSubmitting, setReviewSubmitting] =
    useState(false)


  // ==========================================
  // FETCH MY REGISTRATIONS
  // ==========================================

  useEffect(() => {

    const fetchRegistrations = async () => {

      if (!isAuthenticated || !token) {

        setLoading(false)

        return

      }


      try {

        setLoading(true)


        const response = await fetch(
          `${API_URL}/my`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        )


        const data =
          await response.json()


        if (!response.ok) {

          throw new Error(
            data.message ||
            'Failed to load registrations'
          )

        }


        setRegistrations(
          data.registrations || []
        )


      } catch (error) {

        console.error(
          'MY REGISTRATIONS ERROR:',
          error
        )


        toast(
          error.message ||
          'Failed to load registrations',
          'error'
        )

      } finally {

        setLoading(false)

      }

    }


    fetchRegistrations()

  }, [
    isAuthenticated,
    token,
    toast
  ])


  // ==========================================
  // CANCEL REGISTRATION
  // ==========================================

  const handleCancel = async (
    registrationId
  ) => {

    const confirmed =
      window.confirm(
        'Are you sure you want to cancel this registration?'
      )


    if (!confirmed) {
      return
    }


    try {

      const response = await fetch(
        `${API_URL}/${registrationId}/cancel`,
        {
          method: 'PUT',

          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      )


      const data =
        await response.json()


      if (!response.ok) {

        throw new Error(
          data.message ||
          'Failed to cancel registration'
        )

      }


      setRegistrations(
        previous =>
          previous.filter(
            item =>
              item._id !== registrationId
          )
      )


      toast(
        'Registration cancelled successfully',
        'success'
      )


    } catch (error) {

      console.error(
        'CANCEL REGISTRATION ERROR:',
        error
      )


      toast(
        error.message ||
        'Failed to cancel registration',
        'error'
      )

    }

  }


  // ==========================================
  // OPEN REVIEW FORM
  // ==========================================

  const openReview = (eventId) => {

    setReviewingId(eventId)

    setRating(0)

    setHoverRating(0)

    setComment('')

  }


  // ==========================================
  // CLOSE REVIEW FORM
  // ==========================================

  const closeReview = () => {

    setReviewingId(null)

    setRating(0)

    setHoverRating(0)

    setComment('')

  }


  // ==========================================
  // SUBMIT REVIEW
  // ==========================================

  const submitReview = async (
    eventId
  ) => {

    if (!rating) {

      toast(
        'Please select a rating',
        'error'
      )

      return

    }


    if (comment.trim().length < 5) {

      toast(
        'Review must be at least 5 characters',
        'error'
      )

      return

    }


    try {

      setReviewSubmitting(true)


      const response = await fetch(
        REVIEW_API,
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',

            Authorization:
              `Bearer ${token}`
          },

          body: JSON.stringify({

            eventId,

            rating,

            comment:
              comment.trim()

          })
        }
      )


      const data =
        await response.json()


      if (!response.ok) {

        throw new Error(
          data.message ||
          'Failed to submit review'
        )

      }


      toast(
        'Review submitted successfully ⭐',
        'success'
      )


      closeReview()


    } catch (error) {

      console.error(
        'SUBMIT REVIEW ERROR:',
        error
      )


      toast(
        error.message ||
        'Failed to submit review',
        'error'
      )

    } finally {

      setReviewSubmitting(false)

    }

  }


  // ==========================================
  // LOGIN CHECK
  // ==========================================

  if (!isAuthenticated || !token) {

    return (

      <div className="container page">

        <div className="empty">

          <h2>
            Please login first
          </h2>

          <p className="muted">
            Login to view your registered events.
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

  if (loading) {

    return (

      <div className="container page">

        <div className="empty">

          <Loader2
            size={40}
            className="spin"
          />

          <h2>
            Loading your registrations...
          </h2>

        </div>

      </div>

    )

  }


  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="container page">

      {/* ========================================
          HEADER
      ======================================== */}

      <header className="page-head">

        <div>

          <h1>
            My Registrations
          </h1>

          <p className="muted">
            Manage your registered events and
            share your experience.
          </p>

        </div>

      </header>


      {/* ========================================
          EMPTY STATE
      ======================================== */}

      {registrations.length === 0 ? (

        <div className="empty">

          <CheckCircle2
            size={45}
          />

          <h2>
            No registrations yet
          </h2>

          <p className="muted">
            You haven't registered for any
            events yet.
          </p>


          <Link
            to="/events"
            className="btn btn-primary"
          >
            Explore Events
          </Link>

        </div>

      ) : (

        /* ========================================
           REGISTRATION LIST
        ======================================== */

        <div
          style={{
            display: 'grid',
            gap: '1.5rem'
          }}
        >

          {registrations.map(
            (registration) => {

              const event =
                registration.event


              if (!event) {
                return null
              }


              const eventId =
                event._id


              const isReviewing =
                reviewingId === eventId


              return (

                <div
                  key={
                    registration._id
                  }
                  className="card"
                >

                  {/* ==================================
                      EVENT INFORMATION
                  ================================== */}

                  <div
                    style={{
                      display: 'flex',
                      gap: '1.25rem',
                      flexWrap: 'wrap'
                    }}
                  >

                    {/* EVENT IMAGE */}

                    {event.image && (

                      <img
                        src={event.image}
                        alt={event.title}
                        style={{
                          width: '180px',
                          height: '120px',
                          objectFit: 'cover',
                          borderRadius: '12px'
                        }}
                      />

                    )}


                    {/* EVENT DETAILS */}

                    <div
                      style={{
                        flex: 1,
                        minWidth: '240px'
                      }}
                    >

                      <span
                        className="badge badge-cat"
                      >
                        {event.category}
                      </span>


                      <h2
                        style={{
                          marginTop: '0.5rem'
                        }}
                      >
                        {event.title}
                      </h2>


                      <p className="muted">
                        {event.description}
                      </p>


                      <ul
                        className="meta"
                        style={{
                          marginTop: '1rem'
                        }}
                      >

                        <li>

                          <Calendar
                            size={16}
                          />

                          {new Date(
                            event.date
                          ).toLocaleDateString(
                            'en-IN',
                            {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            }
                          )}

                        </li>


                        <li>

                          <Clock
                            size={16}
                          />

                          {event.time}

                        </li>


                        <li>

                          <MapPin
                            size={16}
                          />

                          {event.location}

                        </li>

                      </ul>

                    </div>

                  </div>


                  {/* ==================================
                      ACTION BUTTONS
                  ================================== */}

                  <div
                    style={{
                      display: 'flex',
                      gap: '0.75rem',
                      flexWrap: 'wrap',
                      marginTop: '1.5rem'
                    }}
                  >

                    <Link
                      to={`/events/${eventId}`}
                      className="btn btn-ghost"
                    >
                      View Event
                    </Link>


                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() =>
                        openReview(eventId)
                      }
                    >

                      <Star
                        size={16}
                      />

                      Write a Review

                    </button>


                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() =>
                        handleCancel(
                          registration._id
                        )
                      }
                    >

                      <X
                        size={16}
                      />

                      Cancel Registration

                    </button>

                  </div>


                  {/* ==================================
                      REVIEW FORM
                  ================================== */}

                  {isReviewing && (

                    <div
                      className="card"
                      style={{
                        marginTop: '1.5rem',
                        background:
                          'var(--surface-2, rgba(127,127,127,0.06))'
                      }}
                    >

                      <div
                        style={{
                          display: 'flex',
                          justifyContent:
                            'space-between',
                          alignItems: 'center',
                          gap: '1rem'
                        }}
                      >

                        <div>

                          <h3>
                            Share your experience
                          </h3>

                          <p className="muted">
                            How was your experience
                            at this event?
                          </p>

                        </div>


                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={
                            closeReview
                          }
                        >

                          <X size={16} />

                          Close

                        </button>

                      </div>


                      {/* STAR RATING */}

                      <div
                        style={{
                          marginTop: '1.25rem'
                        }}
                      >

                        <p
                          style={{
                            marginBottom:
                              '0.5rem',
                            fontWeight: 600
                          }}
                        >
                          Your Rating
                        </p>


                        <div
                          style={{
                            display: 'flex',
                            gap: '0.35rem'
                          }}
                        >

                          {[1, 2, 3, 4, 5].map(
                            (star) => (

                              <button
                                key={star}
                                type="button"
                                aria-label={
                                  `${star} star rating`
                                }

                                onMouseEnter={() =>
                                  setHoverRating(
                                    star
                                  )
                                }

                                onMouseLeave={() =>
                                  setHoverRating(
                                    0
                                  )
                                }

                                onClick={() =>
                                  setRating(
                                    star
                                  )
                                }

                                style={{
                                  border: 'none',
                                  background:
                                    'transparent',
                                  cursor: 'pointer',
                                  padding: '2px'
                                }}
                              >

                                <Star
                                  size={28}

                                  fill={
                                    star <=
                                    (
                                      hoverRating ||
                                      rating
                                    )
                                      ? 'currentColor'
                                      : 'none'
                                  }

                                  opacity={
                                    star <=
                                    (
                                      hoverRating ||
                                      rating
                                    )
                                      ? 1
                                      : 0.35
                                  }
                                />

                              </button>

                            )
                          )}

                        </div>


                        {rating > 0 && (

                          <p
                            className="muted"
                            style={{
                              marginTop:
                                '0.4rem'
                            }}
                          >

                            {rating === 1 &&
                              'Poor'}

                            {rating === 2 &&
                              'Below average'}

                            {rating === 3 &&
                              'Good'}

                            {rating === 4 &&
                              'Very good'}

                            {rating === 5 &&
                              'Excellent'}

                          </p>

                        )}

                      </div>


                      {/* COMMENT */}

                      <div
                        className="field"
                        style={{
                          marginTop: '1rem'
                        }}
                      >

                        <label
                          htmlFor={
                            `review-${eventId}`
                          }
                        >
                          Your Review
                        </label>


                        <textarea
                          id={
                            `review-${eventId}`
                          }

                          value={comment}

                          onChange={(e) =>
                            setComment(
                              e.target.value
                            )
                          }

                          placeholder="Tell us about your experience..."
                          rows={4}

                          maxLength={500}

                          style={{
                            width: '100%',
                            resize: 'vertical'
                          }}
                        />


                        <small
                          className="muted"
                        >
                          {comment.length}/500
                        </small>

                      </div>


                      {/* SUBMIT */}

                      <div
                        style={{
                          display: 'flex',
                          justifyContent:
                            'flex-end',
                          marginTop: '1rem'
                        }}
                      >

                        <button
                          type="button"
                          className="btn btn-primary"

                          disabled={
                            reviewSubmitting
                          }

                          onClick={() =>
                            submitReview(
                              eventId
                            )
                          }
                        >

                          {reviewSubmitting ? (

                            <>
                              <Loader2
                                size={16}
                                className="spin"
                              />

                              Submitting...

                            </>

                          ) : (

                            <>
                              <Star
                                size={16}
                              />

                              Submit Review
                            </>

                          )}

                        </button>

                      </div>

                    </div>

                  )}

                </div>

              )

            }
          )}

        </div>

      )}

    </div>

  )

}
