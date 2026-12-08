import { Search, X } from 'lucide-react'
export default function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <Search size={18} />
      <input type="search" value={value} onChange={e => onChange(e.target.value)} placeholder="Search by event, location or category…" aria-label="Search events" />
      {value && <button className="icon-btn" onClick={() => onChange('')} aria-label="Clear search"><X size={16} /></button>}
    </div>
  )
}
