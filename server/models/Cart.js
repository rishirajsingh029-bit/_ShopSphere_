import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  image: String,
  price: Number,
  discountPrice: Number,
  quantity: { type: Number, required: true, min: 1, default: 1 },
  stock: Number,
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller' },
});

const savedItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  image: String,
  price: Number,
  discountPrice: Number,
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller' },
});

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
    savedForLater: [savedItemSchema],
  },
  { timestamps: true }
);

const Cart = mongoose.model('Cart', cartSchema);
export default Cart;
