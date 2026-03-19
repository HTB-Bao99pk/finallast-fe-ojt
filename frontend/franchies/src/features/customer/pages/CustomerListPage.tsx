import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { getCustomers } from "../api/customerApi";
import CustomerTable from "../components/CustomerTable";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "../../../components/ui/alert-dialog";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  lastOrder: string;
  totalSpent: string;
}

export default function CustomerListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    getCustomers(user).then((res: any) => {
      setCustomers(res.data?.customers ?? []);
    });
  }, [user]);

  const handleSelectCustomer = (customerId: string) => {
    navigate(`/customers/${customerId}`);
  };

  const handleEditCustomer = (customer: Customer | null) => {
    if (customer) {
      navigate(`/customers/${customer.id}/edit`, { state: { customer } });
    } else {
      navigate("/customers/create");
    }
  };

  const handleDeleteCustomer = (customerId: string) => {
    setDeleteConfirm(customerId);
  };

  const confirmDelete = () => {
    // TODO: Call API to delete customer
    // await deleteCustomer(deleteConfirm);
    console.log("Delete customer:", deleteConfirm);
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Customer Management</h1>
        <p className="text-gray-600">View, search, and manage all customers</p>
      </div>

      <CustomerTable
        customers={customers}
        onSelect={handleSelectCustomer}
        onEdit={handleEditCustomer}
        onDelete={handleDeleteCustomer}
      />

      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this customer? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
