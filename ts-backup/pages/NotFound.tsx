import { Link, useRouteError, isRouteErrorResponse } from 'react-router';
import { Coffee, ArrowLeft } from 'lucide-react';

export function ErrorBoundary() {
  const error = useRouteError();
  const is404 = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-amber-100 mb-6">
          <Coffee className="w-10 h-10 text-amber-600" />
        </div>
        <h1 className="text-5xl font-bold text-gray-900 mb-2">{is404 ? '404' : 'Oops!'}</h1>
        <p className="text-xl font-semibold text-gray-700 mb-2">
          {is404 ? 'Trang không tìm thấy' : 'Có lỗi xảy ra'}
        </p>
        <p className="text-gray-500 mb-8">
          {is404
            ? 'Trang bạn tìm kiếm không tồn tại hoặc đã được di chuyển.'
            : 'Ứng dụng gặp sự cố. Vui lòng thử lại sau.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-3 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Về trang chủ
          </Link>
          <button
            onClick={() => globalThis.history.back()}
            className="rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 font-medium px-6 py-3 transition-colors"
          >
            Quay lại
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-100 mb-4">
          <Coffee className="w-8 h-8 text-amber-600" />
        </div>
        <h2 className="text-4xl font-bold text-gray-900 mb-2">404</h2>
        <p className="text-lg font-semibold text-gray-700 mb-1">Trang không tìm thấy</p>
        <p className="text-gray-500 mb-6">Trang bạn tìm kiếm không tồn tại.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold px-5 py-2.5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
