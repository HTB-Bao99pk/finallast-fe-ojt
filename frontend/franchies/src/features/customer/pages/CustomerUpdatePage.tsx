import { useNavigate, useLocation } from "react-router-dom";
import CustomerForm from "../components/CustomerForm";

interface CustomerFormData {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  status: string;
  notes: string;
}

export default function CustomerUpdatePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const customerToEdit = location.state?.customer || null;

  const handleSave = async (data: CustomerFormData) => {
    try {
      // TODO: Call API to update customer
      // await updateCustomerDetails(customerToEdit.id, data);
      console.log("Update customer:", data);
      navigate("/customers");
    } catch (error) {
      console.error("Error updating customer:", error);
    }
  };

  const handleCancel = () => {
    navigate("/customers");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          {customerToEdit ? "Edit Customer" : "New Customer"}
        </h1>
        <p className="text-gray-600">
          {customerToEdit
            ? `Editing ${customerToEdit.name}`
            : "Create a new customer record"}
        </p>
      </div>

      <CustomerForm
        customer={customerToEdit}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
