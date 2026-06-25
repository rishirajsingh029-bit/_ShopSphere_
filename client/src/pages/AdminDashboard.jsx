import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { Users, Store, Package, ShoppingCart, TrendingUp, Repeat } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { formatPrice } from '../utils/helpers';
import Button from '../components/ui/Button';

const COLORS = ['#4f46e5', '#7c3aed', '#db2777', '#ea580c', '#16a34a'];

export default function AdminDashboard() {
  const { user } = useSelector((state) => state.auth);
  const [analytics, setAnalytics] = useState(null);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/sellers'),
      ]).then(([dashRes, sellersRes]) => {
        setAnalytics(dashRes.data.analytics);
        setSellers(sellersRes.data.sellers);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [user]);

  const approveSeller = async (id) => {
    try {
      await api.put(`/admin/sellers/${id}/approve`);
      setSellers(sellers.map((s) => s._id === id ? { ...s, isApproved: true } : s));
      toast.success('Seller approved');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (user?.role !== 'admin') {
    return <div className="py-20 text-center">Admin access required</div>;
  }

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-8"><div className="skeleton h-64 rounded-xl" /></div>;

  const stats = [
    { label: 'Total Users', value: analytics?.totalUsers, icon: Users },
    { label: 'Sellers', value: analytics?.totalSellers, icon: Store },
    { label: 'Products', value: analytics?.totalProducts, icon: Package },
    { label: 'Orders', value: analytics?.totalOrders, icon: ShoppingCart },
    { label: 'Revenue', value: formatPrice(analytics?.totalRevenue), icon: TrendingUp },
    { label: 'Repeat Customers', value: analytics?.repeatCustomers, icon: Repeat },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Admin Dashboard</h1>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
            <Icon className="mb-2 h-5 w-5 text-primary-600" />
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 rounded-lg bg-primary-50 p-4 dark:bg-primary-900/20">
        <p className="text-sm">
          Conversion Rate: <span className="font-bold">{analytics?.conversionRate}%</span>
          {' '}| Active Users (30d): <span className="font-bold">{analytics?.activeUsers}</span>
        </p>
      </div>

      <div className="mb-8 grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-4 text-lg font-semibold">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analytics?.monthlyRevenue || []}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => formatPrice(v)} />
              <Bar dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-4 text-lg font-semibold">Top Categories</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={analytics?.topCategories?.map((c) => ({ name: c.name, value: c.productCount }))}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {analytics?.topCategories?.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
        <h2 className="mb-4 text-lg font-semibold">Pending Seller Approvals</h2>
        {sellers.filter((s) => !s.isApproved).length === 0 ? (
          <p className="text-sm text-gray-500">No pending approvals</p>
        ) : (
          <div className="space-y-3">
            {sellers.filter((s) => !s.isApproved).map((seller) => (
              <div key={seller._id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3 dark:border-gray-800">
                <div>
                  <p className="font-medium">{seller.storeName}</p>
                  <p className="text-sm text-gray-500">{seller.user?.email}</p>
                </div>
                <Button size="sm" onClick={() => approveSeller(seller._id)}>Approve</Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
