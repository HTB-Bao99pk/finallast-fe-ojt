import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  createWarehouseServiceRequest,
  getCategories,
  getItemsByWarehouse,
  getRequestsByWarehouseId,
  getSupplierProducts,
  getSuppliers,
  updateItem,
  updateRequestStatus,
} from "@/services/warehouseService";
import { importOrAddStockByFranchise } from "@/services/inventoryService";
import "@/assets/css/warehouseRequest.css";

type WarehouseRequestRow = {
  id?: number;
  itemId?: string | number;
  requestType?: string;
  status?: string;
  rejectReason?: string;
  handledBy?: number;
  createdDate?: string;
  franchiseId?: string | number;
  supplierId?: string | number;
  quantity?: number;
  itemName?: string;
  unit?: string;
  totalPrice?: number;
};

type DisplayRequest = {
  id: string;
  itemName: string;
  requestType: string;
  quantity: number;
  status: string;
  performedBy: string;
  rejectReason: string;
};

type SupplierOption = {
  id: string;
  name: string;
  materialType?: string;
};

type SupplierProductOption = {
  id: string;
  name: string;
  unit?: string;
  pricePerUnit: number;
};

type RequestTab = "franchise" | "supplier";

type WarehouseItemOption = {
  id?: string | number;
  name?: string;
  unit?: string;
  categoryName?: string;
  quantity?: number;
  price?: number;
  supplierName?: string;
  status?: string;
  reorderLevel?: number;
  description?: string;
  categoryId?: string | number;
  category?: { id?: string | number };
  [key: string]: unknown;
};

const toStatusUpper = (status: string | undefined): string =>
  String(status || "").trim().toUpperCase();

const toFilterStatus = (status: string): string => {
  if (status === "ACCEPT") return "ACCEPTED";
  if (status === "REJECT") return "REJECTED";
  return status;
};

const isZeroLike = (value: unknown): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === "number") return value === 0;
  const normalized = String(value).trim().toLowerCase();
  return normalized === "" || normalized === "0";
};

const isFranchiseRequest = (row: WarehouseRequestRow): boolean => {
  return !isZeroLike(row.franchiseId) && isZeroLike(row.supplierId);
};

const normalizeRow = (row: WarehouseRequestRow): DisplayRequest => {
  const requestId = row.id != null ? String(row.id) : "";
  const status = toFilterStatus(toStatusUpper(row.status));

  return {
    id: requestId,
    itemName: row.itemName || "-",
    requestType: row.requestType || "-",
    quantity: Number(row.quantity || 0),
    status,
    performedBy: row.handledBy != null ? String(row.handledBy) : "-",
    rejectReason: row.rejectReason || "",
  };
};

const extractList = <T,>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[];
  if (!payload || typeof payload !== "object") return [];

  const level1 = payload as Record<string, unknown>;
  const candidates: unknown[] = [level1.result, level1.data, level1];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate as T[];
    if (candidate && typeof candidate === "object") {
      const obj = candidate as Record<string, unknown>;
      if (Array.isArray(obj.content)) return obj.content as T[];
      if (Array.isArray(obj.data)) return obj.data as T[];
    }
  }

  return [];
};

const normalizeSupplier = (row: any): SupplierOption => ({
  id: String(row?.id ?? ""),
  name: String(row?.name ?? "Unknown Supplier"),
  materialType: row?.materialType ? String(row.materialType) : undefined,
});

const normalizeSupplierProduct = (row: any): SupplierProductOption => ({
  id: String(row?.id ?? row?.productId ?? ""),
  name: String(
    row?.name ??
      row?.productNameSnapshot ??
      row?.productName ??
      "Unknown Item",
  ),
  unit: row?.unit ? String(row.unit) : row?.productUnitSnapshot,
  pricePerUnit: Number(row?.pricePerUnit || 0),
});

const toLocalDateOnly = (): string => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

// Temporary compensation:
// BE currently adds +approvedQty to warehouse when ACCEPT.
// To get final expected effect (warehouse -approvedQty), FE must deduct 2x approvedQty.
const WAREHOUSE_DEDUCT_MULTIPLIER_AFTER_ACCEPT = 2;

export default function RequestPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const warehouseId = searchParams.get("warehouseId") || "";

  const [franchiseRequests, setFranchiseRequests] = useState<WarehouseRequestRow[]>(
    [],
  );
  const [filter, setFilter] = useState("ALL");
  const [loadingFranchiseRequests, setLoadingFranchiseRequests] =
    useState(false);

  const [suppliers, setSuppliers] = useState<SupplierOption[]>([]);
  const [supplierProducts, setSupplierProducts] = useState<
    SupplierProductOption[]
  >([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [loadingSupplierProducts, setLoadingSupplierProducts] = useState(false);
  const [sendingSupplierRequest, setSendingSupplierRequest] = useState(false);

  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState<number>(1);

  const tabFromUrl = searchParams.get("tab");
  const activeTab: RequestTab =
    tabFromUrl === "supplier" ? "supplier" : "franchise";

  const selectedProduct = useMemo(
    () => supplierProducts.find((p) => p.id === selectedProductId) || null,
    [supplierProducts, selectedProductId],
  );
  const totalPrice = useMemo(
    () => Number((Number(quantity || 0) * Number(selectedProduct?.pricePerUnit || 0)).toFixed(2)),
    [quantity, selectedProduct],
  );

  const setTab = (tab: RequestTab) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", tab);
    setSearchParams(next);
  };

  const loadFranchiseRequests = async () => {
    if (!warehouseId) {
      setFranchiseRequests([]);
      return;
    }

    setLoadingFranchiseRequests(true);
    try {
      const response = await getRequestsByWarehouseId({
        warehouseId,
        page: 1,
        size: 1000,
      });
      const rows = extractList<WarehouseRequestRow>(response);
      setFranchiseRequests(rows);
    } catch (error) {
      console.error("Load request by warehouseId failed:", error);
      setFranchiseRequests([]);
    } finally {
      setLoadingFranchiseRequests(false);
    }
  };

  const loadSuppliers = async () => {
    setLoadingSuppliers(true);
    try {
      const response = await getSuppliers({ page: 0, size: 100 });
      const rows = extractList<any>(response).map(normalizeSupplier);
      setSuppliers(rows.filter((s) => s.id));
    } catch (error) {
      console.error("Load suppliers failed:", error);
      setSuppliers([]);
    } finally {
      setLoadingSuppliers(false);
    }
  };

  const loadSupplierProducts = async (supplierId: string) => {
    if (!supplierId) {
      setSupplierProducts([]);
      return;
    }

    setLoadingSupplierProducts(true);
    try {
      const response = await getSupplierProducts(supplierId, { page: 0, size: 100 });
      const rows = extractList<any>(response).map(normalizeSupplierProduct);
      setSupplierProducts(rows.filter((p) => p.id));
    } catch (error) {
      console.error("Load supplier products failed:", error);
      setSupplierProducts([]);
    } finally {
      setLoadingSupplierProducts(false);
    }
  };

  useEffect(() => {
    loadFranchiseRequests();
  }, [warehouseId]);

  useEffect(() => {
    if (activeTab === "supplier") {
      loadSuppliers();
    }
  }, [activeTab]);

  useEffect(() => {
    setSelectedProductId("");
    loadSupplierProducts(selectedSupplierId);
  }, [selectedSupplierId]);

  const resolveWarehouseItemForSync = async (
    itemName: string | undefined,
  ): Promise<WarehouseItemOption | null> => {
    const resolvedWarehouseId = Number(warehouseId);
    if (!Number.isFinite(resolvedWarehouseId) || resolvedWarehouseId <= 0) {
      return null;
    }

    const normalizedName = String(itemName || "").trim().toLowerCase();
    if (!normalizedName) {
      return null;
    }

    try {
      const response = await getItemsByWarehouse(resolvedWarehouseId);
      const items = extractList<any>(response);
      const matched = items.find(
        (item) => String(item?.name || "").trim().toLowerCase() === normalizedName,
      );

      if (!matched) return null;
      return {
        ...matched,
      };
    } catch (error) {
      console.error("Resolve warehouse item for sync failed:", error);
      return null;
    }
  };

  const resolveCategoryIdForWarehouseItem = async (
    matchedItem: WarehouseItemOption | null,
    resolvedWarehouseId: number,
  ): Promise<number> => {
    const rawCategoryId = matchedItem?.categoryId ?? matchedItem?.category?.id;
    const parsedCategoryId = Number(rawCategoryId);
    if (Number.isFinite(parsedCategoryId) && parsedCategoryId > 0) {
      return parsedCategoryId;
    }

    if (!Number.isFinite(resolvedWarehouseId) || resolvedWarehouseId <= 0) {
      return 0;
    }

    try {
      const categoryRes = await getCategories(resolvedWarehouseId);
      const categories = extractList<any>(categoryRes);
      if (categories.length === 0) return 0;

      const targetCategoryName = String(
        matchedItem?.categoryName ?? matchedItem?.category?.name ?? "",
      )
        .trim()
        .toLowerCase();

      const matchedCategory =
        (targetCategoryName
          ? categories.find(
              (c) =>
                String(c?.name || "")
                  .trim()
                  .toLowerCase() === targetCategoryName,
            )
          : null) ??
        categories.find((c) => Number(c?.id) > 0) ??
        categories[0];

      const fallbackCategoryId = Number(matchedCategory?.id);
      return Number.isFinite(fallbackCategoryId) ? fallbackCategoryId : 0;
    } catch (error) {
      console.error("Resolve categoryId for warehouse item failed:", error);
      return 0;
    }
  };

  const deductWarehouseStockAfterAccepted = async (
    matchedItem: WarehouseItemOption | null,
    approvedQty: number,
    fallbackUnit: string,
  ) => {
    if (!matchedItem?.id) {
      throw new Error("Khong tim thay item warehouse de tru kho.");
    }

    const itemId = Number(matchedItem.id);
    if (!Number.isFinite(itemId) || itemId <= 0) {
      throw new Error(`itemId warehouse khong hop le: ${String(matchedItem.id)}`);
    }

    const resolvedWarehouseId = Number(warehouseId);

    const currentQty = Number(matchedItem.quantity ?? 0);
    const manualDeductQty =
      Math.abs(approvedQty) * WAREHOUSE_DEDUCT_MULTIPLIER_AFTER_ACCEPT;
    const nextQty = Math.max(0, currentQty - manualDeductQty);
    const normalizedCategoryId = await resolveCategoryIdForWarehouseItem(
      matchedItem,
      resolvedWarehouseId,
    );
    const normalizedUnit = String(
      matchedItem.unit || fallbackUnit || "GRAM",
    )
      .trim()
      .toUpperCase();

    const payload: Record<string, unknown> = {
      name: String(matchedItem.name || ""),
      quantity: nextQty,
      unit: normalizedUnit || "GRAM",
      price: Number(matchedItem.price ?? 0),
      supplierName: String(matchedItem.supplierName || "WAREHOUSE_INTERNAL"),
      status: String(matchedItem.status || "ACTIVE"),
      reorderLevel: Number(matchedItem.reorderLevel ?? 0),
      description: String(matchedItem.description || ""),
      categoryId: normalizedCategoryId || 0,
    };

    try {
      await updateItem(itemId, payload);
    } catch {
      const fallbackPayload: Record<string, unknown> = {
        ...matchedItem,
        quantity: nextQty,
        unit: normalizedUnit || "GRAM",
        categoryId: normalizedCategoryId || 0,
      };
      delete fallbackPayload.id;
      await updateItem(itemId, fallbackPayload);
    }
  };

  const syncFranchiseInventoryAfterAccepted = async (request: WarehouseRequestRow) => {
    const resolvedFranchiseId = String(request.franchiseId ?? "").trim();
    if (!resolvedFranchiseId || resolvedFranchiseId === "0") {
      return;
    }

    const matchedItem = await resolveWarehouseItemForSync(request.itemName);
    const targetIngredientName =
      request.itemName || matchedItem?.name || "UNKNOWN_ITEM";
    const requestQuantity = Number(request.quantity ?? 0);
    const syncQuantity = requestQuantity > 0 ? requestQuantity : Math.abs(requestQuantity) || 0.01;
    const normalizedUnit = String(request.unit || matchedItem?.unit || "GRAM")
      .trim()
      .toUpperCase();

    await importOrAddStockByFranchise(resolvedFranchiseId, {
      ingredientId:
        request.itemId ??
        matchedItem?.id ??
        "00000000-0000-0000-0000-000000000000",
      ingredientName: targetIngredientName,
      quantityToAdd: syncQuantity,
      unit: normalizedUnit || "GRAM",
      supplierInfo: `WAREHOUSE_${warehouseId || "0"}`,
      expirationDate: toLocalDateOnly(),
      reason: `REQUEST_${String(request.id ?? 0)}_ACCEPTED_MANUAL_SYNC`,
    });

    await deductWarehouseStockAfterAccepted(
      matchedItem,
      syncQuantity,
      normalizedUnit || "GRAM",
    );
  };

  const handleApproveReject = async (
    request: WarehouseRequestRow,
    action: "ACCEPTED" | "REJECTED",
  ) => {
    const requestId = request.id != null ? String(request.id) : "";
    if (!requestId) {
      alert("Khong tim thay requestId.");
      return;
    }

    try {
      let reason = "";

      if (action === "REJECTED") {
        reason = (window.prompt("Nhap ly do tu choi request:", "") || "").trim();
        if (!reason) {
          alert("Ban can nhap ly do khi REJECT.");
          return;
        }
      }

      await updateRequestStatus(requestId, action, reason);

      if (action === "ACCEPTED" && isFranchiseRequest(request)) {
        try {
          await syncFranchiseInventoryAfterAccepted(request);
          alert(`Request ${action} thanh cong va da sync inventory cho franchise.`);
        } catch (syncError: any) {
          const statusCode = syncError?.status ? ` [status: ${syncError.status}]` : "";
          alert(
            `Request ${action} thanh cong, nhung sync inventory that bai: ${
              syncError?.message || "Unknown error"
            }${statusCode}`,
          );
        }
      } else {
        alert(`Request ${action} thanh cong.`);
      }
      await loadFranchiseRequests();
    } catch (error: any) {
      alert(error?.message || "Duyet request that bai.");
    }
  };

  const submitSupplierRequest = async () => {
    if (!warehouseId) {
      alert("Khong tim thay warehouseId.");
      return;
    }
    if (!selectedSupplierId) {
      alert("Vui long chon supplier.");
      return;
    }
    if (!selectedProduct) {
      alert("Vui long chon item.");
      return;
    }
    if (!quantity || quantity <= 0) {
      alert("So luong phai lon hon 0.");
      return;
    }

    setSendingSupplierRequest(true);
    try {
      await createWarehouseServiceRequest({
        id: 0,
        requestType: "EXPORT",
        status: "PENDING",
        rejectReason: "",
        handledBy: 0,
        franchiseId: 0,
        supplierId: selectedSupplierId,
        quantity,
        itemName: selectedProduct.name,
        totalPrice,
        warehouseId,
      });
      alert("Gui request den supplier thanh cong.");
      setSelectedProductId("");
      setQuantity(1);
    } catch (error: any) {
      alert(error?.message || "Gui request den supplier that bai.");
    } finally {
      setSendingSupplierRequest(false);
    }
  };

  const filteredData = useMemo(
    () =>
      franchiseRequests
        .filter((r) => isFranchiseRequest(r))
        .map((raw) => ({ raw, display: normalizeRow(raw) }))
        .filter(({ display }) => filter === "ALL" || display.status === filter),
    [franchiseRequests, filter],
  );

  return (
    <div className="request-page-wrapper">
      <div className="container-max">
        <div className="top-nav-bar">
          <button
            className="btn-back-link"
            onClick={() => navigate(`/admin/warehouse/item?warehouseId=${warehouseId}`)}
          >
            {"<- Back to Warehouse Items"}
          </button>
        </div>

        <div className="request-tab-switch">
          <button
            className={`filter-btn ${activeTab === "franchise" ? "active" : ""}`}
            onClick={() => setTab("franchise")}
          >
            Request Franchies
          </button>
          <button
            className={`filter-btn ${activeTab === "supplier" ? "active" : ""}`}
            onClick={() => setTab("supplier")}
          >
            Request Supplier
          </button>
        </div>

        {activeTab === "franchise" ? (
          <>
            <div className="page-header">
              <h1>Request Franchies</h1>
            </div>

            <div className="filter-group">
              {["ALL", "PENDING", "ACCEPTED", "REJECTED"].map((s) => (
                <button
                  key={s}
                  className={`filter-btn ${filter === s ? "active" : ""}`}
                  onClick={() => setFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="table-card">
              <div className="table-responsive" style={{ maxHeight: "600px", overflowY: "auto" }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Request ID</th>
                      <th>Item Name</th>
                      <th>Type</th>
                      <th>Qty</th>
                      <th>Manager</th>
                      <th>Status</th>
                      <th style={{ textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingFranchiseRequests ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: "center" }}>
                          Loading...
                        </td>
                      </tr>
                    ) : filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: "center" }}>
                          No requests found.
                        </td>
                      </tr>
                    ) : (
                      filteredData.map(({ raw, display }, index) => (
                        <tr key={`${display.id}-${index}`}>
                          <td>{index + 1}</td>
                          <td>{display.id}</td>
                          <td>
                            <strong>{display.itemName}</strong>
                          </td>
                          <td>
                            <span className={`badge-type ${String(display.requestType || "").toLowerCase()}`}>
                              {display.requestType}
                            </span>
                          </td>
                          <td>{display.quantity}</td>
                          <td>{display.performedBy}</td>
                          <td>
                            <span className={`status-pill ${String(display.status || "").toLowerCase()}`}>
                              {display.status}
                            </span>
                            {display.status === "REJECTED" && display.rejectReason ? (
                              <div style={{ color: "#c62828", fontSize: "12px", marginTop: "4px" }}>
                                Reason: {display.rejectReason}
                              </div>
                            ) : null}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            {display.status === "PENDING" ? (
                              <div className="action-btns-flex">
                                <button
                                  className="btn-approve"
                                  onClick={() => handleApproveReject(raw, "ACCEPTED")}
                                >
                                  ACCEPT
                                </button>
                                <button
                                  className="btn-reject"
                                  onClick={() => handleApproveReject(raw, "REJECTED")}
                                >
                                  REJECT
                                </button>
                              </div>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="page-header">
              <h1>Request Supplier</h1>
            </div>
            <div className="table-card supplier-request-form">
              <div className="form-grid">
                <div className="form-field">
                  <label>Supplier</label>
                  <select
                    value={selectedSupplierId}
                    onChange={(e) => setSelectedSupplierId(e.target.value)}
                    disabled={loadingSuppliers}
                  >
                    <option value="">{loadingSuppliers ? "Loading suppliers..." : "Select supplier"}</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}{s.materialType ? ` - ${s.materialType}` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Item From Supplier</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    disabled={!selectedSupplierId || loadingSupplierProducts}
                  >
                    <option value="">
                      {!selectedSupplierId
                        ? "Select supplier first"
                        : loadingSupplierProducts
                        ? "Loading items..."
                        : "Select item"}
                    </option>
                    {supplierProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}{p.unit ? ` (${p.unit})` : ""} - {p.pricePerUnit}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  />
                </div>

                <div className="form-field">
                  <label>Price Per Unit</label>
                  <input
                    type="text"
                    value={selectedProduct ? String(selectedProduct.pricePerUnit) : "-"}
                    readOnly
                  />
                </div>

                <div className="form-field">
                  <label>Total Price</label>
                  <input type="text" value={String(totalPrice)} readOnly />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  className="btn-save"
                  onClick={submitSupplierRequest}
                  disabled={sendingSupplierRequest}
                >
                  {sendingSupplierRequest ? "Sending..." : "Send Request To Supplier"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
