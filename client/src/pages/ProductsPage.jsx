import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, SlidersHorizontal } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/product/ProductCard';
import { PageSkeleton } from '../components/ui/Skeleton';
import Button from '../components/ui/Button';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [aiMode, setAiMode] = useState(searchParams.get('ai') === '1');
  const [aiQuery, setAiQuery] = useState('');
  const [parsedIntent, setParsedIntent] = useState(null);

  const filters = {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    sort: searchParams.get('sort') || 'newest',
    page: searchParams.get('page') || '1',
  };

  useEffect(() => {
    api.get('/products/categories').then((res) => setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        if (aiMode && aiQuery) {
          const { data } = await api.get(`/ai/search?q=${encodeURIComponent(aiQuery)}`);
          setProducts(data.products);
          setParsedIntent(data.parsedIntent);
          setTotal(data.products.length);
          setPages(1);
        } else {
          const params = new URLSearchParams();
          Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
          const { data } = await api.get(`/products?${params}`);
          setProducts(data.products);
          setTotal(data.total);
          setPages(data.pages);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams, aiMode, aiQuery]);

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
    setAiMode(false);
  };

  const handleAiSearch = (e) => {
    e.preventDefault();
    if (aiQuery.trim()) {
      setAiMode(true);
      setSearchParams({});
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">
          {aiMode ? 'AI Product Search' : 'All Products'}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {total} products found
        </p>
      </div>

      <form onSubmit={handleAiSearch} className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Sparkles className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-600" />
          <input
            type="text"
            placeholder='Try: "black shoes under 2000" or "4 star headphones"'
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
        <Button type="submit">AI Search</Button>
      </form>

      {parsedIntent && (
        <div className="mb-4 rounded-lg bg-primary-50 p-3 text-sm dark:bg-primary-900/20">
          <span className="font-medium">AI understood: </span>
          {parsedIntent.searchTerms && `Looking for "${parsedIntent.searchTerms}"`}
          {parsedIntent.maxPrice && ` under ₹${parsedIntent.maxPrice}`}
          {parsedIntent.minRating && ` with ${parsedIntent.minRating}+ stars`}
        </div>
      )}

      <div className="flex gap-8">
        <aside className={`${showFilters ? 'block' : 'hidden'} w-full shrink-0 md:block md:w-64`}>
          <div className="sticky top-24 space-y-6 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
            <div className="flex items-center justify-between md:hidden">
              <h3 className="font-semibold">Filters</h3>
              <button onClick={() => setShowFilters(false)}>Close</button>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Search</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                placeholder="Product name..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Category</label>
              <select
                value={filters.category}
                onChange={(e) => updateFilter('category', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Price Range</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Min Rating</label>
              <select
                value={filters.minRating}
                onChange={(e) => updateFilter('minRating', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
              >
                <option value="">Any Rating</option>
                {[4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r}+ Stars</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Sort By</label>
              <select
                value={filters.sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
              >
                <option value="newest">Newest</option>
                <option value="popular">Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Rating</option>
              </select>
            </div>
          </div>
        </aside>

        <div className="flex-1">
          <button
            onClick={() => setShowFilters(true)}
            className="mb-4 flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm md:hidden dark:border-gray-700"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>

          {loading ? (
            <PageSkeleton />
          ) : products.length === 0 ? (
            <div className="py-20 text-center text-gray-500">No products found</div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {pages > 1 && !aiMode && (
                <div className="mt-8 flex justify-center gap-2">
                  {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => updateFilter('page', String(p))}
                      className={`rounded-lg px-4 py-2 text-sm ${
                        filters.page === String(p)
                          ? 'bg-primary-600 text-white'
                          : 'border border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
