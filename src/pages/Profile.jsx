import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  User,
  Mail,
  Shield,
  Edit3,
  Save,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft
} from 'lucide-react'

import { useApp } from '../context/AppContext.jsx'


const API_URL = 'https://event-yw9j.onrender.com/api'


export default function Profile() {

  const {
    user,
    token,
    isAuthenticated,
    toast
  } = useApp()


  // ==========================================
  // PROFILE STATE
  // ==========================================

  const [profile, setProfile] = useState(null)

  const [loading, setLoading] =
    useState(true)

  const [saving, setSaving] =
    useState(false)


  // ==========================================
  // EDIT PROFILE STATE
  // ==========================================

  const [name, setName] =
    useState('')

  const [editing, setEditing] =
    useState(false)


  // ==========================================
  // PASSWORD STATE
  // ==========================================

  const [currentPassword, setCurrentPassword] =
    useState('')

  const [newPassword, setNewPassword] =
    useState('')

  const [confirmPassword, setConfirmPassword] =
    useState('')

  const [changingPassword, setChangingPassword] =
    useState(false)


  // ==========================================
  // PASSWORD VISIBILITY
  // ==========================================

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false)

  const [showNewPassword, setShowNewPassword] =
    useState(false)

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false)


  // ==========================================
  // FETCH PROFILE
  // ==========================================

  const fetchProfile = async () => {

    try {

      setLoading(true)

      const response = await fetch(
        `${API_URL}/profile`,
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
          'Failed to load profile'
        )

      }


      setProfile(data.user)

      setName(data.user.name)


    } catch (error) {

      console.error(
        'FETCH PROFILE ERROR:',
        error
      )

      toast(
        error.message ||
        'Failed to load profile',
        'error'
      )

    } finally {

      setLoading(false)

    }

  }


  // ==========================================
  // LOAD PROFILE
  // ==========================================

  useEffect(() => {

    if (isAuthenticated && token) {

      fetchProfile()

    } else {

      setLoading(false)

    }

  }, [
    isAuthenticated,
    token
  ])


  // ==========================================
  // UPDATE PROFILE
  // ==========================================

  const handleUpdateProfile = async (e) => {

    e.preventDefault()


    if (!name.trim()) {

      toast(
        'Name is required',
        'error'
      )

      return

    }


    if (name.trim().length < 2) {

      toast(
        'Name must be at least 2 characters',
        'error'
      )

      return

    }


    try {

      setSaving(true)


      const response = await fetch(
        `${API_URL}/profile`,
        {
          method: 'PUT',

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            name: name.trim()
          })
        }
      )


      const data =
        await response.json()


      if (!response.ok) {

        throw new Error(
          data.message ||
          'Failed to update profile'
        )

      }


      setProfile(data.user)

      setName(data.user.name)

      setEditing(false)


      // Update stored user information
      localStorage.setItem(
        'es-user',
        JSON.stringify(data.user)
      )


      toast(
        'Profile updated successfully',
        'success'
      )


    } catch (error) {

      console.error(
        'UPDATE PROFILE ERROR:',
        error
      )

      toast(
        error.message ||
        'Failed to update profile',
        'error'
      )

    } finally {

      setSaving(false)

    }

  }


  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  const handleChangePassword = async (e) => {

    e.preventDefault()


    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {

      toast(
        'Please fill all password fields',
        'error'
      )

      return

    }


    if (newPassword.length < 6) {

      toast(
        'New password must be at least 6 characters',
        'error'
      )

      return

    }


    if (newPassword !== confirmPassword) {

      toast(
        'New passwords do not match',
        'error'
      )

      return

    }


    if (currentPassword === newPassword) {

      toast(
        'New password must be different from current password',
        'error'
      )

      return

    }


    try {

      setChangingPassword(true)


      const response = await fetch(
        `${API_URL}/profile/password`,
        {
          method: 'PUT',

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            currentPassword,
            newPassword
          })
        }
      )


      const data =
        await response.json()


      if (!response.ok) {

        throw new Error(
          data.message ||
          'Failed to change password'
        )

      }


      // Clear fields
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')


      toast(
        'Password changed successfully',
        'success'
      )


    } catch (error) {

      console.error(
        'CHANGE PASSWORD ERROR:',
        error
      )

      toast(
        error.message ||
        'Failed to change password',
        'error'
      )

    } finally {

      setChangingPassword(false)

    }

  }


  // ==========================================
  // NOT LOGGED IN
  // ==========================================

  if (!isAuthenticated) {

    return (

      <div className="container page">

        <div className="empty">

          <User size={48} />

          <h2>
            Login Required
          </h2>

          <p className="muted">
            Please login to view your profile.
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
            Loading profile...
          </h2>

          <p className="muted">
            Please wait while we fetch your profile.
          </p>

        </div>

      </div>

    )

  }


  // ==========================================
  // MAIN PROFILE UI
  // ==========================================

  return (

    <div className="container page">

      {/* =====================================
          PAGE HEADER
      ====================================== */}

      <div className="section-head">

        <div>

          <span className="eyebrow">
            Account
          </span>

          <h1>
            My Profile
          </h1>

          <p className="muted">
            Manage your account information and password.
          </p>

        </div>


        <Link
          to="/events"
          className="btn btn-outline"
        >
          <ArrowLeft size={16} />
          Back to Events
        </Link>

      </div>


      {/* =====================================
          PROFILE INFORMATION
      ====================================== */}

      <div className="grid-2">


        {/* PROFILE CARD */}

        <div className="card">

          <div className="card-body">

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                marginBottom: '24px'
              }}
            >

              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--primary)',
                  color: '#fff',
                  fontSize: '24px',
                  fontWeight: '700'
                }}
              >

                {(
                  profile?.name ||
                  user?.name ||
                  'U'
                )
                  .charAt(0)
                  .toUpperCase()}

              </div>


              <div>

                <h2 style={{ marginBottom: '4px' }}>
                  {profile?.name ||
                    user?.name ||
                    'User'}
                </h2>

                <p className="muted">
                  {profile?.email ||
                    user?.email}
                </p>

              </div>

            </div>


            {/* NAME */}

            <div
              style={{
                marginBottom: '20px'
              }}
            >

              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600'
                }}
              >
                <User
                  size={16}
                  style={{
                    verticalAlign: 'middle',
                    marginRight: '6px'
                  }}
                />

                Name
              </label>


              {editing ? (

                <form
                  onSubmit={
                    handleUpdateProfile
                  }
                >

                  <input
                    type="text"
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    className="input"
                    placeholder="Enter your name"
                  />


                  <div
                    style={{
                      display: 'flex',
                      gap: '10px',
                      marginTop: '12px'
                    }}
                  >

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={saving}
                    >

                      {saving ? (

                        <>
                          <Loader2
                            size={16}
                            className="spin"
                          />

                          Saving...

                        </>

                      ) : (

                        <>
                          <Save size={16} />

                          Save Changes
                        </>

                      )}

                    </button>


                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {

                        setName(
                          profile?.name ||
                          user?.name ||
                          ''
                        )

                        setEditing(false)

                      }}
                    >
                      Cancel
                    </button>

                  </div>

                </form>

              ) : (

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}
                >

                  <span>
                    {profile?.name ||
                      user?.name ||
                      'Not available'}
                  </span>


                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setEditing(true)
                    }
                  >

                    <Edit3 size={15} />

                    Edit

                  </button>

                </div>

              )}

            </div>


            {/* EMAIL */}

            <div
              style={{
                marginBottom: '20px'
              }}
            >

              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600'
                }}
              >

                <Mail
                  size={16}
                  style={{
                    verticalAlign: 'middle',
                    marginRight: '6px'
                  }}
                />

                Email

              </label>


              <div>
                {profile?.email ||
                  user?.email ||
                  'Not available'}
              </div>

              <p
                className="muted"
                style={{
                  fontSize: '13px',
                  marginTop: '6px'
                }}
              >
                Email address cannot be changed here.
              </p>

            </div>


            {/* ROLE */}

            <div>

              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600'
                }}
              >

                <Shield
                  size={16}
                  style={{
                    verticalAlign: 'middle',
                    marginRight: '6px'
                  }}
                />

                Account Role

              </label>


              <span className="badge badge-cat">

                {(
                  profile?.role ||
                  user?.role ||
                  'user'
                ).toUpperCase()}

              </span>

            </div>

          </div>

        </div>


        {/* ===================================
            CHANGE PASSWORD CARD
        ==================================== */}

        <div className="card">

          <div className="card-body">

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '20px'
              }}
            >

              <Lock size={22} />

              <h2>
                Change Password
              </h2>

            </div>


            <form
              onSubmit={
                handleChangePassword
              }
            >

              {/* CURRENT PASSWORD */}

              <div
                style={{
                  marginBottom: '16px'
                }}
              >

                <label
                  style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '600'
                  }}
                >
                  Current Password
                </label>


                <div
                  style={{
                    position: 'relative'
                  }}
                >

                  <input
                    type={
                      showCurrentPassword
                        ? 'text'
                        : 'password'
                    }
                    value={currentPassword}
                    onChange={(e) =>
                      setCurrentPassword(
                        e.target.value
                      )
                    }
                    className="input"
                    placeholder="Enter current password"
                    style={{
                      paddingRight: '45px'
                    }}
                  />


                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword(
                        (value) => !value
                      )
                    }
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer'
                    }}
                    aria-label={
                      showCurrentPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >

                    {showCurrentPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}

                  </button>

                </div>

              </div>


              {/* NEW PASSWORD */}

              <div
                style={{
                  marginBottom: '16px'
                }}
              >

                <label
                  style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '600'
                  }}
                >
                  New Password
                </label>


                <div
                  style={{
                    position: 'relative'
                  }}
                >

                  <input
                    type={
                      showNewPassword
                        ? 'text'
                        : 'password'
                    }
                    value={newPassword}
                    onChange={(e) =>
                      setNewPassword(
                        e.target.value
                      )
                    }
                    className="input"
                    placeholder="Enter new password"
                    style={{
                      paddingRight: '45px'
                    }}
                  />


                  <button
                    type="button"
                    onClick={() =>
                      setShowNewPassword(
                        (value) => !value
                      )
                    }
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer'
                    }}
                    aria-label={
                      showNewPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >

                    {showNewPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}

                  </button>

                </div>

              </div>


              {/* CONFIRM PASSWORD */}

              <div
                style={{
                  marginBottom: '20px'
                }}
              >

                <label
                  style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '600'
                  }}
                >
                  Confirm New Password
                </label>


                <div
                  style={{
                    position: 'relative'
                  }}
                >

                  <input
                    type={
                      showConfirmPassword
                        ? 'text'
                        : 'password'
                    }
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(
                        e.target.value
                      )
                    }
                    className="input"
                    placeholder="Confirm new password"
                    style={{
                      paddingRight: '45px'
                    }}
                  />


                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(
                        (value) => !value
                      )
                    }
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer'
                    }}
                    aria-label={
                      showConfirmPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >

                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}

                  </button>

                </div>

              </div>


              {/* SUBMIT */}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={changingPassword}
              >

                {changingPassword ? (

                  <>
                    <Loader2
                      size={16}
                      className="spin"
                    />

                    Changing Password...

                  </>

                ) : (

                  <>
                    <Lock size={16} />

                    Change Password
                  </>

                )}

              </button>

            </form>

          </div>

        </div>

      </div>

    </div>

  )
}
