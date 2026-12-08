const mongoose = require('mongoose');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const HUBS_CACHE_KEY = 'hubs:all';
const hubCache = new NodeCache({ stdTTL: 60 });

async function listHubs(req, res, next) {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ hubs: cachedHubs });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ hubs });
  } catch (err) {
    return next(err);
  }
}

async function updateHub(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid hub ID.' });
    }

    const allowedFields = ['name', 'city', 'pincode', 'isOperational'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'Provide at least one valid hub field to update (name, city, pincode, isOperational).',
      });
    }

    if (updates.isOperational !== undefined && typeof updates.isOperational !== 'boolean') {
      return res.status(400).json({ message: 'isOperational must be a boolean.' });
    }

    const hub = await Hub.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({ message: 'Hub not found.' });
    }

    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      message: 'Hub updated successfully.',
      hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listHubs,
  updateHub,
  hubCache,
  HUBS_CACHE_KEY,
};
