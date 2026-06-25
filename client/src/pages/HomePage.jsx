import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Truck,
  Shield,
  Headphones,
  ArrowRight,
  Gift,
  Star,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import ProductCard from '../components/product/ProductCard';
import { PageSkeleton } from '../components/ui/Skeleton';

const marketplaceHighlights = [
  { title: 'Daily Deals', desc: 'Top offers updated every day', icon: Gift },
  { title: 'Fast Delivery', desc: 'Quick shipping across India', icon: Truck },
  { title: 'Trusted Sellers', desc: 'Verified brands and sellers', icon: Shield },
  { title: 'Customer Care', desc: 'Support available 24/7', icon: Headphones },
];

export default function HomePage() {
  const { user } = useSelector((state) => state.auth);
  const [featured, setFeatured] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, catRes] = await Promise.all([
          api.get('/products/featured'),
          api.get('/products/categories'),
        ]);
        setFeatured(featuredRes.data.products);
        setCategories(catRes.data.categories);

        if (user) {
          const recRes = await api.get('/ai/recommendations');
          setRecommendations(recRes.data.recommendations);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 px-4 py-20 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.22),_transparent_40%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.16),_transparent_30%)]" />
        <div className="relative mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_0.9fr] lg:items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-cyan-100 backdrop-blur-sm">
                <Sparkles className="h-4 w-4" />
                Marketplace for millions of shoppers
              </div>
              <h1 className="max-w-3xl text-5xl font-bold leading-tight sm:text-6xl">
                Shop everything from fashion to electronics with one trusted marketplace.
              </h1>
              <p className="max-w-2xl text-lg text-slate-200">
                Experience a premium browsing flow like the top online marketplaces, with smart deals, curated collections, and faster checkout.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <Link
                  to="/products"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-sm font-semibold text-slate-950 shadow-2xl shadow-cyan-500/10 transition hover:shadow-cyan-500/20"
                >
                  Shop Now <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/products?ai=1"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold text-white transition hover:border-white/40"
                >
                  Explore smart deals
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              className="grid gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-950/10 backdrop-blur-xl"
            >
              <div className="flex flex-wrap gap-4">
                {marketplaceHighlights.map(({ icon: Icon, title }) => (
                  <div key={title} className="flex min-w-[140px] items-center gap-3 rounded-3xl bg-slate-950/40 px-4 py-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-500 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-semibold">{title}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid gap-3 rounded-3xl bg-slate-900/90 p-5">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Best offers</span>
                  <span className="text-cyan-300">Live now</span>
                </div>
                <div className="grid gap-2">
                  <div className="rounded-3xl bg-slate-950 p-4">
                    <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Flat discounts</p>
                    <p className="mt-2 text-lg font-semibold">Up to 60% off on top brands</p>
                  </div>
                  <div className="grid gap-2 rounded-3xl bg-slate-950 p-4">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Flash sale</p>
                    <p className="font-semibold">Popular picks ending soon</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-600">Trending now</p>
            <h2 className="text-3xl font-bold">Top categories to shop</h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-primary-600 hover:underline">
            Browse all categories
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat._id}`}
              className="group overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary-50 text-primary-700 group-hover:bg-primary-100 dark:bg-primary-900/30 dark:text-white">
                {cat.name.charAt(0)}
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{cat.name}</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Explore the best {cat.name} picks.</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Offers for you</p>
            <h2 className="text-3xl font-bold">Today's hottest deals</h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-primary-600 hover:underline">
            See all deals
          </Link>
        </div>

        {loading ? (
          <PageSkeleton />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {user && recommendations.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Recommended</p>
              <h2 className="text-3xl font-bold">Picked just for you</h2>
            </div>
            <Link to="/products" className="text-sm font-semibold text-primary-600 hover:underline">
              View more
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
