import './style.css'
import { partImage } from './images.js'
import { stage } from './stage.js'
import { effect } from './sound.js'
import { icon, drawPart, reticle } from './art.js'
import {
  archives,
  categories,
  colors,
  parts,
  keyFor,
  locked,
  rewardLabel,
  restore,
  initial,
} from './game.js'

const $ = (s) => document.querySelector(s)
const btn = (id) => $('[data-action="' + id + '"]')
const dialog = $('dialog')
const storeKey = 'kyber-forge.v1'
const esc = (str) =>
  str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
let state = initial(),
  category = 0,
  power = true,
  full = false
try {
  state = restore(JSON.parse(localStorage.getItem(storeKey)))
} catch {}
function persist() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(state))
    return true
  } catch {
    toast('Stockage indisponible. Partie en mémoire temporaire.')
    return false
  }
}
const sound = (kind) => effect(kind, state.sound)
const stageView = stage($('#viewport'), state.build, () => {
  if (power) sound('swish')
})
document.querySelectorAll('i[data-icon]').forEach((i) => (i.outerHTML = icon(i.dataset.icon)))
$('.reticle').innerHTML = reticle()
$('.tabs').innerHTML = categories
  .map(
    (name, i) => `<button role="tab" data-category="${i}" id="tab-${i}">${drawPart(i)}${name}</button>`
  )
  .join('')
let toastTimer
function toast(text) {
  const el = $('#toast')
  clearTimeout(toastTimer)
  el.textContent = text
  el.classList.add('present')
  toastTimer = setTimeout(() => el.classList.remove('present'), 2800)
}
function updateButtons() {
  $('h1').textContent = state.name
  $('.nameplate').classList.toggle('long', state.name.length > 15)
  btn('power').setAttribute('aria-pressed', String(power))
  btn('power').querySelector('span').textContent = power ? 'Éteindre' : 'Allumer'
  btn('sound').innerHTML = icon(state.sound ? 'volume' : 'mute')
  btn('sound').setAttribute('aria-pressed', String(state.sound))
  btn('sound').title = state.sound ? 'Couper le son' : 'Activer le son'
  btn('zoom').innerHTML = icon(full ? 'zoomIn' : 'zoomOut')
  btn('zoom').setAttribute('aria-label', full ? 'Voir le manche' : 'Voir le sabre entier')
  btn('zoom').title = btn('zoom').getAttribute('aria-label')
  document.documentElement.style.setProperty('--beam', colors[state.build[0]])
}
function thumbnail(c, i) {
  return c === 0
    ? `<span class="gem" style="--x:${(i % 3) * 50}%;--y:${Math.floor(i / 3) * 100}%;--hue:${colors[i]}"></span>`
    : `<img class="piece p${c}" src="${partImage(c, i)}" alt="">`
}
function renderPanel(reveal = true) {
  updateButtons()
  document.querySelectorAll('[data-category]').forEach((el, i) => {
    el.setAttribute('aria-selected', String(category === i))
    el.tabIndex = category === i ? 0 : -1
  })
  $('.panel').setAttribute('aria-labelledby', 'tab-' + category)
  const list = $('#options'),
    selected = state.build[category]
  list.innerHTML = parts[category]
    .map(([name], i) => {
      const closed = locked(state, category, i),
        checked = selected === i
      return `<button class="tile ${closed ? 'closed' : ''}" data-item="${i}" aria-label="${name}${closed ? ', à débloquer' : ''}" aria-pressed="${checked}" style="--hue:${category ? '#95b8ef' : colors[i]}">
        ${checked ? '<span class="selected">' + icon('check') + '</span>' : closed ? '<span class="lock">' + icon('lock') + '</span>' : ''}
        <span class="visual">${thumbnail(category, i)}</span><span class="label">${name}</span>
      </button>`
    })
    .join('')
  if (reveal) {
    const active = list.children[selected]
    list.scrollLeft = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2
  }
  const [name, desc, key] = parts[category][selected]
  const title = category === 0 ? 'Kyber ' + name.toLowerCase() : name
  $('aside').innerHTML = `<h2>${title}</h2><p>${desc}</p>
    <button class="link" data-story="${key}">${icon('book')}Voir l’archive ${icon('right')}</button>`
}
function select(c, i) {
  if (locked(state, c, i)) {
    openStory(keyFor(c, i))
    return
  }
  state.build[c] = i
  category = c
  stageView.change(state.build)
  renderPanel()
  persist()
}
let replayTimer
function modal(title, tag, body, back = '') {
  clearTimeout(replayTimer)
  dialog.innerHTML = `<div class="modal-head">
    ${back ? '<button class="round" data-action="' + back + '" aria-label="Retour">' + icon('left') + '</button>' : ''}
    <span class="eyebrow"><span class="flourish"></span>${tag}</span>
    <button class="round" data-action="close" aria-label="Fermer">${icon('x')}</button>
    </div><div class="content"><h2 id="modal-heading" tabindex="-1">${title}</h2>${body}</div>`
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  $('#modal-heading').focus({ preventScroll: true })
}
dialog.addEventListener('close', () => clearTimeout(replayTimer))
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return
  const r = dialog.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    dialog.close()
})

function showArchives() {
  modal(
    'Archives',
    'Épreuves de la Force',
    `
    <div class="progress"><span>${state.unlocked.length} / 6 épreuves réussies</span><meter min="0" max="6" value="${state.unlocked.length}"></meter></div>
    <div class="entries">${archives
      .map(
        ({ title, location, reward: [c, i] }, k) => `<button class="entry" data-story="${k}">
      <span class="mini">${thumbnail(c, i)}</span>
      <span><small>${location}</small><strong>${title}</strong><em>${rewardLabel(k)}</em></span>
      ${state.unlocked.includes(k) ? icon('check') : icon('next')}
    </button>`
      )
      .join('')}</div>
    <p class="note">Jeu de fan non officiel inspiré de Star Wars. Les notices résument le lore. Les épreuves et les modèles de l’atelier sont des créations originales.</p>`
  )
}
function openStory(k) {
  const a = archives[k],
    done = state.unlocked.includes(k),
    [c, i] = a.reward
  modal(
    a.title,
    a.location,
    `
    <p class="story">${a.lore}</p>
    <div class="prize"><span class="mini">${thumbnail(c, i)}</span><span><small>${done ? 'Récompense obtenue' : 'À débloquer'}</small><strong>${rewardLabel(k)}</strong></span>${icon(done ? 'check' : 'lock')}</div>
    <button class="button gold wide" data-quiz="${k}">${done ? 'Rejouer' : 'Relever l’épreuve'}${icon('right')}</button>
    ${done ? '<button class="text-btn" data-equip="' + k + '">Équiper la pièce</button>' : ''}`,
    'archives'
  )
}
function quiz(k) {
  const a = archives[k]
  modal(
    a.title,
    'Épreuve · 1 / 2',
    `<p class="story">${a.scene}</p>
    <div class="choices">${a.answers.map((ans, i) => `<button data-answer="${i}" data-key="${k}">${ans}${icon('next')}</button>`).join('')}</div>
    <p id="feedback" aria-live="polite"></p><button class="text-btn" data-story="${k}">Relire l’archive</button>`,
    'archives'
  )
}
const symbols = ['sun', 'star', 'orbit', 'hex']
const words = ['Soleil', 'Étoile', 'Orbite', 'Cristal']
let sequence = [],
  progress = 0,
  playing = false,
  trial = 0
function resonate(k) {
  trial = k
  sequence = []
  progress = 0
  while (sequence.length < 3 + Math.floor(k / 2)) {
    const index = Math.floor(Math.random() * 4)
    if (sequence.at(-1) !== index) sequence.push(index)
  }
  modal(
    'Résonance',
    'Épreuve · 2 / 2',
    `
    <p>Mémorise l’ordre des symboles, puis touche-les dans le même ordre pour accorder le cristal.</p>
    <div class="echoes">${sequence.map(() => '<span></span>').join('')}</div>
    <div class="runes">${symbols.map((name, i) => `<button data-rune="${i}">${icon(name)}${words[i]}</button>`).join('')}</div>
    <p id="feedback" aria-live="polite"></p><button class="text-btn" data-action="repeat">${icon('again')}Revoir la séquence</button>`,
    'archives'
  )
  replay()
}
function replay() {
  clearTimeout(replayTimer)
  let i = 0
  playing = true
  progress = 0
  const runes = [...document.querySelectorAll('[data-rune]')]
  const dots = [...document.querySelectorAll('.echoes span')]
  const label = $('#feedback')
  runes.forEach((r) => {
    r.disabled = true
    r.className = ''
  })
  dots.forEach((d) => (d.innerHTML = ''))
  label.textContent = 'Observe les symboles…'
  function step() {
    runes.forEach((b) => b.classList.remove('lit'))
    if (i === sequence.length) {
      label.textContent = 'À toi de jouer'
      runes.forEach((b) => (b.disabled = false))
      playing = false
      return
    }
    const j = sequence[i++]
    runes[j].classList.add('lit')
    label.textContent = i + ' · ' + words[j]
    sound('tick')
    replayTimer = setTimeout(step, 860)
  }
  replayTimer = setTimeout(step, 650)
}
function rune(i) {
  if (playing) return
  if (i !== sequence[progress]) {
    $('#feedback').textContent = 'Résonance perdue. Recommence ou revois la séquence.'
    document.querySelectorAll('.echoes span').forEach((el) => (el.innerHTML = ''))
    progress = 0
    return
  }
  $('.echoes').children[progress].innerHTML = icon(symbols[i])
  progress++
  $('#feedback').textContent = progress + ' / ' + sequence.length
  if (progress !== sequence.length) return
  const a = archives[trial],
    [c, item] = a.reward,
    again = state.unlocked.includes(trial)
  if (!again) state.unlocked.push(trial)
  persist()
  sound('unlock')
  modal(
    'Cristal accordé',
    a.title,
    `
    <div class="reward-art">${thumbnail(c, item)}</div>
    <h3>${rewardLabel(trial)}</h3><p class="centered">${again ? 'Épreuve réussie à nouveau.' : 'Cette pièce est désormais disponible dans ton atelier.'}</p>
    <button class="button wide gold" data-equip="${trial}">Équiper la pièce ${icon('right')}</button>
    <button class="text-btn" data-action="archives">Retour aux archives</button>`
  )
}
function naming(save) {
  modal(
    save ? 'Enregistrer le sabre' : 'Renommer le sabre',
    save ? 'Collection' : 'Atelier',
    `
    <form><label for="name">Nom du sabre</label>
      <input id="name" name="name" required maxlength="24" autocomplete="off" value="${esc(state.name)}">
      <p class="note">${save ? 'La collection est conservée dans ce navigateur.' : 'Ce nom sera utilisé pour ta création en cours.'}</p>
      <button type="submit" class="button gold wide">${icon('check')}${save ? 'Enregistrer' : 'Valider'}</button>
    </form>`
  )
  const field = $('#name')
  field.focus()
  field.select()
  field.oninput = () => field.setCustomValidity('')
  $('form').onsubmit = (e) => {
    e.preventDefault()
    const name = field.value.trim()
    if (!name) {
      field.setCustomValidity('Choisis un nom.')
      field.reportValidity()
      return
    }
    if (!save) {
      state.name = name
      dialog.close()
      updateButtons()
      persist()
      return
    }
    const exists = state.collection.findIndex((entry) => entry.name.toLowerCase() === name.toLowerCase())
    if (exists >= 0) {
      modal(
        'Remplacer ce sabre ?',
        'Collection',
        `<p>« ${esc(name)} » existe déjà. Sa configuration sera remplacée par celle de l’atelier.</p>
        <button class="button wide gold" id="replace">Remplacer</button>
        <button class="text-btn" data-action="save">Choisir un autre nom</button>`
      )
      $('#replace').onclick = () => saveBuild(name, exists)
    } else saveBuild(name)
  }
}
function saveBuild(name, index = -1) {
  state.name = name
  if (index !== -1) state.collection.splice(index, 1)
  state.collection.unshift({ name, build: state.build.slice() })
  dialog.close()
  updateButtons()
  if (persist()) toast('Sabre enregistré dans la collection')
}
function collection() {
  modal(
    'Collection',
    'Mes sabres',
    state.collection.length
      ? `
    <p>Choisis un sabre pour le charger dans l’atelier.</p>
    <div class="entries">${state.collection
      .map(
        ({ name, build }, i) => `<div class="entry saved"><button data-load="${i}">
      <span class="mini">${thumbnail(0, build[0])}</span>
      <span><strong>${esc(name)}</strong><em>${build
        .slice(1)
        .map((part, c) => parts[c + 1][part][0])
        .join(' · ')}</em></span></button>
      <button class="round" data-delete="${i}" aria-label="Supprimer ${esc(name)}">${icon('trash')}</button>
    </div>`
      )
      .join('')}</div>`
      : `
    <p>Tes créations apparaîtront ici. Enregistre ton premier sabre pour pouvoir le retrouver et le modifier.</p>
    <button class="button gold wide" data-action="save">${icon('bookmark')}Enregistrer mon sabre</button>`
  )
}
function zoomButton() {
  full = !full
  stageView.zoom(full)
  updateButtons()
}
document.addEventListener('fullscreenchange', () => {
  const active = !!document.fullscreenElement
  btn('screen').innerHTML = icon(active ? 'shrink' : 'expand')
  btn('screen').setAttribute('aria-label', active ? 'Quitter le plein écran' : 'Plein écran')
})
const actions = {
  collection,
  archives: showArchives,
  save: () => naming(true),
  rename: () => naming(false),
  close: () => dialog.close(),
  zoom: zoomButton,
  repeat: replay,
  sound() {
    state.sound = !state.sound
    updateButtons()
    persist()
    if (state.sound) sound('tick')
  },
  rotate() {
    stageView.quarterTurn()
  },
  power() {
    power = !power
    sound(power ? 'on' : 'off')
    stageView.power(power)
    updateButtons()
  },
  atelier() {
    full = false
    stageView.reset()
    category = 0
    renderPanel()
  },
  async screen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      toast('Plein écran indisponible dans cette fenêtre.')
    }
  },
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (!button) return
  const d = button.dataset
  if (!['power', 'sound'].includes(d.action)) sound('tick')
  if (d.action) actions[d.action]()
  else if ('category' in d) {
    category = +d.category
    renderPanel()
  } else if ('item' in d) {
    select(category, +d.item)
    if (!dialog.open) $('#options').children[+d.item].focus({ preventScroll: true })
  } else if ('story' in d) openStory(+d.story)
  else if ('quiz' in d) quiz(+d.quiz)
  else if ('answer' in d) {
    const key = +d.key
    if (+d.answer === archives[key].right) resonate(key)
    else {
      button.disabled = true
      $('#feedback').textContent = archives[key].hint
    }
  } else if ('rune' in d) rune(+d.rune)
  else if ('equip' in d) {
    dialog.close()
    select(...archives[+d.equip].reward)
  } else if ('load' in d) {
    const entry = state.collection[+d.load]
    state.name = entry.name
    state.build = entry.build.slice()
    dialog.close()
    category = 0
    stageView.change(state.build)
    renderPanel()
    persist()
  } else if ('delete' in d) {
    modal(
      'Supprimer ce sabre ?',
      'Collection',
      `<p>« ${esc(state.collection[+d.delete].name)} » disparaîtra de ta collection.</p>
      <button class="button gold wide" data-remove="${+d.delete}">Supprimer</button>
      <button class="text-btn" data-action="collection">Annuler</button>`
    )
  } else if ('remove' in d) {
    state.collection.splice(+d.remove, 1)
    persist()
    collection()
  }
})
$('.tabs').addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  e.preventDefault()
  const next = (category + (e.key === 'ArrowRight' ? 1 : -1) + categories.length) % categories.length
  $('.tabs').children[next].focus()
  $('.tabs').children[next].click()
})
renderPanel()
if (import.meta.env.PROD && import.meta.env.MODE !== 'portable' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => toast('Mode hors connexion indisponible.'))
}
