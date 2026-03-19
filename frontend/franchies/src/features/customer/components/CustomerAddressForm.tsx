import { useState } from "react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Label } from "../../../components/ui/label";
import { Badge } from "../../../components/ui/badge";

// Hardcoded sample addresses
const sampleAddresses = [
  {
    id: "ADDR001",
    type: "Shipping",
    street: "123 Main Street",
    city: "Ho Chi Minh City",
    state: "HCMC",
    zipCode: "70000",
    country: "Vietnam",
    isDefault: true,
  },
  {
    id: "ADDR002",
    type: "Billing",
    street: "456 Elm Avenue",
    city: "Hanoi",
    state: "HN",
    zipCode: "100000",
    country: "Vietnam",
    isDefault: false,
  },
  {
    id: "ADDR003",
    type: "Shipping",
    street: "789 Oak Road",
    city: "Da Nang",
    state: "DN",
    zipCode: "50000",
    country: "Vietnam",
    isDefault: false,
  },
];

export default function CustomerAddressForm({ customerId }: { customerId: any }) {
  const [addresses, setAddresses] = useState(sampleAddresses);
  const [showForm, setShowForm] = useState(false);
  const [_editingId, _setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    type: "Shipping",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    isDefault: false,
  });

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddAddress = () => {
    const newAddress = {
      id: `ADDR${Date.now()}`,
      ...formData,
    };
    setAddresses([...addresses, newAddress]);
    setFormData({
      type: "Shipping",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      isDefault: false,
    });
    setShowForm(false);
  };

  const handleDeleteAddress = (id: any) => {
    setAddresses(addresses.filter((addr) => addr.id !== id));
  };

  const handleSetDefault = (id: any) => {
    setAddresses(
      addresses.map((addr) => ({
        ...addr,
        isDefault: addr.id === id,
      }))
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Address Management</CardTitle>
        <CardDescription>Manage customer addresses for {customerId}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Address List */}
        <div className="space-y-3">
          {addresses.map((address) => (
            <div key={address.id} className="border rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-start">
                <div className="flex gap-2">
                  <Badge>{address.type}</Badge>
                  {address.isDefault && <Badge variant="outline">Default</Badge>}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSetDefault(address.id)}
                    disabled={address.isDefault}
                  >
                    Set Default
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteAddress(address.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
              <p className="text-sm">{address.street}</p>
              <p className="text-sm text-gray-600">
                {address.city}, {address.state} {address.zipCode}, {address.country}
              </p>
            </div>
          ))}
        </div>

        {/* Add Address Form */}
        {showForm && (
          <div className="border rounded-lg p-4 space-y-4">
            <h4 className="font-semibold">Add New Address</h4>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded"
                >
                  <option>Shipping</option>
                  <option>Billing</option>
                  <option>Both</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="default">
                  <input
                    type="checkbox"
                    id="default"
                    name="isDefault"
                    checked={formData.isDefault}
                    onChange={handleChange}
                    className="mr-2"
                  />
                  Set as default address
                </Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="street">Street Address</Label>
              <Input
                id="street"
                name="street"
                value={formData.street}
                onChange={handleChange}
                placeholder="Enter street address"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State/Province</Label>
                <Input
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="zipCode">Zip Code</Label>
                <Input
                  id="zipCode"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  placeholder="Enter zip code"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  placeholder="Enter country"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddAddress}>Save Address</Button>
            </div>
          </div>
        )}

        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="w-full">
            Add New Address
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
