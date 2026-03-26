import { useNavigate } from 'react-router-dom';

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  image: string;
}

const PaymentSuccess = () => {
  const navigate = useNavigate();

  const orderInfo = {
    orderNumber: '#ORD-8473-XYZ',
    date: 'Oct 24, 2023',
    totalPaid: 249.99,
  };

  const recommendedProducts: Product[] = [
    {
      id: 1,
      name: 'Tai Nghe Không Dây Chống Ồn Pro',
      price: 199.99,
      originalPrice: 249.99,
      discount: 20,
      rating: 4.8,
      reviews: 124,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDI3DmKbhVbacFy-babUtMRmVKO8rHycUIUZzixt0jX0orfyj9JxSd1u8w2AQioHUFZKNMVgztLZRZucZ3iTYFYa_vIU8mlV5fcXkas2RYT2sXdTaravWVSz4tHZpNJqmKoc82GLnm-ka4qG_L4Tm7PfqgLTErEgwqFEB0y3Cz8UNXgOZjpippI490MO3v4vnMvMWTWuK-mSRYVIA-mJOJ7EBGuRXNwtm0uH2lSYZZTIVMYooxhtDSY4Tt-ieLtsDoDVE-IXsQwAhXJ',
    },
    {
      id: 2,
      name: 'Đồng Hồ Thông Minh Series X - Theo Dõi Sức Khỏe',
      price: 169.99,
      originalPrice: 199.99,
      discount: 15,
      rating: 4.9,
      reviews: 89,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDPLZOHb9t8AcZkNo7oQFlwKhimxqtwRGo5Nohg0GioaWlHjf3i9L3e1dmiVF0mf2wJLQwj7pAFCDkfWS0uC3sUg7HaT9Ki_yFfqjNEK63JBTsPpgT7iIuCZK2LaQXIbq3cAdZ9pYnwKkK4a6-XbUdPR4NdQ00tfbe8wt_xP6qOzcqOahGwgWqUKvr2jyC02SiWXJKHcR4OMMN2KjL0S22xwqyz5iEm__qWywHjb6J1OaQMemZt8rt9TUOI0LQjdQjQSQ_IlDU7AoM2',
    },
    {
      id: 3,
      name: 'Loa Bluetooth Chống Nước Di Động',
      price: 59.99,
      originalPrice: 85.99,
      discount: 30,
      rating: 4.6,
      reviews: 210,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBzfyFbYkF86xZi8mvVGm2S0QRzc6CITQIhhFM7-EZOIClPnNaUQEcxkDto8Z7afGGZgcrrjUn8mbfxQvNukbZCpOZ1bbdzSAC3oAOyFnuS_27RCjEhOv94GGA4_WfJD7P-zO1E0lS6KXu4_VGLH5JfhNQHG13AiGfY7E4caoT4XNqFCFFdFGajOfqts5DxLaJc4cquA84ZotCgEOlZEg2qhXosdKp2oGOKWZSyQmnrmLtiiPdid0DDcTlBSzqjf03rgfdjAi79d5E6',
    },
    {
      id: 4,
      name: 'Pin Sạc Dự Phòng 20000mAh Sạc Nhanh',
      price: 44.99,
      originalPrice: 49.99,
      discount: 10,
      rating: 4.7,
      reviews: 342,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDeEAdVf3HWHtZVuQ5vuJXglTOOFZKppE6sGMvlOIiN-LGWH73IX0yR3mu8fCL_Y1xPa-7gj6y9EG1mE4G9B3tRT7jZzk3Q7fMyqnVB5hiQjQrXDgHLdrFnUqjCYBfRMhS0eRjsrX94qm0Z2ulDjhEWcIRaolde-G8tr4a6FPaW6ZvPYoMXo-zCBnxAieEB39dba4wUcfzMaGA3w2J9qsIN3VumKO_KR9sSaqbM-e8vNtkuwvPU8Ohzz86z-1s4TH0sZQoa3i7lLi3r',
    },
  ];

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 antialiased">

      {/* ── Header ── */}
      <header className="flex items-center justify-between whitespace-nowrap border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-background-dark px-10 py-3 sticky top-0 z-10">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4 text-primary">
            <div className="size-6">
              <svg fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" />
              </svg>
            </div>
            <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold leading-tight tracking-tight">TechGear</h2>
          </div>
          <label className="hidden md:flex flex-col min-w-40 h-10 max-w-64">
            <div className="flex w-full flex-1 items-stretch rounded-lg h-full">
              <div className="text-slate-500 dark:text-slate-400 flex border-none bg-slate-100 dark:bg-slate-800 items-center justify-center pl-4 rounded-l-lg">
                <span className="material-symbols-outlined text-xl">search</span>
              </div>
              <input
                className="flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-slate-900 dark:text-slate-100 focus:outline-none border-none bg-slate-100 dark:bg-slate-800 placeholder:text-slate-500 dark:placeholder:text-slate-400 px-4 text-sm font-normal"
                placeholder="Tìm kiếm sản phẩm..."
              />
            </div>
          </label>
        </div>
        <div className="flex flex-1 justify-end gap-8 items-center">
          <nav className="hidden lg:flex items-center gap-9">
            <a className="text-slate-700 dark:text-slate-300 hover:text-primary transition-colors text-sm font-medium" href="#">Cửa hàng</a>
            <a className="text-slate-700 dark:text-slate-300 hover:text-primary transition-colors text-sm font-medium" href="#">Danh mục</a>
            <a className="text-slate-700 dark:text-slate-300 hover:text-primary transition-colors text-sm font-medium" href="#">Khuyến mãi</a>
            <a className="text-slate-700 dark:text-slate-300 hover:text-primary transition-colors text-sm font-medium" href="#">Đơn hàng</a>
          </nav>
          <div className="flex gap-3 items-center">
            <button className="flex items-center justify-center rounded-lg h-10 w-10 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border-0">
              <span className="material-symbols-outlined">shopping_cart</span>
            </button>
            <button className="flex items-center justify-center rounded-lg h-10 w-10 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border-0">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <div
              className="bg-center bg-no-repeat bg-cover rounded-full size-10 ml-2 border-2 border-primary/20"
              style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBtBxo5qa6mMtIetrFJaaK3j4iNCeT32NPlUVITXtffqW8EgT789v7Iq-34caW9pJ64yyG2VTpzttESV5Ddj_b4dbsOPFNFov_Xv7mHchHIKK3fH7RMqR-RymDayjwThiOpJiXdIlMtqitOlELU7coWm82L2rZ2hPZV8J6Ll3jL_iey5DBCD6DTdMYHgxifBXCuzoJFy9DfvZedqtpEt2FyXQFHEOjy2VE34ct6AXh98YevEyM2MhyOfNlB5Uicfnisw8pxi1GiVACw")' }}
            />
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 py-12 flex flex-col gap-12">

        {/* ── Success Section ── */}
        <section className="animate-fade-up flex flex-col items-center justify-center w-full max-w-[600px] mx-auto bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">

          {/* Animated checkmark */}
          <div className="relative flex items-center justify-center mb-6">
            {/* Pulsing ring */}
            <div className="absolute w-20 h-20 rounded-full bg-primary/30 animate-ring-ping" />
            {/* Icon container */}
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center animate-check-pop">
              <span className="material-symbols-outlined text-5xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                check_circle
              </span>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2 text-center whitespace-nowrap">Thanh toán thành công</h1>
          <p className="text-slate-600 dark:text-slate-400 text-center mb-8 max-w-md leading-relaxed">
            Cảm ơn bạn đã mua hàng
          </p>
          

          {/* Order details */}
          <div className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl p-6 mb-8 border border-slate-100 dark:border-slate-700/50">
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-200 dark:border-slate-700">
              <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">Mã đơn hàng</span>
              <span className="text-slate-900 dark:text-slate-100 font-bold">{orderInfo.orderNumber}</span>
            </div>
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-200 dark:border-slate-700">
              <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">Ngày đặt</span>
              <span className="text-slate-900 dark:text-slate-100 font-medium">{orderInfo.date}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">Tổng thanh toán</span>
              <span className="text-primary font-bold text-lg">${orderInfo.totalPaid.toFixed(2)}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <button
              onClick={() => navigate('/customer/portal/my-orders')}
              className="flex-1 flex items-center justify-center rounded-lg h-12 px-6 bg-slate-100 dark:bg-slate-800 text-white font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border-0"
            >
              Xem Đơn Hàng
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 flex items-center justify-center rounded-lg h-12 px-6 bg-primary text-white font-bold hover:bg-primary/90 transition-colors shadow-sm border-0"
            >
              Tiếp Tục Mua Sắm
            </button>
          </div>
        </section>

        {/* ── Recommendations Section ── */}
        <section className="w-full">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Ưu đãi cho lần mua tiếp theo</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Khách hàng mua sản phẩm của bạn cũng yêu thích những sản phẩm này</p>
            </div>
            <a className="hidden sm:flex items-center gap-1 text-primary font-medium hover:text-primary/80 transition-colors text-sm" href="#">
              Xem tất cả <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedProducts.map((product) => (
              <div key={product.id} className="group flex flex-col bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 hover:shadow-md transition-shadow cursor-pointer">
                <div className="relative w-full aspect-square bg-slate-50 dark:bg-slate-800 p-6 flex items-center justify-center">
                  <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded z-10">
                    -{product.discount}%
                  </span>
                  <button className="absolute top-3 right-3 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 border-0 bg-transparent p-0">
                    <span className="material-symbols-outlined">favorite</span>
                  </button>
                  <div
                    className="w-3/4 h-3/4 bg-center bg-no-repeat bg-contain"
                    style={{ backgroundImage: `url("${product.image}")` }}
                  />
                </div>
                <div className="p-5 flex flex-col gap-2 flex-1">
                  <div className="flex items-center gap-1 text-amber-400 mb-1">
                    <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    <span className="text-slate-600 dark:text-slate-400 text-xs">{product.rating} ({product.reviews})</span>
                  </div>
                  <h3 className="text-slate-900 dark:text-slate-100 font-medium line-clamp-2">{product.name}</h3>
                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-lg font-bold text-slate-900 dark:text-slate-100">${product.price.toFixed(2)}</span>
                      <span className="text-xs text-slate-400 line-through">${product.originalPrice.toFixed(2)}</span>
                    </div>
                    <button className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-2 rounded-lg hover:bg-primary hover:text-slate-900 transition-colors border-0">
                      <span className="material-symbols-outlined">add_shopping_cart</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-8 px-6 mt-auto">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
            <span className="material-symbols-outlined text-primary">bolt</span>
            <span className="font-bold text-lg">TechGear</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <a className="text-slate-500 dark:text-slate-400 hover:text-primary transition-colors text-sm font-medium" href="#">Chính sách bảo mật</a>
            <a className="text-slate-500 dark:text-slate-400 hover:text-primary transition-colors text-sm font-medium" href="#">Điều khoản dịch vụ</a>
            <a className="text-slate-500 dark:text-slate-400 hover:text-primary transition-colors text-sm font-medium" href="#">Trung tâm hỗ trợ</a>
            <a className="text-slate-500 dark:text-slate-400 hover:text-primary transition-colors text-sm font-medium" href="#">Liên hệ</a>
          </div>
          <p className="text-slate-400 dark:text-slate-500 text-sm">© 2023 TechGear. Bảo lưu mọi quyền.</p>
        </div>
      </footer>
    </div>
  );
};

export default PaymentSuccess;
