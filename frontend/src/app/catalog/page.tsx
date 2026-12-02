'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RentEaseProductCard } from '@/components/common/RentEaseProductCard';
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '@/server/mock-data/products';
import { Search, SlidersHorizontal, Filter, X } from 'lucide-react';

function CatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read initial query params
  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedType, setSelectedType] = useState<'ALL' | 'FURNITURE' | 'APPLIANCE'>('ALL');
  const [sort, setSort] = useState<'popular' | 'price_asc' | 'price_desc'>('popular');
  const [maxRent, setMaxRent] = useState<number>(3000);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    return MOCK_PRODUCTS.filter((product) => {
      // Type filter
      if (selectedType !== 'ALL' && product.categoryType !== selectedType) return false;

      // Category filter
      if (selectedCategory && product.categorySlug !== selectedCategory) return false;

      // Max rent filter
      if (product.monthlyRent > maxRent) return false;

      // Search filter
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesDesc = product.description.toLowerCase().includes(q);
        const matchesCat = product.category.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCat) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sort === 'price_asc') return a.monthlyRent - b.monthlyRent;
      if (sort === 'price_desc') return b.monthlyRent - a.monthlyRent;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [search, selectedCategory, selectedType, maxRent, sort]);

  const handleRentNow = (productId: string, tenure: string) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === productId);
    if (product) {
      router.push(`/products/${product.slug}?tenure=${tenure}`);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedType('ALL');
    setMaxRent(3000);
    setSort('popular');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">Explore Catalog</h1>
          <p className="text-xs text-stone-500 mt-1">
            Showing {filteredProducts.length} premium furniture and appliance rentals
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items, categories..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-teal-700 bg-white font-medium"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e: any) => setSort(e.target.value)}
            className="text-xs font-semibold py-2 px-3 rounded-xl border border-stone-300 bg-white text-stone-700 focus:outline-none focus:ring-2 focus:ring-teal-700 cursor-pointer"
          >
            <option value="popular">Sort: Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          {/* Mobile Filter Button */}
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="md:hidden p-2 rounded-xl border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-6">
        {/* Sidebar Filters Desktop */}
        <div className={`space-y-6 ${mobileFilterOpen ? 'block' : 'hidden md:block'}`}>
          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-900 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700" />
              Filters
            </span>
            {(selectedCategory || selectedType !== 'ALL' || maxRent < 3000 || search) && (
              <button
                onClick={clearFilters}
                className="text-[11px] font-bold text-rose-600 hover:underline"
              >
                Reset All
              </button>
            )}
          </div>

          {/* Category Type Toggle */}
          <div>
            <h4 className="text-xs font-bold text-stone-800 mb-2">Category Type</h4>
            <div className="grid grid-cols-3 gap-1 bg-stone-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setSelectedType('ALL')}
                className={`py-1.5 rounded-lg transition-all ${
                  selectedType === 'ALL' ? 'bg-teal-700 text-white shadow-sm' : 'text-stone-600'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setSelectedType('FURNITURE')}
                className={`py-1.5 rounded-lg transition-all ${
                  selectedType === 'FURNITURE' ? 'bg-teal-700 text-white shadow-sm' : 'text-stone-600'
                }`}
              >
                Furniture
              </button>
              <button
                onClick={() => setSelectedType('APPLIANCE')}
                className={`py-1.5 rounded-lg transition-all ${
                  selectedType === 'APPLIANCE' ? 'bg-teal-700 text-white shadow-sm' : 'text-stone-600'
                }`}
              >
                Appliances
              </button>
            </div>
          </div>

          {/* Categories List */}
          <div>
            <h4 className="text-xs font-bold text-stone-800 mb-2">Categories</h4>
            <div className="space-y-1">
              <button
                onClick={() => setSelectedCategory('')}
                className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  selectedCategory === '' ? 'bg-teal-50 text-teal-800 font-bold' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                All Categories
              </button>
              {MOCK_CATEGORIES.filter((c) =>
                selectedType === 'ALL' ? true : c.type === selectedType
              ).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
                    selectedCategory === cat.slug
                      ? 'bg-teal-50 text-teal-800 font-bold'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="text-[10px] text-stone-400">({cat.count})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Monthly Rent Range Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-stone-800">Max Monthly Rent</h4>
              <span className="text-xs font-bold text-teal-800">₹{maxRent.toLocaleString('en-IN')}/mo</span>
            </div>
            <input
              type="range"
              min={300}
              max={3000}
              step={100}
              value={maxRent}
              onChange={(e) => setMaxRent(Number(e.target.value))}
              className="w-full accent-teal-700 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 mt-1">
              <span>₹300</span>
              <span>₹1,500</span>
              <span>₹3,000+</span>
            </div>
          </div>

          {/* Value Highlights Box */}
          <div className="bg-amber-50/80 rounded-2xl p-4 border border-amber-200/80 text-xs text-amber-900 space-y-2">
            <p className="font-bold">⚡ RentEase Guarantee</p>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              All rentals include free delivery, certified 24-hr setup, 100% refundable deposit, and free maintenance anytime.
            </p>
          </div>
        </div>

        {/* Main Product Grid */}
        <div className="md:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200">
              <p className="text-base font-bold text-stone-800">No products match your filters</p>
              <p className="text-xs text-stone-500 mt-1">
                Try widening your price range or resetting selected categories
              </p>
              <button
                onClick={clearFilters}
                className="mt-4 px-4 py-2 bg-teal-700 text-white rounded-xl text-xs font-bold hover:bg-teal-800"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <RentEaseProductCard
                  key={product.id}
                  id={product.id}
                  slug={product.slug}
                  title={product.name}
                  subtitle={product.category}
                  image={product.images[0]}
                  prices={product.prices}
                  onRentNow={handleRentNow}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs text-stone-500">Loading catalog...</div>}>
      <CatalogContent />
    </Suspense>
  );
}

