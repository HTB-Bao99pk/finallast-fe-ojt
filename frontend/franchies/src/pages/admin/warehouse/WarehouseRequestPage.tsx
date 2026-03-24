import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  createRequest,
  getItemsByWarehouse,
  getRequests,
  updateRequestStatus,
} from "@/services/warehouseService";
import "@/assets/css/warehouseRequest.css";

export default function WarehouseRequestPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const warehouseIdParam = new URLSearchParams(location.search).get("warehouseId");
  const warehouseId = Number(warehouseIdParam);
  const hasWarehouseId = Number.isFinite(warehouseId) && warehouseId > 0;

  const [data, setData] = useState<any[]>([]);
  const [itemList, setItemList] = useState<any[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    requestType: "IMPORT",
    itemName: "",
    quantity: 1,
    franchiseId: "",
    supplierId: "",
  });

  const load = async () => {
    if (!hasWarehouseId) return;

    setLoading(true);
    try {
      const [resReq, resItems] = await Promise.all([
        getRequests({ page: 1, size: 1000, warehouseId }),
        getItemsByWarehouse(warehouseId),
      ]);

      const requestPayload = resReq?.data;
      const requestContent =
        requestPayload?.data?.content ||
        requestPayload?.content ||
        requestPayload?.data ||
        [];
      const itemPayload = resItems?.data?.data || resItems?.data || [];

      setData(Array.isArray(requestContent) ? requestContent : []);
      setItemList(Array.isArray(itemPayload) ? itemPayload : []);
    } catch (error) {
      console.error("Load warehouse requests failed:", error);
      setData([]);
      setItemList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasWarehouseId) return;
    load();
  }, [warehouseIdParam]);

  const handleApproveReject = async (id: number, status: string) => {
    try {
      await updateRequestStatus(id, status, "");
      alert(`Request ${status} successfully!`);
      load();
    } catch (error: any) {
      alert(error.response?.data?.message || "Action failed");
    }
  };

  const handleCreate = async () => {
    if (!hasWarehouseId) {
      alert("Missing warehouseId. Please open from a warehouse tab.");
      return;
    }

    if (!formData.itemName || formData.quantity <= 0) {
      alert("Please select an item and enter a valid quantity");
      return;
    }

    try {
      const selectedItem = itemList.find((item) => item.name === formData.itemName);
      const payload = {
        ...formData,
        quantity: Number(formData.quantity),
        franchiseId: formData.franchiseId ? Number(formData.franchiseId) : null,
        supplierId: formData.supplierId ? Number(formData.supplierId) : null,
        warehouseId,
        categoryId: selectedItem?.categoryId || selectedItem?.category?.id || null,
        status: "PENDING",
      };

      await createRequest(payload);
      alert("Request created successfully!");
      setIsModalOpen(false);
      setFormData({
        requestType: "IMPORT",
        itemName: "",
        quantity: 1,
        franchiseId: "",
        supplierId: "",
      });
      load();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to create request!");
    }
  };

  const filteredData = useMemo(
    () => data.filter((r) => filter === "ALL" || r.status === filter),
    [data, filter]
  );

  if (!hasWarehouseId) {
    return (
      <div className="request-page-wrapper">
        <div className="container-max">
          <div className="top-nav-bar">
            <button className="btn-back-link" onClick={() => navigate("/admin/warehouse/list")}>
              Back to Warehouses
            </button>
          </div>
          <div className="table-card">
            <strong>Missing warehouseId.</strong> Open this page from Warehouse Items/Categories tab.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="request-page-wrapper">
      <div className="container-max">
        <div className="top-nav-bar">
          <button className="btn-back-link" onClick={() => navigate("/admin/warehouse/list")}>
            Back to Warehouses
          </button>
        </div>

        <div className="item-tab-header">
          <button
            className="tab-btn"
            onClick={() => navigate(`/admin/warehouse/item?warehouseId=${warehouseId}`)}
          >
            Items
          </button>
          <button
            className="tab-btn"
            onClick={() => navigate(`/admin/warehouse/category?warehouseId=${warehouseId}`)}
          >
            Categories
          </button>
          <button className="tab-btn active">Requests</button>
        </div>

        <div className="item-page-content">
          <div className="page-header">
            <h1>Warehouse Request Management</h1>
            <button className="btn-add-request" onClick={() => setIsModalOpen(true)}>
              + New Request
            </button>
          </div>

          <div className="filter-group">
            {["ALL", "PENDING", "ACCEPTED", "REJECTED"].map((status) => (
              <button
                key={status}
                className={`filter-btn ${filter === status ? "active" : ""}`}
                onClick={() => setFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="table-card">
            <div className="table-responsive" style={{ maxHeight: "600px", overflowY: "auto" }}>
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
                  ) : filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center" }}>
                        No requests found.
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((r, index) => (
                      <tr key={r.id}>
                        <td>{index + 1}</td>
                        <td>
                          <strong>{r.itemName}</strong>
                        </td>
                        <td>
                          <span className={`badge-type ${r.requestType?.toLowerCase()}`}>
                            {r.requestType}
                          </span>
                        </td>
                        <td>{r.quantity}</td>
                        <td>
                          <span className={`status-pill ${r.status?.toLowerCase()}`}>
                            {r.status}
                          </span>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          {r.status === "PENDING" && (
                            <div className="action-btns-flex">
                              <button
                                className="btn-approve"
                                onClick={() => handleApproveReject(r.id, "ACCEPTED")}
                              >
                                Accepted
                              </button>
                              <button
                                className="btn-reject"
                                onClick={() => handleApproveReject(r.id, "REJECTED")}
                              >
                                Reject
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
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "450px" }}>
            <h2>Create New Request</h2>
            <div className="form-group">
              <label>Transaction Type</label>
              <select
                value={formData.requestType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    requestType: e.target.value,
                    franchiseId: "",
                    supplierId: "",
                  })
                }
              >
                <option value="IMPORT">IMPORT (From Supplier)</option>
                <option value="EXPORT">EXPORT (To Franchise)</option>
              </select>

              <label>Select Item</label>
              <select
                value={formData.itemName}
                onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
              >
                <option value="">-- Choose a product --</option>
                {itemList.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name} (Stock: {item.quantity})
                  </option>
                ))}
              </select>

              <label>Quantity</label>
              <input
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
              />

              {formData.requestType === "IMPORT" ? (
                <>
                  <label>Supplier ID</label>
                  <input
                    type="number"
                    value={formData.supplierId}
                    onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                  />
                </>
              ) : (
                <>
                  <label>Franchise ID</label>
                  <input
                    type="number"
                    value={formData.franchiseId}
                    onChange={(e) => setFormData({ ...formData, franchiseId: e.target.value })}
                  />
                </>
              )}
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setIsModalOpen(false)}>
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
