import { hydrate } from 'preact-iso'
import { isEmbedPath } from './frameAncestors'
import { initExternals, initSupabaseExternal } from './data/externals'
import { App } from './App'

if (isEmbedPath(window.location.pathname)) initSupabaseExternal()
else initExternals()

const root = document.getElementById('root')
if (!root) throw new Error('Root element not found')

hydrate(<App />, root)
