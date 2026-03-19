import { useState, ChangeEvent } from "react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table";
import { Badge } from "../../../components/ui/badge";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  lastOrder: string;
  totalSpent: string;
}

interface CustomerTableProps {
  customers?: Customer[];
  onSelect: (customerId: string) => void;
  onEdit: (customer: Customer | null) => void;
  onDelete: (customerId: string) => void;
}

// Hardcoded sample data
const sampleCustomers = [
  {
    id: "CUST001",
    name: "Nguyễn Văn A",
    email: "nguyena@email.com",
    phone: "0912345678",
    status: "active",
    lastOrder: "2026-03-10",
    totalSpent: "15,000,000",
  },
  {
    id: "CUST002",
    name: "Trần Thị B",
    email: "tranb@email.com",
    phone: "0987654321",
    status: "active",
    lastOrder: "2026-03-08",
    totalSpent: "8,500,000",
  },
  {
    id: "CUST003",
    name: "Lê Minh C",
    email: "leminc@email.com",
    phone: "0933333333",
    status: "inactive",
    lastOrder: "2026-01-15",
    totalSpent: "3,200,000",
  },
  {
    id: "CUST004",
    name: "Phạm Hòa D",
    email: "phamd@email.com",
    phone: "0944444444",
    status: "active",
    lastOrder: "2026-03-12",
    totalSpent: "22,100,000",
  },
  {
    id: "CUST005",
    name: "Hoàng Linh E",
    email: "linhh@email.com",
    phone: "0955555555",
    status: "locked",
    lastOrder: "2025-12-20",
    totalSpent: "1,500,000",
  },
];

export default function CustomerTable({ customers = sampleCustomers, onSelect, onEdit, onDelete }: CustomerTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter based on search
  const filteredCustomers = (customers || []).filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.id.includes(searchTerm)
  );

  // Pagination
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCustomers = filteredCustomers.slice(startIndex, endIndex);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-gray-100 text-gray-800",
      locked: "bg-red-100 text-red-800",
    };
    return variants[status] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Search by name, email, or ID"
          value={searchTerm}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="max-w-md"
        />
        <Button onClick={() => onEdit(null)}>Add New Customer</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last Order</TableHead>
            <TableHead>Total Spent</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedCustomers.length > 0 ? (
            paginatedCustomers.map((customer) => (
              <TableRow key={customer.id} className="hover:bg-gray-50 cursor-pointer">
                <TableCell className="font-medium">{customer.id}</TableCell>
                <TableCell>{customer.name}</TableCell>
                <TableCell>{customer.email}</TableCell>
                <TableCell>{customer.phone}</TableCell>
                <TableCell>
                  <Badge className={getStatusBadge(customer.status)}>
                    {customer.status}
                  </Badge>
                </TableCell>
                <TableCell>{customer.lastOrder}</TableCell>
                <TableCell>{customer.totalSpent}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSelect(customer.id)}
                  >
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(customer)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDelete(customer.id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan="8" className="text-center text-gray-500 py-4">
                No customers found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing {paginatedCustomers.length > 0 ? startIndex + 1 : 0} to{" "}
          {Math.min(endIndex, filteredCustomers.length)} of {filteredCustomers.length} customers
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
