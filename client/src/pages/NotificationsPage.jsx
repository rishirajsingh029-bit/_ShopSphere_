import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Bell } from 'lucide-react';
import api from '../api/axios';

export default function NotificationsPage() {
  const { user } = useSelector((state) => state.auth);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      api.get('/notifications').then(({ data }) => setNotifications(data.notifications));
    }
  }, [user]);

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
  };

  if (!user) return <div className="py-20 text-center">Please login</div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button onClick={markAllRead} className="text-sm text-primary-600 hover:underline">
          Mark all read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="py-16 text-center text-gray-500">
          <Bell className="mx-auto mb-4 h-12 w-12 text-gray-300" />
          No notifications yet
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`rounded-xl border p-4 ${
                n.isRead
                  ? 'border-gray-200 dark:border-gray-800'
                  : 'border-primary-200 bg-primary-50 dark:border-primary-800 dark:bg-primary-900/20'
              }`}
            >
              <p className="font-medium">{n.title}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{n.message}</p>
              <p className="mt-1 text-xs text-gray-400">
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
