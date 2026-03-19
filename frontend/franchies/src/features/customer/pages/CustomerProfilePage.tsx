import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Badge } from "../../../components/ui/badge";

// Hardcoded sample profile summary
const sampleProfileSummary = {
  customerId: "CUST001",
  name: "Nguyễn Văn A",
  email: "nguyena@email.com",
  phone: "0912345678",
  totalOrders: 15,
  totalSpent: "15,000,000",
  lastOrderDate: "2026-03-10",
  status: "active",
  memberSince: "2025-06-15",
  customerTier: "VIP",
  averageOrderValue: "1,000,000",
  repeatPurchaseRate: "85%",
};

export default function CustomerProfilePage() {
  const navigate = useNavigate();
  const profile = sampleProfileSummary;

  const getTierColor = (tier: string) => {
    const colors: Record<string, string> = {
      VIP: "bg-gold-100 text-gold-800",
      Premium: "bg-purple-100 text-purple-800",
      Standard: "bg-blue-100 text-blue-800",
    };
    return colors[tier] || "bg-gray-100 text-gray-800";
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-gray-100 text-gray-800",
      locked: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{profile.name}</h1>
          <p className="text-gray-600">Customer Profile Summary</p>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate(`/customers/${profile.customerId}`)}
        >
          View Full Profile
        </Button>
      </div>

      {/* Profile Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Customer Tier</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={getTierColor(profile.customerTier)}>
              {profile.customerTier}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={getStatusColor(profile.status)}>
              {profile.status}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Member Since</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium">{profile.memberSince}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Last Order</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium">{profile.lastOrderDate}</p>
          </CardContent>
        </Card>
      </div>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600">Email</p>
            <p className="font-medium">{profile.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Phone</p>
            <p className="font-medium">{profile.phone}</p>
          </div>
        </CardContent>
      </Card>

      {/* Order Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Total Orders</CardTitle>
            <CardDescription>All-time orders</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{profile.totalOrders}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Total Spent</CardTitle>
            <CardDescription>All-time purchases</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{profile.totalSpent}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Average Order Value</CardTitle>
            <CardDescription>Per transaction</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{profile.averageOrderValue}</p>
          </CardContent>
        </Card>
      </div>

      {/* Customer Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Metrics</CardTitle>
          <CardDescription>Key performance indicators</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600">Repeat Purchase Rate</p>
            <p className="text-2xl font-bold">{profile.repeatPurchaseRate}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Customer Status</p>
            <p className="text-2xl font-bold capitalize">{profile.status}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
