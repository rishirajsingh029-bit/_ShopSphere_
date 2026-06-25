import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingCart, Heart, Search, Sun, Moon, User, Menu, X,
  Package, LayoutDashboard, Store, Bell, Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { toggleTheme } from '../../store/slices/themeSlice';
import { logout } from '../../store/slices/authSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const { user, guestMode } = useSelector((state) => state.auth);
  const { mode } = useSelector((state) => state.theme);
  const { items } = useSelector((state) => state.cart);
  const { products: wishlistItems } = useSelector((state) => state.wishlist);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const cartCount = items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  const canSearch = Boolean(user || guestMode);

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-950/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white font-bold">
              S
            </div>
            <span className="hidden text-xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent sm:block">
              ShopSphere
            </span>
          </Link>

          {canSearch ? (
            <form onSubmit={handleSearch} className="hidden flex-1 max-w-xl md:flex">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder='Try AI search: "black shoes under 2000"'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-900"
                />
              </div>
            </form>
          ) : (
            <div className="hidden flex-1 max-w-xl items-center justify-center rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-slate-500 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-400 md:flex">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-cyan-500/20 animate-pulse">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-medium text-slate-700 dark:text-slate-200">ShopSphere</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Login or browse as guest to unlock search</div>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => dispatch(toggleTheme())}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              {mode === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            {user && (
              <Link to="/notifications" className="relative rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
                <Bell className="h-5 w-5" />
              </Link>
            )}

            <Link to="/wishlist" className="relative rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
              <Heart className="h-5 w-5" />
              {wishlistItems?.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-2 rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
                  <User className="h-5 w-5" />
                  <span className="hidden text-sm font-medium lg:block">{user.name?.split(' ')[0]}</span>
                </button>
                <div className="invisible absolute right-0 top-full mt-1 w-48 rounded-xl border border-gray-200 bg-white py-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100 dark:border-gray-700 dark:bg-gray-900">
                  <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
                    <User className="h-4 w-4" /> Profile
                  </Link>
                  <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
                    <Package className="h-4 w-4" /> My Orders
                  </Link>
                  {user.role === 'seller' && (
                    <Link to="/seller" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
                      <Store className="h-4 w-4" /> Seller Dashboard
                    </Link>
                  )}
                  {user.role === 'admin' && (
                    <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
                      <LayoutDashboard className="h-4 w-4" /> Admin Panel
                    </Link>
                  )}
                  <hr className="my-1 border-gray-200 dark:border-gray-700" />
                  <button
                    onClick={() => dispatch(logout())}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Login
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-lg p-2 md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-gray-200 py-4 md:hidden dark:border-gray-800">
            {canSearch ? (
              <form onSubmit={handleSearch} className="mb-4">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 dark:border-gray-700 dark:bg-gray-900"
                />
              </form>
            ) : (
              <div className="mb-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-slate-600 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300">
                Browse products only after login or guest mode is enabled.
              </div>
            )}
            <div className="flex flex-col gap-2">
              {canSearch ? (
                <>
                  <Link to="/products" className="px-2 py-2 text-sm">All Products</Link>
                  <Link to="/products?ai=1" className="px-2 py-2 text-sm">AI Search</Link>
                </>
              ) : (
                <Link to="/login" className="px-2 py-2 text-sm text-primary-600 hover:underline">Login to enable browsing</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
