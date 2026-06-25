import Notification from '../models/Notification.js';

export const createNotification = async (io, { user, type, title, message, link, metadata }) => {
  const notification = await Notification.create({
    user,
    type,
    title,
    message,
    link,
    metadata,
  });

  if (io) {
    io.to(`user_${user}`).emit('notification', notification);
  }

  return notification;
};

export const notifyOrderUpdate = async (io, order, status) => {
  await createNotification(io, {
    user: order.user,
    type: 'order',
    title: 'Order Status Updated',
    message: `Your order #${order._id.toString().slice(-6).toUpperCase()} is now ${status.replace(/_/g, ' ')}`,
    link: `/orders/${order._id}`,
    metadata: { orderId: order._id, status },
  });
};

export const notifySellerNewOrder = async (io, sellerId, order) => {
  const Seller = (await import('../models/Seller.js')).default;
  const seller = await Seller.findById(sellerId).populate('user');
  if (seller?.user) {
    await createNotification(io, {
      user: seller.user._id,
      type: 'seller',
      title: 'New Order Received!',
      message: `You have a new order worth ₹${order.totalPrice}`,
      link: '/seller/orders',
      metadata: { orderId: order._id },
    });
  }
};
