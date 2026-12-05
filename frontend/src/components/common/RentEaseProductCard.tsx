import React, { useState } from 'react';
import { Star, Zap, Heart, ShoppingCart, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  rating?: number;
  reviewsCount?: number;
  deliveryTag?: string;
  prices: Record<string, { rent: number; deposit: number; discountPercent?: number }>;
  onRentNow: (id: string, tenure: string) => void;
  slug?: string;
}

const DEFAULT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';
const TENURE_DEFAULT_DISCOUNTS: Record<'3M' | '6M' | '12M', number> = {
  '3M': 10,
  '6M': 15,
  '12M': 25,
};

export const RentEaseProductCard: React.FC<ProductCardProps> = ({
  id,
  title,
  subtitle,
  image,
  rating = 4.8,
  reviewsCount = 42,
  deliveryTag = 'Delivers Tomorrow',
  prices,
  onRentNow,
  slug,
}) => {
  const { addItem } = useCart();
  const [imgSrc, setImgSrc] = useState(image || DEFAULT_FALLBACK_IMAGE);
  const [selectedTenure, setSelectedTenure] = useState<'3M' | '6M' | '12M'>('12M');
  const [justAdded, setJustAdded] = useState(false);
  const current = prices[selectedTenure] || prices['12M'] || { rent: 899, deposit: 1500 };

  const handleQuickAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const tenureMonths = selectedTenure === '3M' ? 3 : selectedTenure === '6M' ? 6 : 12;
    addItem({
      productId: id,
      title,
      slug,
      image: imgSrc,
      tenureMonths,
      monthlyRent: current.rent,
      securityDeposit: current.deposit,
      quantity: 1,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-card flex flex-col justify-between hover:shadow-elevated transition-shadow group">
      {/* Image & Badges */}
      <div className="relative aspect-[4/3] w-full bg-stone-100 overflow-hidden">
        <a href={slug ? `/products/${slug}` : `#`}>
          <img
            src={imgSrc}
            alt={title}
            onError={() => setImgSrc(DEFAULT_FALLBACK_IMAGE)}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </a>
        {deliveryTag && (
          <span className="absolute bottom-2.5 left-2.5 bg-white/95 backdrop-blur-sm text-teal-800 text-[11px] font-semibold px-2 py-1 rounded-md flex items-center gap-1 shadow-sm">
            <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
            {deliveryTag}
          </span>
        )}
        <button
          aria-label="Add to wishlist"
          className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 text-stone-600 hover:text-rose-500 transition-colors shadow-sm"
        >
          <Heart className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-1">
            <span className="flex items-center text-amber-600 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 mr-0.5" />
              {rating}
            </span>
            <span>({reviewsCount})</span>
          </div>

          <a href={slug ? `/products/${slug}` : `#`} className="hover:text-teal-700 transition-colors">
            <h3 className="font-semibold text-stone-900 text-base leading-snug line-clamp-1">{title}</h3>
          </a>
          <p className="text-xs text-stone-500 line-clamp-1 mt-0.5 mb-3">{subtitle}</p>
        </div>

        {/* Tenure Selector Chips */}
        <div className="pt-2 border-t border-stone-100">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-600 mb-1.5">
            <span>Tenure:</span>
            <span className="text-teal-700 font-bold">
              Save {current.discountPercent ?? TENURE_DEFAULT_DISCOUNTS[selectedTenure]}%
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 bg-stone-100/90 p-1 rounded-xl">
            {(['3M', '6M', '12M'] as const).map((tenure) => {
              const disc = prices[tenure]?.discountPercent ?? TENURE_DEFAULT_DISCOUNTS[tenure];
              return (
                <button
                  key={tenure}
                  type="button"
                  onClick={() => setSelectedTenure(tenure)}
                  className={`text-xs py-1.5 rounded-lg font-medium transition-all flex flex-col items-center leading-tight ${
                    selectedTenure === tenure
                      ? 'bg-teal-700 text-white shadow-sm font-semibold'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <span>
                    {tenure} {tenure === '12M' && '★'}
                  </span>
                  <span
                    className={`text-[9px] font-bold ${
                      selectedTenure === tenure ? 'text-amber-300' : 'text-teal-700'
                    }`}
                  >
                    {disc}% OFF
                  </span>
                </button>
              );
            })}
          </div>

          {/* Pricing & CTA */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <div>
              <div className="text-lg font-bold text-teal-900 leading-none">
                ₹{current.rent.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-stone-500"> /mo</span>
              </div>
              <div className="text-[11px] text-stone-500 mt-1">
                Deposit: ₹{current.deposit.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleQuickAddToCart}
                title={justAdded ? 'Added to Cart!' : 'Add to Cart'}
                aria-label="Add to Cart"
                className={`p-2 rounded-xl border transition-all ${
                  justAdded
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-teal-700/30 text-teal-800 hover:bg-teal-50 bg-white'
                }`}
              >
                {justAdded ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <ShoppingCart className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onRentNow(id, selectedTenure)}
                className="bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-stone-950 font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-sm transition-all whitespace-nowrap"
              >
                Rent Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
