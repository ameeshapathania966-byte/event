import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

import { useApp } from '../context/AppContext.jsx'
import {
  validate,
  required,
  email
} from '../utils/validators.js'

const API_URL = 'https://event-yw9j.onrender.com/api'

export default function AuthForm({ mode }) {
  const isLogin = mode === 'login'

  const { toast, login } = useApp()

  const [v, setV] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    remember: false,
    terms: false
  })

  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  // ==================== INPUT HANDLER ====================

  const set = (key) => (e) => {
    setV((state) => ({
      ...state,
      [key]:
        e.target.type === 'checkbox'
          ? e.target.checked
          : e.target.value
    }))
  }

  // ==================== SUBMIT ====================

  const submit = async (e) => {
    e.preventDefault()

    // ==================== VALIDATION ====================

    const rules = {
      email,
      password: (password) =>
        password.length < 6
          ? 'Password must be at least 6 characters'
          : ''
    }

    // Registration validation
    if (!isLogin) {
      Object.assign(rules, {
        name: required('Name'),

        confirm: (confirmPassword, all) =>
          confirmPassword !== all.password
            ? 'Passwords do not match'
            : '',

        terms: (accepted) =>
          accepted
            ? ''
            : 'You must accept the terms'
      })
    }

    const validationErrors = validate(v, rules)

    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      toast(
        'Please fix the errors',
        'error'
      )
      return
    }

    // ==================== API ====================

    try {
      setLoading(true)

      const endpoint = isLogin
        ? `${API_URL}/auth/login`
        : `${API_URL}/auth/register`

      const body = isLogin
        ? {
            email: v.email.trim(),
            password: v.password
          }
        : {
            name: v.name.trim(),
            email: v.email.trim(),
            password: v.password,
            confirm: v.confirm
          }

      const response = await fetch(endpoint, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify(body)
      })

      const data = await response.json()

      // ==================== ERROR ====================

      if (!response.ok) {
        throw new Error(
          data.message ||
          'Something went wrong'
        )
      }

      // ==================== RESPONSE CHECK ====================

      if (!data.token || !data.user) {
        throw new Error(
          'Invalid response from server'
        )
      }

      // ==================== SAVE AUTH ====================

      login(
        data.user,
        data.token
      )

      // ==================== SUCCESS ====================

      toast(
        isLogin
          ? 'Login successful!'
          : 'Account created successfully!',
        'success'
      )

      /*
        Full page reload.

        AppContext will read:
        es-user
        es-token

        from localStorage and Navbar
        will immediately show Logout.
      */

      window.location.href = '/'

    } catch (error) {

      console.error(
        'AUTH ERROR:',
        error
      )

      toast(
        error.message ||
        'Unable to connect to server',
        'error'
      )

    } finally {
      setLoading(false)
    }
  }

  // ==================== FORM FIELD ====================

  const Field = ({
    name,
    label,
    type = 'text'
  }) => (
    <div
      className={`field ${
        errors[name]
          ? 'has-error'
          : ''
      }`}
    >

      <label htmlFor={`a-${name}`}>
        {label}
      </label>

      <input
        id={`a-${name}`}
        type={type}
        value={v[name]}
        onChange={set(name)}
        aria-invalid={!!errors[name]}
      />

      {errors[name] && (
        <small className="error">
          {errors[name]}
        </small>
      )}

    </div>
  )

  // ==================== UI ====================

  return (
    <div className="auth container">

      <form
        className="card auth-card"
        onSubmit={submit}
        noValidate
      >

        {/* Logo */}

        <span className="logo-mark big">
          <Sparkles size={22} />
        </span>

        {/* Heading */}

        <h1>
          {isLogin
            ? 'Welcome back'
            : 'Create your account'}
        </h1>

        <p className="muted">
          {isLogin
            ? 'Log in to manage your events.'
            : 'Join EventSphere in seconds.'}
        </p>

        {/* Name */}

        {!isLogin &&
          Field({
            name: 'name',
            label: 'Name'
          })}

        {/* Email */}

        {Field({
          name: 'email',
          label: 'Email',
          type: 'email'
        })}

        {/* Password */}

        {Field({
          name: 'password',
          label: 'Password',
          type: 'password'
        })}

        {/* Confirm Password */}

        {!isLogin &&
          Field({
            name: 'confirm',
            label: 'Confirm Password',
            type: 'password'
          })}

        {/* Login options */}

        {isLogin ? (

          <div className="row-between">

            <label className="check">

              <input
                type="checkbox"
                checked={v.remember}
                onChange={set('remember')}
              />

              Remember me

            </label>

            <a
              href="#!"
              onClick={(e) => {
                e.preventDefault()

                toast(
                  'Password reset is not available yet',
                  'info'
                )
              }}
            >
              Forgot password?
            </a>

          </div>

        ) : (

          <div
            className={`field ${
              errors.terms
                ? 'has-error'
                : ''
            }`}
          >

            <label className="check">

              <input
                type="checkbox"
                checked={v.terms}
                onChange={set('terms')}
              />

              I agree to the Terms & Privacy Policy

            </label>

            {errors.terms && (
              <small className="error">
                {errors.terms}
              </small>
            )}

          </div>

        )}

        {/* Submit button */}

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={loading}
        >

          {loading
            ? 'Please wait...'
            : isLogin
              ? 'Login'
              : 'Create account'}

        </button>

        {/* Switch Login/Register */}

        <p className="muted center">

          {isLogin ? (

            <>
              New here?{' '}

              <Link to="/register">
                Create an account
              </Link>
            </>

          ) : (

            <>
              Already registered?{' '}

              <Link to="/login">
                Login
              </Link>
            </>

          )}

        </p>

      </form>

    </div>
  )
}
