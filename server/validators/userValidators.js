const PROFILE_FIELDS = ['name', 'phone', 'profileImage', 'location', 'address'];
const ADMIN_FIELDS = [...PROFILE_FIELDS, 'status'];
const ACCOUNT_STATUSES = ['active', 'pending', 'rejected', 'disabled', 'suspended'];

function validateFields(allowedFields) {
  return function validate(req, res, next) {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ success: false, message: 'A JSON object is required' });
    }

    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));
    if (unknownFields.length) {
      return res.status(400).json({
        success: false,
        message: `Fields cannot be updated here: ${unknownFields.join(', ')}`
      });
    }
    if (!Object.keys(body).length) {
      return res.status(400).json({ success: false, message: 'At least one field must be provided' });
    }

    const updates = {};
    for (const [field, value] of Object.entries(body)) {
      if (field === 'location' && value && typeof value === 'object' && !Array.isArray(value)) {
        const allowedLocationFields = ['city', 'state', 'country', 'latitude', 'longitude'];
        if (Object.keys(value).some((key) => !allowedLocationFields.includes(key))) {
          return res.status(400).json({ success: false, message: 'Location contains unsupported fields' });
        }
        if (Object.values(value).some((item) => typeof item !== 'string' && typeof item !== 'number')) {
          return res.status(400).json({ success: false, message: 'Location values must be strings or numbers' });
        }
        updates[field] = value;
        continue;
      }

      if (field === 'status') {
        if (!ACCOUNT_STATUSES.includes(value)) {
          return res.status(400).json({ success: false, message: `status must be one of: ${ACCOUNT_STATUSES.join(', ')}` });
        }
        updates[field] = value;
        continue;
      }

      if (field === 'profileImage' && (value === null || value === '')) {
        updates[field] = value;
        continue;
      }
      if (typeof value !== 'string') {
        return res.status(400).json({ success: false, message: `${field} must be a string` });
      }
      const trimmedValue = value.trim();
      const maxLength = field === 'address' ? 500 : field === 'profileImage' ? 2048 : 150;
      if (trimmedValue.length > maxLength) {
        return res.status(400).json({ success: false, message: `${field} must be ${maxLength} characters or fewer` });
      }
      if (field === 'name' && !trimmedValue) {
        return res.status(400).json({ success: false, message: 'name cannot be empty' });
      }
      if (field === 'phone' && trimmedValue && !/^\+?[0-9 ()-]{7,20}$/.test(trimmedValue)) {
        return res.status(400).json({ success: false, message: 'phone must be a valid phone number' });
      }
      if (field === 'profileImage' && trimmedValue) {
        try {
          if (new URL(trimmedValue).protocol !== 'https:') throw new Error('Invalid image URL');
        } catch (_error) {
          return res.status(400).json({ success: false, message: 'profileImage must be a valid HTTPS URL' });
        }
      }
      updates[field] = trimmedValue;
    }

    req.validatedBody = updates;
    return next();
  };
}

module.exports = {
  validateOwnProfileUpdate: validateFields(PROFILE_FIELDS),
  validateAdminUserUpdate: validateFields(ADMIN_FIELDS),
  validateAccountStatus: validateFields(['status'])
};
