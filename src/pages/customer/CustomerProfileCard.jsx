import { User, Mail, Phone, Star, Package, TrendingUp } from "lucide-react";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";

export default function CustomerProfileCard({ customer }) {
  if (!customer) return null;

  const membershipColor = {
    Gold: "bg-yellow-100 text-yellow-800",
    Silver: "bg-gray-100 text-gray-800",
    Bronze: "bg-orange-100 text-orange-800",
    Standard: "bg-blue-100 text-blue-800",
  };

  const statusColor = {
    Active: "bg-green-100 text-green-800",
    Inactive: "bg-gray-100 text-gray-800",
    Suspended: "bg-red-100 text-red-800",
  };

  return (
    <div className="bg-gradient-to-r from-amber-50 via-white to-amber-50 rounded-xl border border-amber-200 p-6 mb-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white">
            {customer.avatar ? (
              <img src={customer.avatar} alt={customer.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              <User className="w-8 h-8" />
            )}
          </div>

          {/* Name & Title */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{customer.name}</h2>
            <div className="flex gap-2 mt-2">
              <Badge className={statusColor[customer.status] || statusColor.Active}>
                {customer.status}
              </Badge>
              <Badge className={membershipColor[customer.membershipTier] || membershipColor.Standard}>
                {customer.membershipTier || "Standard"}
              </Badge>
            </div>
          </div>
        </div>

        <Button variant="outline" className="rounded-lg">
          Edit Profile
        </Button>
      </div>

      {/* Contact Info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-gray-600" />
          <div>
            <p className="text-xs text-gray-600">Email</p>
            <p className="text-sm font-medium text-gray-900">{customer.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="w-4 h-4 text-gray-600" />
          <div>
            <p className="text-xs text-gray-600">Phone</p>
            <p className="text-sm font-medium text-gray-900">{customer.phone}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-600" />
          <div>
            <p className="text-xs text-gray-600">Member Since</p>
            <p className="text-sm font-medium text-gray-900">
              {customer.memberSince ? new Date(customer.memberSince).toLocaleDateString("vi-VN") : "-"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-green-600" />
          <div>
            <p className="text-xs text-gray-600">Member For</p>
            <p className="text-sm font-medium text-gray-900">
              {customer.memberSince
                ? Math.floor((new Date() - new Date(customer.memberSince)) / (1000 * 60 * 60 * 24 * 365))
                : "-"}{" "}
              years
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-xs text-gray-600 uppercase font-semibold">Loyalty Points</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {customer.loyaltyPoints?.toLocaleString() || "0"}
          </p>
          <p className="text-xs text-gray-500 mt-1">Available to redeem</p>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-xs text-gray-600 uppercase font-semibold">Total Orders</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{customer.totalOrders || "0"}</p>
          <p className="text-xs text-gray-500 mt-1">All time purchases</p>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-xs text-gray-600 uppercase font-semibold">Total Spent</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {customer.totalSpent ? (customer.totalSpent / 1000000).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) : "0"}M
          </p>
          <p className="text-xs text-gray-500 mt-1">VND</p>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-xs text-gray-600 uppercase font-semibold">Last Order</p>
          <p className="text-2xl font-bold text-purple-600 mt-1">
            {customer.lastOrderDate ? new Date(customer.lastOrderDate).toLocaleDateString("vi-VN") : "-"}
          </p>
          <p className="text-xs text-gray-500 mt-1">Recent activity</p>
        </div>
      </div>
    </div>
  );
}
