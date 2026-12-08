import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  CalendarDays, Image, Users, UserPlus, PlusCircle, Pencil, Trash2, X, Save,
  Search, MapPin, Clock, IndianRupee, ShieldCheck, RefreshCw, Upload, Loader2
} from 'lucide-react'

import { useApp } from '../context/AppContext.jsx'

const API_URL = 'https://event-yw9j.onrender.com/api'

const emptyForm = {
  title: '', description: '', category: '', date: '', time: '', location: '',
  image: '', price: 0, capacity: 100, organizer: 'EventSphere', status: 'upcoming',
  highlights: [], speakers: [], schedule: [], gallery: []
}

// ---------- STYLES (single-file: CSS is embedded here) ----------
const styles = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* =========================================================
   EventSphere Admin Dashboard — premium theme (scoped to .ad)
   ========================================================= */

.ad {
  --ad-bg: #0c0e1d;
  --ad-surface: #14172b;
  --ad-surface-2: #1b1f38;
  --ad-line: rgba(255, 255, 255, 0.08);
  --ad-text: #eef0fb;
  --ad-muted: #9aa0c3;
  --ad-accent: #7c7bff;
  --ad-accent-2: #a78bfa;
  --ad-gold: #e2c27d;
  --ad-danger: #ff6b81;
  --ad-success: #3ddc97;
  --ad-warn: #ffb454;
  --ad-radius: 18px;

  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: var(--ad-text);
  background:
    radial-gradient(900px 400px at 85% -10%, rgba(124, 123, 255, 0.16), transparent 60%),
    radial-gradient(700px 360px at -5% 10%, rgba(226, 194, 125, 0.08), transparent 60%),
    var(--ad-bg);
  min-height: 100vh;
  padding: 2.5rem 1.5rem 4rem;
  box-sizing: border-box;
}

.ad *, .ad *::before, .ad *::after { box-sizing: border-box; }
.ad h1, .ad h2, .ad h3, .ad p { margin: 0; }
.ad-wrap { max-width: 1240px; margin: 0 auto; }
.ad-muted { color: var(--ad-muted); font-size: 0.9rem; }

/* ---------- Header ---------- */
.ad-head {
  display: flex; justify-content: space-between; align-items: center;
  gap: 1rem; flex-wrap: wrap; margin-bottom: 2rem;
}
.ad-head h1 { font-size: clamp(1.7rem, 3vw, 2.3rem); font-weight: 800; letter-spacing: -0.03em; }
.ad-head p { margin-top: 0.35rem; }
.ad-admin-chip {
  display: inline-flex; align-items: center; gap: 0.5rem;
  padding: 0.4rem 0.8rem; border-radius: 999px; font-size: 0.8rem; font-weight: 600;
  color: var(--ad-gold); border: 1px solid rgba(226, 194, 125, 0.35);
  background: rgba(226, 194, 125, 0.08); margin-bottom: 0.75rem;
}

/* ---------- Buttons ---------- */
.ad-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
  padding: 0.7rem 1.15rem; border-radius: 12px; border: 1px solid var(--ad-line);
  background: var(--ad-surface-2); color: var(--ad-text);
  font: inherit; font-size: 0.9rem; font-weight: 600; cursor: pointer;
  transition: background 0.2s, border-color 0.2s, transform 0.15s;
}
.ad-btn:hover:not(:disabled) { background: #232847; border-color: rgba(255, 255, 255, 0.18); }
.ad-btn:active:not(:disabled) { transform: translateY(1px); }
.ad-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.ad-btn:focus-visible, .ad-input:focus-visible, .ad-stat:focus-visible {
  outline: 2px solid var(--ad-accent); outline-offset: 2px;
}
.ad-btn-primary {
  border: none; color: #fff;
  background: linear-gradient(135deg, var(--ad-accent), var(--ad-accent-2));
  box-shadow: 0 8px 24px -8px rgba(124, 123, 255, 0.7);
}
.ad-btn-primary:hover:not(:disabled) { background: linear-gradient(135deg, #8b8aff, #b49bff); }
.ad-btn-sm { padding: 0.45rem 0.8rem; font-size: 0.82rem; border-radius: 10px; }
.ad-btn-danger { color: var(--ad-danger); }
.ad-btn-danger:hover:not(:disabled) { background: rgba(255, 107, 129, 0.12); border-color: rgba(255, 107, 129, 0.4); }
.ad-btn-icon { padding: 0.55rem; }

/* ---------- Stats ---------- */
.ad-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
.ad-stat {
  display: flex; align-items: center; gap: 1rem; text-align: left; font: inherit; color: inherit;
  padding: 1.25rem; border-radius: var(--ad-radius); cursor: pointer;
  background: linear-gradient(160deg, var(--ad-surface-2), var(--ad-surface));
  border: 1px solid var(--ad-line);
  transition: border-color 0.2s, transform 0.2s;
}
.ad-stat:hover { border-color: rgba(124, 123, 255, 0.5); transform: translateY(-2px); }
.ad-stat-icon {
  width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; flex-shrink: 0;
  color: #fff; background: linear-gradient(135deg, var(--ad-accent), var(--ad-accent-2));
}
.ad-stat:nth-child(2) .ad-stat-icon { background: linear-gradient(135deg, #f59e0b, var(--ad-gold)); color: #2a1d00; }
.ad-stat:nth-child(3) .ad-stat-icon { background: linear-gradient(135deg, #14b8a6, #3ddc97); color: #04261b; }
.ad-stat:nth-child(4) .ad-stat-icon { background: linear-gradient(135deg, #ec4899, #ff8aa8); }
.ad-stat h2 { font-size: 1.9rem; font-weight: 800; letter-spacing: -0.03em; line-height: 1.1; }

/* ---------- Section panels ---------- */
.ad-panel {
  margin-top: 1.75rem; padding: 1.75rem; border-radius: 22px;
  background: var(--ad-surface); border: 1px solid var(--ad-line);
  box-shadow: 0 30px 60px -40px rgba(0, 0, 0, 0.8);
  scroll-margin-top: 1.5rem;
}
.ad-panel-head {
  display: flex; justify-content: space-between; align-items: center;
  gap: 1rem; flex-wrap: wrap; margin-bottom: 1.5rem;
}
.ad-panel-head h2 { font-size: 1.25rem; font-weight: 700; letter-spacing: -0.02em; }
.ad-panel-head p { margin-top: 0.25rem; }
.ad-tools { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }

/* ---------- Inputs ---------- */
.ad-search { position: relative; display: flex; align-items: center; }
.ad-search svg { position: absolute; left: 0.85rem; color: var(--ad-muted); pointer-events: none; }
.ad-search .ad-input { padding-left: 2.5rem; min-width: 240px; }
.ad-input {
  width: 100%; padding: 0.7rem 0.95rem; border-radius: 12px; font: inherit; font-size: 0.92rem;
  color: var(--ad-text); background: var(--ad-bg); border: 1px solid var(--ad-line);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.ad-input::placeholder { color: #666c92; }
.ad-input:focus { outline: none; border-color: var(--ad-accent); box-shadow: 0 0 0 3px rgba(124, 123, 255, 0.2); }
.ad-input:disabled { opacity: 0.55; cursor: not-allowed; }
select.ad-input { appearance: none; cursor: pointer; padding-right: 2rem; min-width: 110px; }
.ad-label { display: block; margin-bottom: 0.45rem; font-size: 0.85rem; font-weight: 600; color: #c9cdea; }

/* ---------- Event rows ---------- */
.ad-list { display: grid; gap: 0.85rem; }
.ad-event {
  display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap;
  padding: 0.9rem; border-radius: 16px; background: var(--ad-surface-2); border: 1px solid var(--ad-line);
  transition: border-color 0.2s;
}
.ad-event:hover { border-color: rgba(124, 123, 255, 0.4); }
.ad-event-main { display: flex; align-items: center; gap: 1rem; min-width: 0; }
.ad-thumb {
  width: 96px; height: 72px; border-radius: 12px; object-fit: cover; flex-shrink: 0;
  display: grid; place-items: center; background: var(--ad-bg); color: var(--ad-muted);
}
.ad-event h3 { font-size: 1.02rem; font-weight: 700; margin-bottom: 0.3rem; }
.ad-meta { display: flex; flex-wrap: wrap; gap: 0.35rem 1rem; color: var(--ad-muted); font-size: 0.84rem; }
.ad-meta span { display: inline-flex; align-items: center; gap: 0.35rem; }
.ad-event-side { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }
.ad-price {
  display: inline-flex; align-items: center; gap: 0.2rem; padding: 0.35rem 0.75rem; border-radius: 999px;
  font-weight: 700; font-size: 0.88rem; color: var(--ad-gold);
  background: rgba(226, 194, 125, 0.1); border: 1px solid rgba(226, 194, 125, 0.25);
}

/* ---------- Gallery ---------- */
.ad-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
.ad-gcard { border-radius: 16px; overflow: hidden; background: var(--ad-surface-2); border: 1px solid var(--ad-line); }
.ad-gcard img { width: 100%; height: 160px; object-fit: cover; display: block; transition: transform 0.4s; }
.ad-gcard:hover img { transform: scale(1.04); }
.ad-gcard-img { overflow: hidden; }
.ad-gcard-body { padding: 0.85rem 1rem; }
.ad-gcard-body strong { display: block; font-size: 0.92rem; margin-bottom: 0.15rem; }

/* ---------- Tables ---------- */
.ad-table-wrap { overflow-x: auto; border: 1px solid var(--ad-line); border-radius: 16px; }
.ad-table { width: 100%; border-collapse: collapse; min-width: 680px; }
.ad-table th {
  text-align: left; padding: 0.9rem 1rem; font-size: 0.8rem; font-weight: 600;
  color: var(--ad-muted); background: var(--ad-surface-2); border-bottom: 1px solid var(--ad-line);
}
.ad-table td { padding: 0.95rem 1rem; border-bottom: 1px solid var(--ad-line); font-size: 0.9rem; vertical-align: middle; }
.ad-table tbody tr:last-child td { border-bottom: none; }
.ad-table tbody tr:hover { background: rgba(255, 255, 255, 0.025); }
.ad-table td p { margin-top: 0.2rem; color: var(--ad-muted); font-size: 0.8rem; }
.ad-user { display: flex; align-items: center; gap: 0.75rem; }
.ad-avatar {
  width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; flex-shrink: 0;
  font-weight: 700; color: #fff; background: linear-gradient(135deg, var(--ad-accent), var(--ad-accent-2));
}
.ad-badge {
  display: inline-flex; align-items: center; padding: 0.3rem 0.7rem; border-radius: 999px;
  font-size: 0.78rem; font-weight: 700; text-transform: capitalize;
  color: var(--ad-success); background: rgba(61, 220, 151, 0.12);
}
.ad-badge.cancelled, .ad-badge.rejected { color: var(--ad-danger); background: rgba(255, 107, 129, 0.12); }
.ad-badge.pending { color: var(--ad-warn); background: rgba(255, 180, 84, 0.12); }

/* ---------- Empty state ---------- */
.ad-empty { text-align: center; padding: 2.5rem 1rem; border: 1px dashed var(--ad-line); border-radius: 16px; color: var(--ad-muted); }
.ad-empty svg { margin-bottom: 0.75rem; opacity: 0.7; }
.ad-empty h3 { color: var(--ad-text); margin-bottom: 0.4rem; }

/* ---------- Forms / Modal ---------- */
.ad-modal-backdrop {
  position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center;
  padding: 1rem; background: rgba(4, 5, 14, 0.8); backdrop-filter: blur(12px);
}
.ad-modal {
  width: min(100%, 820px); max-height: 92vh; overflow-y: auto; border-radius: 24px;
  background: var(--ad-surface); border: 1px solid var(--ad-line);
  box-shadow: 0 30px 100px rgba(0, 0, 0, 0.55);
}
.ad-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; padding: 1.5rem 1.75rem; border-bottom: 1px solid var(--ad-line); }
.ad-modal-body { padding: 1.5rem 1.75rem; }
.ad-modal-head h2 { font-size: 1.3rem; font-weight: 800; }
.ad-modal-head p { margin-top: 0.35rem; }
.ad-field { margin-bottom: 1.25rem; }
.ad-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
.ad-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
.ad-preview { display: block; width: 100%; max-height: 250px; object-fit: cover; border-radius: 14px; margin-top: 0.75rem; border: 1px solid var(--ad-line); }
.ad-dropzone { display: grid; place-items: center; gap: 0.4rem; padding: 2rem; border: 1px dashed rgba(154, 160, 195, 0.35); border-radius: 16px; color: var(--ad-muted); text-align: center; }
.ad-details { margin-top: 0.75rem; }
.ad-details summary { cursor: pointer; color: var(--ad-muted); font-size: 0.85rem; margin-bottom: 0.65rem; }
.ad-mgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 0.75rem; }
.ad-mitem { position: relative; overflow: hidden; border-radius: 12px; border: 1px solid var(--ad-line); background: var(--ad-surface-2); }
.ad-mitem img { display: block; width: 100%; height: 120px; object-fit: cover; }
.ad-remove { position: absolute; top: 0.4rem; right: 0.4rem; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; border: none; background: rgba(12, 14, 29, 0.85); color: #fff; cursor: pointer; }
.ad-tag { display: block; padding: 0.4rem 0.6rem; color: var(--ad-muted); font-size: 0.75rem; }
.ad-actions { display: flex; justify-content: flex-end; gap: 0.75rem; padding-top: 1rem; border-top: 1px solid var(--ad-line); }
.ad-spin { animation: ad-spin 1s linear infinite; }
@keyframes ad-spin { to { transform: rotate(360deg); } }

/* ---------- Responsive ---------- */
@media (max-width: 760px) {
  .ad { padding: 1.25rem 0.85rem 3rem; }
  .ad-panel { padding: 1rem; }
  .ad-grid-2, .ad-grid-3 { grid-template-columns: 1fr; }
  .ad-modal-head, .ad-modal-body { padding: 1.1rem; }
  .ad-search, .ad-search .ad-input { width: 100%; min-width: 0; }
  .ad-event-main { align-items: flex-start; }
  .ad-thumb { width: 78px; height: 65px; }
}
`

const fadeImg = (event) => {
  event.currentTarget.style.opacity = '0.25'
}
const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : '—')

export default function AdminDashboard() {
  const { user, isAuthenticated, token, toast } = useApp()

  // ---------- STATES ----------
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [registrations, setRegistrations] = useState([])
  const [registrationsLoading, setRegistrationsLoading] = useState(false)
  const [registrationSearch, setRegistrationSearch] = useState('')

  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [userSearch, setUserSearch] = useState('')

  const [form, setForm] = useState({ ...emptyForm })
  const [mainImageUploading, setMainImageUploading] = useState(false)
  const [galleryUploading, setGalleryUploading] = useState(false)

  const authHeaders = { Authorization: `Bearer ${token}` }
  const myId = user?.id || user?._id

  // ---------- FETCH ----------
  const fetchEvents = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/events`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Failed to load events')
      setEvents(data.events || [])
    } catch (error) {
      console.error('FETCH EVENTS ERROR:', error)
      toast(error.message || 'Failed to load events', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      setUsersLoading(true)
      const response = await fetch(`${API_URL}/admin/users`, {
        headers: authHeaders
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Failed to load users')
      setUsers(data.users || [])
    } catch (error) {
      console.error('FETCH USERS ERROR:', error)
      toast(error.message || 'Failed to load users', 'error')
    } finally {
      setUsersLoading(false)
    }
  }

  const fetchRegistrations = async () => {
    try {
      setRegistrationsLoading(true)
      const response = await fetch(`${API_URL}/admin/registrations`, {
        headers: authHeaders
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to load registrations')
      }
      setRegistrations(data.registrations || [])
    } catch (error) {
      console.error('FETCH REGISTRATIONS ERROR:', error)
      toast(error.message || 'Failed to load registrations', 'error')
    } finally {
      setRegistrationsLoading(false)
    }
  }

  // ---------- USER ACTIONS ----------
  const handleUserRoleChange = async (userId, role) => {
    try {
      const response = await fetch(`${API_URL}/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify({ role })
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update user role')
      }

      setUsers((prev) =>
        prev.map((item) =>
          item._id === userId ? { ...item, role } : item
        )
      )
      toast('User role updated successfully', 'success')
    } catch (error) {
      console.error('UPDATE USER ROLE ERROR:', error)
      toast(error.message || 'Failed to update user role', 'error')
    }
  }

  const handleUserDelete = async (userId, userName) => {
    if (userId === user?.id || userId === user?._id) {
      toast('You cannot delete your own admin account.', 'error')
      return
    }

    if (!window.confirm(`Are you sure you want to delete ${userName}?`)) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: authHeaders
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete user')
      }

      setUsers((prev) => prev.filter((item) => item._id !== userId))
      toast('User deleted successfully', 'success')
    } catch (error) {
      console.error('DELETE USER ERROR:', error)
      toast(error.message || 'Failed to delete user', 'error')
    }
  }

  const handleRegistrationDelete = async (registrationId) => {
    if (!window.confirm('Are you sure you want to delete this registration?')) {
      return
    }

    try {
      const response = await fetch(
        `${API_URL}/admin/registrations/${registrationId}`,
        {
          method: 'DELETE',
          headers: authHeaders
        }
      )

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete registration')
      }

      setRegistrations((prev) =>
        prev.filter((item) => item._id !== registrationId)
      )
      toast('Registration deleted successfully', 'success')
    } catch (error) {
      console.error('DELETE REGISTRATION ERROR:', error)
      toast(error.message || 'Failed to delete registration', 'error')
    }
  }

  // ---------- LOAD DATA ----------
  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      fetchEvents()
      fetchUsers()
      fetchRegistrations()
    }
  }, [isAuthenticated, user?.role, token])

  // ---------- SEARCH FILTERS ----------
  const filteredEvents = useMemo(() => {
    const value = search.trim().toLowerCase()
    if (!value) return events

    return events.filter(
      (event) =>
        event.title?.toLowerCase().includes(value) ||
        event.category?.toLowerCase().includes(value) ||
        event.location?.toLowerCase().includes(value)
    )
  }, [events, search])

  const filteredUsers = useMemo(() => {
    const value = userSearch.trim().toLowerCase()
    if (!value) return users

    return users.filter(
      (item) =>
        item.name?.toLowerCase().includes(value) ||
        item.email?.toLowerCase().includes(value) ||
        item.role?.toLowerCase().includes(value)
    )
  }, [users, userSearch])

  const filteredRegistrations = useMemo(() => {
    const value = registrationSearch.trim().toLowerCase()
    if (!value) return registrations

    return registrations.filter((item) =>
      [
        item.user?.name,
        item.user?.email,
        item.event?.title,
        item.event?.category,
        item.event?.location,
        item.status
      ].some((field) => (field || '').toLowerCase().includes(value))
    )
  }, [registrations, registrationSearch])

  // ---------- AUTH PROTECTION ----------
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (user?.role !== 'admin') return <Navigate to="/" replace />

  // ---------- FORM HANDLERS ----------
  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // ---------- CLOUDINARY IMAGE UPLOAD ----------
  const uploadImageToCloudinary = async (file) => {
    if (!file) throw new Error('Please select an image')

    if (!file.type.startsWith('image/')) {
      throw new Error('Only image files are allowed')
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image size must be 5 MB or less')
    }

    const formData = new FormData()
    formData.append('image', file)

    const response = await fetch(`${API_URL}/upload/image`, {
      method: 'POST',
      headers: authHeaders,
      body: formData
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Image upload failed')
    }

    if (!data.imageUrl) {
      throw new Error('Upload succeeded but no image URL was returned')
    }

    return data.imageUrl
  }

  const handleMainImageUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setMainImageUploading(true)

      const imageUrl = await uploadImageToCloudinary(file)

      setForm((prev) => ({
        ...prev,
        image: imageUrl
      }))

      toast('Main event image uploaded successfully', 'success')
    } catch (error) {
      console.error('MAIN IMAGE UPLOAD ERROR:', error)
      toast(error.message || 'Main image upload failed', 'error')
    } finally {
      setMainImageUploading(false)
      event.target.value = ''
    }
  }

  const handleGalleryFilesUpload = async (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return

    try {
      setGalleryUploading(true)

      const uploadedUrls = await Promise.all(
        files.map((file) => uploadImageToCloudinary(file))
      )

      setForm((prev) => ({
        ...prev,
        gallery: [...prev.gallery, ...uploadedUrls]
      }))

      toast(
        `${uploadedUrls.length} gallery image(s) uploaded successfully`,
        'success'
      )
    } catch (error) {
      console.error('GALLERY IMAGE UPLOAD ERROR:', error)
      toast(error.message || 'Gallery image upload failed', 'error')
    } finally {
      setGalleryUploading(false)
      event.target.value = ''
    }
  }

  const openAddModal = () => {
    setEditingId(null)
    setForm({
      ...emptyForm,
      highlights: [],
      speakers: [],
      schedule: [],
      gallery: []
    })
    setShowModal(true)
  }

  const openEditModal = (event) => {
    setEditingId(event._id)
    setForm({
      title: event.title || '',
      description: event.description || '',
      category: event.category || '',
      date: event.date ? event.date.substring(0, 10) : '',
      time: event.time || '',
      location: event.location || '',
      image: event.image || '',
      price: event.price || 0,
      capacity: event.capacity || 100,
      organizer: event.organizer || 'EventSphere',
      status: event.status || 'upcoming',
      highlights: event.highlights || [],
      speakers: event.speakers || [],
      schedule: event.schedule || [],
      gallery: event.gallery || []
    })
    setShowModal(true)
  }

  const closeModal = () => {
    if (saving || mainImageUploading || galleryUploading) return
    setShowModal(false)
    setEditingId(null)
    setForm({ ...emptyForm })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)

      const url = editingId
        ? `${API_URL}/events/${editingId}`
        : `${API_URL}/events`

      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          capacity: Number(form.capacity)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save event')
      }

      toast(
        editingId
          ? 'Event updated successfully'
          : 'Event created successfully',
        'success'
      )

      setShowModal(false)
      setEditingId(null)
      setForm({ ...emptyForm })

      await fetchEvents()
    } catch (error) {
      console.error('SAVE EVENT ERROR:', error)
      toast(error.message || 'Failed to save event', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (eventId, eventTitle) => {
    if (!window.confirm(`Delete "${eventTitle}"?`)) return

    try {
      const response = await fetch(`${API_URL}/events/${eventId}`, {
        method: 'DELETE',
        headers: authHeaders
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete event')
      }

      setEvents((prev) => prev.filter((item) => item._id !== eventId))
      toast('Event deleted successfully', 'success')
    } catch (error) {
      console.error('DELETE EVENT ERROR:', error)
      toast(error.message || 'Failed to delete event', 'error')
    }
  }

  const splitLines = (value) =>
    value.split('\n').map((item) => item.trim()).filter(Boolean)

  const handleGalleryChange = (event) => {
    setForm((prev) => ({
      ...prev,
      gallery: splitLines(event.target.value)
    }))
  }

  const handleHighlightsChange = (event) => {
    setForm((prev) => ({
      ...prev,
      highlights: splitLines(event.target.value)
    }))
  }

  const addGalleryImage = () => {
    const url = window.prompt('Enter gallery image URL:')
    if (!url) return

    const cleanUrl = url.trim()
    if (!cleanUrl) return

    setForm((prev) => ({
      ...prev,
      gallery: [...prev.gallery, cleanUrl]
    }))
  }

  const removeGalleryImage = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, index) => index !== indexToRemove)
    }))
  }
    // ---------- STATS ----------
  const allGalleryImages = events.flatMap((event) =>
    (event.gallery || []).map((image, index) => ({ event, image, index }))
  )

  const stats = [
    { label: 'Events', value: events.length, icon: CalendarDays, target: 'event-management' },
    { label: 'Gallery images', value: allGalleryImages.length, icon: Image, target: 'gallery-management' },
    { label: 'Users', value: users.length, icon: Users, target: 'user-management' },
    { label: 'Registrations', value: registrations.length, icon: UserPlus, target: 'registration-management' }
  ]

  // =====================================================
  // UI
  // =====================================================
  return (
    <div className="ad">
      <style>{styles}</style>
      <div className="ad-wrap">

        {/* HEADER */}
        <header className="ad-head">
          <div>
            <span className="ad-admin-chip">
              <ShieldCheck size={14} /> Administrator
            </span>
            <h1>Admin Dashboard</h1>
            <p className="ad-muted">Manage your EventSphere events, users and registrations.</p>
          </div>

          <button type="button" className="ad-btn ad-btn-primary" onClick={openAddModal}>
            <PlusCircle size={18} /> Add event
          </button>
        </header>

        {/* STATS */}
        <div className="ad-stats">
          {stats.map(({ label, value, icon: Icon, target }) => (
            <button key={label} type="button" className="ad-stat" onClick={() =>
  document.getElementById(target)?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}>
              <span className="ad-stat-icon"><Icon size={24} /></span>
              <span>
                <p className="ad-muted">{label}</p>
                <h2>{value}</h2>
              </span>
            </button>
          ))}
        </div>

        {/* EVENT MANAGEMENT */}
        <section id="event-management" className="ad-panel">
          <div className="ad-panel-head">
            <div>
              <h2>Event management</h2>
              <p className="ad-muted">Create, edit and delete events.</p>
            </div>
            <label className="ad-search">
              <Search size={17} />
              <input
                type="text"
                className="ad-input"
                placeholder="Search events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          </div>

          {loading ? (
            <p className="ad-muted">Loading events...</p>
          ) : filteredEvents.length === 0 ? (
            <div className="ad-empty">
              <CalendarDays size={44} />
              <h3>No events found</h3>
              <p>Click "Add event" to create one.</p>
            </div>
          ) : (
            <div className="ad-list">
              {filteredEvents.map((event) => (
                <div key={event._id} className="ad-event">
                  <div className="ad-event-main">
                    {event.image ? (
                      <img className="ad-thumb" src={event.image} alt={event.title} />
                    ) : (
                      <div className="ad-thumb"><CalendarDays /></div>
                    )}

                    <div>
                      <h3>{event.title}</h3>
                      <div className="ad-meta">
                        <span><MapPin size={14} /> {event.location}</span>
                        <span>
                          <Clock size={14} /> {event.date ? new Date(event.date).toLocaleDateString() : 'No date'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="ad-event-side">
                    <span className="ad-price"><IndianRupee size={14} />{event.price || 0}</span>
                    <button type="button" className="ad-btn ad-btn-sm" onClick={() => openEditModal(event)}>
                      <Pencil size={15} /> Edit
                    </button>
                    <button
                      type="button"
                      className="ad-btn ad-btn-sm ad-btn-danger"
                      onClick={() => handleDelete(event._id, event.title)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* GALLERY MANAGEMENT */}
        <section id="gallery-management" className="ad-panel">
          <div className="ad-panel-head">
            <div>
              <h2>Gallery management</h2>
              <p className="ad-muted">Gallery images are managed inside each event.</p>
            </div>
            <button type="button" className="ad-btn" onClick={() =>
  document.getElementById('event-management')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}>
              <Pencil size={15} /> Manage event gallery
            </button>
          </div>

          {allGalleryImages.length === 0 ? (
            <div className="ad-empty">
              <Image size={42} />
              <h3>No gallery images</h3>
              <p>Add gallery images while creating or editing an event.</p>
            </div>
          ) : (
            <div className="ad-gallery">
              {allGalleryImages.map(({ event, image, index }) => (
                <div key={`${event._id}-${index}`} className="ad-gcard">
                  <div className="ad-gcard-img">
                    <img src={image} alt={`${event.title} gallery ${index + 1}`} onError={fadeImg} />
                  </div>
                  <div className="ad-gcard-body">
                    <strong>{event.title}</strong>
                    <p className="ad-muted">Gallery image {index + 1}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* USER MANAGEMENT */}
        <section id="user-management" className="ad-panel">
          <div className="ad-panel-head">
            <div>
              <h2>User management</h2>
              <p className="ad-muted">Manage registered EventSphere users.</p>
            </div>
            <label className="ad-search">
              <Search size={17} />
              <input
                type="text"
                className="ad-input"
                placeholder="Search users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </label>
          </div>

          {usersLoading ? (
            <p className="ad-muted">Loading users...</p>
          ) : filteredUsers.length === 0 ? (
            <div className="ad-empty">
              <Users size={42} />
              <h3>No users found</h3>
              <p>No registered users match your search.</p>
            </div>
          ) : (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div className="ad-user">
                          <span className="ad-avatar">
                            {(item.name || '?').charAt(0).toUpperCase()}
                          </span>
                          <strong>{item.name}</strong>
                        </div>
                      </td>
                      <td>{item.email}</td>
                      <td>
                        <select
                          className="ad-input"
                          value={item.role}
                          onChange={(e) => handleUserRoleChange(item._id, e.target.value)}
                          disabled={item._id === myId}
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="ad-btn ad-btn-sm ad-btn-danger"
                          onClick={() => handleUserDelete(item._id, item.name)}
                          disabled={item._id === myId}
                        >
                          <Trash2 size={15} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
                {/* REGISTRATION MANAGEMENT */}
        <section id="registration-management" className="ad-panel">
          <div className="ad-panel-head">
            <div>
              <h2>Registration management</h2>
              <p className="ad-muted">View and manage all event registrations.</p>
            </div>

            <div className="ad-tools">
              <label className="ad-search">
                <Search size={17} />
                <input
                  type="text"
                  className="ad-input"
                  placeholder="Search registrations..."
                  value={registrationSearch}
                  onChange={(e) => setRegistrationSearch(e.target.value)}
                />
              </label>

              <button
                type="button"
                className="ad-btn"
                onClick={fetchRegistrations}
                disabled={registrationsLoading}
              >
                <RefreshCw size={15} />
                {registrationsLoading ? 'Loading...' : 'Refresh'}
              </button>
            </div>
          </div>

          {registrationsLoading ? (
            <p className="ad-muted">Loading registrations...</p>
          ) : filteredRegistrations.length === 0 ? (
            <div className="ad-empty">
              <UserPlus size={44} />
              <h3>No registrations found</h3>
              <p>Registrations will appear here when users register for events.</p>
            </div>
          ) : (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Event</th>
                    <th>Date</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Registered on</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRegistrations.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.user?.name || 'Unknown User'}</strong>
                        <p>{item.user?.email || 'No email'}</p>
                      </td>

                      <td>
                        <strong>{item.event?.title || 'Event deleted'}</strong>
                        <p>{item.event?.category || '—'}</p>
                      </td>

                      <td>
                        {formatDate(item.event?.date)}
                        <p>{item.event?.time || '—'}</p>
                      </td>

                      <td>
                        <span className="ad-meta">
                          <span>
                            <MapPin size={14} />
                            {item.event?.location || '—'}
                          </span>
                        </span>
                      </td>

                      <td>
                        <span
                          className={`ad-badge ${(item.status || 'registered').toLowerCase()}`}
                        >
                          {item.status || 'registered'}
                        </span>
                      </td>

                      <td>{formatDate(item.createdAt)}</td>

                      <td>
                        <button
                          type="button"
                          className="ad-btn ad-btn-sm ad-btn-danger"
                          onClick={() => handleRegistrationDelete(item._id)}
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ADMIN INFO */}
        <section className="ad-panel">
          <div className="ad-title-row">
            <ShieldCheck size={28} />

            <div>
              <h2>Admin information</h2>
              <p className="ad-muted">You are logged in as an administrator.</p>
            </div>
          </div>

          <div className="ad-info">
            <div className="ad-info-card">
              <p className="ad-muted">Name</p>
              <h3>{user?.name || 'Admin'}</h3>
            </div>

            <div className="ad-info-card">
              <p className="ad-muted">Email</p>
              <h3>{user?.email || '—'}</h3>
            </div>

            <div className="ad-info-card">
              <p className="ad-muted">Role</p>
              <h3>{user?.role || 'admin'}</h3>
            </div>
          </div>
        </section>
      </div>

      {/* EVENT MODAL */}
      {showModal && (
        <div className="ad-modal-backdrop">
          <div className="ad-modal" role="dialog" aria-modal="true">
            <div className="ad-modal-head">
              <div>
                <h2>{editingId ? 'Edit event' : 'Create new event'}</h2>

                <p className="ad-muted">
                  {editingId
                    ? 'Update event details and gallery.'
                    : 'Add a new event to EventSphere.'}
                </p>
              </div>

              <button
                type="button"
                className="ad-btn ad-btn-icon"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="ad-field">
                <label className="ad-label">Event title</label>
                <input
                  className="ad-input"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter event title"
                  required
                />
              </div>

              <div className="ad-field">
                <label className="ad-label">Description</label>
                <textarea
                  className="ad-input"
                  name="description"
                  rows="5"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the event..."
                  required
                />
              </div>

              <div className="ad-grid-2">
                <div>
                  <label className="ad-label">Category</label>
                  <input
                    className="ad-input"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="Technology"
                    required
                  />
                </div>

                <div>
                  <label className="ad-label">Organizer</label>
                  <input
                    className="ad-input"
                    name="organizer"
                    value={form.organizer}
                    onChange={handleChange}
                    placeholder="EventSphere"
                  />
                </div>
              </div>

              <div className="ad-grid-2">
                <div>
                  <label className="ad-label">Date</label>
                  <input
                    className="ad-input"
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label className="ad-label">Time</label>
                  <input
                    className="ad-input"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    placeholder="10:00 AM - 4:00 PM"
                    required
                  />
                </div>
              </div>

              <div className="ad-field">
                <label className="ad-label">Location</label>
                <input
                  className="ad-input"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Jalandhar, Punjab"
                  required
                />
              </div>

              {/* MAIN EVENT IMAGE */}
              <div className="ad-field">
                <label className="ad-label">Main event image</label>

                <div className="ad-tools">
                  <label
                    className="ad-btn ad-btn-primary"
                    style={{
                      cursor: mainImageUploading ? 'wait' : 'pointer'
                    }}
                  >
                    {mainImageUploading ? (
                      <Loader2 size={16} className="ad-spin" />
                    ) : (
                      <Upload size={16} />
                    )}

                    {mainImageUploading
                      ? 'Uploading image...'
                      : 'Choose and upload image'}

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMainImageUpload}
                      disabled={mainImageUploading || saving}
                      style={{ display: 'none' }}
                    />
                  </label>

                  {form.image && (
                    <button
                      type="button"
                      className="ad-btn ad-btn-sm ad-btn-danger"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          image: ''
                        }))
                      }
                      disabled={mainImageUploading || saving}
                    >
                      <X size={15} />
                      Remove image
                    </button>
                  )}
                </div>

                {form.image ? (
                  <img
                    className="ad-preview"
                    src={form.image}
                    alt="Event preview"
                    onError={fadeImg}
                  />
                ) : (
                  <div
                    className="ad-dropzone"
                    style={{ marginTop: '0.75rem' }}
                  >
                    <Image size={28} />
                    <p>No main image selected.</p>
                    <p className="ad-muted">
                      Choose an image file up to 5 MB.
                    </p>
                  </div>
                )}

                <details className="ad-details">
                  <summary>Or enter an image URL manually</summary>

                  <input
                    className="ad-input"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </details>
              </div>

              <div className="ad-grid-3">
                <div>
                  <label className="ad-label">Price (₹)</label>
                  <input
                    className="ad-input"
                    type="number"
                    min="0"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="ad-label">Capacity</label>
                  <input
                    className="ad-input"
                    type="number"
                    min="1"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="ad-label">Status</label>
                  <select
                    className="ad-input"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              {/* GALLERY IMAGES */}
              <div className="ad-field">
                <div
                  className="ad-panel-head"
                  style={{ marginBottom: '0.75rem' }}
                >
                  <div>
                    <label
                      className="ad-label"
                      style={{ marginBottom: 0 }}
                    >
                      Gallery images
                    </label>
                    <p className="ad-muted">
                      Upload multiple images or add URLs manually.
                    </p>
                  </div>

                  <div className="ad-tools">
                    <label
                      className="ad-btn"
                      style={{
                        cursor: galleryUploading ? 'wait' : 'pointer'
                      }}
                    >
                      {galleryUploading ? (
                        <Loader2 size={16} className="ad-spin" />
                      ) : (
                        <Upload size={16} />
                      )}

                      {galleryUploading
                        ? 'Uploading...'
                        : 'Upload images'}

                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleGalleryFilesUpload}
                        disabled={galleryUploading || saving}
                        style={{ display: 'none' }}
                      />
                    </label>

                    <button
                      type="button"
                      className="ad-btn"
                      onClick={addGalleryImage}
                    >
                      <PlusCircle size={16} />
                      Add URL
                    </button>
                  </div>
                </div>

                {form.gallery.length === 0 ? (
                  <div className="ad-dropzone">
                    <Image size={30} />
                    <p>No gallery images added yet.</p>
                    <p className="ad-muted">
                      Click "Add gallery image" to add one.
                    </p>
                  </div>
                ) : (
                  <div className="ad-mgrid">
                    {form.gallery.map((url, index) => (
                      <div
                        key={`${url}-${index}`}
                        className="ad-mitem"
                      >
                        <img
                          src={url}
                          alt={`Gallery ${index + 1}`}
                          onError={fadeImg}
                        />

                        <button
                          type="button"
                          className="ad-remove"
                          onClick={() => removeGalleryImage(index)}
                          aria-label="Remove gallery image"
                        >
                          <X size={16} />
                        </button>

                        <span className="ad-tag">
                          Image {index + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <details className="ad-details">
                  <summary>Edit URLs manually</summary>

                  <textarea
                    className="ad-input"
                    rows="5"
                    value={form.gallery.join('\n')}
                    onChange={handleGalleryChange}
                    placeholder={`https://image1.jpg
https://image2.jpg
https://image3.jpg`}
                  />

                  <p className="ad-muted">
                    Enter one image URL per line.
                  </p>
                </details>
              </div>

              {/* HIGHLIGHTS */}
              <div className="ad-field">
                <label className="ad-label">Highlights</label>

                <textarea
                  className="ad-input"
                  rows="4"
                  value={form.highlights.join('\n')}
                  onChange={handleHighlightsChange}
                  placeholder={`Live workshops
Expert speakers
Networking
Certificates`}
                />
              </div>

              <div className="ad-actions">
                <button
                  type="button"
                  className="ad-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ad-btn ad-btn-primary"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update event'
                      : 'Create event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
