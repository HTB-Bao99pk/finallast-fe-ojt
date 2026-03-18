import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { 
  getRequests, 
  updateRequestStatus, 
  createRequest, 
  getItemsByWarehouse 
} from "@/services/warehouseService";
import "@/assets/css/warehouseRequest.css";

export default function RequestPage() {
  const [data, setData] = useState<any[]>([]);
  const [itemList, setItemList] = useState<any[]>([]); 
  const [filter, setFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ID kho mặc định
  const warehouseId = 1;

  // Form state khớp với RequestRequestDto.java
  const [formData, setFormData] = useState({
    requestType: "IMPORT",
    itemName: "",
    quantity: 1,
    franchiseId: "",
    supplierId: "",
  });

  const load = async () => {
    setLoading(true);
    try {
      const [resReq, resItems] = await Promise.all([
        getRequests(),
        getItemsByWarehouse(warehouseId)
      ]);
      
      setData(resReq.data?.content || []);
      setItemList(resItems?.data || []);
    } catch (error) {
      console.error("Load error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleApproveReject = async (id: number, status: string) => {
    try {
      // Backend nhận @RequestParam(required = false) String reason
      // Đảm bảo truyền string rõ ràng, không để undefined
      const defaultReason = ""; 
      await updateRequestStatus(id, status, defaultReason);
      
      alert(`Request ${status} successfully!`);
      load();
    } catch (error: any) {
      // Hiển thị lỗi chi tiết từ Backend nếu có
      const msg = error.response?.data?.message || "System logic error (500)";
      console.error("API Error details:", error.response?.data);
      alert(`Action failed: ${msg}`);
    }
  };

  const handleCreate = async () => {
    try {
      if (!formData.itemName || formData.quantity <= 0) {
        return alert("Please select an item and enter a valid quantity");
      }

      // Payload khớp chính xác với record RequestRequestDto trong Java
      const payload = {
        ...formData,
        quantity: Number(formData.quantity),
        franchiseId: formData.franchiseId ? Number(formData.franchiseId) : null,
        supplierId: formData.supplierId ? Number(formData.supplierId) : null,
        status: "PENDING"
      };

      await createRequest(payload);
      alert("Request created successfully!");
      setIsModalOpen(false);
      
      // Reset form
      setFormData({ 
        requestType: "IMPORT", 
        itemName: "", 
        quantity: 1, 
        franchiseId: "", 
        supplierId: "" 
      });
      load();
    } catch (error) {
      alert("Failed to create request!");
    }
  };

  const filteredData = useMemo(() => 
    data.filter(r => filter === "ALL" || r.status === filter)
  , [data, filter]);

  return (
    <div className="request-page-wrapper">
      <div className="container-max">
        <div className="top-nav-bar">
          <button className="btn-back-link" onClick={() => navigate(-1)}>← Back</button>
        </div>

        <div className="page-header">
          <h1>Request Management</h1>
          <button className="btn-add-request" onClick={() => setIsModalOpen(true)}>
            + New Request
          </button>
        </div>

        <div className="filter-group">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map(s => (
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
          <table className="custom-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Item Name</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center' }}>Loading...</td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center' }}>No requests found.</td></tr>
              ) : filteredData.map((r, index) => (
                <tr key={r.id}>
                  <td>{index + 1}</td>
                  <td><strong>{r.itemName}</strong></td>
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
                  <td style={{ textAlign: 'center' }}>
                    {r.status === "PENDING" && (
                      <div className="action-btns-flex">
                        <button 
                          className="btn-approve" 
                          onClick={() => handleApproveReject(r.id, "APPROVED")}
                        >
                          Approve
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
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL CREATE REQUEST */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <h2>Create New Request</h2>
            <div className="form-group">
              <label>Transaction Type</label>
              <select 
                value={formData.requestType} 
                onChange={e => setFormData({
                    ...formData, 
                    requestType: e.target.value,
                    franchiseId: "", 
                    supplierId: ""
                })}
              >
                <option value="IMPORT">IMPORT (From Supplier)</option>
                <option value="EXPORT">EXPORT (To Franchise)</option>
              </select>

              <label>Select Item</label>
              <select 
                value={formData.itemName} 
                onChange={e => setFormData({...formData, itemName: e.target.value})}
              >
                <option value="">-- Choose a product --</option>
                {itemList.map(item => (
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
                onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} 
              />

              {formData.requestType === "IMPORT" ? (
                <>
                  <label>Supplier ID</label>
                  <input 
                    type="number" 
                    placeholder="Enter Supplier ID..."
                    value={formData.supplierId} 
                    onChange={e => setFormData({...formData, supplierId: e.target.value})} 
                  />
                </>
              ) : (
                <>
                  <label>Franchise ID</label>
                  <input 
                    type="number" 
                    placeholder="Enter Franchise ID..."
                    value={formData.franchiseId} 
                    onChange={e => setFormData({...formData, franchiseId: e.target.value})} 
                  />
                </>
              )}
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="btn-save" onClick={handleCreate}>Submit Request</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}