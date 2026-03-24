import { useEffect, useMemo, useState } from 'react';
import { Coffee, Loader2, ShoppingCart, Tag, X, Minus, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getProductById,
  getProducts,
  getProductVariants,
  type Product,
  type ProductVariant,
} from '../../services/productService';

const ALL_CATEGORY = 'All';

function formatPrice(price: number) {
  return `${price.toLocaleString('vi-VN')}d`;
}

function parsePositiveNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim();
  if (!normalized) {
    return null;
  }

  if (/^\d+$/.test(normalized)) {
    const parsed = Number(normalized);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }

  const prefixedMatch = normalized.match(/^(?:CUS|CUSTOMER|PROD|PRODUCT)[\s\-_]*0*(\d+)$/i);
  if (prefixedMatch) {
    const parsed = Number(prefixedMatch[1]);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }

  return null;
}

function resolveCustomerId(user: any): number | null {
  return (
    parsePositiveNumber(user?.customerId) ??
    parsePositiveNumber(user?.id) ??
    parsePositiveNumber(user?.raw?.customerId) ??
    parsePositiveNumber(user?.raw?.customer?.id) ??
    parsePositiveNumber(user?.raw?.user?.customerId) ??
    parsePositiveNumber(user?.raw?.user?.id) ??
    null
  );
}

function resolveProductId(product: any, variant?: any): number | null {
  return (
    parsePositiveNumber(product?.productId) ??
    parsePositiveNumber(product?.id) ??
    parsePositiveNumber(variant?.productId) ??
    parsePositiveNumber(variant?.variantId) ??
    null
  );
}

function ProductCard({
  product,
  onClick,
}: Readonly<{
  product: Product;
  onClick: () => void;
}>) {
  return (
    <button
      onClick={onClick}
      className="group text-left bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 overflow-hidden"
    >
      <div className="relative h-44 bg-gradient-to-br from-amber-50 to-amber-100">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <Coffee className="w-14 h-14 text-amber-300 group-hover:text-amber-400 transition-colors" />
          </div>
        )}
      </div>

      <div className="p-4">
        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
          {product.categoryName || 'Uncategorized'}
        </span>
        <h3 className="mt-2 text-base font-semibold text-gray-900 group-hover:text-amber-700 transition-colors">
          {product.name}
        </h3>
        <p className="mt-1 text-sm text-gray-500 line-clamp-2">
          {product.description || 'No description'}
        </p>
        <div className="mt-3 text-lg font-bold text-amber-700">
          {formatPrice(product.price)}
        </div>
      </div>
    </button>
  );
}

function ProductModal({
  product,
  variants,
  loading,
  error,
  onClose,
}: Readonly<{
  product: Product | null;
  variants: ProductVariant[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
}>) {
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [isOrdering, setIsOrdering] = useState(false);

  const getGuestCustomerId = () => {
    const saved = localStorage.getItem('guestCustomerId');
    const parsed = saved ? Number(saved) : NaN;
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
    localStorage.setItem('guestCustomerId', '1');
    return 1;
  };

  const addToLocalGuestCart = (productId: number, qty: number) => {
    const raw = localStorage.getItem('guestCart');
    const cart: Array<{ productId: number; quantity: number }> = raw ? JSON.parse(raw) : [];
    const idx = cart.findIndex((item) => item.productId === productId);
    if (idx >= 0) {
      cart[idx].quantity += qty;
    } else {
      cart.push({ productId, quantity: qty });
    }
    localStorage.setItem('guestCart', JSON.stringify(cart));
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  // Calculate current price based on selected variant or product price
  const currentPrice = selectedVariant?.price ?? product?.price ?? 0;
  const totalPrice = currentPrice * quantity;

  const handleOrderNow = async () => {
    if (!product) {
      alert('Product not found');
      return;
    }

    setIsOrdering(true);
    try {
      const loggedInCustomerId = resolveCustomerId(user as any);
      const isLoggedIn = Boolean(user);
      const customerId =
        Number.isFinite(loggedInCustomerId) && loggedInCustomerId > 0
          ? loggedInCustomerId
          : isLoggedIn
          ? null
          : getGuestCustomerId();

      if (!customerId) {
        throw new Error('Cannot detect customer account. Please login again.');
      }

      const productId = resolveProductId(product, selectedVariant);
      if (!productId) {
        throw new Error('Invalid product id.');
      }

      const CartService = (await import('../../services/CartService')).default;
      await CartService.addToCart({
        customerId,
        productId,
        quantity,
      });
      alert('Added to cart successfully!');
      onClose();
    } catch (err) {
      console.error('Error adding to cart:', err);
      const isLoggedIn = Boolean(user);
      const productId = resolveProductId(product, selectedVariant);
      if (!isLoggedIn && Number.isFinite(productId) && productId > 0) {
        addToLocalGuestCart(productId, quantity);
        alert('Added to cart (guest mode).');
        onClose();
      } else {
        alert(err instanceof Error ? err.message : 'Failed to add to cart');
      }
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <button
        aria-label="Close modal"
        className="absolute inset-0 w-full h-full cursor-default"
        onClick={onClose}
      />
      <dialog open className="relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-0 border-0">
        <div className="h-56 bg-gradient-to-br from-amber-50 to-amber-100 relative">
          {product?.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <Coffee className="w-20 h-20 text-amber-300" />
            </div>
          )}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 rounded-full bg-white/80 p-1.5 hover:bg-white transition-colors"
          >
            <X className="w-5 h-5 text-gray-700" />
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <div className="py-10 flex items-center justify-center gap-2 text-gray-600">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Loading product detail...</span>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-red-700 text-sm">
              {error}
            </div>
          )}

          {!loading && !error && product && (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                    {product.categoryName || 'Uncategorized'}
                  </span>
                  <h2 className="mt-2 text-2xl font-bold text-gray-900">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">SKU: {product.sku}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  {selectedVariant && (
                    <p className="text-xs text-gray-400 line-through">
                      {formatPrice(product.price)}
                    </p>
                  )}
                  <p className="text-2xl font-bold text-amber-700">
                    {formatPrice(currentPrice)}
                  </p>
                  {selectedVariant && (
                    <p className="text-xs text-amber-600 font-semibold">
                      {selectedVariant.variantName}
                    </p>
                  )}
                </div>
              </div>

              <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                {product.description || 'No description'}
              </p>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
                  Variants
                </p>
                {variants.length === 0 ? (
                  <p className="text-sm text-gray-500">No variants available.</p>
                ) : (
                  <div className="space-y-2">
                    {variants.map((variant) => (
                      <button
                        key={variant.variantId}
                        onClick={() => setSelectedVariant(variant)}
                        className={`w-full flex items-center justify-between rounded-xl border px-3 py-2 transition-colors ${
                          selectedVariant?.variantId === variant.variantId
                            ? 'border-amber-600 bg-amber-50'
                            : 'border-gray-100 bg-gray-50 hover:border-amber-400'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <Tag className="h-4 w-4 text-amber-600" />
                          <span>{variant.variantName}</span>
                        </div>
                        <span className="text-sm font-semibold text-amber-700">
                          {formatPrice(variant.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-3">
                  Quantity
                </p>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 w-fit">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50"
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4 text-gray-600" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))}
                    className="w-12 text-center bg-transparent text-lg font-semibold text-gray-900 focus:outline-none"
                  />
                  <button
                    onClick={() => handleQuantityChange(1)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                  >
                    <Plus className="h-4 w-4 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Total Price Section */}
              <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Unit Price:</span>
                  <span className="text-sm font-semibold text-gray-900">{formatPrice(currentPrice)}</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-600">Quantity:</span>
                  <span className="text-sm font-semibold text-gray-900">{quantity}</span>
                </div>
                <div className="border-t border-amber-200 pt-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-amber-900">Total:</span>
                  <span className="text-2xl font-bold text-amber-700">{formatPrice(totalPrice)}</span>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleOrderNow}
                  disabled={isOrdering}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white font-semibold py-3 transition-colors"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {isOrdering ? 'Đang xử lý...' : 'Dat ngay'}
                </button>
                <button
                  onClick={onClose}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Quay lai
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}

export default function GuestPage() {
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);
  const [products, setProducts] = useState<Product[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    const loadProducts = async () => {
      setListLoading(true);
      setListError(null);

      try {
        const response = await getProducts({ page: 0, size: 100, status: 'ACTIVE' });
        setProducts(response.content ?? []);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Cannot load products right now.';
        setListError(message);
      } finally {
        setListLoading(false);
      }
    };

    loadProducts();
  }, []);

  useEffect(() => {
    if (!selectedProductId) return;

    const loadProductDetail = async () => {
      setDetailLoading(true);
      setDetailError(null);

      try {
        const [product, productVariants] = await Promise.all([
          getProductById(selectedProductId),
          getProductVariants(selectedProductId),
        ]);
        setSelectedProduct(product);
        setVariants(productVariants ?? []);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Cannot load product detail.';
        setDetailError(message);
      } finally {
        setDetailLoading(false);
      }
    };

    loadProductDetail();
  }, [selectedProductId]);

  const categories = useMemo(() => {
    const categorySet = new Set(products.map((item) => item.categoryName).filter(Boolean));
    return [ALL_CATEGORY, ...Array.from(categorySet)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === ALL_CATEGORY) return products;
    return products.filter((item) => item.categoryName === activeCategory);
  }, [activeCategory, products]);

  const openProductDetail = (id: string) => {
    setSelectedProductId(id);
    setSelectedProduct(null);
    setVariants([]);
    setDetailError(null);
  };

  const closeProductDetail = () => {
    setSelectedProductId(null);
    setSelectedProduct(null);
    setVariants([]);
    setDetailError(null);
  };

  return (
    <>
      <section className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                activeCategory === category
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-amber-400 hover:text-amber-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {listLoading && (
          <div className="py-12 flex items-center justify-center gap-2 text-gray-600">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading products...</span>
          </div>
        )}

        {!listLoading && listError && (
          <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-red-700 text-sm">
            {listError}
          </div>
        )}

        {!listLoading && !listError && (
          <>
            {filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 px-4 py-10 text-center text-gray-500">
                No products found.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={() => openProductDetail(product.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {selectedProductId && (
        <ProductModal
          product={selectedProduct}
          variants={variants}
          loading={detailLoading}
          error={detailError}
          onClose={closeProductDetail}
        />
      )}
    </>
  );
}
