// Confere os posts publicados no banco contra os grupos de traducao.
// Post sem grupo e tratado como escrito so em portugues: aparece so em pt (regra de 23/12/2026).
// O risco que sobra e o de 08/11/2026 ao contrario: post em ingles ou espanhol sem grupo aparece so em pt.
// Por isso o script avisa (e sai com 1) quando um slug sem grupo tem cara de ingles ou espanhol.
// Uso: npm run checar:blog   (le NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY do .env.local)
import fs from 'node:fs'
import { slugsSuspeitosDeNaoPt } from './blog-traducoes.mjs'

function lerEnv() {
  const env = { ...process.env }
  try {
    for (const linha of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
      const m = linha.match(/^([A-Z0-9_]+)=(.*)$/)
      if (m && !(m[1] in env)) env[m[1]] = m[2].replace(/^"|"$/g, '')
    }
  } catch {}
  return env
}

const env = lerEnv()
const url = env.NEXT_PUBLIC_SUPABASE_URL
const chave = env.NEXT_PUBLIC_SUPABASE_ANON_KEY
if (!url || !chave) {
  console.error('Faltam NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.')
  process.exit(2)
}

const grupos = JSON.parse(fs.readFileSync('src/data/blog-traducoes.json', 'utf8'))
const conhecidos = new Set(grupos.flatMap((g) => [g.pt, g.es, g.en]))

const r = await fetch(`${url}/rest/v1/gostoso_blog_posts?select=slug&is_published=eq.true&limit=1000`, {
  headers: { apikey: chave, Authorization: `Bearer ${chave}` },
})
if (!r.ok) {
  console.error('Banco respondeu', r.status)
  process.exit(2)
}
const posts = await r.json()
const slugs = posts.map((p) => p.slug)
const semGrupo = slugs.filter((s) => !conhecidos.has(s))
const suspeitos = slugsSuspeitosDeNaoPt(slugs, grupos)
if (suspeitos.length) {
  console.error(`Slugs sem grupo que parecem ingles ou espanhol (${suspeitos.length}); sem grupo o post so aparece em pt:`)
  for (const s of suspeitos) console.error(' -', s)
  process.exit(1)
}
if (semGrupo.length) {
  console.log(`Publicados so em portugues, sem grupo (${semGrupo.length}):`)
  for (const s of semGrupo) console.log(' -', s)
}
console.log(`Ok: ${posts.length} posts publicados, ${posts.length - semGrupo.length} em grupo e ${semGrupo.length} so em portugues.`)
