import mongoose from 'mongoose';

const sellerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    storeName: { type: String, required: true, trim: true },
    storeDescription: String,
    storeLogo: String,
    storeBanner: String,
    businessEmail: String,
    businessPhone: String,
    gstNumber: String,
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },
    isApproved: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalSales: { type: Number, default: 0 },
    totalProducts: { type: Number, default: 0 },
    commission: { type: Number, default: 10 },
    bankDetails: {
      accountName: String,
      accountNumber: String,
      ifscCode: String,
    },
  },
  { timestamps: true }
);

sellerSchema.index({ storeName: 'text' });

const Seller = mongoose.model('Seller', sellerSchema);
export default Seller;
