const crypto = require('crypto');
const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const User = require('../models/User');
const parcelEvents = require('../events/parcelEvents');

const ALLOWED_TRANSITIONS = {
  booked: ['in-transit', 'cancelled'],
  'in-transit': ['out-for-delivery'],
  'out-for-delivery': ['delivered'],
  delivered: [],
  cancelled: [],
};

function generateTrackingId() {
  const timePart = Date.now().toString(36).toUpperCase().slice(-5);
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SP-${timePart}${randPart}`;
}

async function createParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!mongoose.isValidObjectId(originHubId)) {
      return res.status(400).json({ message: 'Invalid origin hub ID.' });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        message: 'Selected origin hub is unavailable or not operational.',
      });
    }

    const numericWeight = Number(weightKg);
    const multiplier = serviceType === 'express' ? 1.5 : 1;
    // Compute charge strictly on the server
    const charge = Math.round((50 + 20 * numericWeight) * multiplier);

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: String(destinationCity).trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
      status: 'booked',
    });

    await parcel.populate('originHubId', 'name city');

    const customer = await User.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email,
    });

    return res.status(201).json({
      message: 'Parcel booked successfully.',
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

async function getAllParcels(req, res, next) {
  try {
    const parcels = await Parcel.find()
      .select('_id trackingId destinationCity weightKg serviceType status charge originHubId createdAt')
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({ parcels });
  } catch (err) {
    return next(err);
  }
}

async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({ parcels });
  } catch (err) {
    return next(err);
  }
}

async function cancelParcel(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid parcel ID.' });
    }

    const parcel = await Parcel.findOne({ _id: id, customerId: req.user.id });
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        message: `Cannot cancel parcel with status "${parcel.status}". Only booked parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      message: 'Parcel cancelled successfully.',
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateParcelStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid parcel ID.' });
    }

    const nextStatus = req.body?.status;
    if (!nextStatus) {
      return res.status(400).json({ message: 'Target status is required.' });
    }

    const parcel = await Parcel.findById(id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    const allowedNext = ALLOWED_TRANSITIONS[parcel.status] || [];
    if (!allowedNext.includes(nextStatus)) {
      return res.status(400).json({
        message: `Invalid status transition from "${parcel.status}" to "${nextStatus}".`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      message: 'Parcel status updated successfully.',
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createParcel,
  getAllParcels,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
