import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  image: String,
  price: Number,
  quantity: Number,
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller' },
});

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['ordered', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'],
    required: true,
  },
  note: String,
  timestamp: { type: Date, default: Date.now },
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderItems: [orderItemSchema],
    shippingAddress: {
      fullName: String,
      phone: String,
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: String,
    },
    paymentMethod: { type: String, default: 'razorpay' },
    paymentResult: {
      id: String,
      status: String,
      email: String,
    },
    itemsPrice: { type: Number, required: true, default: 0 },
    taxPrice: { type: Number, required: true, default: 0 },
    shippingPrice: { type: Number, required: true, default: 0 },
    discountAmount: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true, default: 0 },
    coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    status: {
      type: String,
      enum: ['ordered', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'ordered',
    },
    statusHistory: [statusHistorySchema],
    isDelivered: { type: Boolean, default: false },
    deliveredAt: Date,
    razorpayOrderId: String,
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'orderItems.seller': 1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;
