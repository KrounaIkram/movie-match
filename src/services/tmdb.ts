const BASE = 'https://api.themoviedb.org/3';
const KEY ="d77109a43d9ac3caceb918f4fe18128e";


export const searchMovies = async (query: string) => {
const res = await fetch(`${BASE}/search/movie?api_key=${KEY}&query=${encodeURIComponent(query)}`);
return res.json();
};


export const popularMovies = async (page = 1) => {
const res = await fetch(`${BASE}/movie/popular?api_key=${KEY}&page=${page}`);
return res.json();
};


export const movieDetails = async (id: string) => {
const res = await fetch(`${BASE}/movie/${id}?api_key=${KEY}`);
return res.json();
};


export const posterUrl = (path: string | null) => (path ? `https://image.tmdb.org/t/p/w500${path}` : undefined);