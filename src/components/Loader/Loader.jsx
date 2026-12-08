export function Spinner({ label = 'Loading' }) { return <div className="spinner" role="status" aria-label={label} /> }
export function SkeletonCard() {
  return <div className="card skeleton-card" aria-hidden="true"><div className="skeleton sk-img" /><div className="skeleton sk-line" /><div className="skeleton sk-line short" /><div className="skeleton sk-line" /></div>
}
export function SkeletonGrid({ count = 6 }) { return <div className="grid">{Array.from({ length: count }, (_, i) => <SkeletonCard key={i} />)}</div> }
export default Spinner
