export const formatDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const formatPrice = (p) => (p === 0 ? 'Free' : `$${p}`)
