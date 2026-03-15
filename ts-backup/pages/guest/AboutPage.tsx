import { Coffee, Users, Leaf, Award, Heart, MapPin } from 'lucide-react';
import { Link } from 'react-router';

const milestones = [
  { year: '2015', title: 'Thành lập', desc: 'Capital Coffee ra đời tại Quận 1, TP.HCM với 1 cửa hàng đầu tiên.' },
  { year: '2017', title: 'Mở rộng', desc: 'Phủ sóng 10 cửa hàng tại TP.HCM, ra mắt chương trình thành viên.' },
  { year: '2020', title: 'Nhượng quyền', desc: 'Bắt đầu mô hình nhượng quyền, tiếp cận thị trường Hà Nội và Đà Nẵng.' },
  { year: '2023', title: 'Chuyển đổi số', desc: 'Ra mắt ứng dụng đặt hàng và hệ thống loyalty toàn diện.' },
  { year: '2026', title: 'Phát triển', desc: '50+ cửa hàng trong nước, hướng tới mở rộng quốc tế.' },
];

const values = [
  { icon: <Coffee className="w-6 h-6" />, title: 'Chất lượng', desc: 'Cà phê được chọn lọc từ vùng trồng tốt nhất Việt Nam và thế giới.' },
  { icon: <Leaf className="w-6 h-6" />, title: 'Bền vững', desc: 'Cam kết sử dụng bao bì thân thiện môi trường và thu mua có trách nhiệm.' },
  { icon: <Heart className="w-6 h-6" />, title: 'Cộng đồng', desc: 'Hỗ trợ nông dân trồng cà phê và phát triển cộng đồng địa phương.' },
  { icon: <Award className="w-6 h-6" />, title: 'Đổi mới', desc: 'Liên tục cải tiến menu và công nghệ để mang lại trải nghiệm tốt nhất.' },
];

const stats = [
  { icon: <MapPin className="w-5 h-5" />, value: '50+', label: 'Cửa hàng' },
  { icon: <Users className="w-5 h-5" />, value: '200,000+', label: 'Thành viên' },
  { icon: <Coffee className="w-5 h-5" />, value: '1M+', label: 'Ly bán mỗi năm' },
  { icon: <Award className="w-5 h-5" />, value: '12+', label: 'Giải thưởng' },
];

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-r from-amber-900 to-amber-700 text-white rounded-2xl p-10 mb-10 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 mb-4">
          <Coffee className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold mb-3">Về Capital Coffee</h1>
        <p className="text-amber-100 max-w-2xl mx-auto text-lg leading-relaxed">
          Chúng tôi tin rằng mỗi ly cà phê không chỉ là thức uống – đó là một khoảnh khắc đáng trân trọng.
          Capital Coffee được tạo ra để mang lại những khoảnh khắc đó cho mọi người.
        </p>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-5 text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-amber-50 text-amber-600 mb-2">
              {s.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Story + Timeline */}
      <div className="grid gap-8 xl:grid-cols-2 mb-10">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Câu chuyện của chúng tôi</h2>
          <p className="text-gray-600 leading-relaxed mb-3">
            Capital Coffee bắt đầu từ một tiệm cà phê nhỏ tại trung tâm Sài Gòn năm 2015, với niềm đam mê thuần túy về cà phê Việt và mong muốn tạo ra không gian ấm cúng cho người Việt.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Hơn một thập kỷ sau, chúng tôi đã trở thành một trong những chuỗi cà phê uy tín nhất Việt Nam, nhưng giá trị cốt lõi vẫn không thay đổi: chất lượng thật, con người thật, cảm xúc thật.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Hành trình phát triển</h2>
          <div className="relative pl-6 space-y-4">
            {milestones.map((m, i) => (
              <div key={m.year} className="relative">
                {i < milestones.length - 1 && <div className="absolute left-[-18px] top-6 w-0.5 h-full bg-amber-200" />}
                <div className="absolute left-[-22px] top-1 w-4 h-4 rounded-full bg-amber-600 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
                <div>
                  <span className="text-xs font-bold text-amber-600 uppercase">{m.year}</span>
                  <p className="font-semibold text-gray-900">{m.title}</p>
                  <p className="text-sm text-gray-500">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Values */}
      <h2 className="text-xl font-bold text-gray-900 mb-4">Giá trị cốt lõi</h2>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
        {values.map((v) => (
          <div key={v.title} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3">{v.icon}</div>
            <p className="font-semibold text-gray-900 mb-1">{v.title}</p>
            <p className="text-sm text-gray-500 leading-relaxed">{v.desc}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
        <p className="text-2xl font-bold text-gray-900 mb-2">Khám phá thực đơn của chúng tôi</p>
        <p className="text-gray-600 mb-5">Trải nghiệm hơn 30 loại đồ uống được pha chế bởi các barista chuyên nghiệp.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold px-7 py-3 transition-colors"
        >
          <Coffee className="w-5 h-5" /> Xem thực đơn
        </Link>
      </div>
    </div>
  );
}
