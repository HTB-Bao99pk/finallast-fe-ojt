import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Star, ShoppingCart } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './toastStyles.css';
import { useAuth } from '../../context/AuthContext';
import { getProductById, getProducts, getProductVariants } from '../../services/productService';
import CartService from '../../services/CartService';
import type { CartResponse, CartItemResponse } from '../../types/Cart';
const fallbackProducts = [
    {
        id: 1,
        name: 'Cà Phê Sữa Đá',
        category: 'Cà phê',
        supplierId: 'supplier-01',
        price: 39000,
        rating: 4.8,
        reviews: 1240,
        description: 'Cà phê robusta pha phin truyền thống, kết hợp sữa đặc ngọt ngào trên nền đá lạnh giòn. Vị đắng đậm đà hòa quyện với vị ngọt béo tạo nên hương vị đặc trưng không thể nhầm lẫn.',
        ingredients: ['Cà phê robusta', 'Sữa đặc', 'Đá viên'],
        sizes: [{ label: 'S', extra: 0 }, { label: 'M', extra: 5000 }, { label: 'L', extra: 10000 }],
        tag: 'Bán chạy',
        hot: true,
    },
    {
        id: 2,
        name: 'Bạc Xỉu',
        category: 'Cà phê',
        supplierId: 'supplier-01',
        price: 35000,
        rating: 4.7,
        reviews: 980,
        description: 'Ly bạc xỉu Nam Bộ cổ điển – cà phê nhạt, nhiều sữa đặc và sữa tươi, ngọt dịu thích hợp cho người mới bắt đầu uống cà phê.',
        ingredients: ['Cà phê', 'Sữa đặc', 'Sữa tươi', 'Đá viên'],
        sizes: [{ label: 'S', extra: 0 }, { label: 'M', extra: 5000 }, { label: 'L', extra: 10000 }],
    },
    {
        id: 3,
        name: 'Americano',
        category: 'Cà phê',
        supplierId: 'supplier-01',
        price: 45000,
        rating: 4.6,
        reviews: 756,
        description: 'Espresso pha loãng với nước nóng, giữ nguyên hương thơm và vị đắng nhẹ, thanh khoáng. Lựa chọn lý tưởng cho người yêu cà phê thuần túy.',
        ingredients: ['Espresso', 'Nước lọc'],
        sizes: [{ label: 'S', extra: 0 }, { label: 'M', extra: 5000 }, { label: 'L', extra: 10000 }],
    },
    {
        id: 4,
        name: 'Caramel Macchiato',
        category: 'Cà phê',
        supplierId: 'supplier-02',
        price: 65000,
        originalPrice: 75000,
        rating: 4.9,
        reviews: 1543,
        description: 'Espresso đậm đà kết hợp sữa hấp mịn và sốt caramel thơm ngọt. Mỗi ngụm là sự hòa quyện hoàn hảo giữa đắng và ngọt, giữa nóng và lạnh.',
        ingredients: ['Espresso', 'Sữa hấp', 'Sốt caramel', 'Vanilla syrup'],
        sizes: [{ label: 'M', extra: 0 }, { label: 'L', extra: 10000 }, { label: 'XL', extra: 20000 }],
        tag: 'Khuyến mãi',
        hot: true,
    },
    {
        id: 5,
        name: 'Trà Đào Cam Sả',
        category: 'Trà',
        supplierId: 'supplier-03',
        price: 55000,
        rating: 4.7,
        reviews: 2100,
        description: 'Trà xanh thượng hạng pha lạnh với đào tươi, cam mật và sả thơm, điểm thêm hạt chia mát lạnh. Thanh mát – ngọt dịu – thơm tự nhiên.',
        ingredients: ['Trà xanh', 'Đào tươi', 'Cam mật', 'Sả', 'Hạt chia', 'Đá viên'],
        sizes: [{ label: 'M', extra: 0 }, { label: 'L', extra: 10000 }],
        tag: 'Mới',
    },
    {
        id: 6,
        name: 'Trà Sữa Trân Châu',
        category: 'Trà',
        supplierId: 'supplier-03',
        price: 55000,
        rating: 4.8,
        reviews: 3200,
        description: 'Trà đen Assam đậm vị pha cùng sữa tươi nguyên kem, thêm trân châu đen dai ngon. Cổ điển mà không bao giờ lỗi thời.',
        ingredients: ['Trà đen Assam', 'Sữa tươi nguyên kem', 'Trân châu đen', 'Đường đen'],
        sizes: [{ label: 'M', extra: 0 }, { label: 'L', extra: 10000 }, { label: 'XL', extra: 20000 }],
        hot: true,
    },
    {
        id: 7,
        name: 'Matcha Latte',
        category: 'Trà',
        supplierId: 'supplier-03',
        price: 60000,
        rating: 4.6,
        reviews: 890,
        description: 'Bột matcha Uji Nhật Bản grade A đánh tan cùng sữa hấp mịn. Vị đắng nhẹ của matcha hòa quyện với sữa béo tạo nên tách latte xanh mướt đặc trưng.',
        ingredients: ['Matcha Uji Grade A', 'Sữa hấp', 'Sữa đặc'],
        sizes: [{ label: 'S', extra: 0 }, { label: 'M', extra: 5000 }, { label: 'L', extra: 10000 }],
    },
    {
        id: 8,
        name: 'Sinh Tố Bơ',
        category: 'Sinh tố',
        supplierId: 'supplier-04',
        price: 65000,
        rating: 4.9,
        reviews: 1670,
        description: 'Bơ Đắk Lắk chín mịn xay cùng sữa đặc và sữa tươi, béo ngậy tự nhiên. Không thêm đường, giữ nguyên vị bơ thuần túy.',
        ingredients: ['Bơ Đắk Lắk', 'Sữa đặc', 'Sữa tươi', 'Đá viên'],
        sizes: [{ label: 'M', extra: 0 }, { label: 'L', extra: 10000 }],
        tag: 'Bán chạy',
    },
    {
        id: 9,
        name: 'Sinh Tố Dâu Tây',
        category: 'Sinh tố',
        supplierId: 'supplier-04',
        price: 60000,
        rating: 4.7,
        reviews: 1200,
        description: 'Dâu tây Đà Lạt tươi xay mịn với sữa chua và mật ong, thêm đá lạnh. Màu hồng bắt mắt, vị chua ngọt tươi mát, giàu vitamin C.',
        ingredients: ['Dâu tây Đà Lạt', 'Sữa chua', 'Mật ong', 'Đá viên'],
        sizes: [{ label: 'M', extra: 0 }, { label: 'L', extra: 10000 }],
    },
    {
        id: 10,
        name: 'Đá Xay Mocha',
        category: 'Đá xay',
        supplierId: 'supplier-05',
        price: 70000,
        originalPrice: 80000,
        rating: 4.8,
        reviews: 945,
        description: 'Espresso đậm đà, sốt chocolate Valrhona, sữa tươi và đá xay mịn. Trên cùng là kem tươi phủ thêm chocolate shaving. Ngọt ngào, mát lạnh, đầy năng lượng.',
        ingredients: ['Espresso', 'Sốt chocolate', 'Sữa tươi', 'Đá xay', 'Whipped cream'],
        sizes: [{ label: 'M', extra: 0 }, { label: 'L', extra: 15000 }],
        tag: 'Khuyến mãi',
        hot: true,
    },
    {
        id: 11,
        name: 'Đá Xay Matcha Đậu Đỏ',
        category: 'Đá xay',
        supplierId: 'supplier-05',
        price: 72000,
        rating: 4.7,
        reviews: 678,
        description: 'Matcha Nhật xay lạnh, sữa tươi béo ngậy, phủ đậu đỏ hầm mềm và nước cốt dừa. Vị thanh mát, béo bùi, mang phong cách Nhật – Việt hòa quyện.',
        ingredients: ['Matcha', 'Sữa tươi', 'Đậu đỏ', 'Nước cốt dừa', 'Đá xay'],
        sizes: [{ label: 'M', extra: 0 }, { label: 'L', extra: 15000 }],
    },
    {
        id: 12,
        name: 'Sinh Tố Xoài',
        category: 'Sinh tố',
        supplierId: 'supplier-04',
        price: 58000,
        rating: 4.6,
        reviews: 887,
        description: 'Xoài cát Hòa Lộc chín vàng xay nhuyễn với sữa đặc và đá lạnh. Sánh mịn, thơm ngọt tự nhiên đặc trưng của xoài miền Nam.',
        ingredients: ['Xoài cát Hòa Lộc', 'Sữa đặc', 'Đá viên'],
        sizes: [{ label: 'M', extra: 0 }, { label: 'L', extra: 10000 }],
    },
];
const categories = ['Tất cả', 'Cà phê', 'Trà', 'Sinh tố', 'Đá xay'];
const categoryIcon = {
    'Cà phê': <span className="material-symbols-outlined text-sm">coffee</span>,
    'Trà': <span className="material-symbols-outlined text-sm">eco</span>,
    'Sinh tố': <span className="material-symbols-outlined text-sm">local_drink</span>,
    'Đá xay': <span className="material-symbols-outlined text-sm">ac_unit</span>,
};
const categoryColor = {
    'Cà phê': 'bg-emerald-50 text-emerald-700',
    'Trà': 'bg-green-50 text-green-700',
    'Sinh tố': 'bg-pink-50 text-pink-700',
    'Đá xay': 'bg-blue-50 text-blue-700',
};
// ── Product Card ──────────────────────────────────────────────────────────────

const normalizedCategoryKeys = ['Cà phê', 'Trà', 'Sinh tố', 'Đá xay'];

const normalizeCategory = (rawCategory) => {
    if (!rawCategory) return normalizedCategoryKeys[0];
    if (normalizedCategoryKeys.includes(rawCategory)) return rawCategory;
    const lower = String(rawCategory).toLowerCase();
    if (lower.includes('tea') || lower.includes('tra')) return 'Trà';
    if (lower.includes('smoothie') || lower.includes('sinh')) return 'Sinh tố';
    if (lower.includes('ice') || lower.includes('blend') || lower.includes('xay')) return 'Đá xay';
    if (lower.includes('coffee') || lower.includes('ca phe')) return 'Cà phê';
    return normalizedCategoryKeys[0];
};

const mapVariantsToSizes = (price, variants = []) => {
    if (!variants.length) {
        return [{ label: 'M', extra: 0, variantId: null }];
    }

    return variants.map((variant, idx) => {
        const variantPrice = Number(variant?.price ?? price);
        const basePrice = Number(price ?? 0);

        return {
            label: variant?.variantName, // chỉ S, M, L,
            extra: Math.max(0, variantPrice - basePrice),
            variantId: variant?.id || variant?.variantId // ✅ FIX
        };
    });
};

const mapProductToViewModel = (product, variants = []) => {
    const basePrice = Number(product?.price ?? 0);
    return {
        id: String(product?.id ?? ''),
        name: product?.name || '',
        category: normalizeCategory(product?.categoryName || product?.category),
        supplierId: product?.supplierId ?? '',
        price: basePrice,
        rating: Number(product?.rating ?? 4.8),
        reviews: Number(product?.reviews ?? 0),
        description: product?.description || '',
        ingredients: Array.isArray(product?.ingredients) ? product.ingredients : [],
        sizes: mapVariantsToSizes(basePrice, variants),
        tag: product?.tag,
        hot: Boolean(product?.hot),
        originalPrice: Number(product?.originalPrice ?? 0) || undefined,
    };
};
function ProductCard({ product, onClick }) {
    const color = categoryColor[product.category];
    // Check if this is a fallback product (number ID instead of UUID string)
    const isDemoProduct = typeof product.id === 'number';

    return (
        <button
            onClick={onClick}
            className="group text-left bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 overflow-hidden"
        >
            {/* Placeholder image area */}
            <div className="relative h-44 bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-6xl text-emerald-300 group-hover:text-emerald-400 transition-colors">
                    coffee
                </span>
                {isDemoProduct && (
                    <span className="absolute top-3 left-3 rounded-full bg-orange-500 px-2.5 py-0.5 text-xs font-semibold text-white">
                        DEMO
                    </span>
                )}
                {!isDemoProduct && product.tag && (
                    <span className="absolute top-3 left-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                        {product.tag}
                    </span>
                )}
                {product.hot && (
                    <span className="absolute top-3 right-3 flex items-center gap-0.5 rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
                        <span className="material-symbols-outlined text-sm">local_fire_department</span>
                        Hot
                    </span>
                )}
            </div>

            <div className="p-4">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>
                    {categoryIcon[product.category]}
                    {product.category}
                </span>

                <h3 className="mt-2 text-base font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors font-headline">
                    {product.name}
                </h3>

                <p className="mt-1 text-sm text-gray-500 line-clamp-2 font-body">{product.description}</p>

                <div className="mt-3 flex items-center justify-between">
                    <div>
                        <span className="text-lg font-bold text-emerald-700 font-headline">
                            {product.price.toLocaleString('vi-VN')}đ
                        </span>
                        {!!product.originalPrice && (
                            <span className="ml-2 text-sm text-gray-400 line-through">
                                {product.originalPrice.toLocaleString('vi-VN')}đ
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span className="font-medium text-gray-700">{product.rating}</span>
                        <span>({product.reviews.toLocaleString()})</span>
                    </div>
                </div>
            </div>
        </button>
    );
}
// ── Product Detail Modal ──────────────────────────────────────────────────────
function ProductModal({ product, onClose, onOrder, onAddToCart }) {
  var _a, _b;
  // Check if this is a fallback product (number ID instead of UUID string)
  const isDemoProduct = typeof product.id === 'number';
  const [selectedSize, setSelectedSize] = useState(product.sizes[0].label);
  const [quantity, setQuantity] = useState(1);
  useEffect(() => {
    setSelectedSize(product.sizes[0]?.label || 'M');
    setQuantity(1);
  }, [product.id, product.sizes]);
  const selectedExtra = (_b = (_a = product.sizes.find((s) => s.label === selectedSize)) === null || _a === void 0 ? void 0 : _a.extra) !== null && _b !== void 0 ? _b : 0;
  const totalPrice = product.price + selectedExtra;
  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <button aria-label="Close modal" className="absolute inset-0 w-full h-full cursor-default" onClick={onClose} />
        <dialog open className="relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-0 border-0">
          <div className="h-52 bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center relative">
            <span className="material-symbols-outlined text-8xl text-emerald-300">coffee</span>
            {product.tag && (
              <span className="absolute top-4 left-4 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
                {product.tag}
              </span>
            )}
            <button onClick={onClose} className="absolute top-4 right-4 rounded-full bg-white/80 p-1.5 hover:bg-white transition-colors">
              <X className="w-5 h-5 text-gray-700" />
            </button>
          </div>

          <div className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryColor[product.category]}`}>
                  {categoryIcon[product.category]}
                  {product.category}
                </span>
                <h2 className="mt-2 text-2xl font-bold text-gray-900 font-headline">{product.name}</h2>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-2xl font-bold text-emerald-700 font-headline">{totalPrice.toLocaleString('vi-VN')}đ</p>
                {!!product.originalPrice && <p className="text-sm text-gray-400 line-through">{product.originalPrice.toLocaleString('vi-VN')}đ</p>}
              </div>
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`w-4 h-4 ${s <= Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
              ))}
              <span className="font-medium text-gray-700">{product.rating}</span>
              <span>· {product.reviews.toLocaleString()} đánh giá</span>
            </div>

            <p className="mt-4 text-sm text-gray-600 leading-relaxed font-body">{product.description}</p>

            {isDemoProduct && (
              <div className="mt-4 rounded-lg bg-orange-50 border border-orange-200 p-3">
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-orange-600 text-xl">info</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-orange-800">Sản phẩm mẫu (DEMO)</p>
                    <p className="text-xs text-orange-700 mt-1">
                      Đây là dữ liệu mẫu, không thể thêm vào giỏ hàng. Vui lòng liên hệ admin để thêm sản phẩm thực vào hệ thống.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2 font-label">Thành phần</p>
              <div className="flex flex-wrap gap-2">
                {product.ingredients.map((ing) => (
                  <span key={ing} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600 font-body">{ing}</span>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2 font-label">Kích cỡ</p>
              <div className="flex gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => setSelectedSize(s.label)}
                    className={`flex-1 rounded-xl border py-2 text-sm font-semibold transition-colors font-headline ${
                      selectedSize === s.label
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-gray-200 text-gray-600 hover:border-emerald-400'
                    }`}
                  >
                    {s.label}{s.extra > 0 && <span className="block text-xs font-normal">+{s.extra.toLocaleString('vi-VN')}đ</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs font-semibold uppercase text-gray-500 tracking-wide font-label">Số lượng</span>
              <div className="flex items-center gap-3 rounded-full border border-gray-200 px-3 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="text-lg font-bold text-gray-500"
                >
                  –
                </button>
                <span className="w-8 text-center text-sm font-semibold font-headline">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="text-lg font-bold text-gray-500"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <button
                onClick={() => !isDemoProduct && onAddToCart?.(product, selectedSize, quantity)}
                disabled={isDemoProduct}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border font-semibold py-3 transition-colors font-headline ${
                  isDemoProduct
                    ? 'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed'
                    : 'border-gray-200 text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                {isDemoProduct ? 'Không khả dụng (Demo)' : 'Thêm vào giỏ hàng'}
              </button>
              <button
                onClick={() => !isDemoProduct && onOrder?.(product, selectedSize, quantity)}
                disabled={isDemoProduct}
                className={`flex w-full items-center justify-center gap-2 rounded-xl font-semibold py-3 transition-colors font-headline ${
                  isDemoProduct
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                {isDemoProduct ? 'Không khả dụng (Demo)' : 'Đặt ngay'}
              </button>
              <button onClick={onClose} className="w-full rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors font-body">
                Quay lại
              </button>
            </div>
          </div>
        </dialog>
      </div>
    </>
  );
}
// ── Page ──────────────────────────────────────────────────────────────────────

// Helper to get user UUID from auth context
const getUserId = (user: any): string | null => {
    const rawUser = user?.raw as Record<string, unknown> | undefined;
    const nestedRawUser = (rawUser?.user as Record<string, unknown> | undefined) ?? {};

    console.log('🔍 Debug getUserId:', {
        user,
        rawUser,
        nestedRawUser,
        'rawUser?.userId': rawUser?.userId,
        'rawUser?.id': rawUser?.id,
        'nestedRawUser.userId': nestedRawUser.userId,
        'nestedRawUser.id': nestedRawUser.id
    });

    // UUID validation regex (allow both strict and fallback formats)
    const isValidUUID = (str: string) => {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        const fallbackUuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return uuidRegex.test(str) || fallbackUuidRegex.test(str);
    };

    // Try multiple ways to get userId and validate each one
    const candidates = [
        rawUser?.userId,
        rawUser?.id,
        nestedRawUser.userId,
        nestedRawUser.id,
        user?.id,
        user?.userId,
        user?.staffId
    ];

    for (const candidate of candidates) {
        if (typeof candidate === 'string' && isValidUUID(candidate)) {
            console.log('🔍 getUserId found valid UUID:', candidate);
            return candidate;
        }
    }

    // Final backup: try from localStorage
    try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsed = JSON.parse(storedUser);
            const localCandidates = [
                parsed.id,
                parsed.userId,
                parsed.staffId,
                parsed.raw?.id,
                parsed.raw?.userId,
                parsed.raw?.user?.id,
                parsed.raw?.user?.userId
            ];

            for (const candidate of localCandidates) {
                if (typeof candidate === 'string' && isValidUUID(candidate)) {
                    console.log('🔍 getUserId found valid UUID from localStorage:', candidate);
                    return candidate;
                }
            }
        }
    } catch (e) {
        console.error('Failed to parse user from localStorage:', e);
    }

    console.error('🔍 getUserId NO VALID UUID FOUND');
    return null;
};

export default function GuestPage() {
    const navigate = useNavigate();
    const { isAuthenticated, user, logout } = useAuth();
    const [activeCategory, setActiveCategory] = useState("Tất cả");
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [products, setProducts] = useState([]);
    const [isLoadingProducts, setIsLoadingProducts] = useState(true);
    const [hasProductError, setHasProductError] = useState(false);
    // Replace localStorage cart with API cart
    const [cartData, setCartData] = useState<CartResponse | null>(null);
    const [isLoadingCart, setIsLoadingCart] = useState(false);

    const userId = getUserId(user);

    const rawUser = user?.raw as Record<string, unknown> | undefined;
    const nestedRawUser = (rawUser?.user as Record<string, unknown> | undefined) ?? {};
    const displayName = user?.username?.trim() || 'Khách hàng';
    const displayEmail =
        (typeof rawUser?.email === 'string' && rawUser.email) ||
        (typeof nestedRawUser.email === 'string' && nestedRawUser.email) ||
        'Chưa cập nhật email';

    const handleLogout = () => {
        logout();
        navigate('/home');
    };

    // Load cart from API instead of localStorage
    const loadCart = async () => {
        if (!isAuthenticated || !userId) {
            setCartData(null);
            return;
        }

        try {
            setIsLoadingCart(true);
            const cart = await CartService.getCart(userId);
            setCartData(cart);
        } catch (error) {
            console.error('Error loading cart:', error);
            setCartData(null);
        } finally {
            setIsLoadingCart(false);
        }
    };

    useEffect(() => {
        loadCart();
    }, [isAuthenticated, userId]);

    useEffect(() => {
        let cancelled = false;

        const loadProducts = async () => {
            try {
                setIsLoadingProducts(true);
                setHasProductError(false);

                console.log('🚀 Loading products from API...');
                console.log('API Base URL:', import.meta.env.DEV ? '/api' : 'https://api-gate-way.onrender.com');

                const response = await getProducts({ page: 0, size: 100, status: 'ACTIVE' });
                const items = Array.isArray(response?.content) ? response.content : [];

                console.log('📦 API Response:', response);
                console.log('📊 Products found:', items.length);

                if (!cancelled) {
                    if (items.length > 0) {
                        // Load variants for all products in parallel
                        console.log('🔄 Loading variants for all products...');
                        const productsWithVariants = await Promise.all(
                            items.map(async (item) => {
                                try {
                                    const variants = await getProductVariants(String(item.id));
                                    return mapProductToViewModel(item, variants);
                                } catch (error) {
                                    console.warn(`⚠️ Failed to load variants for product ${item.id}:`, error);
                                    // Fallback to product without variants
                                    return mapProductToViewModel(item, []);
                                }
                            })
                        );

                        setProducts(productsWithVariants);
                        console.log('✅ Successfully loaded products with variants:', productsWithVariants.length);
                        toast.success(`🎉 Đã tải thành công ${productsWithVariants.length} sản phẩm từ database`, {
                            position: "top-right",
                            autoClose: 3000,
                        });
                    } else {
                        // If no products from API, use fallback
                        console.log('⚠️ No products from API, using fallback data');
                        setProducts(fallbackProducts);
                        setHasProductError(true);
                        toast.warning("⚠️ Database trống, đang sử dụng dữ liệu mẫu", {
                            position: "top-right",
                            autoClose: 5000,
                        });
                    }
                }
            } catch (error) {
                console.error('❌ Error loading products:', error);
                if (!cancelled) {
                    setProducts(fallbackProducts);
                    setHasProductError(true);
                    toast.error(`❌ Lỗi kết nối database: ${error.message || 'Unknown error'}`, {
                        position: "top-right",
                        autoClose: 8000,
                    });
                }
            } finally {
                if (!cancelled) {
                    setIsLoadingProducts(false);
                }
            }
        };

        loadProducts();
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!selectedProductId) return;
        let cancelled = false;

        const loadProductDetail = async () => {
            try {
                const [product, variants] = await Promise.all([
                    getProductById(String(selectedProductId)),
                    getProductVariants(String(selectedProductId)),
                ]);

                if (!cancelled && product) {
                    setSelectedProduct(mapProductToViewModel(product, variants));
                }
            } catch (_error) {
                // keep existing selectedProduct as fallback
            }
        };

        loadProductDetail();
        return () => {
            cancelled = true;
        };
    }, [selectedProductId]);

    const handleAddToCart = async (product, size, quantity) => {
        // Debug logging
        console.log('🔍 Debug product info:', {
            product,
            productId: product.id,
            productIdType: typeof product.id,
            isDemoProduct: typeof product.id === 'number',
            size,
            quantity
        });

        console.log('🔍 Debug thông tin đăng nhập:', {
            isAuthenticated,
            userId,
            user,
            accessToken: localStorage.getItem('accessToken'),
            userFromStorage: localStorage.getItem('user')
        });

        // Check if this is a fallback/demo product (number ID instead of UUID)
        const isDemoProduct = typeof product.id === 'number';
        if (isDemoProduct) {
            console.warn('⚠️ This is a demo product with numeric ID:', product.id);
            toast.warning("⚠️ Đây là sản phẩm mẫu, không thể thêm vào giỏ hàng. Vui lòng liên hệ admin để thêm sản phẩm thực.", {
                position: "top-right",
                autoClose: 5000,
            });
            return;
        }

        console.log('✅ This is a real product with UUID:', product.id);

        if (!isAuthenticated || !userId) {
            console.error('❌ Lỗi xác thực:', { isAuthenticated, userId });
            toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng", {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }

        // Validate UUID format (but allow fallback/test UUIDs)
        const isValidUUID = (str: string) => {
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
            const fallbackUuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            return uuidRegex.test(str) || fallbackUuidRegex.test(str);
        };

        if (!isValidUUID(userId)) {
            console.error('❌ Invalid userId format:', userId);
            toast.error("Lỗi định danh người dùng. Vui lòng đăng xuất và đăng nhập lại.", {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }

        // Declare these before try block so they're accessible in catch block
        let selectedSizeObj;
        let variantId;

        try {
            // ✅ OPTIMIZED: Get variant ID directly from product.sizes (already loaded with variants)
            console.log('🔍 Product sizes:', product.sizes);
            console.log('🔍 Selected size:', size);

            // Check if product has sizes array
            if (!product.sizes || product.sizes.length === 0) {
                console.error('❌ Product has no sizes/variants:', product);
                toast.error("❌ Sản phẩm này chưa có biến thể trong hệ thống. Vui lòng liên hệ admin.", {
                    position: "top-right",
                    autoClose: 5000,
                });
                return;
            }

            // Find the selected size in product.sizes array
            selectedSizeObj = product.sizes.find(s => s.label === size);
            variantId = selectedSizeObj?.variantId;

            console.log('🔍 Selected size object:', selectedSizeObj);
            console.log('🔍 Variant ID:', variantId);

            // Validate variantId exists
            if (!variantId) {
                console.error('❌ No variant ID found for size:', size);
                toast.error("❌ Không tìm thấy biến thể sản phẩm cho size này", {
                    position: "top-right",
                    autoClose: 3000,
                });
                return;
            }

            // Validate all UUIDs
            if (!isValidUUID(String(product.id))) {
                console.error('❌ Invalid productId format:', product.id);
                toast.error("Lỗi định danh sản phẩm", {
                    position: "top-right",
                    autoClose: 3000,
                });
                return;
            }

            if (!isValidUUID(String(variantId))) {
                console.error('❌ Invalid variantId format:', variantId);
                toast.error("Lỗi định danh biến thể sản phẩm", {
                    position: "top-right",
                    autoClose: 3000,
                });
                return;
            }

            // ⚠️ Warning check for test/fake variant IDs
            const variantIdStr = String(variantId);
            if (variantIdStr.includes('aaaa') || variantIdStr.includes('1111') ||
                variantIdStr.includes('2222') || variantIdStr.includes('test')) {
                console.warn('⚠️ Detected test/fake variant ID:', variantIdStr);
                toast.warning(`⚠️ Cảnh báo: Variant ID có vẻ là dữ liệu test (${variantIdStr.substring(0, 20)}...). Sản phẩm này có thể không tồn tại trong database thực.`, {
                    position: "top-right",
                    autoClose: 8000,
                });
            }

            const cartPayload = {
                customerId: userId,
                productId: String(product.id),
                variantId: String(variantId),
                quantity
            };

            console.log('🔍 Cart payload:', cartPayload);
            console.log('🔍 Cart payload stringified:', JSON.stringify(cartPayload, null, 2));

            await CartService.addToCart(cartPayload);

            toast.success(`🛒 Đã thêm "${product.name}" vào giỏ hàng`, {
                position: "top-right",
                autoClose: 2000,
            });
            await loadCart(); // Reload cart after adding
        } catch (error) {
            console.error('❌ Error adding to cart:', error);
            console.error('❌ Error details:', {
                message: error.message,
                status: error.status,
                raw: error.raw
            });

            let errorMessage = "Có lỗi xảy ra khi thêm vào giỏ hàng";

            if (error.status === 400) {
                errorMessage = "Dữ liệu không hợp lệ. Vui lòng thử lại.";
            } else if (error.status === 500) {
                // Check if it's a variant not found error
                const errorData = error.raw?.response?.data;
                const errorMsg = errorData?.message || error.message || '';

                console.error('🔍 500 Error analysis:', {
                    errorData,
                    errorMsg,
                    fullError: error,
                    productId: product.id,
                    variantId: selectedSizeObj?.variantId,
                    size: size
                });

                // More specific error messages based on backend response
                if (errorMsg.toLowerCase().includes('product variant not found')) {
                    errorMessage = `❌ Biến thể "${size}" của sản phẩm "${product.name}" không tồn tại trong database. Vui lòng liên hệ admin để kiểm tra variant ID: ${selectedSizeObj?.variantId}`;
                } else if (errorMsg.toLowerCase().includes('variant') || errorMsg.toLowerCase().includes('not found')) {
                    errorMessage = `❌ Sản phẩm "${product.name}" chưa được cấu hình đầy đủ trong database. Vui lòng liên hệ admin để thêm biến thể sản phẩm (variants).`;
                } else if (errorMsg.toLowerCase().includes('quantity')) {
                    errorMessage = `❌ Số lượng không hợp lệ. Vui lòng chọn số lượng lớn hơn 0.`;
                } else if (errorMsg.toLowerCase().includes('customer')) {
                    errorMessage = `❌ Không tìm thấy thông tin khách hàng. Vui lòng đăng xuất và đăng nhập lại.`;
                } else {
                    errorMessage = `Lỗi hệ thống: ${errorMsg || 'Vui lòng liên hệ admin hoặc thử lại sau.'}`;
                }
            } else if (error.message && error.message.includes("UUID")) {
                errorMessage = "Lỗi định dạng dữ liệu UUID. Vui lòng đăng xuất và đăng nhập lại.";
            } else if (error.message?.toLowerCase().includes('variant')) {
                errorMessage = `❌ Không tìm thấy biến thể cho sản phẩm "${product.name}". Admin cần tạo variants cho sản phẩm này.`;
            }

            toast.error(errorMessage, {
                position: "top-right",
                autoClose: 8000,
            });
        }
    };

    const handleRemoveFromCart = async (cartItemId: number) => {
        if (!isAuthenticated || !userId) return;

        try {
            await CartService.removeCartItem(cartItemId);
            await loadCart(); // Reload cart after removing
            toast.success("🗑️ Đã xóa sản phẩm khỏi giỏ hàng", {
                position: "top-right",
                autoClose: 2000,
            });
        } catch (error) {
            console.error('Error removing from cart:', error);
            toast.error("❌ Có lỗi xảy ra khi xóa sản phẩm", {
                position: "top-right",
                autoClose: 3000,
            });
        }
    };

    const handleOrder = async (product, size, quantity) => {
        if (!isAuthenticated || !userId) {
            toast.error("Vui lòng đăng nhập để đặt hàng", {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }

        try {
            // Add to cart first
            await handleAddToCart(product, size, quantity);

            // Navigate to cart/checkout
            navigate('/cart');
        } catch (error) {
            console.error('Error processing order:', error);
            toast.error("Có lỗi xảy ra khi đặt hàng", {
                position: "top-right",
                autoClose: 3000,
            });
        }
    };

    // Get cart items and totals
    const cartItems = cartData?.items || [];
    const cartTotal = cartData?.subtotal || 0;

    const handleTestAPI = async () => {
        console.log('🧪 Testing API endpoints manually...');

        try {
            toast.info("🧪 Đang test API endpoints...", {
                position: "top-right",
                autoClose: 2000,
            });

            // Test 1: Get products
            const productsResponse = await getProducts({ page: 0, size: 5 });
            console.log('✅ Products API test:', productsResponse);

            // Test 2: If we have products, test getting details
            if (productsResponse?.content?.length > 0) {
                const firstProduct = productsResponse.content[0];
                try {
                    const productDetail = await getProductById(String(firstProduct.id));
                    console.log('✅ Product Detail API test:', productDetail);

                    // Test 3: Get variants
                    const variants = await getProductVariants(String(firstProduct.id));
                    console.log('✅ Product Variants API test:', variants);

                    toast.success("✅ Tất cả API endpoints hoạt động tốt!", {
                        position: "top-right",
                        autoClose: 5000,
                    });
                } catch (detailError) {
                    console.error('❌ Product detail/variants API failed:', detailError);
                    toast.warning(`⚠️ Products API OK, detail/variants API failed: ${detailError.message}`, {
                        position: "top-right",
                        autoClose: 8000,
                    });
                }
            } else {
                toast.warning("⚠️ Products API responds but returns no data", {
                    position: "top-right",
                    autoClose: 5000,
                });
            }

        } catch (error) {
            console.error('❌ API Test failed:', error);
            toast.error(`❌ API Test failed: ${error.message || 'Unknown error'}`, {
                position: "top-right",
                autoClose: 8000,
            });
        }
    };

    const filtered = activeCategory === 'Tất cả' ? products : products.filter((p) => p.category === activeCategory);

    return (
        <div className="bg-surface text-on-surface flex flex-col min-h-screen">
            {/* Top Navigation Bar */}
            <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-md shadow-sm">
                <div className="flex justify-between items-center px-6 py-4 max-w-screen-2xl mx-auto">
                    <div className="text-xl font-bold tracking-tighter text-emerald-900 font-headline">
                        Capital Coffee
                    </div>
                    <div className="hidden md:flex items-center gap-8 font-headline font-medium text-sm tracking-tight">
                        <button
                            type="button"
                            onClick={() => navigate('/home')}
                            className="text-slate-600 hover:text-emerald-900 transition-colors"
                        >
                            Trang chủ
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/about')}
                            className="text-slate-600 hover:text-emerald-900 transition-colors"
                        >
                            Giới thiệu
                        </button>
                        {/* <button className="text-slate-600 hover:text-emerald-900 transition-colors">
                            Subscription
                        </button> */}
                    </div>
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => navigate("/cart")}
                            className="text-emerald-900 transition-opacity hover:opacity-80 active:scale-95 duration-200"
                        >
                            <span className="material-symbols-outlined">shopping_bag</span>
                        </button>
                        {isAuthenticated ? (
                            <div className="group relative">
                                <button
                                    type="button"
                                    className="text-emerald-900 transition-opacity hover:opacity-80 active:scale-95 duration-200"
                                >
                                    <span className="material-symbols-outlined">person</span>
                                </button>

                                <div className="invisible absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-emerald-100 bg-white p-3 opacity-0 shadow-lg transition-all duration-150 group-hover:visible group-hover:opacity-100">
                                    <div className="border-b border-emerald-100 pb-2">
                                        <p className="text-sm font-semibold text-emerald-900 truncate">{displayName}</p>
                                        <p className="text-xs text-gray-500 truncate">{displayEmail}</p>
                                    </div>

                                    <div className="mt-2 flex flex-col gap-1">
                                        <button
                                            type="button"
                                            onClick={() => navigate('/customer/portal/my-portal')}
                                            className="rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-800"
                                        >
                                            My profile
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => navigate('/customer/portal')}
                                            className="rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-800"
                                        >
                                            Setting
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => navigate('/login')}
                                className="text-emerald-900 transition-opacity hover:opacity-80 active:scale-95 duration-200"
                            >
                                <span className="material-symbols-outlined">person</span>
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="pt-28 pb-20 min-h-screen w-full">
                <div className="max-w-screen-2xl mx-auto px-6">
                    {/* Header */}
                    {/* <header className="mb-12 text-center md:text-left">
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-on-surface mb-2 font-headline">
                            Menu
                        </h1>
                        <p className="font-label text-sm uppercase tracking-[0.2em] text-on-surface-variant font-medium">
                            Our Heritage Coffee Collection
                        </p>
                    </header> */}

                    {/* Product list */}
                    <section className="space-y-8">
                    {/* Category filter & Status */}
                    <div className="mb-4">
                        {/* Status Messages */}
                        {isLoadingProducts && (
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm font-headline">
                                <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-700 rounded-full animate-spin"></div>
                                Đang tải danh sách sản phẩm...
                            </div>
                        )}

                        {hasProductError && !isLoadingProducts && (
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-yellow-50 px-4 py-2 text-sm font-semibold text-yellow-700 shadow-sm font-headline">
                                <span className="material-symbols-outlined text-sm">warning</span>
                                Đang hiển thị dữ liệu mẫu (không kết nối được database)
                            </div>
                        )}

                        {!hasProductError && !isLoadingProducts && products.length > 0 && (
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 shadow-sm font-headline">
                                <span className="material-symbols-outlined text-sm">check_circle</span>
                                Đang hiển thị {products.length} sản phẩm từ database
                            </div>
                        )}

                        {/* Debug Test Button - Remove in production */}
                        {import.meta.env.DEV && (
                            <button
                                onClick={handleTestAPI}
                                className="mb-3 mr-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-100 transition-colors font-headline"
                            >
                                <span className="material-symbols-outlined text-sm">bug_report</span>
                                Test API Connection
                            </button>
                        )}

                        <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors font-headline ${
                                        activeCategory === cat
                                            ? 'bg-emerald-600 text-white shadow-sm'
                                            : 'bg-white border border-gray-200 text-gray-600 hover:border-emerald-400 hover:text-emerald-700'
                                    }`}
                                >
                                    {cat !== 'Tất cả' && categoryIcon[cat]}
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Cart preview */}
                    {cartItems.length > 0 && (
                        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-base font-semibold text-gray-900 font-headline">
                                    Giỏ hàng {isLoadingCart && "(Đang tải...)"}
                                </h3>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => navigate("/cart")}
                                        className="rounded-full border border-emerald-600 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 hover:bg-emerald-50 transition font-label"
                                    >
                                        Chi tiết giỏ
                                    </button>
                                    <button
                                        onClick={() => navigate("/cart")}
                                        className="rounded-full border border-gray-200 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-gray-700 hover:bg-gray-50 transition font-label"
                                    >
                                        Thanh toán
                                    </button>
                                </div>
                            </div>
                            <div className="mt-3 space-y-2 text-sm text-gray-600">
                                {cartItems.slice(0, 3).map((item) => (
                                    <div key={item.cartItemId} className="flex items-center justify-between gap-2">
                                        <div>
                                            <p className="font-medium text-gray-800 font-headline">{item.productName}</p>
                                            <p className="text-xs text-gray-500 font-body">{item.quantity}x</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-semibold text-gray-900 font-headline">
                                                {item.totalPrice.toLocaleString("vi-VN")}đ
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveFromCart(item.cartItemId)}
                                                className="text-xs font-semibold text-red-500 hover:text-red-600 font-label"
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {cartItems.length > 3 && (
                                    <p className="text-xs text-gray-500 font-body">Và {cartItems.length - 3} món khác...</p>
                                )}
                            </div>
                            <div className="mt-3 flex items-center justify-between text-sm font-semibold text-gray-900 font-headline">
                                <span>Tổng · {cartItems.length} sản phẩm</span>
                                <span>{cartTotal.toLocaleString("vi-VN")}đ</span>
                            </div>
                        </div>
                    )}

                    {/* Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {filtered.map((product) => (
                            <ProductCard key={product.id} product={product} onClick={() => { setSelectedProduct(product); setSelectedProductId(String(product.id)); }} />
                        ))}
                    </div>
                </section>
                </div>
            </main>

            {/* Footer */}
            <footer className="w-full bg-slate-100 mt-auto">
                <div className="flex flex-col md:flex-row justify-between items-center px-12 py-16 gap-8 w-full max-w-screen-2xl mx-auto">
                    <div className="text-lg font-black text-emerald-900 uppercase tracking-tighter font-headline">
                        Capital Coffee
                    </div>
                    <div className="flex flex-wrap justify-center gap-8 font-headline text-xs font-light uppercase tracking-widest">
                        <button className="text-slate-500 hover:text-emerald-700 transition-all">
                            Privacy Policy
                        </button>
                        <button className="text-slate-500 hover:text-emerald-700 transition-all">
                            Terms of Service
                        </button>
                        <button className="text-slate-500 hover:text-emerald-700 transition-all">
                            Shipping Info
                        </button>
                        <button className="text-slate-500 hover:text-emerald-700 transition-all">
                            Wholesale
                        </button>
                    </div>
                    <p className="text-slate-500 text-[10px] font-light uppercase tracking-widest font-label">
                        © 2026 Capital Coffee. Crafted for the modern professional.
                    </p>
                </div>
            </footer>

            {/* Detail modal */}
            {selectedProduct && (
                <ProductModal
                    product={selectedProduct}
                    onClose={() => { setSelectedProduct(null); setSelectedProductId(null); }}
                    onOrder={handleOrder}
                    onAddToCart={handleAddToCart}
                />
            )}

            {/* Toast Container */}
            <ToastContainer
                position="top-right"
                autoClose={4000}
                hideProgressBar={false}
                newestOnTop={true}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
                style={{ zIndex: 9999 }}
            />
        </div>
    );
}







