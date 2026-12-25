import {
  createElement,
  Hammer,
  Layers,
  BookOpen,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Pencil,
  Power,
  ZoomOut,
  ZoomIn,
  Rotate3d,
  Bookmark,
  Check,
  LockKeyhole,
  ArrowRight,
  ArrowLeft,
  X,
  Trash2,
  Play,
  RefreshCcw,
  Orbit,
  Sun,
  Hexagon,
  Star,
  ChevronRight,
  ChevronLeft,
} from 'lucide'
const icons = {
  hammer: Hammer,
  layers: Layers,
  book: BookOpen,
  volume: Volume2,
  mute: VolumeX,
  expand: Maximize,
  shrink: Minimize,
  pencil: Pencil,
  power: Power,
  zoomOut: ZoomOut,
  zoomIn: ZoomIn,
  rotate: Rotate3d,
  bookmark: Bookmark,
  check: Check,
  lock: LockKeyhole,
  right: ArrowRight,
  left: ArrowLeft,
  x: X,
  trash: Trash2,
  play: Play,
  again: RefreshCcw,
  orbit: Orbit,
  sun: Sun,
  hex: Hexagon,
  star: Star,
  next: ChevronRight,
  prev: ChevronLeft,
}
export function icon(name) {
  return createElement(icons[name], { 'aria-hidden': 'true', 'stroke-width': 1.65 }).outerHTML
}
export function drawPart(i) {
  const paths = [
    '<path d="M7 25 6 14 14 5 23 2 24 11 15 23Z M7 25 12 15 23 2 M6 14l6 1 3 8 M14 5l-2 10 12-4 M7 25l5 2 3-4"/>',
    '<path d="m7 11 14-8v13l-3 3v6H10v-6l-3-3z M9 16h10 M10 19h8m-8 3h8 M11 11v2m3-4v4m3-6v6"/>',
    '<path d="M9 3h10v22H9z M8 6h12M8 22h12M9 10l10-2m-10 5 10-2M9 16l10-2M9 19l10-2m-10 5 10-2"/>',
    '<path d="M8 6h12v5l2 2v7l-4 4h-8l-4-4v-7l2-2z M8 9h12 M6 13h16M6 20h16 M10 15v3m4-3v3m4-3v3"/>',
    '<path d="M14 2 6 14a9 9 0 1 0 16 0z M9 17a5 5 0 0 0 5 5M14 2v10"/>',
  ]
  return (
    '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    paths[i] +
    '</svg>'
  )
}

export function reticle() {
  const marks = []
  for (let i = 0; i < 120; i++) {
    const a = 3 * i
    const h = i % 5 ? 2.5 : 7
    marks.push('<path d="M240 13v' + h + '" transform="rotate(' + a + ' 240 240)"/>')
  }
  return `<svg viewBox="0 0 480 480" fill="none" stroke="currentColor" stroke-width=".8">
    <g opacity=".65">${marks.join('')}</g>
    <circle cx="240" cy="240" r="217" stroke-dasharray="208 50 32 51" transform="rotate(-16 240 240)" opacity=".55"/>
    <circle cx="240" cy="240" r="204" stroke-dasharray="240 81" opacity=".27"/>
    <circle cx="240" cy="240" r="174" stroke-dasharray="1 6" opacity=".51"/>
    <g stroke-width="1.3"><path d="M234 22l6-9 6 9-6 10zM234 458l6 9 6-9-6-10zM23 235l-6 5 6 5 6-5zM457 235l6 5-6 5-6-5z"/></g></svg>`
}
