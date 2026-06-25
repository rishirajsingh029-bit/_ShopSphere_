import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line,
} from 'recharts';
import { DollarSign, Package, ShoppingBag, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import { formatPrice } from '../utils/helpers';
import Button from '../components/ui/Button';

export default function SellerDashboard() {
  const { user } = useSelector((state) => state.auth);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'seller' || user?.role === 'admin') {
      api.get('/seller/dashboard').then(({ data }) => {
        setDashboard(data.dashboard);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [user]);

  if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
    return <div className="py-20 text-center">Seller access required</div>;
  }

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-8"><div className="skeleton h-64 rounded-xl" /></div>;

  const stats = [
    { label: 'Total Revenue', value: formatPrice(dashboard?.totalRevenue), icon: DollarSign, color: 'text-green-600' },
    { label: 'Total Orders', value: dashboard?.totalOrders, icon: ShoppingBag, color: 'text-primary-600' },
    { label: 'Products', value: dashboard?.totalProducts, icon: Package, color: 'text-purple-600' },
    { label: 'Low Stock', value: dashboard?.lowStockCount, icon: AlertTriangle, color: 'text-orange-600' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Seller Dashboard</h1>
        <Link to="/seller/products/new"><Button>Add Product</Button></Link>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
            <div className="mb-2 flex items-center gap-2">
              <Icon className={`h-5 w-5 ${color}`} />
              <span className="text-sm text-gray-500">{label}</span>
            </div>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mb-8 grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-4 text-lg font-semibold">Monthly Sales</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dashboard?.monthlySales || []}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => formatPrice(v)} />
              <Bar dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-4 text-lg font-semibold">Top Products</h2>
          <div className="space-y-3">
            {dashboard?.topProducts?.map((p, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-sm">{p.name}</span>
                <span className="text-sm font-medium">{p.sold} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
        <h2 className="mb-4 text-lg font-semibold">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="py-2 text-left">Order</th>
                <th className="py-2 text-left">Date</th>
                <th className="py-2 text-left">Status</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {dashboard?.recentOrders?.map((order) => (
                <tr key={order._id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-3">#{order._id.slice(-6).toUpperCase()}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="capitalize">{order.status.replace(/_/g, ' ')}</td>
                  <td className="text-right font-medium">{formatPrice(order.totalPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
