import {
  useState,
  useMemo,
  useCallback,
  useEffect
} from 'react'

import {
  ChevronLeft,
  ChevronRight,
  X,
  Loader2
} from 'lucide-react'

import CategoryFilter from '../components/CategoryFilter/CategoryFilter.jsx'

const API_URL = 'https://event-yw9j.onrender.com/api/events'

const ratios = [280, 360, 240, 320]

export default function Gallery() {
  const [category, setCategory] = useState('All')
  const [index, setIndex] = useState(null)

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ===============================
  // FETCH EVENTS FROM MONGODB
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

        setEvents(data.events || [])
      } catch (error) {
        console.error(
          'GALLERY EVENTS ERROR:',
          error
        )

        setError(
          error.message ||
          'Failed to load gallery'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  // ===============================
  // CREATE PHOTO LIST
  // ===============================
  const photos = useMemo(() => {
    return events
      .filter(
        (event) =>
          category === 'All' ||
          event.category === category
      )
      .flatMap((event) =>
        (event.gallery || [])
          .slice(0, 2)
          .map((src, i) => ({
            src,
            title: event.title,
            category: event.category,
            key: `${event._id}-${i}`
          }))
      )
  }, [events, category])

  // ===============================
  // CLOSE LIGHTBOX
  // ===============================
  const close = useCallback(() => {
    setIndex(null)
  }, [])

  // ===============================
  // NEXT / PREVIOUS IMAGE
  // ===============================
  const step = useCallback(
    (direction) => {
      setIndex((currentIndex) => {
        if (!photos.length) {
          return null
        }

        const current =
          currentIndex === null
            ? 0
            : currentIndex

        return (
          (current +
            direction +
            photos.length) %
          photos.length
        )
      })
    },
    [photos.length]
  )

  // ===============================
  // KEYBOARD CONTROLS
  // ===============================
  useEffect(() => {
    if (index === null) return

    const onKey = (event) => {
      if (event.key === 'Escape') {
        close()
      }

      if (event.key === 'ArrowRight') {
        step(1)
      }

      if (event.key === 'ArrowLeft') {
        step(-1)
      }
    }

    document.addEventListener(
      'keydown',
      onKey
    )

    return () => {
      document.removeEventListener(
        'keydown',
        onKey
      )
    }
  }, [index, close, step])

  return (
    <div className="container page">

      {/* ===============================
          PAGE HEADER
      =============================== */}
      <header className="page-head">
        <h1>Gallery</h1>

        <p className="muted">
          Moments captured at EventSphere events.
        </p>
      </header>

      {/* ===============================
          CATEGORY FILTER
      =============================== */}
      <CategoryFilter
        active={category}
        onChange={(selectedCategory) => {
          setCategory(selectedCategory)
          setIndex(null)
        }}
      />

      {/* ===============================
          LOADING
      =============================== */}
      {loading && (
        <div className="empty">
          <Loader2
            className="spin"
            size={36}
          />

          <h2>
            Loading gallery...
          </h2>

          <p className="muted">
            Please wait while we load the images.
          </p>
        </div>
      )}

      {/* ===============================
          ERROR
      =============================== */}
      {!loading && error && (
        <div className="empty">
          <h2>
            Unable to load gallery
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

      {/* ===============================
          GALLERY
      =============================== */}
      {!loading &&
        !error &&
        photos.length > 0 && (
          <div className="masonry">

            {photos.map((photo, i) => (
              <button
                key={photo.key}
                className="masonry-item"
                onClick={() =>
                  setIndex(i)
                }
                aria-label={`Open ${photo.title}`}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  style={{
                    aspectRatio: `800 / ${
                      ratios[i % 4] * 1.6
                    }`
                  }}
                  loading="lazy"
                />

                <span className="masonry-cap">
                  {photo.title}
                </span>
              </button>
            ))}

          </div>
        )}

      {/* ===============================
          EMPTY GALLERY
      =============================== */}
      {!loading &&
        !error &&
        photos.length === 0 && (
          <div className="empty">
            <h2>
              No gallery images found
            </h2>

            <p className="muted">
              There are no images available
              for this category yet.
            </p>
          </div>
        )}

      {/* ===============================
          LIGHTBOX
      =============================== */}
      {index !== null &&
        photos[index] && (
          <div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Image viewer"
            onClick={close}
          >

            {/* CLOSE */}
            <button
              className="icon-btn lb-close"
              onClick={close}
              aria-label="Close"
            >
              <X size={20} />
            </button>

            {/* PREVIOUS */}
            <button
              className="icon-btn lb-nav lb-prev"
              onClick={(event) => {
                event.stopPropagation()
                step(-1)
              }}
              aria-label="Previous"
            >
              <ChevronLeft size={24} />
            </button>

            {/* IMAGE */}
            <figure
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              <img
                src={photos[index].src}
                alt={photos[index].title}
              />

              <figcaption>
                {photos[index].title}
                {' · '}
                {index + 1}/{photos.length}
              </figcaption>
            </figure>

            {/* NEXT */}
            <button
              className="icon-btn lb-nav lb-next"
              onClick={(event) => {
                event.stopPropagation()
                step(1)
              }}
              aria-label="Next"
            >
              <ChevronRight size={24} />
            </button>

          </div>
        )}
    </div>
  )
}
