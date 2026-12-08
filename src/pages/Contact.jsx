import { useState } from 'react'
import {
  MapPin,
  Mail,
  Phone,
  Twitter,
  Instagram,
  Linkedin,
  Loader2,
} from 'lucide-react'

import { useApp } from '../context/AppContext.jsx'
import { validate, required, email } from '../utils/validators.js'

const API_URL = 'https://event-yw9j.onrender.com/api/contact'

const CONTACT_INFO = {
  address: 'Your College / Project Address',
  email: 'your-email@example.com',
  phone: '+91 XXXXXXXXXX',
  twitter: '',
  instagram: '',
  linkedin: '',
}

export default function Contact() {
  const { toast } = useApp()

  const empty = {
    name: '',
    email: '',
    subject: '',
    message: '',
  }

  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }))
  }

  const submit = async (e) => {
    e.preventDefault()

    const validationErrors = validate(form, {
      name: required('Name'),
      email,
      subject: required('Subject'),
      message: (value) =>
        value.trim().length < 10
          ? 'Message must be at least 10 characters'
          : '',
    })

    setErrors(validationErrors)

    if (Object.values(validationErrors).some(Boolean)) {
      toast('Please complete the form correctly', 'error')
      return
    }

    try {
      setSending(true)

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to send your message'
        )
      }

      setForm(empty)
      setErrors({})
      toast(result.message || 'Message sent successfully!')
    } catch (error) {
      console.error('Contact form error:', error)

      toast(
        error instanceof TypeError
          ? 'Backend connection failed. Check your server.'
          : error.message || 'Something went wrong',
        'error'
      )
    } finally {
      setSending(false)
    }
  }

  const fields = [
    {
      name: 'name',
      label: 'Full Name',
      type: 'text',
      placeholder: 'Enter your full name',
    },
    {
      name: 'email',
      label: 'Email Address',
      type: 'email',
      placeholder: 'Enter your email address',
    },
    {
      name: 'subject',
      label: 'Subject',
      type: 'text',
      placeholder: 'Enter subject',
    },
    {
      name: 'message',
      label: 'Message',
      type: 'textarea',
      placeholder: 'Write your message here...',
    },
  ]

  const socialLinks = [
    {
      icon: Twitter,
      url: CONTACT_INFO.twitter,
      label: 'Twitter',
    },
    {
      icon: Instagram,
      url: CONTACT_INFO.instagram,
      label: 'Instagram',
    },
    {
      icon: Linkedin,
      url: CONTACT_INFO.linkedin,
      label: 'LinkedIn',
    },
  ]

  return (
    <main className="container page contact-page">
      <header className="page-head">
        <h1>Get in Touch</h1>
        <p className="muted">
          Questions, feedback or partnership ideas?
          We would love to hear from you.
        </p>
      </header>

      <div className="contact-grid">
        <section className="contact-info">

          <div className="card info-row">
            <MapPin size={22} />
            <div>
              <strong>Address</strong>
              <p className="muted">{CONTACT_INFO.address}</p>
            </div>
          </div>

          <div className="card info-row">
            <Mail size={22} />
            <div>
              <strong>Email</strong>
              <p className="muted">
                <a href={`mailto:${CONTACT_INFO.email}`}>
                  {CONTACT_INFO.email}
                </a>
              </p>
            </div>
          </div>

          <div className="card info-row">
            <Phone size={22} />
            <div>
              <strong>Phone</strong>
              <p className="muted">
                <a
                  href={`tel:${CONTACT_INFO.phone.replace(/[^+\d]/g, '')}`}
                >
                  {CONTACT_INFO.phone}
                </a>
              </p>
            </div>
          </div>

          <div className="socials">
            {socialLinks
              .filter((item) => item.url.trim() !== '')
              .map(({ icon: Icon, url, label }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-btn"
                  aria-label={label}
                  title={label}
                >
                  <Icon size={17} />
                </a>
              ))}
          </div>

          <div
            className="map-visual"
            role="img"
            aria-label="EventSphere contact location"
          >
            <span className="pin">
              <MapPin size={24} />
            </span>
          </div>

        </section>

        <form
          className="card contact-form"
          onSubmit={submit}
          noValidate
        >
          <h2>Send Us a Message</h2>

          <p className="muted">
            Fill in the details below to contact our team.
          </p>

          {fields.map((field) => (
            <div
              className={`field ${
                errors[field.name] ? 'has-error' : ''
              }`}
              key={field.name}
            >
              <label htmlFor={`contact-${field.name}`}>
                {field.label}
              </label>

              {field.type === 'textarea' ? (
                <textarea
                  id={`contact-${field.name}`}
                  name={field.name}
                  rows={5}
                  placeholder={field.placeholder}
                  value={form[field.name]}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors[field.name])}
                  required
                />
              ) : (
                <input
                  id={`contact-${field.name}`}
                  name={field.name}
                  type={field.type}
                  placeholder={field.placeholder}
                  value={form[field.name]}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors[field.name])}
                  required
                />
              )}

              {errors[field.name] && (
                <small className="error">
                  {errors[field.name]}
                </small>
              )}
            </div>
          ))}

          <button
            className="btn btn-primary btn-block"
            type="submit"
            disabled={sending}
          >
            {sending ? (
              <>
                <Loader2 className="spin" size={17} />
                Sending...
              </>
            ) : (
              'Send Message'
            )}
          </button>

          <p className="muted contact-note">
            Thank you for contacting EventSphere.
          </p>
        </form>
      </div>
    </main>
  )
}
