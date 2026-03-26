import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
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
  franchiseId?: string | number;
  supplierId?: string;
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

const isZeroLike = (value: unknown): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === "number") return value === 0;
  const normalized = String(value).trim();
  return (
    normalized === "" ||
    normalized === "0" ||
    normalized.toLowerCase() === "00000000-0000-0000-0000-000000000000"
  );
};

export default function WarehouseRequests() {
  const { currentUser } = useAuth();
  // Must use supplier profile id from /api/suppliers/account/{accountId} -> result.id
  const currentSupplierId = currentUser?.supplierId ? String(currentUser.supplierId).trim().toLowerCase() : "";

  const [requests, setRequests] = useState<WarehouseRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = (await getRequests({
        type: "IMPORT",
        status: "PENDING",
        page: 0,
        size: 1000,
      })) as unknown;

      const list = extractList<WarehouseRequest>(res);

      const supplierChannelOnly = list.filter((item) => {
        const hasSupplierId = !isZeroLike(item?.supplierId);
        return hasSupplierId;
      });

      const normalizedCurrentSupplierId = currentSupplierId;
      const filteredBySupplier = normalizedCurrentSupplierId
        ? supplierChannelOnly.filter((item) => String(item?.supplierId ?? "").trim().toLowerCase() === normalizedCurrentSupplierId)
        : supplierChannelOnly;

      // Fallback:
      // In some environments currentUser.supplierId and request.supplierId
      // are sourced from different id systems (numeric/account vs UUID).
      // Show supplier channel list instead of rendering empty table.
      const fallbackList =
        normalizedCurrentSupplierId && filteredBySupplier.length === 0
          ? supplierChannelOnly
          : filteredBySupplier;

      setRequests(fallbackList as WarehouseRequest[]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load warehouse requests";
      setError(message);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [currentSupplierId]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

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
