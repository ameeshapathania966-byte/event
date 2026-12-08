import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo
} from 'react'

import useLocalStorage from '../hooks/useLocalStorage.js'

import {
  CheckCircle2,
  AlertCircle,
  Info
} from 'lucide-react'


// ==================== CONTEXT ====================

const AppContext = createContext(null)


// ==================== useApp ====================

export const useApp = () => {
  return useContext(AppContext)
}


// ==================== PROVIDER ====================

export function AppProvider({ children }) {

  // ==================== THEME ====================

  const [theme, setTheme] = useLocalStorage(
    'es-theme',
    'light'
  )


  // ==================== FAVORITES ====================

  const [favorites, setFavorites] = useState([])

  const [favoritesLoading, setFavoritesLoading] =
    useState(false)


  // ==================== TOASTS ====================

  const [toasts, setToasts] = useState([])


  // ==================== AUTHENTICATION ====================

  const [user, setUser] = useState(() => {
    try {

      const savedUser =
        localStorage.getItem('es-user')

      return savedUser
        ? JSON.parse(savedUser)
        : null

    } catch (error) {

      console.error(
        'USER LOAD ERROR:',
        error
      )

      return null
    }
  })


  const [token, setToken] = useState(() => {
    return localStorage.getItem('es-token')
  })


  // ==================== THEME EFFECT ====================

  useEffect(() => {

    document.documentElement.setAttribute(
      'data-theme',
      theme
    )

  }, [theme])


  // ==================== TOAST ====================

  const toast = useCallback(
    (message, type = 'success') => {

      const id =
        Date.now() + Math.random()

      setToasts((previous) => [
        ...previous,
        {
          id,
          message,
          type
        }
      ])

      setTimeout(() => {

        setToasts((previous) =>
          previous.filter(
            (item) => item.id !== id
          )
        )

      }, 3200)
    },
    []
  )


  // ==================== LOGIN ====================

  const login = useCallback(
    (userData, userToken) => {

      localStorage.setItem(
        'es-user',
        JSON.stringify(userData)
      )

      localStorage.setItem(
        'es-token',
        userToken
      )

      setUser(userData)
      setToken(userToken)

    },
    []
  )


  // ==================== LOGOUT ====================

  const logout = useCallback(() => {

    localStorage.removeItem('es-user')
    localStorage.removeItem('es-token')

    setUser(null)
    setToken(null)

    // Clear favorites from memory
    setFavorites([])

    toast(
      'Logged out successfully',
      'info'
    )

  }, [toast])


  // ==================== AUTH STATUS ====================

  const isAuthenticated =
    Boolean(user && token)


  // ==================== THEME TOGGLE ====================

  const toggleTheme = useCallback(() => {

    const next =
      theme === 'light'
        ? 'dark'
        : 'light'

    setTheme(next)

    toast(
      `${next === 'dark'
        ? 'Dark'
        : 'Light'} mode enabled`,
      'info'
    )

  }, [
    theme,
    setTheme,
    toast
  ])


  // ==================================================
  // FETCH MY FAVORITES FROM MONGODB
  // ==================================================

  const fetchFavorites = useCallback(
    async () => {

      if (!token) {
        setFavorites([])
        return
      }

      try {

        setFavoritesLoading(true)

        const response = await fetch(
          'https://event-yw9j.onrender.com/api/favorites/my',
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
            'Failed to fetch favorites'
          )
        }


        // Backend returns:
        //
        // favorites: [
        //   {
        //     _id,
        //     user,
        //     event: {...}
        //   }
        // ]

        const favoriteIds =
          (data.favorites || [])
            .filter((item) => item.event)
            .map((item) =>
              String(item.event._id)
            )


        setFavorites(favoriteIds)

      } catch (error) {

        console.error(
          'FETCH FAVORITES ERROR:',
          error
        )

        setFavorites([])

      } finally {

        setFavoritesLoading(false)

      }

    },
    [token]
  )


  // ==================================================
  // LOAD FAVORITES WHEN USER LOGS IN
  // ==================================================

  useEffect(() => {

    if (isAuthenticated && token) {

      fetchFavorites()

    } else {

      setFavorites([])

    }

  }, [
    isAuthenticated,
    token,
    fetchFavorites
  ])


  // ==================================================
  // TOGGLE FAVORITE
  // ==================================================

  const toggleFavorite = useCallback(
    async (event) => {

      if (!isAuthenticated || !token) {

        toast(
          'Please login to add favorites',
          'info'
        )

        return

      }


      const eventId =
        String(event.id || event._id)


      const has =
        favorites.includes(eventId)


      try {

        // ==========================================
        // REMOVE FAVORITE
        // ==========================================

        if (has) {

          const response = await fetch(
            `https://event-yw9j.onrender.com/favorites/${eventId}`,
            {
              method: 'DELETE',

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
              'Failed to remove favorite'
            )

          }


          setFavorites((previous) =>
            previous.filter(
              (id) => id !== eventId
            )
          )


          toast(
            `Removed “${event.title}” from favorites`,
            'info'
          )

        }


        // ==========================================
        // ADD FAVORITE
        // ==========================================

        else {

          const response = await fetch(
            `https://event-yw9j.onrender.com/favorites/${eventId}`,
            {
              method: 'POST',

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
              'Failed to add favorite'
            )

          }


          setFavorites((previous) => [

            ...previous,

            eventId

          ])


          toast(
            `Added “${event.title}” to favorites`,
            'success'
          )

        }

      } catch (error) {

        console.error(
          'TOGGLE FAVORITE ERROR:',
          error
        )

        toast(
          error.message ||
          'Something went wrong',
          'error'
        )

      }

    },
    [
      favorites,
      isAuthenticated,
      token,
      toast
    ]
  )


  // ==================== CONTEXT VALUE ====================

  const value = useMemo(
    () => ({

      // Theme
      theme,
      toggleTheme,


      // Favorites
      favorites,
      toggleFavorite,
      favoritesLoading,
      fetchFavorites,


      // Toast
      toasts,
      toast,


      // Authentication
      user,
      token,
      isAuthenticated,
      login,
      logout

    }),
    [
      theme,
      toggleTheme,

      favorites,
      toggleFavorite,
      favoritesLoading,
      fetchFavorites,

      toasts,
      toast,

      user,
      token,
      isAuthenticated,
      login,
      logout
    ]
  )


  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}


// ==================== TOASTS ====================

export function Toasts() {

  const {
    toasts
  } = useApp()


  const icons = {
    success: CheckCircle2,
    error: AlertCircle,
    info: Info
  }


  return (
    <div
      className="toasts"
      role="status"
      aria-live="polite"
    >

      {toasts.map((item) => {

        const Icon =
          icons[item.type] || Info


        return (

          <div
            key={item.id}
            className={`toast toast-${item.type}`}
          >

            <Icon size={18} />

            <span>
              {item.message}
            </span>

          </div>

        )

      })}

    </div>
  )
}
