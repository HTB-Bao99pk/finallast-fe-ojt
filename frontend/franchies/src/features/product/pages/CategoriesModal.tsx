import { useState, useEffect } from "react";
import { X, Search } from "lucide-react";
import { getAllCategories } from "../api/productApi";

interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  isTopping: boolean;
  status: string;
}

interface CategoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CategoriesModal({ isOpen, onClose }: CategoriesModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || "Không thể tải danh sách danh mục");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Danh Sách Danh Mục</h2>
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm theo tên danh mục..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">Đang tải danh mục...</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">
                {searchQuery ? "Không tìm thấy danh mục" : "Không có danh mục"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{cat.name}</h3>
                      <p className="text-xs text-gray-500 mt-1">
                        ID: <code className="bg-gray-100 px-2 py-1 rounded">{cat.id}</code>
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      {cat.isTopping && (
                        <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded font-medium">
                          Topping
                        </span>
                      )}
                      <span
                        className={`px-2 py-1 text-xs rounded font-medium ${
                          cat.status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {cat.status}
                      </span>
                    </div>
                  </div>
                  {cat.parentId && (
                    <p className="text-xs text-gray-500 mt-2">
                      Parent ID: {cat.parentId}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
