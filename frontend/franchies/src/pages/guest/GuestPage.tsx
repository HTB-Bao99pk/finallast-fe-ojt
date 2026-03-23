import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Star, ShoppingCart, Coffee, Leaf, Milk, IceCream2, Flame } from 'lucide-react';
const products = [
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
    'Cà phê': <Coffee className="w-4 h-4"/>,
    'Trà': <Leaf className="w-4 h-4"/>,
    'Sinh tố': <Milk className="w-4 h-4"/>,
    'Đá xay': <IceCream2 className="w-4 h-4"/>,
};
const categoryColor = {
    'Cà phê': 'bg-amber-50 text-amber-700',
    'Trà': 'bg-green-50 text-green-700',
    'Sinh tố': 'bg-pink-50 text-pink-700',
    'Đá xay': 'bg-blue-50 text-blue-700',
};
// ── Product Card ──────────────────────────────────────────────────────────────
function ProductCard({ product, onClick }) {
    const color = categoryColor[product.category];
    return (<button onClick={onClick} className="group text-left bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 overflow-hidden">
      {/* Placeholder image area */}
      <div className="relative h-44 bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
        <Coffee className="w-16 h-16 text-amber-300 group-hover:text-amber-400 transition-colors"/>
        {product.tag && (<span className="absolute top-3 left-3 rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-semibold text-white">
            {product.tag}
          </span>)}
        {product.hot && (<span className="absolute top-3 right-3 flex items-center gap-0.5 rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
            <Flame className="w-3 h-3"/> Hot
          </span>)}
      </div>

      <div className="p-4">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>
          {categoryIcon[product.category]}
          {product.category}
        </span>

        <h3 className="mt-2 text-base font-semibold text-gray-900 group-hover:text-amber-700 transition-colors">
          {product.name}
        </h3>

        <p className="mt-1 text-sm text-gray-500 line-clamp-2">{product.description}</p>

        <div className="mt-3 flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-amber-700">
              {product.price.toLocaleString('vi-VN')}đ
            </span>
        {!!product.originalPrice && (<span className="ml-2 text-sm text-gray-400 line-through">
                {product.originalPrice.toLocaleString('vi-VN')}đ
              </span>)}
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400"/>
            <span className="font-medium text-gray-700">{product.rating}</span>
            <span>({product.reviews.toLocaleString()})</span>
          </div>
        </div>
      </div>
    </button>);
}
// ── Product Detail Modal ──────────────────────────────────────────────────────
function ProductModal({ product, onClose, onOrder, onAddToCart }) {
  var _a, _b;
  const [selectedSize, setSelectedSize] = useState(product.sizes[0].label);
  const [quantity, setQuantity] = useState(1);
  const selectedExtra = (_b = (_a = product.sizes.find((s) => s.label === selectedSize)) === null || _a === void 0 ? void 0 : _a.extra) !== null && _b !== void 0 ? _b : 0;
  const totalPrice = product.price + selectedExtra;
  return (<>
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <button aria-label="Close modal" className="absolute inset-0 w-full h-full cursor-default" onClick={onClose}/>
      <dialog open className="relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-0 border-0">
        <div className="h-52 bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center relative">
          <Coffee className="w-24 h-24 text-amber-300"/>
          {product.tag && (<span className="absolute top-4 left-4 rounded-full bg-amber-600 px-3 py-1 text-xs font-semibold text-white">
              {product.tag}
            </span>)}
          <button onClick={onClose} className="absolute top-4 right-4 rounded-full bg-white/80 p-1.5 hover:bg-white transition-colors">
            <X className="w-5 h-5 text-gray-700"/>
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryColor[product.category]}`}>
                {categoryIcon[product.category]}
                {product.category}
              </span>
              <h2 className="mt-2 text-2xl font-bold text-gray-900">{product.name}</h2>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-2xl font-bold text-amber-700">{totalPrice.toLocaleString('vi-VN')}đ</p>
        {!!product.originalPrice && (<p className="text-sm text-gray-400 line-through">{product.originalPrice.toLocaleString('vi-VN')}đ</p>)}
            </div>
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
            {[1, 2, 3, 4, 5].map((s) => (<Star key={s} className={`w-4 h-4 ${s <= Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}/>))}
            <span className="font-medium text-gray-700">{product.rating}</span>
            <span>· {product.reviews.toLocaleString()} đánh giá</span>
          </div>

          <p className="mt-4 text-sm text-gray-600 leading-relaxed">{product.description}</p>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Thành phần</p>
            <div className="flex flex-wrap gap-2">
              {product.ingredients.map((ing) => (<span key={ing} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">{ing}</span>))}
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Kích cỡ</p>
            <div className="flex gap-2">
              {product.sizes.map((s) => (<button key={s.label} onClick={() => setSelectedSize(s.label)} className={`flex-1 rounded-xl border py-2 text-sm font-semibold transition-colors ${selectedSize === s.label
                ? 'border-amber-600 bg-amber-600 text-white'
                : 'border-gray-200 text-gray-600 hover:border-amber-400'}`}>
                  {s.label}{s.extra > 0 && <span className="block text-xs font-normal">+{s.extra.toLocaleString('vi-VN')}đ</span>}
                </button>))}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <span className="text-xs font-semibold uppercase text-gray-500 tracking-wide">Số lượng</span>
            <div className="flex items-center gap-3 rounded-full border border-gray-200 px-3 py-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="text-lg font-bold text-gray-500"
              >
                –
              </button>
              <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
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
              onClick={() => onAddToCart?.(product, selectedSize, quantity)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 text-amber-700 font-semibold py-3 hover:bg-amber-50 transition-colors"
            >
              <ShoppingCart className="w-5 h-5"/>
              Thêm vào giỏ hàng
            </button>
            <button
              onClick={() => onOrder?.(product, selectedSize, quantity)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 transition-colors"
            >
              <ShoppingCart className="w-5 h-5"/>
              Đặt ngay
            </button>
            <button onClick={onClose} className="w-full rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
              Quay lại
            </button>
          </div>
        </div>
        </dialog>
      </div>
    </>);
}
// ── Page ──────────────────────────────────────────────────────────────────────
const CART_STORAGE_KEY = "guest_cart";

const mergeCartItem = (items, nextItem) => {
    const key = (item) => `${item.productId}::${item.size ?? ""}`;
    const map = new Map(items.map((item) => [key(item), item]));
    const existing = map.get(key(nextItem));
    if (existing) {
        existing.quantity = (existing.quantity ?? 0) + nextItem.quantity;
    } else {
        map.set(key(nextItem), { ...nextItem });
    }
    return Array.from(map.values());
};

const readGuestCart = () => {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    try {
        return JSON.parse(raw);
    } catch {
        return [];
    }
};

const writeGuestCart = (items) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
};

const getCartItemKey = (item) => `${item.productId}::${item.size ?? ""}`;

export default function GuestPage() {
    const navigate = useNavigate();
    const [activeCategory, setActiveCategory] = useState("Tất cả");
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [feedback, setFeedback] = useState("");
    const [cartItems, setCartItems] = useState(() => readGuestCart());

    useEffect(() => {
        const handleStorage = () => setCartItems(readGuestCart());
        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, []);

    const handleAddToCart = (product, size, quantity) => {
        const guestItem = {
            productId: String(product?.id ?? ""),
            supplierId: product?.supplierId ?? "",
            size,
            quantity,
            price: product?.price ?? 0,
            title: product?.name,
        };
        const updated = mergeCartItem(readGuestCart(), guestItem);
        writeGuestCart(updated);
        setFeedback("Đã thêm vào giỏ hàng");
        setCartItems(updated);
        window.setTimeout(() => setFeedback(""), 2000);
    };

    const handleRemoveFromCart = (target) => {
        const updated = cartItems.filter((item) => getCartItemKey(item) !== getCartItemKey(target));
        writeGuestCart(updated);
        setCartItems(updated);
    };

    const handleOrder = (product, size, quantity) => {
        const guestItem = {
            productId: String(product?.id ?? ""),
            supplierId: product?.supplierId ?? "",
            size,
            quantity,
            price: product?.price ?? 0,
            title: product?.name,
        };
        const updated = mergeCartItem(readGuestCart(), guestItem);
        writeGuestCart(updated);
        setCartItems(updated);
        const items = encodeURIComponent(JSON.stringify(updated));
        navigate(`/checkout?items=${items}`);
    };
    const filtered = activeCategory === 'Tất cả' ? products : products.filter((p) => p.category === activeCategory);
    return (<>
      {/* Product list */}
      <section className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
        {/* Category filter */}
        <div className="mb-4">
          {feedback && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 shadow-sm">
              <ShoppingCart className="w-4 h-4"/>
              {feedback}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (<button key={cat} onClick={() => setActiveCategory(cat)} className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${activeCategory === cat
                  ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-amber-400 hover:text-amber-700'}`}>
        {cat !== 'Tất cả' && categoryIcon[cat]}
              {cat}
            </button>))}
          </div>
        </div>

        {/* Cart preview */}
        {cartItems.length > 0 && (
          <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-gray-900">Giỏ hàng khách (không đăng nhập)</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate("/cart")}
                  className="rounded-full border border-amber-600 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-amber-700 hover:bg-amber-50 transition"
                >
                  Chi tiết giỏ
                </button>
                <button
                  onClick={() => navigate("/cart")}
                  className="rounded-full border border-gray-200 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-gray-700 hover:bg-gray-50 transition"
                >
                  Thanh toán
                </button>
              </div>
            </div>
            <div className="mt-3 space-y-2 text-sm text-gray-600">
              {cartItems.slice(0, 3).map((item) => (
                <div key={getCartItemKey(item)} className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-gray-800">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.size} · {item.quantity}x</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-gray-900">
                      {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFromCart(item)}
                      className="text-xs font-semibold text-red-500 hover:text-red-600"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
              {cartItems.length > 3 && (
                <p className="text-xs text-gray-500">Và {cartItems.length - 3} món khác...</p>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>Tổng · {cartItems.length} sản phẩm</span>
              <span>{cartItems.reduce((sum, item) => sum + (item.price ?? 0) * (item.quantity ?? 0), 0).toLocaleString("vi-VN")}đ</span>
            </div>
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (<ProductCard key={product.id} product={product} onClick={() => setSelectedProduct(product)}/>))}
        </div>
      </section>

      {/* Detail modal */}
      {selectedProduct && (<ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onOrder={handleOrder} onAddToCart={handleAddToCart}/>)}
    </>);
}
