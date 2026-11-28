import { mkdir, readFile, writeFile } from 'node:fs/promises'

const webDir = new URL('..', import.meta.url)
const postersFile = new URL('src/posters.json', webDir)
const postersDir = new URL('public/posters/', webDir)

async function readApiKey() {
  const env = await readFile(new URL('.env.local', webDir), 'utf8')
  const line = env.split('\n').find((row) => row.startsWith('TMDB_API_KEY='))
  if (!line) throw new Error('TMDB_API_KEY is missing from web/.env.local')
  return line.slice('TMDB_API_KEY='.length).trim().replace(/^["']|["']$/g, '')
}

function normalize(title) {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

async function search(apiKey, movie) {
  const url = new URL('https://api.themoviedb.org/3/search/movie')
  url.search = new URLSearchParams({
    api_key: apiKey,
    query: movie.title,
    primary_release_year: movie.year,
  })
  const response = await fetch(url)
  if (!response.ok) throw new Error(`TMDB search failed with HTTP ${response.status}`)
  return (await response.json()).results
}

async function details(apiKey, tmdbId) {
  const url = new URL(`https://api.themoviedb.org/3/movie/${tmdbId}`)
  url.search = new URLSearchParams({ api_key: apiKey })
  const response = await fetch(url)
  if (!response.ok) throw new Error(`TMDB lookup failed with HTTP ${response.status}`)
  return response.json()
}

async function download(posterPath, movieId) {
  const response = await fetch(`https://image.tmdb.org/t/p/w342${posterPath}`)
  if (!response.ok) throw new Error(`Poster download failed with HTTP ${response.status}`)
  const image = Buffer.from(await response.arrayBuffer())
  await writeFile(new URL(`${movieId}.jpg`, postersDir), image)
}

const apiKey = await readApiKey()
const movies = JSON.parse(await readFile(postersFile, 'utf8'))
const uncertain = []
await mkdir(postersDir, { recursive: true })

for (const movie of movies) {
  try {
    if (movie.tmdb_id) {
      const pinned = await details(apiKey, movie.tmdb_id)
      movie.poster_path = pinned.poster_path
      await download(movie.poster_path, movie.id)
      console.log(`ok  ${movie.id} ${movie.title} -> pinned tmdb ${movie.tmdb_id} (${pinned.title}, ${pinned.release_date})`)
      continue
    }
    const results = await search(apiKey, movie)
    const matches = results.filter(
      (result) =>
        result.release_date?.startsWith(String(movie.year)) &&
        [result.title, result.original_title].some(
          (title) => normalize(title) === normalize(movie.title),
        ),
    )
    if (matches.length !== 1 || !matches[0].poster_path) {
      const candidates = results
        .slice(0, 3)
        .map((result) => `${result.title} (${result.release_date}, tmdb ${result.id})`)
      uncertain.push(`${movie.id} ${movie.title} (${movie.year}): ${matches.length} exact matches; top results: ${candidates.join('; ') || 'none'}`)
      continue
    }
    movie.tmdb_id = matches[0].id
    movie.poster_path = matches[0].poster_path
    await download(movie.poster_path, movie.id)
    console.log(`ok  ${movie.id} ${movie.title} -> tmdb ${movie.tmdb_id}`)
  } catch (error) {
    uncertain.push(`${movie.id} ${movie.title}: ${error.message}`)
  }
}

await writeFile(postersFile, `${JSON.stringify(movies, null, 2)}\n`)
console.log(`\n${movies.length - uncertain.length} of ${movies.length} posters saved.`)
if (uncertain.length) console.log(`Needs a manual decision:\n${uncertain.join('\n')}`)
