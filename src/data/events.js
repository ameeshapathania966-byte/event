import { banner, avatar } from '../utils/img.js'

export const categories = ['Technology', 'Music', 'Sports', 'Workshop', 'Business', 'Education', 'Entertainment']
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
const speakerNames = ['Dr. Amelia Grant', 'Rahul Mehta', 'Sofia Alvarez', 'Daniel Okafor', 'Mei Tanaka', 'Lucas Bernard']
const roles = ['Keynote Speaker', 'Industry Expert', 'Panelist', 'Guest Lecturer']

const seedData = [
  ['Future Tech Summit', 'Technology', 'San Francisco, USA', 199, 12, 2400, 'Nexa Labs'],
  ['AI & Robotics Expo', 'Technology', 'Singapore', 149, 25, 3100, 'RoboWorks Asia'],
  ['Digital Innovation Conference', 'Technology', 'London, UK', 129, 40, 1800, 'Innovate Europe'],
  ['Startup Connect', 'Business', 'Berlin, Germany', 79, 18, 1500, 'Founders Guild'],
  ['Business Leadership Summit', 'Business', 'New York, USA', 249, 55, 2100, 'Leadership Forum'],
  ['Midnight Music Festival', 'Music', 'Austin, USA', 89, 33, 5200, 'SoundWave Events'],
  ['Jazz Under the Stars', 'Music', 'New Orleans, USA', 45, 21, 1200, 'Crescent Arts'],
  ['City Marathon 2026', 'Sports', 'Chicago, USA', 35, 60, 4800, 'RunCity Club'],
  ['Urban Basketball Showdown', 'Sports', 'Toronto, Canada', 25, 15, 2700, 'Hoops United'],
  ['Creative Design Workshop', 'Workshop', 'Amsterdam, Netherlands', 59, 9, 320, 'Studio Prism'],
  ['Photography Masterclass', 'Workshop', 'Paris, France', 0, 28, 180, 'Lumière Collective'],
  ['Global Education Forum', 'Education', 'Sydney, Australia', 0, 45, 1900, 'EduBridge'],
  ['Data Science Bootcamp', 'Education', 'Bengaluru, India', 99, 30, 900, 'DataForge Academy'],
  ['Stand-Up Comedy Night', 'Entertainment', 'Los Angeles, USA', 30, 7, 650, 'Laugh Factory Co.'],
  ['Indie Film Showcase', 'Entertainment', 'Melbourne, Australia', 20, 38, 780, 'Reel Voices'],
]

export const events = seedData.map(([title, category, location, price, inDays, attendees, organizer], i) => ({
  id: i + 1, title, category, location, price, attendees, organizer,
  image: banner(title, title),
  date: day(inDays), time: `${String(9 + (i % 4) * 2).padStart(2, '0')}:00`,
  description: `${title} brings together ${category.toLowerCase()} enthusiasts, professionals and curious minds in ${location.split(',')[0]} for a day of learning, connection and inspiration. Expect world-class sessions, hands-on experiences and unforgettable networking.`,
  highlights: ['World-class speakers & performers', 'Interactive sessions and live demos', 'Networking lounge and refreshments', 'Certificate of participation'],
  speakers: [0, 1, 2].map(k => { const name = speakerNames[(i + k) % speakerNames.length]; return { name, role: roles[(i + k) % roles.length], image: avatar(name) } }),
  schedule: [['Doors open & registration', 0], ['Opening keynote', 1], ['Featured sessions', 3], ['Networking & lunch', 5], ['Closing panel', 7]].map(([label, h]) => ({ time: `${String(9 + h).padStart(2, '0')}:00`, label })),
  gallery: [1, 2, 3].map(n => banner(`${title}-${n}`, `${title} · ${n}`)),
}))

export const getEventById = (id) => events.find(e => e.id === Number(id))
