import { useEffect, useState } from "react";
import type { FC } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById } from "@/services/productService";
import type { ProductResponse } from "@/types/product";
import { ArrowLeft, Package, CheckCircle, Ban, DollarSign, Clock } from "lucide-react";

interface RouteParams extends Record<string, string> {
    id?: string;
}

const ProductDetail: FC = () => {
    const { id } = useParams<RouteParams>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<ProductResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const isUUID = (value: string): boolean =>
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

        if (!id || !isUUID(id)) {
            setLoading(false);
            return;
        }

        const fetchProduct = async (): Promise<void> => {
            try {
                setLoading(true);
                const data = await getProductById(id);
                if (!data) {
                    setError("Product not found!");
                    return;
                }
                setProduct(data);
            } catch (err: unknown) {
                const errorMessage = err instanceof Error ? err.message : "Failed to load product";
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        void fetchProduct();
    }, [id]);

    const formatPrice = (value: number | undefined): string =>
        new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value || 0);

    if (loading) return <div className="p-10 text-center text-gray-500">Loading product details...</div>;
    if (error) return <div className="p-10 text-center text-red-500">Error: {error}</div>;
    if (!product) return null;

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate("...", { relative: "path" })}
                    type="button"
                    className="rounded-full p-2 transition-colors hover:bg-gray-100"
                >
                    <ArrowLeft className="h-5 w-5 text-gray-600" />
                </button>
                <h1 className="text-2xl font-bold text-gray-800">Product Details</h1>
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-600 p-3 text-white">
                            <Package className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Product: {product.name}</h2>
                            <p className="text-sm text-gray-500">
                                SKU: <span className="font-semibold">{product.sku || "-"}</span>
                            </p>
                        </div>
                    </div>
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ${
                            product.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}
                    >
                        {product.status === "ACTIVE" ? (
                            <CheckCircle className="h-4 w-4" />
                        ) : (
                            <Ban className="h-4 w-4" />
                        )}
                        {product.status === "ACTIVE" ? "Active" : "Inactive"}
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 p-4">
                            <DollarSign className="h-5 w-5 text-amber-500" />
                            <div>
                                <p className="text-sm font-medium text-gray-500">Unit Price</p>
                                <p className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 p-4">
                            <Clock className="h-5 w-5 text-blue-500" />
                            <div>
                                <p className="text-sm font-medium text-gray-500">Category</p>
                                <p className="text-lg font-bold text-gray-900">{product.categoryName || product.categoryId || "-"}</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="h-full rounded-lg border border-gray-100 bg-gray-50 p-4">
                            <p className="mb-2 text-sm font-medium text-gray-500">System Information</p>
                            <div className="space-y-2 text-sm">
                                <p className="flex justify-between">
                                    <span className="text-gray-500">System ID:</span>{" "}
                                    <span className="font-mono text-gray-900">{product.id}</span>
                                </p>
                                <p className="flex justify-between">
                                    <span className="text-gray-500">Slug:</span> <span className="font-medium text-gray-900">{product.slug || "-"}</span>
                                </p>
                                <p className="flex justify-between">
                                    <span className="text-gray-500">Created:</span>
                                    <span className="font-medium text-gray-900">
                                        {product.createdAt ? new Date(product.createdAt).toLocaleDateString("en-GB") : "-"}
                                    </span>
                                </p>
                                <p className="flex justify-between">
                                    <span className="text-gray-500">Last Updated:</span>
                                    <span className="font-medium text-gray-900">
                                        {product.updatedAt ? new Date(product.updatedAt).toLocaleDateString("en-GB") : "-"}
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-200 p-6">
                    <h3 className="mb-2 text-sm font-medium text-gray-500">Description</h3>
                    <p className="text-sm text-gray-700">{product.description || "No description provided."}</p>
                </div>

                <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 p-6">
                    <button
                        onClick={() => navigate("...", { relative: "path" })}
                        type="button"
                        className="rounded-lg border border-gray-300 bg-white px-6 py-2 font-medium text-gray-700 hover:bg-gray-100"
                    >
                        Close
                    </button>
                    <button
                        onClick={() => navigate(`../update/${product.id}`, { relative: "path" })}
                        type="button"
                        className="rounded-lg bg-amber-500 px-6 py-2 font-medium text-white hover:bg-amber-600"
                    >
                        Edit
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
