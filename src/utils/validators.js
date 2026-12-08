const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const isEmail = (v) => emailRe.test(v.trim())
export function validate(values, rules) {
  const errors = {}
  for (const [field, check] of Object.entries(rules)) { const msg = check(values[field], values); if (msg) errors[field] = msg }
  return errors
}
export const required = (label) => (v) => (!String(v ?? '').trim() ? `${label} is required` : '')
export const email = (v) => (!v?.trim() ? 'Email is required' : !isEmail(v) ? 'Enter a valid email address' : '')
