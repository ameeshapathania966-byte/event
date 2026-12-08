// Generates gradient SVG "photos" as data URIs — no network, never broken.
const hueOf = (seed) => [...String(seed)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7)
export function banner(seed, label = '', w = 800, h = 500) {
  const h1 = 215 + (hueOf(seed) % 90), h2 = h1 + 40
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${h1},65%,32%)'/><stop offset='1' stop-color='hsl(${h2},70%,55%)'/></linearGradient></defs><rect width='100%' height='100%' fill='url(#g)'/><circle cx='${w * .8}' cy='${h * .2}' r='${h * .35}' fill='white' opacity='.08'/><circle cx='${w * .15}' cy='${h * .9}' r='${h * .45}' fill='white' opacity='.07'/><text x='50%' y='52%' text-anchor='middle' font-family='sans-serif' font-size='${w / 16}' font-weight='700' fill='white' opacity='.9'>${label.replace(/&/g, '&amp;')}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
export const avatar = (name) => banner(name, name.split(' ').map(n => n[0]).join(''), 200, 200)
