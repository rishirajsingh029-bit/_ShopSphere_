import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { formatPrice } from '../utils/helpers';
import OrderTimeline from '../components/order/OrderTimeline';
import Button from '../components/ui/Button';

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => {
      setOrder(data.order);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-8"><div className="skeleton h-64 rounded-xl" /></div>;
  if (!order) return <div className="py-20 text-center">Order not found</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link to="/orders" className="mb-4 inline-block text-sm text-primary-600 hover:underline">
        ← Back to Orders
      </Link>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Order #{order._id.slice(-6).toUpperCase()}</h1>
          <p className="text-sm text-gray-500">Placed on {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${
          order.isPaid ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
        }`}>
          {order.isPaid ? 'Paid' : 'Payment Pending'}
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-6 text-lg font-semibold">Order Tracking</h2>
          <OrderTimeline status={order.status} statusHistory={order.statusHistory} />
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
            <h2 className="mb-4 text-lg font-semibold">Items</h2>
            {order.orderItems.map((item, i) => (
              <div key={i} className="mb-3 flex gap-3">
                <img src={item.image} alt="" className="h-16 w-16 rounded-lg object-cover" />
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  <p className="text-primary-600">{formatPrice(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
            <h2 className="mb-4 text-lg font-semibold">Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Items</span><span>{formatPrice(order.itemsPrice)}</span></div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(order.discountAmount)}</span></div>
              )}
              <div className="flex justify-between"><span>Tax</span><span>{formatPrice(order.taxPrice)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(order.shippingPrice)}</span></div>
              <hr className="border-gray-200 dark:border-gray-700" />
              <div className="flex justify-between font-bold"><span>Total</span><span>{formatPrice(order.totalPrice)}</span></div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
            <h2 className="mb-2 text-lg font-semibold">Shipping Address</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {order.shippingAddress?.fullName}<br />
              {order.shippingAddress?.street}<br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
