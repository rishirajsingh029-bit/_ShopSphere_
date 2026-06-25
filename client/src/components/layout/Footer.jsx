import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <h3 className="mb-4 text-lg font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
              ShopSphere
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              AI-Powered Multi-Vendor Marketplace. Shop smarter with personalized recommendations.
            </p>
          </div>
          <div>
            <h4 className="mb-3 font-semibold">Shop</h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/products" className="hover:text-primary-600">All Products</Link></li>
              <li><Link to="/products?sort=popular" className="hover:text-primary-600">Best Sellers</Link></li>
              <li><Link to="/products?sort=newest" className="hover:text-primary-600">New Arrivals</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold">Account</h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/login" className="hover:text-primary-600">Login</Link></li>
              <li><Link to="/register" className="hover:text-primary-600">Register</Link></li>
              <li><Link to="/register?seller=1" className="hover:text-primary-600">Become a Seller</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold">Support</h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/orders" className="hover:text-primary-600">Track Order</Link></li>
              <li><a href="mailto:support@shopsphere.com" className="hover:text-primary-600">Contact Us</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-200 pt-8 text-center text-sm text-gray-500 dark:border-gray-800">
          © {new Date().getFullYear()} ShopSphere. Built with React, Node.js & MongoDB.
        </div>
      </div>
    </footer>
  );
}
