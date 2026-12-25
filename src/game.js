export const categories = ['Cristal', 'Émetteur', 'Poignée', 'Pommeau', 'Finition']
export const colors = ['#288bff', '#28f693', '#b865ff', '#ffbf22', '#ff3042', '#c9e8ff']
export const metals = [
  ['#ccd2db', '#eab16b', '#323640'],
  ['#666d78', '#bbc5d2', '#292c32'],
  ['#e38f62', '#ffd39c', '#482b21'],
  ['#ede7d7', '#fcbd67', '#424248'],
  ['#393447', '#d4afff', '#241c32'],
  ['#f5c46e', '#fff2c9', '#513924'],
]

// Each design points to an archive that inspired it. Designs and titles are original.
export const parts = [
  [
    [
      'Bleu',
      'Dans les grottes glacées d’Ilum, les jeunes Jedi cherchaient le cristal qui les appelait.',
      0,
    ],
    [
      'Vert',
      'Le kyber résonne avec la Force. Un lien unique se forme entre le cristal et le Jedi qui le choisit.',
      1,
    ],
    [
      'Violet',
      'Une lame violette est rare. Sa couleur ne suffit pourtant pas à révéler le caractère de son porteur.',
      2,
    ],
    ['Jaune', 'Les gardes du Temple Jedi de Coruscant portaient des sabres à double lame jaune.', 3],
    [
      'Rouge',
      'Un adepte du côté obscur peut imposer sa volonté à un cristal kyber et le faire « saigner ».',
      4,
    ],
    [
      'Blanc',
      'Un cristal qui a saigné peut être purifié. La lame qu’il produit alors brille d’une lumière blanche.',
      5,
    ],
  ],
  [
    [
      'Zénith',
      'Deux ailettes protègent la lentille. Leur profil évoque les pics qui entourent le temple d’Ilum.',
      0,
    ],
    [
      'Orbite',
      'Les larges anneaux de cette pièce rappellent les terrasses circulaires de la Cité sainte de Jedha.',
      1,
    ],
    [
      'Flèche',
      'Trois pointes fines encadrent la lame, à la manière des aiguilles d’un ancien observatoire.',
      2,
    ],
    ['Bastion', 'Un large col et des évents courts inspirés de l’armure des gardes du Temple.', 3],
    [
      'Faille',
      'Entre les deux couronnes, le cœur du sabre reste visible comme une braise dans une fissure.',
      4,
    ],
    [
      'Aurore',
      'Les arches de cet émetteur laissent filtrer la lueur du kyber comme le soleil entre les glaces.',
      0,
    ],
  ],
  [
    [
      'Nomade',
      'Un manchon sombre strié d’anneaux de métal. Les rainures évoquent les sillons des vents de Jedha.',
      1,
    ],
    [
      'Vigie',
      'Des bandes longitudinales aux reflets froids, inspirées des piliers du Temple de Coruscant.',
      3,
    ],
    [
      'Dune',
      'Des lanières couleur fauve, enroulées par un artisan qui aurait traversé les déserts de Jedha.',
      1,
    ],
    ['Halo', 'Trois segments de métal poli séparés par des anneaux couleur de nuit.', 5],
    [
      'Obscure',
      'Une armure de plaques noires souligne les rares éclats de lumière au creux du manche.',
      4,
    ],
    [
      'Mirage',
      'Une alternance de spirales et de métal nu en souvenir des caravanes de la Cité sainte.',
      1,
    ],
  ],
  [
    ['Nexus', 'Un pommeau à ailettes cerclé de métal, inspiré des voûtes du sanctuaire d’Ilum.', 0],
    [
      'Sillage',
      'Une base arrondie surmontée de trois anneaux, comme les vagues d’un lac souterrain.',
      5,
    ],
    ['Exil', 'Un cylindre effilé et sombre, patiné par de longs voyages aux confins de la galaxie.', 4],
    ['Citadelle', 'Huit remparts courts forment une couronne autour du pommeau.', 3],
    ['Équinoxe', 'Une succession de disques fins qui rappellent les orbites d’un système lointain.', 2],
    [
      'Oracle',
      'Ce pommeau abrite un point de lumière, souvenir d’une étoile disparue des cartes stellaires.',
      2,
    ],
  ],
  [
    [
      'Alliage',
      'De l’acier clair et des touches de laiton. Cette finition évoque les ornements des temples Jedi.',
      0,
    ],
    [
      'Graphite',
      'Un métal gris profond aux liserés argentés, pour laisser la lame capter le regard.',
      4,
    ],
    ['Cuivre', 'Des reflets chauds, comme les roches de Jedha au coucher de ses astres.', 1],
    ['Ivoire', 'Une céramique nacrée aux bords dorés inspirée des masques des gardes du Temple.', 3],
    [
      'Éclipse',
      'Une patine sombre irisée de violet et des reflets qui changent au gré de la lumière.',
      2,
    ],
    ['Solaire', 'Un éclat d’or pâle qui rappelle les sabres cérémoniels du Temple de Coruscant.', 3],
  ],
]

export const archives = [
  {
    title: 'Les grottes d’Ilum',
    location: 'Ilum',
    reward: [1, 5],
    lore: 'Au cours du rite de la Cueillette, les novices Jedi pénétraient dans les grottes de glace d’Ilum. Chaque novice devait surmonter une peur ou un obstacle personnel pour trouver le cristal qui l’appelait.',
    scene:
      'La glace se fend sous tes pas. Une multitude de cristaux étincellent, mais seul un faible écho répond à ta respiration. Que suis-tu ?',
    answers: ['Le plus grand des cristaux', 'L’écho qui résonne en moi', 'Les traces du groupe'],
    right: 1,
    hint: 'À la Cueillette, chaque novice entend son propre appel.',
  },
  {
    title: 'La cité du kyber',
    location: 'Jedha',
    reward: [2, 5],
    lore: 'Bien avant l’Empire, des pèlerins de traditions très différentes venaient sur la lune de Jedha. Riche en kyber, elle accueillait une Cité sainte où les Gardiens des Whills veillaient sur le temple du Kyber.',
    scene:
      'Une pèlerine te confie une carte effacée. Elle cherche les protecteurs du temple de Jedha. Vers qui l’orientes-tu ?',
    answers: ['Les gardes de Coruscant', 'Les pilotes de la Rébellion', 'Les Gardiens des Whills'],
    right: 2,
    hint: 'Le temple du Kyber était sous la protection d’un ordre de Jedha.',
  },
  {
    title: 'Le cœur du sabre',
    location: 'Archives Jedi',
    reward: [3, 5],
    lore: 'Le cristal kyber focalise l’énergie du sabre et entre en résonance avec la Force. La couleur d’une lame ne donne pas un classement universel des Jedi par fonction ou par tempérament.',
    scene:
      'Dans une malle, tu découvres un sabre à lame violette. Que peux-tu affirmer sur son ancien propriétaire à partir de cette seule couleur ?',
    answers: ['Son rôle reste inconnu', 'Il était forcément maître', 'Il commandait la garde'],
    right: 0,
    hint: 'Une couleur peut être rare sans indiquer un rang.',
  },
  {
    title: 'Les sentinelles masquées',
    location: 'Coruscant',
    reward: [4, 5],
    lore: 'Les gardes du Temple Jedi dissimulaient leur identité sous des robes et des masques identiques. Leur fonction exigeait le détachement. Leurs sabres à double lame jaune les distinguaient des autres Jedi.',
    scene:
      'Un fragment d’hologramme montre un garde masqué en faction. Pour restaurer la projection, quelle arme ajoutes-tu à sa silhouette ?',
    answers: ['Une lame simple verte', 'Deux lames jaunes sur un manche', 'Deux sabres bleus séparés'],
    right: 1,
    hint: 'Les gardes partageaient une arme reconnaissable à ses deux extrémités.',
  },
  {
    title: 'Le saignement',
    location: 'Archives Sith',
    reward: [0, 4],
    lore: 'Pour obtenir une lame rouge, les Sith soumettent un cristal kyber au côté obscur. En y déversant leur colère et leur douleur, ils le font « saigner ». Ce rituel altère le cristal lui-même.',
    scene:
      'Un éclat rouge pulse dans un écrin abandonné. Les archives portent trois annotations contradictoires. Laquelle décrit ce qui a changé le cristal ?',
    answers: [
      'La chaleur du soleil',
      'Le vieillissement du métal',
      'La volonté imposée par le côté obscur',
    ],
    right: 2,
    hint: 'Le mot « saignement » décrit une altération par la Force.',
  },
  {
    title: 'Une seconde lumière',
    location: 'Archives Jedi',
    reward: [0, 5],
    lore: 'Le saignement d’un cristal n’est pas irréversible. Grâce à la Force, on peut guérir un kyber corrompu en le purifiant. Libéré de l’influence du côté obscur, il peut produire une lame blanche.',
    scene:
      'Un cristal meurtri vient de retrouver son équilibre. Tu refermes le manche et actives le sabre. Quelle lumière te confirme la purification ?',
    answers: ['Un blanc éclatant', 'Un rouge plus profond', 'Une lumière noire'],
    right: 0,
    hint: 'Le cristal purifié a perdu la couleur du saignement.',
  },
]

export const initial = () => ({
  name: 'Écho d’Ilum',
  build: [0, 0, 0, 0, 0],
  unlocked: [],
  collection: [],
  sound: true,
})
export const keyFor = (category, index) =>
  archives.findIndex(({ reward: [c, i] }) => category === c && index === i)
export function locked(state, category, index) {
  const key = keyFor(category, index)
  return key !== -1 && !state.unlocked.includes(key)
}
export function rewardLabel(key) {
  const [c, i] = archives[key].reward
  return categories[c] + ' ' + (c === 0 ? parts[c][i][0].toLowerCase() : parts[c][i][0])
}

export function restore(raw) {
  const clean = initial()
  if (!raw) return clean
  if (Array.isArray(raw.unlocked))
    clean.unlocked = archives.flatMap((_, i) => (raw.unlocked.includes(i) ? [i] : []))
  const valid = (entry) =>
    typeof entry?.name === 'string' &&
    entry.name.trim() &&
    entry.name.length <= 24 &&
    Array.isArray(entry.build) &&
    entry.build.length === categories.length &&
    categories.every(
      (_, c) =>
        Number.isInteger(entry.build[c]) && parts[c][entry.build[c]] && !locked(clean, c, entry.build[c])
    )
  if (valid(raw)) {
    clean.name = raw.name
    clean.build = raw.build
  }
  if (Array.isArray(raw.collection)) clean.collection = raw.collection.filter(valid)
  clean.sound = raw.sound !== false
  return clean
}
