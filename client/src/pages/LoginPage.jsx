import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { loginUser, registerUser, enterGuestMode, clearError } from '../store/slices/authSlice';
import Button from '../components/ui/Button';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isRegister = searchParams.get('register') === '1';
  const isSeller = searchParams.get('seller') === '1';
  const { loading, error, user } = useSelector((state) => state.auth);
  const [isSignup, setIsSignup] = useState(isRegister || isSeller);
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: isSeller ? 'seller' : 'customer',
  });

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isSignup) {
        await dispatch(registerUser(form)).unwrap();
        toast.success('Account created! Check email for verification.');
      } else {
        await dispatch(loginUser({ email: form.email, password: form.password })).unwrap();
        toast.success('Welcome back!');
      }
      navigate('/');
    } catch {
      /* error handled in useEffect */
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-8 shadow-2xl shadow-slate-200/40 dark:border-gray-800 dark:bg-gray-950 dark:shadow-none">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-2xl text-white shadow-xl shadow-cyan-500/20">
            <Sparkles className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {isSignup ? 'Create your ShopSphere account' : 'Welcome back to ShopSphere'}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {isSignup
              ? 'Add your details to start selling or shopping with a smarter storefront.'
              : 'Sign in to continue, or browse as a guest with the button below.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <input
              type="text"
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700 dark:bg-gray-800"
              required
            />
          )}
          <input
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700 dark:bg-gray-800"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700 dark:bg-gray-800"
            required
            minLength={6}
          />

          {isSignup && (
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700 dark:bg-gray-800"
            >
              <option value="customer">Customer</option>
              <option value="seller">Seller</option>
            </select>
          )}

          <Button type="submit" loading={loading} className="w-full">
            {isSignup ? 'Sign Up' : 'Sign In'}
          </Button>
        </form>

        {!isSignup && (
          <p className="mt-4 text-center text-sm">
            <Link to="/forgot-password" className="text-primary-600 hover:underline">Forgot password?</Link>
          </p>
        )}

        <p className="mt-6 text-center text-sm text-gray-500">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="font-medium text-primary-600 hover:underline"
          >
            {isSignup ? 'Sign In' : 'Sign Up'}
          </button>
        </p>

        <div className="mt-6 rounded-3xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-900 dark:text-slate-400">
          <p className="font-semibold mb-2 text-slate-700 dark:text-slate-200">Demo accounts</p>
          <p>Admin: admin@shopsphere.com / admin123</p>
          <p>Seller: seller@shopsphere.com / seller123</p>
          <p>Customer: customer@shopsphere.com / customer123</p>
        </div>

        {!isSignup && (
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => {
                dispatch(enterGuestMode());
                navigate('/products');
              }}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Skip login and browse as guest
            </button>
            <p className="text-center text-xs text-slate-400">
              You can browse products now. Protected actions like checkout and orders still require login.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
