function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId || String(originHubId).trim() === '') {
    errors.push('originHubId is required.');
  }

  if (!destinationCity || String(destinationCity).trim().length < 2) {
    errors.push('destinationCity is required.');
  }

  const parsedWeight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || weightKg === '' || Number.isNaN(parsedWeight)) {
    errors.push('weightKg must be a valid number.');
  } else if (parsedWeight < 0.1 || parsedWeight > 30) {
    errors.push('weightKg must be between 0.1 and 30.');
  }

  if (!['standard', 'express'].includes(serviceType)) {
    errors.push('serviceType must be either "standard" or "express".');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: errors[0],
      errors,
    });
  }

  return next();
}

module.exports = validateParcel;
