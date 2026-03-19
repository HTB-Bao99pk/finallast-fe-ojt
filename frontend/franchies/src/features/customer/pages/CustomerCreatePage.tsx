import { useNavigate } from "react-router-dom";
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

export default function CustomerCreatePage() {
  const navigate = useNavigate();

  const handleSave = async (data: CustomerFormData) => {
    try {
      // TODO: Call API to create customer
      // const response = await createCustomer(data);
      console.log("Create customer:", data);
      navigate("/customers");
    } catch (error) {
      console.error("Error creating customer:", error);
    }
  };

  const handleCancel = () => {
    navigate("/customers");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create New Customer</h1>
        <p className="text-gray-600">Add a new customer to the system</p>
      </div>

      <CustomerForm
        customer={null}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
