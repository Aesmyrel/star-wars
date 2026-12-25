const pieces = import.meta.glob('./images/part-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
export const partImage = (category, item) => pieces[`./images/part-${category}-${item}.webp`]
