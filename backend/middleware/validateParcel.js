export function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;
  const allowed = ['standard', 'express'];

  if (!destinationCity || String(destinationCity).trim() === '') {
    return res.status(400).json({ success: false, message: 'destinationCity is required' });
  }
  if (typeof weightKg !== 'number' || weightKg < 0.1 || weightKg > 30) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number between 0.1 and 30' });
  }
  if (!allowed.includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }
  next();
}
