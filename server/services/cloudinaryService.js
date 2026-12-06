const crypto = require('node:crypto');
const { v2: cloudinary } = require('cloudinary');

function getConfig() {
  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: apiSecret, CLOUDINARY_UPLOAD_PRESET: uploadPreset } = process.env;
  const missing = [
    ['CLOUDINARY_CLOUD_NAME', cloudName],
    ['CLOUDINARY_API_KEY', apiKey],
    ['CLOUDINARY_API_SECRET', apiSecret],
    ['CLOUDINARY_UPLOAD_PRESET', uploadPreset]
  ].filter(([, value]) => !value).map(([name]) => name);
  if (missing.length) {
    const error = new Error(`Cloudinary is not configured; set ${missing.join(', ')}`);
    error.code = 'CLOUDINARY_NOT_CONFIGURED';
    throw error;
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return { cloudName, apiKey, apiSecret, uploadPreset };
}

function getPortfolioUploadSignature(uid) {
  const config = getConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `kalakaar/portfolio/${uid}/${crypto.randomUUID()}`;
  const paramsToSign = {
    overwrite: false,
    public_id: publicId,
    timestamp,
    upload_preset: config.uploadPreset
  };
  return {
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    uploadPreset: config.uploadPreset,
    publicId,
    timestamp,
    signature: cloudinary.utils.api_sign_request(paramsToSign, config.apiSecret)
  };
}

async function deletePortfolioUpload(uid, publicId) {
  getConfig();
  const prefix = `kalakaar/portfolio/${uid}/`;
  if (typeof publicId !== 'string' || !publicId.startsWith(prefix) || publicId.includes('..')) {
    const error = new Error('The uploaded asset does not belong to this seller');
    error.code = 'CLOUDINARY_ASSET_FORBIDDEN';
    throw error;
  }
  return cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
}

module.exports = { getPortfolioUploadSignature, deletePortfolioUpload };
