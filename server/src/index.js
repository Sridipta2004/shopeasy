import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';

const app = express();
app.use(cors());
app.use(express.json());

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.id);
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch { res.status(401).json({ message: 'Invalid token' }); }
};
const admin = (req, res, next) => req.user?.role === 'admin' ? next() : res.status(403).json({ message: 'Admin access required' });

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role = 'customer' } = req.body;
    if (role !== 'customer') return res.status(403).json({ message: 'Admin accounts can only be created by an existing administrator.' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: sign(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { res.status(400).json({ message: error.message }); }
});
app.post('/api/auth/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) return res.status(401).json({ message: 'Invalid email or password' });
  if (req.body.role && req.body.role !== user.role) return res.status(403).json({ message: `This account is not registered as a ${req.body.role}` });
  res.json({ token: sign(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});
app.get('/api/auth/me', auth, (req, res) => res.json({ id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role }));

app.get('/api/products', async (req, res) => {
  const query = {};
  if (req.query.category) query.category = req.query.category;
  if (req.query.search) query.name = { $regex: req.query.search, $options: 'i' };
  res.json(await Product.find(query).sort('-createdAt'));
});
app.get('/api/products/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});
app.post('/api/products', auth, admin, async (req, res) => res.status(201).json(await Product.create(req.body)));
app.put('/api/products/:id', auth, admin, async (req, res) => res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })));
app.delete('/api/products/:id', auth, admin, async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.json({ message: 'Product deleted' }); });

app.post('/api/orders', auth, async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;
  if (!items?.length) return res.status(400).json({ message: 'Cart is empty' });
  const itemsPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice > 100 ? 0 : 9.99;
  const taxPrice = +(itemsPrice * 0.08).toFixed(2);
  const order = await Order.create({ user: req.user._id, items, shippingAddress, paymentMethod, itemsPrice, shippingPrice, taxPrice, totalPrice: +(itemsPrice + shippingPrice + taxPrice).toFixed(2) });
  res.status(201).json(order);
});
app.get('/api/orders/my', auth, async (req, res) => res.json(await Order.find({ user: req.user._id }).sort('-createdAt')));
app.get('/api/orders', auth, admin, async (req, res) => res.json(await Order.find().populate('user', 'name email').sort('-createdAt')));
app.patch('/api/orders/:id/status', auth, admin, async (req, res) => res.json(await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })));
app.get('/api/admin/stats', auth, admin, async (req, res) => {
  const [products, orders, users] = await Promise.all([Product.countDocuments(), Order.countDocuments(), User.countDocuments()]);
  const revenue = await Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalPrice' } } }]);
  res.json({ products, orders, users, revenue: revenue[0]?.total || 0 });
});

const seedProducts = [
  { name: 'Nova Wireless Headphones', description: 'Immersive wireless sound with active noise cancellation.', price: 149.99, compareAtPrice: 189.99, category: 'Audio', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800', stock: 32, featured: true, rating: 4.8 },
  { name: 'Arc Smart Watch', description: 'A refined fitness companion with a vivid always-on display.', price: 229, compareAtPrice: 279, category: 'Wearables', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800', stock: 18, featured: true, rating: 4.7 },
  { name: 'Aura Sunglasses', description: 'Polarized lenses in a lightweight everyday frame.', price: 89, category: 'Accessories', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800', stock: 24, featured: false, rating: 4.6 },
  { name: 'Studio Speaker', description: 'Room-filling sound with crisp detail and warm bass.', price: 199, compareAtPrice: 249, category: 'Audio', image: 'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=800', stock: 12, featured: true, rating: 4.9 },
  { name: 'Minimal Desk Lamp', description: 'Adjustable task lighting with a modern brushed finish.', price: 79, category: 'Home', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800', stock: 41, featured: false, rating: 4.5 },
  { name: 'Everyday Backpack', description: 'A durable, weather-resistant bag for work and weekends.', price: 119, category: 'Bags', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800', stock: 27, featured: true, rating: 4.8 }
];

const start = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    if (await Product.countDocuments() === 0) await Product.insertMany(seedProducts);
    if (!(await User.findOne({ email: 'admin@shopeasy.com' }))) await User.create({ name: 'Admin', email: 'admin@shopeasy.com', password: 'admin123', role: 'admin' });
  } catch (error) { console.warn('MongoDB unavailable. API will continue without database:', error.message); }
  app.listen(process.env.PORT || 5000, () => console.log(`ShopEasy API running on http://localhost:${process.env.PORT || 5000}`));
};
start();
