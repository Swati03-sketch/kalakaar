import { apiRequest, queryString } from './client';
import { artists as demoArtists, demoCategories } from '../data/artists';

const useDemoData = import.meta.env.DEV;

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
  if (useDemoData) return demoCategories;

  const result = await apiRequest('/api/categories', { authenticated: false });
  return result.data;
}

export async function getArtists(filters = {}) {
  if (useDemoData) {
    const query = String(filters.q || '').trim().toLocaleLowerCase();
    const city = String(filters.city || '').trim().toLocaleLowerCase();
    const postalCode = String(filters.postalCode || '').replace(/\s/g, '');
    const category = String(filters.category || '').toLocaleLowerCase();
    const minPrice = filters.minPrice === undefined ? undefined : Number(filters.minPrice);
    const maxPrice = filters.maxPrice === undefined ? undefined : Number(filters.maxPrice);
    const minRating = filters.minRating === undefined ? undefined : Number(filters.minRating);
    const matches = demoArtists.filter(artist => {
      const searchableText = [
        artist.name,
        artist.category,
        artist.speciality,
        artist.location,
        artist.description,
        artist.workTitle,
        artist.workDescription
      ].join(' ').toLocaleLowerCase();
      const artistCategory = artist.categories[0];

      return (!query || searchableText.includes(query))
        && (!city || artist.location.toLocaleLowerCase() === city)
        && (!postalCode || artist.postalCode.replace(/\s/g, '') === postalCode)
        && (!category || artistCategory.id.toLocaleLowerCase() === category || artistCategory.name.toLocaleLowerCase() === category)
        && (minPrice === undefined || artist.price >= minPrice)
        && (maxPrice === undefined || artist.price <= maxPrice)
        && (minRating === undefined || artist.rating >= minRating);
    });

    const comparators = {
      rating: (a, b) => b.rating - a.rating,
      price_low: (a, b) => a.price - b.price,
      price_high: (a, b) => b.price - a.price
    };
    const sorted = [...matches].sort(comparators[filters.sort] || (() => 0));
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Number(filters.limit) || sorted.length || 1);
    const offset = (page - 1) * limit;

    return {
      artists: sorted.slice(offset, offset + limit).map(normalizeArtist),
      pagination: {
        total: sorted.length,
        page,
        pageSize: limit,
        totalPages: Math.ceil(sorted.length / limit)
      }
    };
  }

  const result = await apiRequest(`/api/artists${queryString(filters)}`, { authenticated: false });
  return {
    artists: result.data.map(normalizeArtist),
    pagination: result.pagination
  };
}

export async function getArtist(artistId) {
  if (useDemoData) {
    const artist = demoArtists.find(item => item.id === artistId);
    if (!artist) throw new Error('Artist not found');
    return normalizeArtist(artist);
  }

  const result = await apiRequest(`/api/artists/${encodeURIComponent(artistId)}`, { authenticated: false });
  return normalizeArtist(result.data);
}
