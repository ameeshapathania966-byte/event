
import { useState, useEffect } from 'react'

const getTargetDate = (date, time) => {
  if (!date) return null

  // MongoDB date ko safely parse karo
  const eventDate = new Date(date)

  if (Number.isNaN(eventDate.getTime())) {
    return null
  }

  // Agar event ka time available hai, toh use set karo
  if (time) {
    const match = String(time).match(
      /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i
    )

    if (match) {
      let hours = Number(match[1])
      const minutes = Number(match[2])
      const period = match[3]?.toUpperCase()

      if (period === 'PM' && hours < 12) hours += 12
      if (period === 'AM' && hours === 12) hours = 0

      if (
        hours >= 0 &&
        hours <= 23 &&
        minutes >= 0 &&
        minutes <= 59
      ) {
        eventDate.setHours(hours, minutes, 0, 0)
      }
    }
  }

  return eventDate
}

const calc = (target) => {
  if (!target || Number.isNaN(target.getTime())) {
    return null
  }

  const diff = Math.max(0, target.getTime() - Date.now())

  return {
    Days: Math.floor(diff / 86400000),
    Hours: Math.floor(diff / 3600000) % 24,
    Minutes: Math.floor(diff / 60000) % 60,
    Seconds: Math.floor(diff / 1000) % 60,
  }
}

export default function Countdown({ date, time }) {
  const target = getTargetDate(date, time)

  const [left, setLeft] = useState(() => calc(target))

  useEffect(() => {
    const updateCountdown = () => {
      setLeft(calc(target))
    }

    updateCountdown()

    const id = setInterval(updateCountdown, 1000)

    return () => clearInterval(id)
  }, [date, time])

  if (!left) {
    return (
      <p className="muted">
        Event date is unavailable. Please check the event date.
      </p>
    )
  }

  return (
    <div
      className="countdown"
      role="timer"
      aria-label="Time until event"
    >
      {Object.entries(left).map(([label, value]) => (
        <div key={label} className="count-box">
          <strong>{String(value).padStart(2, '0')}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}
