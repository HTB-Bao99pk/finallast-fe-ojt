import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  createWarehouseServiceRequest,
  getRequestsByWarehouseId,
  getSupplierProducts,
  getSuppliers,
  updateRequestStatus,
} from "@/services/warehouseService";
import "@/assets/css/warehouseRequest.css";

type WarehouseRequestRow = {
  id?: number;
  requestType?: string;
  status?: string;
  rejectReason?: string;
  handledBy?: number;
  createdDate?: string;
  franchiseId?: string;
  supplierId?: number;
  quantity?: number;
  itemName?: string;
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

const toStatusUpper = (status: string | undefined): string =>
  String(status || "").trim().toUpperCase();

const toFilterStatus = (status: string): string => {
  if (status === "ACCEPT") return "ACCEPTED";
  if (status === "REJECT") return "REJECTED";
  return status;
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

export default function RequestPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const warehouseId = searchParams.get("warehouseId") || "";

  const [franchiseRequests, setFranchiseRequests] = useState<DisplayRequest[]>(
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
      const rows = extractList<WarehouseRequestRow>(response).map(normalizeRow);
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

  const handleApproveReject = async (
    requestId: string,
    action: "ACCEPTED" | "REJECTED",
  ) => {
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
      alert(`Request ${action} thanh cong.`);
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
        requestType: "SUPPLIER",
        status: "PENDING",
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
      franchiseRequests.filter((r) => filter === "ALL" || r.status === filter),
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
                      filteredData.map((r, index) => (
                        <tr key={`${r.id}-${index}`}>
                          <td>{index + 1}</td>
                          <td>{r.id}</td>
                          <td>
                            <strong>{r.itemName}</strong>
                          </td>
                          <td>
                            <span className={`badge-type ${String(r.requestType || "").toLowerCase()}`}>
                              {r.requestType}
                            </span>
                          </td>
                          <td>{r.quantity}</td>
                          <td>{r.performedBy}</td>
                          <td>
                            <span className={`status-pill ${String(r.status || "").toLowerCase()}`}>
                              {r.status}
                            </span>
                            {r.status === "REJECTED" && r.rejectReason ? (
                              <div style={{ color: "#c62828", fontSize: "12px", marginTop: "4px" }}>
                                Reason: {r.rejectReason}
                              </div>
                            ) : null}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            {r.status === "PENDING" ? (
                              <div className="action-btns-flex">
                                <button
                                  className="btn-approve"
                                  onClick={() => handleApproveReject(r.id, "ACCEPTED")}
                                >
                                  ACCEPT
                                </button>
                                <button
                                  className="btn-reject"
                                  onClick={() => handleApproveReject(r.id, "REJECTED")}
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
