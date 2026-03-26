import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Star, ShoppingCart } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './toastStyles.css';
import { useAuth } from '../../context/AuthContext';
import { getProductById, getProducts, getProductVariants } from '../../services/productService';
import CartService from '../../services/CartService';
import type { CartResponse, CartItemResponse } from '../../types/Cart';
import { extractUserId } from '../../utils/authHelpers';

// Pagination Component
interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onPreviousPage: () => void;
    onNextPage: () => void;
    totalItems: number;
    itemsPerPage: number;
}

function Pagination({
    currentPage,
    totalPages,
    onPageChange,
    onPreviousPage,
    onNextPage,
    totalItems,
    itemsPerPage
}: PaginationProps) {
    // Generate page numbers to show
    const getPageNumbers = () => {
        const pages: number[] = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            // If total pages is small, show all pages
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            // Always show first page
            pages.push(1);

            if (currentPage > 3) {
                pages.push(-1); // Ellipsis indicator
            }

            // Show current page and neighbors
            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);

            for (let i = start; i <= end; i++) {
                if (!pages.includes(i)) {
                    pages.push(i);
                }
            }

            if (currentPage < totalPages - 2) {
                pages.push(-2); // Ellipsis indicator
            }

            // Always show last page
            if (!pages.includes(totalPages)) {
                pages.push(totalPages);
            }
        }

        return pages;
    };

    const startItem = ((currentPage - 1) * itemsPerPage) + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    if (totalPages <= 1) return null;

    return (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 px-4">
            {/* Results info */}
            <div className="text-sm text-gray-600 font-body">
                Hiển thị <span className="font-semibold text-gray-900">{startItem}-{endItem}</span> của{' '}
                <span className="font-semibold text-gray-900">{totalItems}</span> sản phẩm
            </div>

            {/* Pagination controls */}
            <div className="flex items-center gap-2">
                {/* Previous button */}
                <button
                    onClick={onPreviousPage}
                    disabled={currentPage === 1}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-500 transition-all font-label"
                >
                    <span className="material-symbols-outlined text-lg">chevron_left</span>
                    <span className="hidden sm:block">Trước</span>
                </button>

                {/* Page numbers */}
                <div className="flex items-center gap-1">
                    {getPageNumbers().map((page, index) => {
                        if (page === -1 || page === -2) {
                            return (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="px-3 py-2 text-sm text-gray-400 font-label"
                                >
                                    ...
                                </span>
                            );
                        }

                        return (
                            <button
                                key={page}
                                onClick={() => onPageChange(page)}
                                className={`px-3 py-2 text-sm font-medium rounded-lg transition-all font-label ${
                                    currentPage === page
                                        ? 'bg-emerald-600 text-white shadow-sm'
                                        : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                            >
                                {page}
                            </button>
                        );
                    })}
                </div>

                {/* Next button */}
                <button
                    onClick={onNextPage}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-500 transition-all font-label"
                >
                    <span className="hidden sm:block">Tiếp</span>
                    <span className="material-symbols-outlined text-lg">chevron_right</span>
                </button>
            </div>
        </div>
    );
}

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
            label: variant?.variantName || variant?.name || `Size ${idx + 1}`, // Support both variantName and name
            extra: Math.max(0, variantPrice - basePrice),
            // ✅ IMPORTANT: Backend returns "variantId" field, not "id" field
            variantId: variant?.variantId || variant?.id // Backend uses "variantId", fallback to "id"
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
console.log("pro", product);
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

// Helper function now uses centralized extractUserId utility
const getUserId = (user: any): string | null => {
    return extractUserId(user);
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

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(8); // 8 products per page (2x4 grid)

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
    const loadCart = useCallback(async () => {
        if (!isAuthenticated || !userId) {
            setCartData(null);
            return;
        }

        try {
            setIsLoadingCart(true);
            const cart = await CartService.getCart(userId);
            setCartData(cart);
        } catch (error: any) {
            console.error('Error loading cart:', error);

            // Handle 429 errors gracefully
            if (error.response?.status === 429) {
                console.warn('⚠️ Cart loading rate limited - will retry automatically');
                // Don't show error toast for rate limiting, just log it
            } else {
                setCartData(null);
            }
        } finally {
            setIsLoadingCart(false);
        }
    }, [isAuthenticated, userId]);

    // Debounced version of loadCart to prevent excessive API calls
    const debouncedLoadCartRef = useRef<NodeJS.Timeout>();
    const debouncedLoadCart = useCallback(() => {
        if (debouncedLoadCartRef.current) {
            clearTimeout(debouncedLoadCartRef.current);
        }
        debouncedLoadCartRef.current = setTimeout(() => {
            loadCart();
        }, 300); // 300ms debounce
    }, [loadCart]);

    useEffect(() => {
        loadCart();
    }, [isAuthenticated, userId]);

    useEffect(() => {
        let cancelled = false;
        let retryTimeoutId: NodeJS.Timeout;

        const loadProductsWithRetry = async (attempt = 1, maxAttempts = 3) => {
            if (cancelled) return;

            try {
                setIsLoadingProducts(true);
                if (attempt === 1) {
                    setHasProductError(false);
                }

                console.log(`🚀 Loading products from API (attempt ${attempt}/${maxAttempts})...`);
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
                                    console.log(`🔍 Raw variants for product ${item.name}:`, variants);

                                    // ✅ Debug: Check variant field structure
                                    if (variants && variants.length > 0) {
                                        variants.forEach((v, idx) => {
                                            console.log(`  Variant ${idx + 1}:`, {
                                                hasId: !!v.id,
                                                hasVariantId: !!v.variantId,
                                                hasName: !!v.name,
                                                hasVariantName: !!v.variantName,
                                                actualId: v.id || v.variantId,
                                                actualName: v.variantName || v.name,
                                                rawVariant: v
                                            });
                                        });
                                    }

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

                        // Reset error state on success
                        setHasProductError(false);

                        // 🔍 DEBUG: Log variants info for each product
                        console.log('📊 Products with variants details:');
                        productsWithVariants.forEach(p => {
                            console.log(`  Product: ${p.name}`);
                            console.log(`    ID: ${p.id}`);
                            console.log(`    Sizes:`, p.sizes);
                            p.sizes.forEach(s => {
                                const isTestVariant = s.variantId && /^test-|-test-|fake-|dummy-|00000000-0000-0000-0000|ffffffff-ffff-ffff-ffff/i.test(String(s.variantId));
                                console.log(`      - ${s.label}: variantId=${s.variantId} ${isTestVariant ? '⚠️ TEST DATA' : '✅ VALID'}`);
                            });
                        });

                        toast.success(`🎉 Đã tải thành công ${productsWithVariants.length} sản phẩm từ database`, {
                            position: "top-right",
                            autoClose: 3000,
                        });
                    } else {
                        // If API returns empty but no error, retry once more
                        if (attempt < 2) {
                            console.log('⚠️ API returned empty, retrying...');
                            const retryDelay = 2000;
                            retryTimeoutId = setTimeout(() => loadProductsWithRetry(attempt + 1, maxAttempts), retryDelay);
                            return;
                        }

                        // After retries, use fallback
                        console.log('⚠️ No products from API after retries, using fallback data');
                        setProducts(fallbackProducts);
                        setHasProductError(true);
                        toast.warning("⚠️ Database trống hoặc tạm thời không khả dụng, đang sử dụng dữ liệu mẫu", {
                            position: "top-right",
                            autoClose: 5000,
                        });
                    }
                }
            } catch (error: any) {
                console.error(`❌ Error loading products (attempt ${attempt}):`, error);

                if (!cancelled) {
                    const isServerError = error?.response?.status >= 500;
                    const isNetworkError = !error?.response && error?.message?.toLowerCase().includes('network');
                    const isTimeoutError = error?.message?.toLowerCase().includes('timeout');

                    // Only retry for server errors, network errors, or timeouts
                    if ((isServerError || isNetworkError || isTimeoutError) && attempt < maxAttempts) {
                        const retryDelay = Math.min(1000 * Math.pow(2, attempt - 1), 5000); // Exponential backoff, max 5s
                        console.log(`🔄 Retrying in ${retryDelay}ms... (${maxAttempts - attempt} attempts left)`);

                        toast.warning(`⚠️ Lỗi tải sản phẩm, thử lại sau ${retryDelay/1000}s... (${attempt}/${maxAttempts})`, {
                            position: "top-right",
                            autoClose: retryDelay - 200,
                        });

                        retryTimeoutId = setTimeout(() => loadProductsWithRetry(attempt + 1, maxAttempts), retryDelay);
                        return;
                    }

                    // After all retries failed, use fallback
                    setProducts(fallbackProducts);
                    setHasProductError(true);

                    const errorType = isServerError ? 'lỗi server' :
                                     isNetworkError ? 'lỗi mạng' :
                                     isTimeoutError ? 'timeout' : 'lỗi không xác định';

                    toast.error(`❌ Không thể kết nối database (${errorType}), hiển thị dữ liệu mẫu`, {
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

        loadProductsWithRetry();

        return () => {
            cancelled = true;
            if (retryTimeoutId) {
                clearTimeout(retryTimeoutId);
            }
        };
    }, []);

    // Periodic health check for service recovery
    useEffect(() => {
        if (!hasProductError) return; // Only run when there's an error

        let healthCheckInterval: NodeJS.Timeout;
        let cancelled = false;

        const healthCheck = async () => {
            if (cancelled) return;

            try {
                console.log('🏥 Health check: Testing API recovery...');
                const testResponse = await getProducts({ page: 0, size: 1, status: 'ACTIVE' });

                if (testResponse?.content?.length > 0) {
                    console.log('✅ Health check: API recovered! Reloading products...');

                    // Clear error state and reload
                    setHasProductError(false);

                    toast.success("🎉 Kết nối database đã phục hồi! Đang tải lại sản phẩm...", {
                        position: "top-right",
                        autoClose: 3000,
                    });

                    // Trigger a full reload by changing a dependency
                    window.location.reload();
                }
            } catch (error) {
                console.log('🏥 Health check: API still unavailable, will retry in 30s');
            }
        };

        // Check every 30 seconds when in error state
        healthCheckInterval = setInterval(healthCheck, 30000);

        return () => {
            cancelled = true;
            if (healthCheckInterval) {
                clearInterval(healthCheckInterval);
            }
        };
    }, [hasProductError]);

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

    // 🛠️ Debug helpers for console testing
    useEffect(() => {
        // @ts-ignore - Debug helpers for console
        if (typeof window !== 'undefined') {
            window.debugCart = {
                testAPI: async () => {
                    console.log('🧪 Testing Cart API endpoint...');
                    const result = await CartService.testEndpoint();
                    console.log(result ? '✅ API is working' : '❌ API is not responding');
                    return result;
                },

                testAddToCart: async (productId?: string, variantId?: string) => {
                    const testPayload = {
                        customerId: userId || 'test-customer',
                        productId: productId || 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa1',
                        variantId: variantId || 'b1111112-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
                        quantity: 1
                    };
                    console.log('🧪 Testing addToCart with:', testPayload);
                    try {
                        const result = await CartService.addToCart(testPayload);
                        console.log('✅ Test addToCart success:', result);
                        return result;
                    } catch (error) {
                        console.error('❌ Test addToCart failed:', error);
                        return error;
                    }
                },

                logCache: () => CartService.logCartCache(),

                getCurrentData: () => ({
                    products: products.slice(0, 3),
                    userId,
                    isAuthenticated,
                    cart: cartData,
                    selectedProduct: selectedProduct?.id
                }),

                quickTest: async () => {
                    console.log('🔬 Running quick diagnostic...');
                    console.log('1. Testing API endpoint...');
                    const apiTest = await window.debugCart.testAPI();

                    console.log('2. Current auth state:', { userId, isAuthenticated });

                    console.log('3. Sample product data:');
                    const sampleProduct = products[0];
                    if (sampleProduct) {
                        console.log('   Product:', sampleProduct.name, sampleProduct.id);
                        console.log('   Variants:', sampleProduct.sizes);
                    }

                    console.log('4. Testing add to cart with sample data...');
                    if (sampleProduct && sampleProduct.sizes?.[0]) {
                        const result = await window.debugCart.testAddToCart(
                            sampleProduct.id,
                            sampleProduct.sizes[0].variantId
                        );
                        console.log('   Result:', result);
                    }

                    return { apiTest, userId, isAuthenticated, sampleProduct };
                },

                // NEW: Database connection info
                showDatabaseInfo: () => {
                    const isDev = import.meta.env.DEV;
                    const dbInfo = {
                        environment: isDev ? 'DEVELOPMENT' : 'PRODUCTION',

                        // Frontend URLs
                        frontend: {
                            currentUrl: window.location.origin,
                            apiProxy: isDev ? 'http://localhost:5173/api' : `${window.location.origin}/api`
                        },

                        // Backend URLs (Real from .env)
                        backend: {
                            apiGateway: import.meta.env.VITE_API_GATEWAY || 'https://api-gate-way.onrender.com',
                            authService: import.meta.env.VITE_AUTH_SERVICE_URL || 'https://auth-service-wq2a.onrender.com',
                            cartEndpoint: '/api/products/cart',
                            healthCheck: '/api/health'
                        },

                        // Database (Real from .env)
                        database: {
                            url: 'jdbc:mysql://localhost:3306/payment_db',
                            host: 'localhost:3306',
                            name: 'payment_db',
                            type: 'MySQL',
                            sampleData: {
                                productId: 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa1',
                                variantId: 'b1111111-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
                                customerId: userId || 'f3c3aef4-68c6-48c8-90f9-e7c54358d4cd'
                            },
                            expectedTables: ['products', 'product_variants', 'customers', 'cart_items']
                        },

                        // Data Flow (Real services)
                        dataFlow: [
                            '1. Frontend → http://localhost:5173/api/products/cart/add',
                            '2. Vite Proxy/API Gateway → https://api-gate-way.onrender.com',
                            '3. Backend Service → MySQL (jdbc:mysql://localhost:3306/payment_db)',
                            '4. MySQL → Backend → API Gateway → Frontend'
                        ],

                        // Environment (Real vars from .env)
                        env: {
                            mode: import.meta.env.MODE,
                            isDev: import.meta.env.DEV,
                            baseUrl: import.meta.env.BASE_URL,
                            apiGateway: import.meta.env.VITE_API_GATEWAY,
                            authService: import.meta.env.VITE_AUTH_SERVICE_URL,
                            viteVars: Object.keys(import.meta.env).filter(k => k.startsWith('VITE_'))
                        }
                    };

                    console.log('🗄️ ====== REAL DATABASE & API INFO ======');
                    console.log('📋 Configuration from .env file:');
                    console.log('   🗄️ Database: jdbc:mysql://localhost:3306/payment_db');
                    console.log('   🌐 API Gateway:', import.meta.env.VITE_API_GATEWAY || 'https://api-gate-way.onrender.com');
                    console.log('   🔐 Auth Service:', import.meta.env.VITE_AUTH_SERVICE_URL || 'https://auth-service-wq2a.onrender.com');
                    console.log('');
                    console.log('📊 Full Configuration Object:');
                    console.log(dbInfo);
                    console.log('🗄️ =====================================');
                    return dbInfo;
                },
                diagnoseBackend: async () => {
                    console.log('🏥 Running advanced backend diagnostic...');
                    const diagnosis = await CartService.diagnoseBackend();
                    console.log('📊 Diagnosis results:', diagnosis);
                    return diagnosis;
                },

                // NEW: Test product loading stability
                testProductStability: async () => {
                    console.log('🧪 === PRODUCT LOADING STABILITY TEST ===');

                    const results = {
                        tests: [],
                        summary: { success: 0, failed: 0, total: 0 }
                    };

                    // Test 1: Basic product loading
                    console.log('\n1. Testing basic product loading...');
                    try {
                        const products = await getProducts({ page: 0, size: 5 });
                        const success = products?.content?.length > 0;
                        results.tests.push({
                            name: 'Basic Product Loading',
                            success,
                            details: `Found ${products?.content?.length || 0} products`
                        });
                        if (success) results.summary.success++;
                        else results.summary.failed++;
                        console.log(success ? '✅ Basic product loading: PASS' : '❌ Basic product loading: FAIL');
                    } catch (error: any) {
                        results.tests.push({
                            name: 'Basic Product Loading',
                            success: false,
                            details: `Error: ${error.message}`
                        });
                        results.summary.failed++;
                        console.log('❌ Basic product loading: FAIL -', error.message);
                    }

                    // Test 2: Product variants loading
                    console.log('\n2. Testing product variants loading...');
                    try {
                        const products = await getProducts({ page: 0, size: 1 });
                        if (products?.content?.length > 0) {
                            const productId = products.content[0].id;
                            const variants = await getProductVariants(String(productId));
                            const success = Array.isArray(variants) && variants.length > 0;
                            results.tests.push({
                                name: 'Product Variants Loading',
                                success,
                                details: `Found ${variants?.length || 0} variants for product ${productId}`
                            });
                            if (success) results.summary.success++;
                            else results.summary.failed++;
                            console.log(success ? '✅ Product variants loading: PASS' : '❌ Product variants loading: FAIL');
                        } else {
                            results.tests.push({
                                name: 'Product Variants Loading',
                                success: false,
                                details: 'No products available to test variants'
                            });
                            results.summary.failed++;
                            console.log('❌ Product variants loading: FAIL - No products available');
                        }
                    } catch (error: any) {
                        results.tests.push({
                            name: 'Product Variants Loading',
                            success: false,
                            details: `Error: ${error.message}`
                        });
                        results.summary.failed++;
                        console.log('❌ Product variants loading: FAIL -', error.message);
                    }

                    results.summary.total = results.tests.length;

                    console.log('\n📊 === TEST SUMMARY ===');
                    console.log(`Total Tests: ${results.summary.total}`);
                    console.log(`✅ Passed: ${results.summary.success}`);
                    console.log(`❌ Failed: ${results.summary.failed}`);
                    console.log(`Success Rate: ${((results.summary.success / results.summary.total) * 100).toFixed(1)}%`);

                    return results;
                },

                // NEW: Full system check
                fullSystemCheck: async () => {
                    console.log('🔍 === FULL SYSTEM DIAGNOSTIC ===');

                    console.log('\n1. 🏥 Backend Health...');
                    const backendHealth = await window.debugCart.diagnoseBackend();

                    console.log('\n2. 🧪 Frontend State...');
                    const frontendState = window.debugCart.getCurrentData();

                    console.log('\n3. 🔄 Quick Functionality Test...');
                    const functionalTest = await window.debugCart.quickTest();

                    console.log('\n📋 === SUMMARY ===');
                    const summary = {
                        backend: backendHealth,
                        frontend: frontendState,
                        functional: functionalTest,
                        timestamp: new Date().toISOString()
                    };

                    console.log('📊 Complete system status:', summary);
                    return summary;
                }
            };

            console.log('🛠️ Cart Debug Tools Ready! Available commands:');
            console.log('   🔍 window.debugCart.fullSystemCheck()     - Complete system diagnostic');
            console.log('   🧪 window.debugCart.testProductStability() - Test product loading stability');
            console.log('   🏥 window.debugCart.diagnoseBackend()     - Backend health check');
            console.log('   🗄️ window.debugCart.showDatabaseInfo()   - Database connection info');
            console.log('   ⚡ window.debugCart.quickTest()           - Quick functionality test');
            console.log('   🌐 window.debugCart.testAPI()            - Test API connectivity');
            console.log('   🛒 window.debugCart.testAddToCart()      - Test add to cart');
            console.log('   📊 window.debugCart.getCurrentData()     - Show current state');
            console.log('   💾 window.debugCart.logCache()          - Show cart cache');
        }
    }, [products, userId, isAuthenticated, cartData, selectedProduct]);

    const handleAddToCart = async (product, size, quantity) => {
    // 1. Kiểm tra nhanh sản phẩm và đăng nhập
    if (typeof product.id === 'number') {
        return toast.warning("⚠️ Đây là sản phẩm mẫu, không thể thêm vào giỏ hàng.");
    }

    if (!isAuthenticated || !userId) {
        return toast.error("Vui lòng đăng nhập để thực hiện chức năng này");
    }

    // 2. Tìm Variant ID từ size đã chọn
    const selectedSizeObj = product.sizes?.find(s => s.label === size);
    const variantId = selectedSizeObj?.variantId;

    if (!variantId) {
        return toast.error("❌ Không tìm thấy biến thể sản phẩm cho size này.");
    }

    try {
        const cartPayload = {
            customerId: userId,
            productId: String(product.id),
            variantId: String(variantId),
            quantity
        };

        console.log('🛒 Adding to cart with payload:', cartPayload);

        const response = await CartService.addToCart(cartPayload);

        console.log('✅ Cart API response:', response);

        // Backend returns { message: string }, not { success: boolean }
        if (response && response.message) {
            toast.success(`✅ ${response.message || 'Đã thêm vào giỏ hàng'}`, {
                position: "top-right",
                autoClose: 2000,
            });
            debouncedLoadCart();
        } else {
            // Unexpected response format
            console.warn('⚠️ Unexpected response format:', response);
            toast.success("✅ Đã thêm vào giỏ hàng", {
                position: "top-right",
                autoClose: 2000,
            });
            debouncedLoadCart();
        }

    } catch (error) {
        console.error('❌ Error adding to cart:', error);

        // Extract detailed error information
        const serverError = error?.response?.data;
        const statusCode = error?.response?.status || error?.status;
        const serverMsg = serverError?.message || error?.message || '';

        console.error('❌ Error details:', {
            status: statusCode,
            serverError,
            message: serverMsg,
            cartPayload: {
                customerId: userId,
                productId: String(product.id),
                variantId: String(variantId),
                quantity
            }
        });

        // Handle specific error cases
        let msg = "Có lỗi xảy ra khi thêm vào giỏ hàng";

        if (error.status === 429) {
            return toast.warning("⏰ Hệ thống đang bận, vui lòng thử lại sau giây lát.");
        }

        if (serverMsg.toLowerCase().includes('variant') || serverMsg.includes('not found')) {
            msg = "❌ Sản phẩm chưa được cấu hình đầy đủ trong hệ thống (thiếu Variant).";
        } else if (serverMsg.includes('He thong dang gap loi')) {
            msg = "🔧 Lỗi kết nối Backend/Database. Vui lòng liên hệ Admin.";
        } else if (error.status === 400) {
            msg = "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.";
        }

        toast.error(msg, { autoClose: 5000 });
    }
};

    const handleRemoveFromCart = async (cartItemId: number) => {
        if (!isAuthenticated || !userId) return;

        try {
            await CartService.removeCartItem(cartItemId);
            debouncedLoadCart(); // Reload cart after removing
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

            // Test 2: If we have products, test getting details + variants
            if (productsResponse?.content?.length > 0) {
                const firstProduct = productsResponse.content[0];
                console.log('📋 Testing first product:', firstProduct);

                try {
                    const [productDetail, variants] = await Promise.all([
                        getProductById(String(firstProduct.id)),
                        getProductVariants(String(firstProduct.id))
                    ]);

                    console.log('✅ Product Detail API test:', productDetail);
                    console.log('✅ Product Variants API test:', variants);

                    // 🔍 Analyze variant data quality
                    console.log('\n🔍 VARIANT DATA ANALYSIS:');
                    console.log(`Product: ${firstProduct.name} (ID: ${firstProduct.id})`);

                    if (variants && variants.length > 0) {
                        variants.forEach((v, idx) => {
                            const isTestVariant = (v.id || v.variantId) && /^test-|-test-|fake-|dummy-|00000000-0000-0000-0000|ffffffff-ffff-ffff-ffff/i.test(String(v.id || v.variantId));

                            console.log(`  Variant ${idx + 1}:`);
                            console.log(`    - ID: ${v.id || v.variantId} ${isTestVariant ? '⚠️ TEST DATA' : '✅ REAL DATA'}`);
                            console.log(`    - Name: ${v.variantName || v.name}`);
                            console.log(`    - Price: ${v.price}`);
                            console.log(`    - Created: ${v.createdAt || 'N/A'}`);

                            if (isTestVariant) {
                                console.warn(`    ❌ This variant has TEST/DUMMY ID pattern!`);
                            }
                        });
                    } else {
                        console.warn(`  ❌ No variants found for product ${firstProduct.id}`);
                    }

                    toast.success("✅ API test hoàn thành! Xem console để biết chi tiết.", {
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

    // Pagination logic
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedProducts = filtered.slice(startIndex, endIndex);

    // Reset to page 1 when category changes
    useEffect(() => {
        setCurrentPage(1);
    }, [activeCategory]);

    // Pagination handlers
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        // Smooth scroll to top of products section
        document.getElementById('products-section')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            handlePageChange(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            handlePageChange(currentPage + 1);
        }
    };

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
                            <div className="mb-3 inline-flex items-center gap-3">
                                <div className="inline-flex items-center gap-2 rounded-full bg-yellow-50 px-4 py-2 text-sm font-semibold text-yellow-700 shadow-sm font-headline">
                                    <span className="material-symbols-outlined text-sm">warning</span>
                                    Đang hiển thị dữ liệu mẫu (không kết nối được database)
                                </div>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-100 transition-colors font-headline"
                                >
                                    <span className="material-symbols-outlined text-sm">refresh</span>
                                    Thử lại
                                </button>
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

                    {/* Products Section with Pagination */}
                    <section id="products-section">
                        {/* Products Info */}
                        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 font-headline">
                                    {activeCategory === 'Tất cả' ? 'Tất cả sản phẩm' : activeCategory}
                                </h2>
                                <p className="text-sm text-gray-600 font-body mt-1">
                                    {filtered.length} sản phẩm có sẵn
                                </p>
                            </div>
                        </div>

                        {/* Products Grid */}
                        {isLoadingProducts ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {Array.from({ length: 8 }).map((_, index) => (
                                    <div key={index} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-pulse">
                                        <div className="h-44 bg-gray-200"></div>
                                        <div className="p-4 space-y-3">
                                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : paginatedProducts.length > 0 ? (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                    {paginatedProducts.map((product) => (
                                        <ProductCard key={product.id} product={product} onClick={() => { setSelectedProduct(product); setSelectedProductId(String(product.id)); }} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                <Pagination
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    onPageChange={handlePageChange}
                                    onPreviousPage={handlePreviousPage}
                                    onNextPage={handleNextPage}
                                    totalItems={filtered.length}
                                    itemsPerPage={itemsPerPage}
                                />
                            </>
                        ) : (
                            <div className="text-center py-12">
                                <div className="text-gray-400 mb-4">
                                    <span className="material-symbols-outlined text-6xl">search_off</span>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 font-headline mb-2">
                                    Không tìm thấy sản phẩm
                                </h3>
                                <p className="text-gray-600 font-body">
                                    Không có sản phẩm nào trong danh mục "{activeCategory}".
                                    <br />
                                    Hãy thử chọn danh mục khác.
                                </p>
                            </div>
                        )}
                    </section>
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







