import mongoose from 'mongoose';
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, default: 0 },
  category: { type: String, required: true },
  image: { type: String, required: true },
  stock: { type: Number, default: 0, min: 0 },
  featured: { type: Boolean, default: false },
  rating: { type: Number, default: 4.5, min: 0, max: 5 }
}, { timestamps: true });
export default mongoose.model('Product', productSchema);
