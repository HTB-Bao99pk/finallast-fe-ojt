import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  getRequests,
  updateRequestStatus,
  createRequest,
  getItemsByWarehouse,
  getCategories,
  createItem,
} from "@/services/warehouseService";
import "@/assets/css/warehouseItemPage.css";
import "@/assets/css/warehouseRequest.css";

// ─── LocalStorage helpers ────────────────────────────────────────────────────
// Vì BE không lưu warehouseId trong request, FE tự track requestId → warehouseId
const LS_KEY = "wh_request_map"; // { [requestId]: { warehouseId, supplierName, categoryId } }

interface RequestMeta {
  warehouseId: number;
  supplierName: string;
  categoryId: number | null;
}

function saveRequestMeta(requestId: number, meta: RequestMeta) {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const map: Record<number, RequestMeta> = raw ? JSON.parse(raw) : {};
    map[requestId] = meta;
    localStorage.setItem(LS_KEY, JSON.stringify(map));
  } catch (_) {}
}

function getRequestMetaMap(): Record<number, RequestMeta> {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function WarehouseRequestPage() {
  const [allRequests, setAllRequests] = useState<any[]>([]);
  const [itemList, setItemList] = useState<any[]>([]);
  const [categoryList, setCategoryList] = useState<any[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const warehouseId = Number(
    new URLSearchParams(location.search).get("warehouseId")
  );

  const [formData, setFormData] = useState({
    requestType: "IMPORT",
    categoryId: "",
    itemName: "",
    quantity: 1,
    franchiseId: "",
    supplierName: "",
  });

  // ─── Load ───────────────────────────────────────────────────────────────────
  const load = async () => {
    if (!warehouseId) return;
    setLoading(true);
    try {
      const [resReq, resItems, resCats] = await Promise.all([
        getRequests({ page: 1, size: 1000 }),
        getItemsByWarehouse(warehouseId),
        getCategories(warehouseId),
      ]);

      const allFromBE: any[] =
        resReq.data?.data?.content ||
        resReq.data?.content ||
        resReq.data?.data ||
        [];

      const currentItems: any[] = resItems?.data || [];

      // Tên item thuộc warehouse này
      const itemNamesInWarehouse = new Set(
        currentItems.map((i: any) => i.name)
      );

      // Map requestId → meta từ localStorage
      const metaMap = getRequestMetaMap();

      // Filter: request thuộc warehouse này nếu:
      //   1. itemName có trong item list của warehouse (item đã tồn tại)
      //   2. HOẶC request được tạo từ warehouse này (tracked trong localStorage)
      const warehouseRequests = Array.isArray(allFromBE)
        ? allFromBE.filter(
            (r: any) =>
              itemNamesInWarehouse.has(r.itemName) ||
              metaMap[r.id]?.warehouseId === warehouseId
          )
        : [];

      setAllRequests(warehouseRequests);
      setItemList(currentItems);

      const catData = resCats?.data?.data || resCats?.data || [];
      setCategoryList(
        Array.isArray(catData)
          ? catData.filter((c: any) => c.status !== "INACTIVE")
          : []
      );
    } catch (error) {
      console.error("Load error:", error);
      setAllRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [warehouseId]);

  // Item được chọn trong form (dùng cho EXPORT)
  const selectedItem = useMemo(
    () => itemList.find((i: any) => i.name === formData.itemName),
    [itemList, formData.itemName]
  );

  // ─── Accept ─────────────────────────────────────────────────────────────────
  // Flow IMPORT ACCEPTED:
  //   - Nếu item đã có trong warehouse → BE cộng quantity (findItemByName tìm thấy)
  //   - Nếu item CHƯA có → FE tạo item mới (quantity=0) → BE cộng khi accept
  // Flow EXPORT ACCEPTED:
  //   - BE trừ quantity (item phải tồn tại)
  // Flow REJECTED:
  //   - BE chỉ đổi status
  const handleAccept = async (r: any) => {
    setActionLoading(r.id);
    try {
      if (r.requestType === "IMPORT") {
        const existingItem = itemList.find((i: any) => i.name === r.itemName);

        if (!existingItem) {
          // Lấy meta đã lưu khi tạo request (supplierName, categoryId)
          const metaMap = getRequestMetaMap();
          const meta = metaMap[r.id];

          const savedCategoryId =
            meta?.categoryId ?? (categoryList.length > 0 ? categoryList[0].id : null);

          if (!savedCategoryId) {
            alert(
              "Không thể tạo item mới: warehouse này chưa có category.\n" +
                "Vui lòng thêm category trước."
            );
            setActionLoading(null);
            return;
          }

          // supplierName: lấy từ meta đã lưu lúc tạo request, fallback "N/A"
          const supplierNameToUse = meta?.supplierName || "N/A";

          await createItem({
            name: r.itemName,
            categoryId: Number(savedCategoryId),
            quantity: 0,
            price: 0,
            reorderLevel: 0,
            supplierName: supplierNameToUse,
            status: "ACTIVE",
            description: "",
            warehouseId: warehouseId,
          });
        }
      }

      // Gọi BE accept → BE tìm item theo tên và cộng/trừ quantity
      await updateRequestStatus(r.id, "ACCEPTED", "Approved");
      alert("Request accepted! Quantity updated in Items.");
      load();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Failed to accept request";
      alert("Error: " + msg);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (r: any) => {
    setActionLoading(r.id);
    try {
      await updateRequestStatus(r.id, "REJECTED", "Rejected");
      alert("Request rejected.");
      load();
    } catch (err: any) {
      alert(
        err?.response?.data?.message || err?.message || "Failed to reject"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ─── Create ─────────────────────────────────────────────────────────────────
  const handleCreate = async () => {
    if (!formData.itemName.trim()) {
      return alert("Please provide an item name");
    }
    if (formData.quantity <= 0) {
      return alert("Quantity must be greater than 0");
    }
    if (formData.requestType === "IMPORT" && !formData.categoryId) {
      return alert("Please select a category");
    }

    // Validate EXPORT
    if (formData.requestType === "EXPORT") {
      const exportItem = itemList.find(
        (i: any) => i.name === formData.itemName
      );
      if (!exportItem) {
        return alert("Item not found in this warehouse");
      }
      if (formData.quantity > exportItem.quantity) {
        return alert(
          `Export quantity (${formData.quantity}) exceeds current stock (${exportItem.quantity})`
        );
      }
    }

    try {
      const payload = {
        requestType: formData.requestType,
        itemName: formData.itemName.trim(),
        quantity: Number(formData.quantity),
        franchiseId: formData.franchiseId
          ? Number(formData.franchiseId)
          : null,
        supplierId: null,
        supplierName: formData.supplierName || null,
        status: "PENDING",
        // BE có thể bỏ qua các field dưới nhưng không gây lỗi
        categoryId: formData.categoryId ? Number(formData.categoryId) : null,
        warehouseId: warehouseId,
      };

      const res = await createRequest(payload);

      // Lưu meta (warehouseId + supplierName + categoryId) → dùng khi Accept item mới
      const newId =
        res?.data?.data?.id || res?.data?.id || res?.data?.data?.request?.id;
      if (newId) {
        saveRequestMeta(Number(newId), {
          warehouseId: warehouseId,
          supplierName: formData.supplierName || "",
          categoryId: formData.categoryId ? Number(formData.categoryId) : null,
        });
      }

      alert("Request created successfully!");
      setIsModalOpen(false);
      resetForm();
      load();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to create request";
      alert("Error: " + msg);
    }
  };

  const resetForm = () => {
    setFormData({
      requestType: "IMPORT",
      categoryId: "",
      itemName: "",
      quantity: 1,
      franchiseId: "",
      supplierName: "",
    });
  };

  const handleTypeChange = (type: string) => {
    setFormData({
      requestType: type,
      categoryId: "",
      itemName: "",
      quantity: 1,
      franchiseId: "",
      supplierName: "",
    });
  };

  // EXPORT: chon item -> tu dien quantity = stock hien tai
  const handleExportItemChange = (name: string) => {
    const item = itemList.find((i: any) => i.name === name);
    setFormData((prev) => ({
      ...prev,
      itemName: name,
      quantity: item ? item.quantity : 1,
    }));
  };

  // ─── Filtered list ───────────────────────────────────────────────────────────
  const displayedRequests = useMemo(
    () => allRequests.filter((r) => filter === "ALL" || r.status === filter),
    [allRequests, filter]
  );

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="item-page-wrapper">
      {/* Tab nav */}
      <div className="top-nav-bar">
        <button
          className="btn-back-link"
          onClick={() => navigate("/admin/warehouse/list")}
        >
          ← Back to Warehouses
        </button>
      </div>

      <div className="item-tab-header">
        <button
          className="tab-btn"
          onClick={() =>
            navigate(`/admin/warehouse/item?warehouseId=${warehouseId}`)
          }
        >
          Items
        </button>
        <button
          className="tab-btn"
          onClick={() =>
            navigate(`/admin/warehouse/category?warehouseId=${warehouseId}`)
          }
        >
          Categories
        </button>
        <button className="tab-btn active">Requests</button>
      </div>

      {/* Main content */}
      <div className="item-page-content">
        <div className="page-header">
          <h1>Request Management</h1>
          <button
            className="btn-add-request"
            onClick={() => setIsModalOpen(true)}
          >
            + New Request
          </button>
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
          <div
            className="table-responsive"
            style={{ maxHeight: "600px", overflowY: "auto" }}
          >
            <table className="custom-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Item Name</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th style={{ textAlign: "center" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center" }}>
                      Loading...
                    </td>
                  </tr>
                ) : displayedRequests.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ textAlign: "center", padding: "40px" }}
                    >
                      No requests found.
                    </td>
                  </tr>
                ) : (
                  displayedRequests.map((r, index) => (
                    <tr key={r.id}>
                      <td>{index + 1}</td>
                      <td>
                        <strong>{r.itemName}</strong>
                      </td>
                      <td>
                        <span
                          className={`badge-type ${r.requestType?.toLowerCase()}`}
                        >
                          {r.requestType}
                        </span>
                      </td>
                      <td>{r.quantity}</td>
                      <td>
                        <span
                          className={`status-pill ${r.status?.toLowerCase()}`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        {r.status === "PENDING" && (
                          <div className="action-btns-flex">
                            <button
                              className="btn-approve"
                              disabled={actionLoading === r.id}
                              onClick={() => handleAccept(r)}
                            >
                              {actionLoading === r.id ? "..." : "Accept"}
                            </button>
                            <button
                              className="btn-reject"
                              disabled={actionLoading === r.id}
                              onClick={() => handleReject(r)}
                            >
                              {actionLoading === r.id ? "..." : "Reject"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal tạo request */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "460px" }}>
            <h2>Create New Request</h2>
            <div className="form-group">
              {/* Type */}
              <label>Transaction Type</label>
              <select
                value={formData.requestType}
                onChange={(e) => handleTypeChange(e.target.value)}
              >
                <option value="IMPORT">IMPORT (From Supplier)</option>
                <option value="EXPORT">EXPORT (To Franchise)</option>
              </select>

              {/* ── IMPORT ── */}
              {formData.requestType === "IMPORT" && (
                <>
                  <label>
                    Category <span style={{ color: "red" }}>*</span>
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryId: e.target.value })
                    }
                  >
                    <option value="">-- Select Category --</option>
                    {categoryList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  <label>
                    Item Name{" "}
                    <span
                      style={{
                        fontWeight: 400,
                        fontSize: 12,
                        color: "#8d7a71",
                      }}
                    >
                      (tên đã có để restock, tên mới để thêm item)
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Arabica Coffee Beans"
                    value={formData.itemName}
                    onChange={(e) =>
                      setFormData({ ...formData, itemName: e.target.value })
                    }
                  />

                  <label>Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantity: Number(e.target.value),
                      })
                    }
                  />

                  <label>Supplier Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g., Coffee Bean Co."
                    value={formData.supplierName}
                    onChange={(e) =>
                      setFormData({ ...formData, supplierName: e.target.value })
                    }
                  />
                </>
              )}

              {/* ── EXPORT ── */}
              {formData.requestType === "EXPORT" && (
                <>
                  <label>Select Item</label>
                  <select
                    value={formData.itemName}
                    onChange={(e) => handleExportItemChange(e.target.value)}
                  >
                    <option value="">-- Choose Item --</option>
                    {itemList
                      .filter(
                        (i: any) =>
                          i.status === "ACTIVE" && i.quantity > 0
                      )
                      .map((item) => (
                        <option key={item.id} value={item.name}>
                          {item.name} (Stock: {item.quantity})
                        </option>
                      ))}
                  </select>

                  <label>
                    Quantity
                    {selectedItem && (
                      <span
                        style={{
                          fontWeight: 400,
                          fontSize: 12,
                          color: "#8d7a71",
                          marginLeft: 8,
                        }}
                      >
                        (max: {selectedItem.quantity})
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={selectedItem ? selectedItem.quantity : undefined}
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantity: Number(e.target.value),
                      })
                    }
                  />

                  <label>Franchise ID (Optional)</label>
                  <input
                    type="number"
                    placeholder="Optional"
                    value={formData.franchiseId}
                    onChange={(e) =>
                      setFormData({ ...formData, franchiseId: e.target.value })
                    }
                  />
                </>
              )}
            </div>

            <div className="modal-actions">
              <button
                className="btn-cancel"
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </button>
              <button className="btn-save" onClick={handleCreate}>
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}