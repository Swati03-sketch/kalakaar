import { apiRequest, queryString } from './client';

export function normalizeArtist(artist) {
  const services = artist.services || [];
  const portfolio = artist.portfolio || artist.portfolioPreview || [];
  const firstService = services[0];
  const firstWork = portfolio[0];
  const category = artist.categories?.[0];
  const image = artist.coverImage || artist.profileImage || firstWork?.image || '';

  return {
    ...artist,
    id: artist.artistId || artist.id,
    name: artist.businessName || artist.name || '',
    category: category?.name || artist.speciality || '',
    speciality: artist.speciality || category?.name || '',
    location: artist.city || artist.location?.city || artist.location || '',
    price: Number(artist.startingPrice ?? firstService?.price ?? firstWork?.price ?? 0),
    rating: Number(artist.averageRating || 0),
    image,
    description: artist.bio || artist.description || '',
    workTitle: firstWork?.caption || firstService?.name || artist.speciality || 'Portfolio',
    workDescription: firstService?.description || artist.bio || '',
    services,
    portfolio
  };
}

export async function getCategories() {
  const result = await apiRequest('/api/categories', { authenticated: false });
  return result.data;
}

export async function getArtists(filters = {}) {
  const result = await apiRequest(`/api/artists${queryString(filters)}`, { authenticated: false });
  return {
    artists: result.data.map(normalizeArtist),
    pagination: result.pagination
  };
}

export async function getArtist(artistId) {
  const result = await apiRequest(`/api/artists/${encodeURIComponent(artistId)}`, { authenticated: false });
  return normalizeArtist(result.data);
}
