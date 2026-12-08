const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async (payload) => {
  try {
    const { trackingId, destinationCity, customerEmail } = payload || {};
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} — SMS queued for ${customerEmail || 'customer'} (${trackingId} -> ${destinationCity})`
    );
    await delay(2000);
    console.log(
      `[NOTIFY] done ${new Date().toISOString()} — SMS sent for ${trackingId}`
    );
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});

module.exports = parcelEvents;
