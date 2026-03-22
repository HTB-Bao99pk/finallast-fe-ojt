import { useState, useCallback, useEffect } from "react";
import { Eye, CheckCircle, Ban, Edit, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { getProducts, toggleProductStatus, getCategories } from "../api/productApi";

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const defaultFilters = { query: "", productName: "", categoryId: "", minPrice: "", maxPrice: "", deliveryDateTimes: "", isActive: "", sort: "createAt,desc" };
  const [filters, setFilters] = useState(defaultFilters);
  const [debounceTimer, setDebounceTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const formatPrice = (value) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value || 0);

  const fetchCategories = useCallback(async () => {
    try {
      setCategoriesLoading(true);
      const data = await getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  const loadProducts = useCallback(async (pageNumber = 0, searchFilters) => {
    if (!searchFilters) return;
    try {
      setLoading(true);
      const size = 5;
      
      const baseParams = {
        minPrice: searchFilters.minPrice !== "" ? searchFilters.minPrice : undefined,
        maxPrice: searchFilters.maxPrice !== "" ? searchFilters.maxPrice : undefined,
        deliveryDateTimes: searchFilters.deliveryDateTimes !== "" ? searchFilters.deliveryDateTimes : undefined,
        isActive: searchFilters.isActive === "" ? undefined : (String(searchFilters.isActive) === "true"),
        page: pageNumber,
        size: size,
      };

      const result = await getProducts(baseParams);
      let allProducts = result?.content || [];
      
      // Client-side filtering by product name (case-insensitive)
      if (searchFilters.productName && searchFilters.productName.trim() !== "") {
        const searchTerm = searchFilters.productName.trim().toLowerCase();
        allProducts = allProducts.filter((p) =>
          p.productId?.toLowerCase().includes(searchTerm) || 
          p.name?.toLowerCase().includes(searchTerm)
        );
      }

      // Filter by category
      if (searchFilters.categoryId && searchFilters.categoryId !== "") {
        allProducts = allProducts.filter((p) => p.categoryId?.toString() === searchFilters.categoryId?.toString());
      }

      setProducts(allProducts);
      setTotalPages(result?.totalPages || 0);
      setPage(pageNumber);
    } catch (err) {
      console.error(err);
      setProducts([]);
      setTotalPages(0);
      setPage(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProducts(0, filters); }, [loadProducts]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleProductNameChange = (value: string) => {
    setFilters({ ...filters, productName: value });
    
    // Clear previous timer
    if (debounceTimer) clearTimeout(debounceTimer);
    
    // Set new timer for debounced search
    const timer = setTimeout(() => {
      loadProducts(0, { ...filters, productName: value });
    }, 500);
    
    setDebounceTimer(timer);
  };

  const handleSearch = () => loadProducts(0, filters);

  const handleReset = () => {
    setFilters((prev) => ({ ...prev, productName: "", categoryId: "", minPrice: "", maxPrice: "", deliveryDateTimes: "", isActive: "" }));
  };

  const handleToggleStatus = async (supplierId, productId, currentStatus) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus ? 'disable' : 'enable'} this product?`)) return;
    try {
      await toggleProductStatus(supplierId, productId, { isActive: !currentStatus });
      alert("Status updated successfully!");
      loadProducts(page, filters);
    } catch (error) {
      alert(error.message || "Failed to update status");
    }
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 via-white to-gray-50 min-h-screen p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Product Management</h1>
          <p className="text-gray-500 text-sm mt-2">Manage all products in the system</p>
        </div>
        <button 
          onClick={() => navigate('/admin/products/create')} 
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:shadow-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105"
        >
          <Plus className="w-5 h-5" /> Create Product
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-8">
        <label className="block text-sm font-semibold text-gray-700 mb-3">Search Products</label>
        <input type="text" value={filters.productName || ""} onChange={(e) => handleProductNameChange(e.target.value)} placeholder="Enter product name or ID..." className="w-full rounded-xl border border-gray-200 bg-gray-50 px-5 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all" />
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-8">
        <label className="block text-sm font-semibold text-gray-700 mb-4">Advanced Filters</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Category</label>
            <select value={filters.categoryId} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })} className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all">
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Min Price</label>
            <input type="number" placeholder="0" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Max Price</label>
            <input type="number" placeholder="99999999" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Delivery Days</label>
            <input type="number" placeholder="0" value={filters.deliveryDateTimes} onChange={(e) => setFilters({ ...filters, deliveryDateTimes: e.target.value })} className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Status</label>
            <select value={filters.isActive} onChange={(e) => setFilters({ ...filters, isActive: e.target.value })} className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all">
              <option value="">All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={handleSearch} className="h-11 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-6 text-sm font-medium text-white hover:shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all">Search</button>
            <button onClick={handleReset} className="h-11 rounded-xl border border-gray-300 px-6 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-all">Reset</button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full whitespace-nowrap">
            <thead className="bg-gradient-to-r from-blue-50 to-indigo-50 text-sm font-semibold text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left">Product ID</th>
                <th className="px-6 py-4 text-left">Supplier ID</th>
                <th className="px-6 py-4 text-left">Price</th>
                <th className="px-6 py-4 text-left">Delivery</th>
                <th className="px-6 py-4 text-left">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500"><span className="text-lg">Loading...</span></td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12"><div className="text-gray-400"><p className="text-lg font-medium">No products found</p><p className="text-sm mt-1">Adjust filters and try again</p></div></td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-blue-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-gray-900">{p.productId}</td>
                    <td className="px-6 py-4 text-gray-600">{p.supplierId}</td>
                    <td className="px-6 py-4 text-gray-900 font-medium">{formatPrice(p.price)}</td>
                    <td className="px-6 py-4 text-gray-600">{p.deliveryDateTimes ?? "-"}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {p.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">\n                        <button onClick={() => navigate(user?.role === 'ADMIN' ? `/admin/products/${p.productId}` : `/supplier/products/${p.productId}`)} className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors">
                          <Eye className="w-4 h-4" /> View
                        </button>
                        <button onClick={() => navigate(user?.role === 'ADMIN' ? `/admin/products/update/${p.productId}` : `/supplier/products/update/${p.productId}`)} className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100 transition-colors">
                          <Edit className="w-4 h-4" /> Edit
                        </button>
                        <button onClick={() => handleToggleStatus(p.supplierId, p.productId, p.isActive)} className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${p.isActive ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100" : "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"}`}>
                          {p.isActive ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                          {p.isActive ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-4 p-6 border-t border-gray-100 bg-gray-50">
          <div></div>
          <div className="flex items-center gap-4">
            <button disabled={page === 0} onClick={() => { if (page > 0) loadProducts(page - 1, filters); }} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">← Previous</button>
            <span className="text-sm font-semibold text-gray-700 px-4 py-2 bg-white rounded-lg border border-gray-200">Page <span className="text-blue-600">{totalPages === 0 ? 0 : page + 1}</span> / {totalPages}</span>
            <button disabled={page + 1 >= totalPages || totalPages === 0} onClick={() => { if (page + 1 < totalPages) loadProducts(page + 1, filters); }} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Next →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

