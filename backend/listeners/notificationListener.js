import parcelEvents from '../events/parcelEvents.js';

parcelEvents.on('parcel-booked', async (payload) => {
  try {
    const started = new Date().toISOString();
    console.log(`[NOTIFY] start ${started} ${payload.trackingId} ${payload.destinationCity}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${payload.trackingId} ${payload.customerEmail}`);
  } catch (error) {
    console.error('[NOTIFY] listener error:', error.message);
  }
});
