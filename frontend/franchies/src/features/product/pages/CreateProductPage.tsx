import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct, getCategories } from "../api/productApi";
import { ArrowLeft, Plus, X } from "lucide-react";

interface Variant {
  name: string;
  price: string;
  isDefault: boolean;
}

interface Category {
  id: string;
  name: string;
}

export default function CreateProductPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: "",
    imageUrl: "",
    variants: [{ name: "", price: "", isDefault: false }] as Variant[],
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const data = await getCategories();
        setCategories(Array.isArray(data) ? data : data || []);
      } catch (err) {
        setError("Không thể tải danh sách danh mục");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleVariantChange = (index: number, field: string, value: string | boolean) => {
    const newVariants = [...formData.variants];
    if (field === "name" || field === "price") {
      newVariants[index] = { ...newVariants[index], [field]: value };
    } else if (field === "isDefault") {
      newVariants[index] = { ...newVariants[index], isDefault: value as boolean };
    }
    setFormData((prev) => ({ ...prev, variants: newVariants }));
  };

  const addVariant = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [...prev.variants, { name: "", price: "", isDefault: false }],
    }));
  };

  const removeVariant = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const validateForm = (): string | null => {
    if (!formData.name.trim()) return "Tên sản phẩm không được để trống";
    if (formData.name.length > 200) return "Tên sản phẩm tối đa 200 ký tự";
    if (!formData.categoryId) return "Vui lòng chọn danh mục";
    if (formData.variants.length === 0) return "Phải có ít nhất 1 biến thể";

    for (let i = 0; i < formData.variants.length; i++) {
      const v = formData.variants[i];
      if (!v.name.trim()) return `Tên biến thể ${i + 1} không được để trống`;
      if (!v.price || parseFloat(v.price) <= 0) return `Giá biến thể ${i + 1} phải lớn hơn 0`;
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        categoryId: formData.categoryId,
        imageUrl: formData.imageUrl.trim() || undefined,
        variants: formData.variants.map((v) => ({
          name: v.name.trim(),
          price: parseFloat(v.price),
          isDefault: v.isDefault,
        })),
      };

      const response = await createProduct(payload);
      if (response?.id) {
        alert("Tạo sản phẩm thành công!");
        navigate("/admin/products");
      } else {
        setError(response?.message || "Không thể tạo sản phẩm");
      }
    } catch (err: any) {
      setError(err.message || "Lỗi khi tạo sản phẩm");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate("/admin/products")}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Tạo Sản Phẩm Mới</h1>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-start gap-3">
          <span className="text-red-500 font-bold">⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Thông Tin Cơ Bản</h2>

          <div className="space-y-4">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tên Sản Phẩm <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Nhập tên sản phẩm"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">{formData.name.length}/200</p>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Danh Mục <span className="text-red-500">*</span>
              </label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mô Tả
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Nhập mô tả sản phẩm (tùy chọn)"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Image URL */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                URL Hình Ảnh
              </label>
              <input
                type="text"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleInputChange}
                placeholder="Nhập URL hình ảnh (tùy chọn)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Variants */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Biến Thể Sản Phẩm</h2>
            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" /> Thêm Biến Thể
            </button>
          </div>

          <div className="space-y-4">
            {formData.variants.map((variant, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-700">Biến Thể {index + 1}</h3>
                  {formData.variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4" /> Xóa
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Variant Name */}
                  <input
                    type="text"
                    placeholder="Tên biến thể (vd: Nhỏ, Vừa, Lớn)"
                    value={variant.name}
                    onChange={(e) => handleVariantChange(index, "name", e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  {/* Variant Price */}
                  <input
                    type="number"
                    placeholder="Giá (VND)"
                    value={variant.price}
                    onChange={(e) => handleVariantChange(index, "price", e.target.value)}
                    min="0"
                    className="px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  {/* Is Default */}
                  <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={variant.isDefault}
                      onChange={(e) => handleVariantChange(index, "isDefault", e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm text-gray-700">Mặc định</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="rounded-lg border border-gray-300 px-6 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Đang tạo..." : "Tạo Sản Phẩm"}
          </button>
        </div>
      </form>
    </div>
  );
}

interface Variant {
  name: string;
  price: string;
  isDefault: boolean;
}

interface Category {
  id: string;
  name: string;
}

interface Supplier {
  id: string;
  name: string;
}

export default function CreateProductPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    supplierId: "", // ⚠️ NEW: Added supplierId
    categoryId: "",
    imageUrl: "",
    variants: [{ name: "", price: "", isDefault: false }] as Variant[],
  });

  // ⚠️ DEBUG: Verify component is mounted
  useEffect(() => {
    console.log('[CreateProductPage] Component mounted/rendered');
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [catData, supData] = await Promise.all([getCategories(), getSuppliers()]);
        setCategories(Array.isArray(catData) ? catData : catData || []);
        setSuppliers(Array.isArray(supData) ? supData : supData || []);
        console.log('[CreateProductPage] Loaded categories:', catData, 'suppliers:', supData);
      } catch (err) {
        // ⚠️ TESTING: Soft error - log but don't block UI
        console.error('[fetchData] Error:', err);
        setCategories([]);
        setSuppliers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleVariantChange = (index: number, field: string, value: string | boolean) => {
    const newVariants = [...formData.variants];
    if (field === "name" || field === "price") {
      newVariants[index] = { ...newVariants[index], [field]: value };
    } else if (field === "isDefault") {
      newVariants[index] = { ...newVariants[index], isDefault: value as boolean };
    }
    setFormData((prev) => ({ ...prev, variants: newVariants }));
  };

  const addVariant = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [...prev.variants, { name: "", price: "", isDefault: false }],
    }));
  };

  const removeVariant = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  // ⚠️ VALIDATION TEMPORARILY DISABLED FOR LOCAL TESTING
  // const validateForm = (): string | null => {
  //   if (!formData.name.trim()) return "Tên sản phẩm không được để trống";
  //   if (formData.name.length > 200) return "Tên sản phẩm tối đa 200 ký tự";
  //   if (!formData.categoryId) return "Vui lòng chọn danh mục";
  //   if (formData.variants.length === 0) return "Phải có ít nhất 1 biến thể";
  //
  //   for (let i = 0; i < formData.variants.length; i++) {
  //     const v = formData.variants[i];
  //     if (!v.name.trim()) return `Tên biến thể ${i + 1} không được để trống`;
  //     if (!v.price || parseFloat(v.price) <= 0) return `Giá biến thể ${i + 1} phải lớn hơn 0`;
  //   }
  //
  //   return null;
  // };

  // Validation bypass for testing
  const validateForm = () => null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // ⚠️ VALIDATION DISABLED FOR TESTING - Comment back in when needed
    // const validationError = validateForm();
    // if (validationError) {
    //   setError(validationError);
    //   return;
    // }

    try {
      setSubmitting(true);
      setError(null);

      // ⚠️ PAYLOAD SENT AS-IS (NO TRIMMING/PARSING) FOR TESTING
      const payload = {
        name: formData.name, // BYPASS: .trim() removed for testing
        description: formData.description || undefined, // BYPASS: .trim() removed
        supplierId: formData.supplierId || undefined, // ⚠️ NEW: Include supplierId
        categoryId: formData.categoryId,
        imageUrl: formData.imageUrl || undefined, // BYPASS: .trim() removed
        variants: formData.variants.map((v) => ({
          name: v.name, // BYPASS: .trim() removed
          price: v.price ? parseFloat(v.price) : 0, // BYPASS: allow empty price
          isDefault: v.isDefault,
        })),
      };

      const response = await createProduct(payload);
      console.log('[CreateProductPage] Response:', response);
      
      // ⚠️ TESTING: Better error handling
      if (response?.error) {
        setError(`[${response.status}] ${response.message}`);
        return;
      }
      
      if (response?.id) {
        alert("Tạo sản phẩm thành công!");
        navigate("/admin/products");
      } else {
        setError(response?.message || "Không thể tạo sản phẩm - kiểm tra console log");
      }
    } catch (err: any) {
      const errorMsg = err?.message || "Lỗi khi tạo sản phẩm";
      console.error('[CreateProductPage] Exception:', err);
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate("/admin/products")}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Tạo Sản Phẩm Mới</h1>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-start gap-3">
          <span className="text-red-500 font-bold">⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Thông Tin Cơ Bản</h2>

          <div className="space-y-4">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tên Sản Phẩm {/* TESTING: Optional - required marker removed */}
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Nhập tên sản phẩm"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
              {/* TESTING: Character count hidden for bypass testing */}
              {/* <p className="text-xs text-gray-500 mt-1">{formData.name.length}/200</p> */}
            </div>
            {/* Supplier */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nhà Cung Cấp {/* TESTING: Optional - required marker removed */}
              </label>
              <select
                name="supplierId"
                value={formData.supplierId}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">-- Chọn nhà cung cấp --</option>
                {suppliers.length === 0 ? (
                  <option disabled>Không có nhà cung cấp</option>
                ) : (
                  suppliers.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.name}
                    </option>
                  ))
                )}
              </select>
            </div>
            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Danh Mục {/* TESTING: Optional - required marker removed */}
              </label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mô Tả
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Nhập mô tả sản phẩm (tùy chọn)"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Image URL */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                URL Hình Ảnh
              </label>
              <input
                type="text"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleInputChange}
                placeholder="Nhập URL hình ảnh (tùy chọn)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Variants */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Biến Thể Sản Phẩm</h2>
            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" /> Thêm Biến Thể
            </button>
          </div>

          <div className="space-y-4">
            {formData.variants.map((variant, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-700">Biến Thể {index + 1}</h3>
                  {formData.variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4" /> Xóa
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Variant Name */}
                  <input
                    type="text"
                    placeholder="Tên biến thể (vd: Nhỏ, Vừa, Lớn)"
                    value={variant.name}
                    onChange={(e) => handleVariantChange(index, "name", e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  {/* Variant Price */}
                  <input
                    type="number"
                    placeholder="Giá (VND)"
                    value={variant.price}
                    onChange={(e) => handleVariantChange(index, "price", e.target.value)}
                    {/* TESTING: Removed min="0" constraint */}
                    className="px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  {/* Is Default */}
                  <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={variant.isDefault}
                      onChange={(e) => handleVariantChange(index, "isDefault", e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm text-gray-700">Mặc định</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="rounded-lg border border-gray-300 px-6 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Đang tạo..." : "Tạo Sản Phẩm"}
          </button>
        </div>
      </form>
    </div>
  );
}
