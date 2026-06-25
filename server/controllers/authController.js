import asyncHandler from 'express-async-handler';
import crypto from 'crypto';
import User from '../models/User.js';
import Seller from '../models/Seller.js';
import { sendTokenResponse } from '../utils/generateToken.js';
import {
  generateToken,
  hashToken,
  sendVerificationEmail,
  sendResetPasswordEmail,
} from '../utils/email.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  const verificationToken = generateToken();
  const user = await User.create({
    name,
    email,
    password,
    role: role === 'seller' ? 'seller' : 'customer',
    verificationToken: hashToken(verificationToken),
    verificationTokenExpire: Date.now() + 24 * 60 * 60 * 1000,
  });

  await sendVerificationEmail(user, verificationToken);

  sendTokenResponse(user, 201, res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Account has been deactivated');
  }

  sendTokenResponse(user, 200, res);
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('sellerProfile');
  res.json({ success: true, user });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const hashed = hashToken(req.params.token);
  const user = await User.findOne({
    verificationToken: hashed,
    verificationTokenExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired verification token');
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpire = undefined;
  await user.save();

  res.json({ success: true, message: 'Email verified successfully' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    res.json({ success: true, message: 'If email exists, reset link has been sent' });
    return;
  }

  const resetToken = generateToken();
  user.resetPasswordToken = hashToken(resetToken);
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
  await user.save();

  await sendResetPasswordEmail(user, resetToken);
  res.json({ success: true, message: 'Password reset email sent' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = hashToken(req.params.token);
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired reset token');
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.name = req.body.name || user.name;
  user.phone = req.body.phone || user.phone;
  if (req.body.avatar) user.avatar = req.body.avatar;
  await user.save();
  res.json({ success: true, user });
});

export const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) {
    user.addresses.forEach((a) => { a.isDefault = false; });
  }
  user.addresses.push(req.body);
  await user.save();
  res.json({ success: true, addresses: user.addresses });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.id);
  if (!address) {
    res.status(404);
    throw new Error('Address not found');
  }
  Object.assign(address, req.body);
  await user.save();
  res.json({ success: true, addresses: user.addresses });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses.pull(req.params.id);
  await user.save();
  res.json({ success: true, addresses: user.addresses });
});

export const becomeSeller = asyncHandler(async (req, res) => {
  const { storeName, storeDescription, businessEmail, businessPhone, address } = req.body;

  let seller = await Seller.findOne({ user: req.user._id });
  if (seller) {
    res.status(400);
    throw new Error('Seller profile already exists');
  }

  seller = await Seller.create({
    user: req.user._id,
    storeName,
    storeDescription,
    businessEmail,
    businessPhone,
    address,
  });

  const user = await User.findById(req.user._id);
  user.role = 'seller';
  user.sellerProfile = seller._id;
  await user.save();

  res.status(201).json({ success: true, seller });
});

export const googleCallback = asyncHandler(async (req, res) => {
  sendTokenResponse(req.user, 200, res);
});
