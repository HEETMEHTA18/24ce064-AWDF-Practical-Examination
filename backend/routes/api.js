import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import NodeCache from 'node-cache';
import mongoose from 'mongoose';
import Customer from '../models/Customer.js';
import Hub from '../models/Hub.js';
import Parcel from '../models/Parcel.js';
import { authGuard } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';
import { validateParcel } from '../middleware/validateParcel.js';
import parcelEvents from '../events/parcelEvents.js';

const router = express.Router();
const hubCache = new NodeCache({ stdTTL: 60, checkperiod: 60 });
const HUB_CACHE_KEY = 'hubs:all';

router.post('/auth/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'name, email and password are required' });
    const existing = await Customer.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ success: false, message: 'Email is already registered' });
    const customer = await Customer.create({ name, email, password: await bcrypt.hash(password, 10), phone, role: 'customer' });
    res.status(201).json({ success: true, data: { id: customer._id, name: customer.name, email: customer.email, role: customer.role } });
  } catch (error) { next(error); }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'email and password are required' });
    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!customer || !(await bcrypt.compare(password, customer.password))) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    const token = jwt.sign({ id: customer._id.toString(), role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ success: true, data: { customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role }, token, role: customer.role } });
  } catch (error) { next(error); }
});

router.get('/hubs', async (req, res, next) => {
  try {
    const cached = hubCache.get(HUB_CACHE_KEY);
    if (cached) { res.set('X-Cache', 'HIT'); return res.json({ success: true, data: cached }); }
    const hubs = await Hub.find().sort({ name: 1 });
    hubCache.set(HUB_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, data: hubs });
  } catch (error) { next(error); }
});

router.patch('/hubs/:id', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del(HUB_CACHE_KEY);
    res.json({ success: true, data: hub });
  } catch (error) { next(error); }
});

router.post('/parcels', authGuard, authorize('customer', 'admin'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    if (!mongoose.isValidObjectId(originHubId)) return res.status(400).json({ success: false, message: 'A valid originHubId is required' });
    const hub = await Hub.findById(originHubId);
    if (!hub) return res.status(400).json({ success: false, message: 'Origin hub does not exist' });
    if (!hub.isOperational) return res.status(400).json({ success: false, message: 'Origin hub is not operational' });
    const base = 50 + 20 * weightKg;
    const charge = Math.round(serviceType === 'express' ? base * 1.5 : base);
    const trackingId = `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const parcel = await Parcel.create({ trackingId, customerId: req.user.id, originHubId, destinationCity, weightKg, serviceType, charge });
    const customer = await Customer.findById(req.user.id);
    parcelEvents.emit('parcel-booked', { trackingId, destinationCity, customerEmail: customer?.email || 'unknown@example.com' });
    res.status(201).json({ success: true, data: await parcel.populate('originHubId', 'name city') });
  } catch (error) { next(error); }
});

router.get('/parcels/my', authGuard, authorize('customer', 'admin'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).populate('originHubId', 'name city').sort({ createdAt: -1 });
    res.json({ success: true, data: parcels });
  } catch (error) { next(error); }
});

router.patch('/parcels/:id/cancel', authGuard, authorize('customer', 'admin'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.customerId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'You can only cancel your own parcel' });
    if (parcel.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, data: await parcel.populate('originHubId', 'name city') });
  } catch (error) { next(error); }
});

router.patch('/parcels/:id/status', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    const flow = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
    const currentIndex = flow.indexOf(parcel.status);
    const nextIndex = flow.indexOf(req.body.status);
    if (currentIndex === -1 || nextIndex !== currentIndex + 1) return res.status(400).json({ success: false, message: 'Status move must follow the forward booking flow' });
    parcel.status = req.body.status;
    await parcel.save();
    res.json({ success: true, data: await parcel.populate('originHubId', 'name city') });
  } catch (error) { next(error); }
});

export default router;
