import { apiRequest } from './client';

export async function getMyPortfolio() {
  const result = await apiRequest('/api/artists/me/portfolio');
  return result.data;
}

export async function createPortfolioItem(item) {
  const result = await apiRequest('/api/artists/me/portfolio', {
    method: 'POST',
    body: item
  });
  return result.data;
}
