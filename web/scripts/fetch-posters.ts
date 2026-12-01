import { mkdir, readFile, writeFile } from 'node:fs/promises'

type PosterEntry = {
  id: number
  title: string
  year: number
  tmdb_id?: number
  poster_path?: string | null
}

type TmdbMovie = {
  id: number
  title: string
  original_title: string
  release_date?: string
  poster_path: string | null
}

const webDirectory = new URL('..', import.meta.url)
const postersFile = new URL('src/posters.json', webDirectory)
const postersDirectory = new URL('public/posters/', webDirectory)

const apiKey = process.env.TMDB_API_KEY
if (!apiKey) throw new Error('TMDB_API_KEY is missing from web/.env.local')

function normalize(title: string) {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

async function tmdb<Data>(path: string, parameters: Record<string, string> = {}): Promise<Data> {
  const url = new URL(`https://api.themoviedb.org/3/${path}`)
  url.search = new URLSearchParams({ api_key: apiKey!, ...parameters }).toString()
  const response = await fetch(url)
  if (!response.ok) throw new Error(`TMDB request failed with HTTP ${response.status}`)
  return response.json() as Promise<Data>
}

async function search(movie: PosterEntry) {
  const { results } = await tmdb<{ results: TmdbMovie[] }>('search/movie', {
    query: movie.title,
    primary_release_year: String(movie.year),
  })
  return results
}

async function download(posterPath: string, movieId: number) {
  const response = await fetch(`https://image.tmdb.org/t/p/w342${posterPath}`)
  if (!response.ok) throw new Error(`Poster download failed with HTTP ${response.status}`)
  await writeFile(new URL(`${movieId}.jpg`, postersDirectory), Buffer.from(await response.arrayBuffer()))
}

const movies: PosterEntry[] = JSON.parse(await readFile(postersFile, 'utf8'))
const uncertain: string[] = []
await mkdir(postersDirectory, { recursive: true })

for (const movie of movies) {
  try {
    if (movie.tmdb_id) {
      const pinned = await tmdb<TmdbMovie>(`movie/${movie.tmdb_id}`)
      if (!pinned.poster_path) throw new Error('the pinned TMDB movie has no poster')
      movie.poster_path = pinned.poster_path
      await download(pinned.poster_path, movie.id)
      console.log(
        `ok  ${movie.id} ${movie.title} -> pinned tmdb ${movie.tmdb_id} (${pinned.title}, ${pinned.release_date})`,
      )
      continue
    }
    const results = await search(movie)
    const matches = results.filter(
      (result) =>
        result.release_date?.startsWith(String(movie.year)) &&
        [result.title, result.original_title].some(
          (title) => normalize(title) === normalize(movie.title),
        ),
    )
    const match = matches.length === 1 ? matches[0] : undefined
    if (!match?.poster_path) {
      const candidates = results
        .slice(0, 3)
        .map((result) => `${result.title} (${result.release_date}, tmdb ${result.id})`)
      uncertain.push(
        `${movie.id} ${movie.title} (${movie.year}): ${matches.length} exact matches; top results: ${candidates.join('; ') || 'none'}`,
      )
      continue
    }
    movie.tmdb_id = match.id
    movie.poster_path = match.poster_path
    await download(match.poster_path, movie.id)
    console.log(`ok  ${movie.id} ${movie.title} -> tmdb ${movie.tmdb_id}`)
  } catch (error) {
    uncertain.push(`${movie.id} ${movie.title}: ${error instanceof Error ? error.message : error}`)
  }
}

await writeFile(postersFile, `${JSON.stringify(movies, null, 2)}\n`)
console.log(`\n${movies.length - uncertain.length} of ${movies.length} posters saved.`)
if (uncertain.length) console.log(`Needs a manual decision:\n${uncertain.join('\n')}`)
