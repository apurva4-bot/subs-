// Routes live in React Router; the address bar carries a plain name such as #learn--python--lists.
export const pathToHash = p => p.split('/').filter(Boolean).join('--')
export const hashToPath = h => '/' + h.replace(/^#/, '').split('--').filter(Boolean).join('/')
