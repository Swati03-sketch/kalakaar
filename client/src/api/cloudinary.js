import { apiRequest } from './client';

export async function uploadPortfolioImage(file) {
  const result = await apiRequest('/api/artists/me/portfolio/upload-signature', { method: 'POST' });
  const signed = result.data;
  const form = new FormData();
  form.append('file', file);
  form.append('api_key', signed.apiKey);
  form.append('timestamp', String(signed.timestamp));
  form.append('public_id', signed.publicId);
  form.append('upload_preset', signed.uploadPreset);
  form.append('overwrite', 'false');
  form.append('signature', signed.signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`, {
    method: 'POST',
    body: form
  });
  const uploaded = await response.json().catch(() => null);
  if (!response.ok || !uploaded?.secure_url || !uploaded?.public_id) {
    throw new Error(uploaded?.error?.message || 'Cloudinary could not upload this image.');
  }

  const image = uploaded.secure_url.replace('/image/upload/', '/image/upload/f_auto/q_auto/');
  return { image, publicId: uploaded.public_id };
}

export async function deletePortfolioUpload(publicId) {
  return apiRequest('/api/artists/me/portfolio/upload', {
    method: 'DELETE',
    body: { publicId }
  });
}
