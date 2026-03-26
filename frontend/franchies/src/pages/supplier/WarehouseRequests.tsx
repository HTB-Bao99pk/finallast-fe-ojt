import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getRequests, updateRequestStatus } from "@/services/warehouseService";
import { useAuth } from "@/context/AuthContext";
import "./WarehouseRequests.css";

type WarehouseRequest = {
  id: string | number;
  requestType: string;
  status: string;
  createdDate?: string;
  createdAt?: string;
  quantity: number;
  itemName: string;
  totalPrice?: number;
  rejectReason?: string;
  supplierId?: string | number;
};

type RequestsResponseShape = {
  data?: {
    data?: {
      content?: WarehouseRequest[];
    };
    content?: WarehouseRequest[];
  };
};

const formatDateTime = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("vi-VN");
};

const formatMoney = (value?: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);

export default function WarehouseRequests() {
  const { currentUser } = useAuth();
  // Must use supplier profile id from /api/suppliers/account/{accountId} -> result.id
  const currentSupplierId = currentUser?.supplierId
    ? String(currentUser.supplierId)
    : "";

  const [requests, setRequests] = useState<WarehouseRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState("");
  const initialLoadedRef = useRef(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = (await getRequests({
        type: "EXPORT",
        status: "PENDING",
        fromDate: "2026-03-26T00:00:00",
        toDate: "2026-03-26T23:59:59",
        page: 1,
        size: 1000,
      })) as RequestsResponseShape | WarehouseRequest[];

      const payload = Array.isArray(res) ? res : (
        res?.data?.data?.content || res?.data?.content || res?.data?.data || res?.data || []
      );
      const data = Array.isArray(payload) ? payload : [];
      const list = Array.isArray(data) ? data : [];

      // Filter only on frontend based on logged-in supplier profile id.
      const normalizedCurrentSupplierId = currentSupplierId.trim();
      const filteredBySupplier = normalizedCurrentSupplierId
        ? list.filter((item) => String(item?.supplierId ?? "") === normalizedCurrentSupplierId)
        : list;

      setRequests(filteredBySupplier as WarehouseRequest[]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load warehouse requests";
      setError(message);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [currentSupplierId]);

  useEffect(() => {
    if (initialLoadedRef.current) return;
    initialLoadedRef.current = true;
    void loadRequests();
  }, [currentSupplierId, loadRequests]);

  const handleApprove = async (requestId: string | number) => {
    const isConfirmed = window.confirm("Are you sure you want to approve this request?");
    if (!isConfirmed) return;

    try {
      await updateRequestStatus(requestId, "ACCEPTED", "");
      await loadRequests();
      setRejectingId(null);
      setRejectReasonInput("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to approve request";
      window.alert(message);
    }
  };

  const openRejectInput = (requestId: string | number) => {
    setRejectingId(String(requestId));
    setRejectReasonInput("");
  };

  const cancelRejectInput = () => {
    setRejectingId(null);
    setRejectReasonInput("");
  };

  const submitReject = async (requestId: string | number) => {
    const reason = rejectReasonInput.trim();
    if (!reason) {
      window.alert("Please enter a rejection reason.");
      return;
    }

    const isConfirmed = window.confirm("Are you sure you want to reject this request?");
    if (!isConfirmed) return;

    try {
      await updateRequestStatus(requestId, "REJECTED", reason);
      await loadRequests();
      setRejectingId(null);
      setRejectReasonInput("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to reject request";
      window.alert(message);
    }
  };

  const rows = useMemo(() => requests, [requests]);

  return (
    <section className="swr-page">
      <div className="swr-header">
        <h1>Warehouse Requests</h1>
        <p>Review and process warehouse requests from supplier portal.</p>
      </div>

      {error ? <div className="swr-error">{error}</div> : null}

      <div className="swr-card">
        <div className="swr-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Request Type</th>
                <th>Status</th>
                <th>Created Date</th>
                <th>Quantity</th>
                <th>Item Name</th>
                <th>Total Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7}>Loading...</td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7}>No requests found.</td>
                </tr>
              ) : (
                rows.map((request) => {
                  const normalizedStatus = String(request.status || "").toUpperCase();
                  const isResolved = normalizedStatus === "APPROVED" || normalizedStatus === "REJECTED" || normalizedStatus === "ACCEPTED";
                  const created = request.createdDate || request.createdAt;
                  const reqId = String(request.id);

                  return (
                    <Fragment key={reqId}>
                      <tr>
                        <td>{request.requestType}</td>
                        <td>
                          <span className={`swr-status swr-status-${normalizedStatus.toLowerCase()}`}>
                            {request.status}
                          </span>
                        </td>
                        <td>{formatDateTime(created)}</td>
                        <td>{request.quantity}</td>
                        <td>{request.itemName}</td>
                        <td>{formatMoney(request.totalPrice)}</td>
                        <td>
                          <div className="swr-actions">
                            <button
                              type="button"
                              className="swr-btn swr-btn-approve"
                              onClick={() => void handleApprove(request.id)}
                              disabled={isResolved}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="swr-btn swr-btn-reject"
                              onClick={() => openRejectInput(request.id)}
                              disabled={isResolved}
                            >
                              Reject
                            </button>
                          </div>
                          {request.rejectReason ? <p className="swr-reason-view">Reason: {request.rejectReason}</p> : null}
                        </td>
                      </tr>

                      {rejectingId === reqId ? (
                        <tr className="swr-reject-row">
                          <td colSpan={7}>
                            <div className="swr-reject-box">
                              <label htmlFor={`reject-reason-${reqId}`}>Rejection Reason</label>
                              <textarea
                                id={`reject-reason-${reqId}`}
                                value={rejectReasonInput}
                                onChange={(event) => setRejectReasonInput(event.target.value)}
                                placeholder="Enter reason for rejection..."
                                rows={3}
                              />
                              <div className="swr-reject-actions">
                                <button type="button" className="swr-btn swr-btn-secondary" onClick={cancelRejectInput}>
                                  Cancel
                                </button>
                                <button type="button" className="swr-btn swr-btn-reject" onClick={() => void submitReject(request.id)}>
                                  Confirm Reject
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

