import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import { formatPrice } from '../utils/helpers';
import Button from '../components/ui/Button';

export default function OrdersPage() {
  const { user } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.get('/orders').then(({ data }) => {
        setOrders(data.orders);
        setLoading(false);
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="py-20 text-center">
        <Link to="/login"><Button>Login to view orders</Button></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">My Orders</h1>

      {loading ? (
        <div className="skeleton h-32 rounded-xl" />
      ) : orders.length === 0 ? (
        <div className="py-16 text-center text-gray-500">No orders yet</div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="block rounded-xl border border-gray-200 p-4 transition hover:shadow-md dark:border-gray-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm text-gray-500">
                    Order #{order._id.slice(-6).toUpperCase()}
                  </p>
                  <p className="text-sm">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                  order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                  'bg-primary-100 text-primary-700'
                }`}>
                  {order.status.replace(/_/g, ' ')}
                </span>
                <p className="font-bold">{formatPrice(order.totalPrice)}</p>
              </div>
              <div className="mt-3 flex gap-2">
                {order.orderItems?.slice(0, 3).map((item, i) => (
                  <img key={i} src={item.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                ))}
                {order.orderItems?.length > 3 && (
                  <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xs dark:bg-gray-800">
                    +{order.orderItems.length - 3}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
