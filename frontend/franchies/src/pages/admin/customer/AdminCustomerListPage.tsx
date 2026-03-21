import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Search,
  Plus,
  Edit2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { searchCustomers } from "../../../features/customer/api/customerApi";
import {
  changeUserRole,
  deactivateUser,
  deleteUser,
} from "../../../features/auth/api/userManagementApi";
import { CreateCustomerModal } from "./CreateCustomerModal";
import { ChangeRoleModal } from "./ChangeRoleModal";
import ActionDropdown from "../../../components/ActionDropdown";
import type { Customer } from "../../../types/customer.types";

export default function AdminCustomerListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isChangeRoleModalOpen, setIsChangeRoleModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Load customers when search term, status, or page changes
  useEffect(() => {
    const loadCustomers = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('[AdminCustomerListPage] Loading customers with filters:', {
          searchTerm,
          statusFilter,
          currentPage,
          itemsPerPage
        });

        // Call search API with filters and pagination
        const res = await searchCustomers({
          name: searchTerm,
          status: statusFilter === "ALL" ? "" : statusFilter,
          page: currentPage,
          size: itemsPerPage,
        });

        console.log('[AdminCustomerListPage] Search result:', {
          success: res.success,
          statusCode: res.statusCode,
          contentLength: res.data?.content?.length,
          totalElements: res.data?.totalElements
        });

        if (res.success && res.data) {
          setCustomers(res.data.content || []);
          setTotalPages(res.data.totalPages || 1);
          setTotalItems(res.data.totalElements || 0);
        } else {
          console.warn('[AdminCustomerListPage] API returned success: false', res);
          setCustomers([]);
          setError('Failed to load customers: API returned false');
        }
      } catch (error) {
        console.error('[AdminCustomerListPage] Error loading customers:', {
          status: error?.response?.status,
          statusCode: error?.response?.data?.statusCode,
          message: error?.response?.data?.message || error?.message,
          hasToken: !!localStorage.getItem('auth_token'),
          userRole: user?.role
        });
        setError("Failed to load customers. Please try again.");
        setCustomers([]);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadCustomers();
    }
  }, [user, searchTerm, statusFilter, currentPage, refreshTrigger]);

  // ============ ACTION HANDLERS ============

  const handleDeactivateClick = async (customerId: string) => {
    if (!confirm("Are you sure you want to deactivate this customer?")) return;
    try {
      setIsActionLoading(true);
      const response = await deactivateUser(customerId);
      if (response.success) {
        setCustomers((prev) =>
          prev.map((c) => (c.id === customerId ? { ...c, status: "INACTIVE" } : c))
        );
        alert("Customer deactivated successfully");
      } else {
        alert(response.message || "Failed to deactivate customer");
      }
    } catch (error) {
      console.error("Error deactivating customer:", error);
      alert("Failed to deactivate customer");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDeleteClick = async (customerId: string) => {
    if (!confirm("Are you sure you want to delete this customer? This action cannot be undone."))
      return;
    try {
      setIsActionLoading(true);
      const response = await deleteUser(customerId);
      if (response.success) {
        setCustomers((prev) => prev.filter((c) => c.id !== customerId));
        alert("Customer deleted successfully");
      } else {
        alert(response.message || "Failed to delete customer");
      }
    } catch (error) {
      console.error("Error deleting customer:", error);
      alert("Failed to delete customer");
    } finally {
      setIsActionLoading(false);
    }
  };

  // ============ STATUS BADGE & LABEL ============

  // Status badge styling
  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      ACTIVE: "bg-green-100 text-green-800",
      INACTIVE: "bg-gray-100 text-gray-800",
      SUSPENDED: "bg-yellow-100 text-yellow-800",
      LOCKED: "bg-red-100 text-red-800",
      DELETED: "bg-red-100 text-red-800",
    };
    return variants[status] || "bg-gray-100 text-gray-800";
  };

  // Status label mapping for display
  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      ACTIVE: "Active",
      INACTIVE: "Inactive",
      SUSPENDED: "Suspended",
      LOCKED: "Locked",
      DELETED: "Deleted",
    };
    return labels[status] || status;
  };

  // Role badge styling
  const getRoleBadge = (role: string | undefined) => {
    const variants: Record<string, string> = {
      ADMIN: "bg-red-100 text-red-800",
      MANAGER: "bg-purple-100 text-purple-800",
      STAFF: "bg-orange-100 text-orange-800",
      CUSTOMER: "bg-blue-100 text-blue-800",
      SUPPLIER: "bg-green-100 text-green-800",
    };
    return variants[role || "CUSTOMER"] || "bg-gray-100 text-gray-800";
  };

  // Helper function to count statuses from current page
  const getStatusCounts = () => {
    const counts = {
      total: totalItems,
      active: 0,
      inactive: 0,
      locked: 0,
    };
    customers.forEach((c) => {
      if (c.status === "ACTIVE") counts.active++;
      else if (c.status === "INACTIVE") counts.inactive++;
      else if (c.status === "LOCKED") counts.locked++;
    });
    return counts;
  };

  const counts = getStatusCounts();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Customer Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage customer information and status
          </p>
        </div>
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Total Customers</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {counts.total}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Active</p>
          <p className="text-2xl font-bold text-green-600 mt-2">
            {counts.active}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Inactive</p>
          <p className="text-2xl font-bold text-gray-600 mt-2">
            {counts.inactive}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Locked</p>
          <p className="text-2xl font-bold text-red-600 mt-2">
            {counts.locked}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
        <div className="flex gap-4 flex-wrap items-end">
          {/* Search Input */}
          <div className="flex-1 min-w-[250px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by name, email, phone..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset to page 1
                }}
                className="pl-10"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1); // Reset to page 1
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="ALL">All</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="LOCKED">Locked</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="DELETED">Deleted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-600">
            Loading customers...
          </div>
        ) : customers.length === 0 ? (
          <div className="p-8 text-center text-gray-600">
            No customers found
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-mono text-sm font-medium">
                      {customer.id}
                    </TableCell>
                    <TableCell className="font-medium">
                      {customer.name}
                    </TableCell>
                    <TableCell className="text-sm">{customer.email}</TableCell>
                    <TableCell className="text-sm">{customer.phone}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex px-2 py-1 rounded text-xs font-medium ${getRoleBadge(
                          customer.role
                        )}`}
                      >
                        {customer.role || "CUSTOMER"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex px-2 py-1 rounded text-xs font-medium ${getStatusBadge(
                          customer.status
                        )}`}
                      >
                        {getStatusLabel(customer.status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {customer.memberSince
                        ? new Date(customer.memberSince).toLocaleDateString(
                            "en-US"
                          )
                        : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            navigate(
                              `/admin/customers/${customer.id}/view`,
                              { state: { customer } }
                            )
                          }
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            navigate(
                              `/admin/customers/${customer.id}/edit`,
                              { state: { customer } }
                            )
                          }
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <ActionDropdown
                          actions={[
                            {
                              label: "Change Role",
                              onClick: () => {
                                setSelectedCustomer(customer);
                                setIsChangeRoleModalOpen(true);
                              },
                              type: "detail",
                              disabled: isActionLoading,
                            },
                            {
                              label: "Deactivate",
                              onClick: () => handleDeactivateClick(customer.id),
                              type: "danger",
                              disabled: isActionLoading || customer.status === "INACTIVE",
                            },
                            {
                              label: "Delete",
                              onClick: () => handleDeleteClick(customer.id),
                              type: "danger",
                              disabled: isActionLoading,
                            },
                          ]}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Page{" "}
                  <span className="font-medium">{currentPage}</span>
                  {" of "}
                  <span className="font-medium">{totalPages}</span>
                  {" | "}
                  Total{" "}
                  <span className="font-medium">{totalItems}</span>
                  {" items"}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 5) }).map(
                      (_, i) => {
                        const pageNum =
                          currentPage > 3 ? currentPage - 2 + i : i + 1;
                        return pageNum <= totalPages ? (
                          <Button
                            key={pageNum}
                            variant={
                              currentPage === pageNum ? "default" : "outline"
                            }
                            size="sm"
                            onClick={() => setCurrentPage(pageNum)}
                            className={
                              currentPage === pageNum
                                ? "bg-amber-600"
                                : ""
                            }
                          >
                            {pageNum}
                          </Button>
                        ) : null;
                      }
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Customer Modal */}
      <CreateCustomerModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        franchiseId={user?.franchiseId || ""}
        onSuccess={() => {
          setCurrentPage(1);
          setRefreshTrigger((prev) => prev + 1);
        }}
      />

      {/* Change Role Modal */}
      <ChangeRoleModal
        isOpen={isChangeRoleModalOpen}
        onClose={() => {
          setIsChangeRoleModalOpen(false);
          setSelectedCustomer(null);
        }}
        customerId={selectedCustomer?.id || ""}
        customerName={selectedCustomer?.name || ""}
        currentRole={selectedCustomer?.roleName || "CUSTOMER"}
        onSuccess={() => {
          // Reload customers list after role change
          if (user) {
            setCurrentPage(1);
          }
        }}
      />
    </div>
  );
}
