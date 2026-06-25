import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Button from '../components/ui/Button';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset link sent if email exists');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 p-8 dark:border-gray-800">
        <h1 className="mb-2 text-2xl font-bold">Forgot Password</h1>
        <p className="mb-6 text-sm text-gray-500">
          Enter your email and we'll send a reset link
        </p>

        {sent ? (
          <p className="text-center text-green-600">Check your email for the reset link.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700 dark:bg-gray-900"
              required
            />
            <Button type="submit" loading={loading} className="w-full">Send Reset Link</Button>
          </form>
        )}
      </div>
    </div>
  );
}
