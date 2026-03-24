import { Fragment, useState } from "react";
import "./WarehouseRequests.css";

type WarehouseRequest = {
  id: string;
  requestType: string;
  status: string;
  createdDate: string;
  quantity: number;
  itemName: string;
  totalPrice: number;
  rejectReason?: string;
};

const MOCK_WAREHOUSE_REQUESTS: WarehouseRequest[] = [
  {
    id: "req-1",
    requestType: "string",
    status: "string",
    createdDate: "2026-03-23T18:14:42.954Z",
    quantity: 0,
    itemName: "string",
    totalPrice: 0,
  },
];

const formatDateTime = (value: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("vi-VN");
};

const formatMoney = (value: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);
};

export default function WarehouseRequests() {
  const [requests, setRequests] = useState<WarehouseRequest[]>(MOCK_WAREHOUSE_REQUESTS);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState("");

  const handleApprove = (requestId: string) => {
    const isConfirmed = window.confirm("Are you sure you want to approve this request?");
    if (!isConfirmed) return;

    setRejectingId(null);
    setRejectReasonInput("");
    setRequests((prev) =>
      prev.map((request) =>
        request.id === requestId
          ? { ...request, status: "APPROVED", rejectReason: "" }
          : request
      )
    );
  };

  const openRejectInput = (requestId: string) => {
    setRejectingId(requestId);
    setRejectReasonInput("");
  };

  const cancelRejectInput = () => {
    setRejectingId(null);
    setRejectReasonInput("");
  };

  const submitReject = (requestId: string) => {
    const reason = rejectReasonInput.trim();
    if (!reason) {
      window.alert("Please enter a rejection reason.");
      return;
    }

    const isConfirmed = window.confirm("Are you sure you want to reject this request?");
    if (!isConfirmed) return;

    setRequests((prev) =>
      prev.map((request) =>
        request.id === requestId
          ? { ...request, status: "REJECTED", rejectReason: reason }
          : request
      )
    );
    setRejectingId(null);
    setRejectReasonInput("");
  };

  return (
    <section className="swr-page">
      <div className="swr-header">
        <h1>Warehouse Requests</h1>
      </div>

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
              {requests.map((request) => {
                const normalizedStatus = String(request.status || "").toUpperCase();
                const isResolved = normalizedStatus === "APPROVED" || normalizedStatus === "REJECTED";

                return (
                  <Fragment key={request.id}>
                    <tr>
                      <td>{request.requestType}</td>
                      <td>
                        <span className={`swr-status swr-status-${normalizedStatus.toLowerCase()}`}>
                          {request.status}
                        </span>
                      </td>
                      <td>{formatDateTime(request.createdDate)}</td>
                      <td>{request.quantity}</td>
                      <td>{request.itemName}</td>
                      <td>{formatMoney(request.totalPrice)}</td>
                      <td>
                        <div className="swr-actions">
                          <button
                            type="button"
                            className="swr-btn swr-btn-approve"
                            onClick={() => handleApprove(request.id)}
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
                        {request.rejectReason ? (
                          <p className="swr-reason-view">Reason: {request.rejectReason}</p>
                        ) : null}
                      </td>
                    </tr>

                    {rejectingId === request.id ? (
                      <tr className="swr-reject-row">
                        <td colSpan={7}>
                          <div className="swr-reject-box">
                            <label htmlFor={`reject-reason-${request.id}`}>Rejection Reason</label>
                            <textarea
                              id={`reject-reason-${request.id}`}
                              value={rejectReasonInput}
                              onChange={(event) => setRejectReasonInput(event.target.value)}
                              placeholder="Enter reason for rejection..."
                              rows={3}
                            />
                            <div className="swr-reject-actions">
                              <button
                                type="button"
                                className="swr-btn swr-btn-secondary"
                                onClick={cancelRejectInput}
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                className="swr-btn swr-btn-reject"
                                onClick={() => submitReject(request.id)}
                              >
                                Confirm Reject
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
