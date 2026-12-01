import posters from '@/posters.json'

export function posterFor(idOrTitle: number | string) {
  const movie = posters.find((entry) => entry.id === idOrTitle || entry.title === idOrTitle)
  return movie?.poster_path ? `/posters/${movie.id}.jpg` : null
}
