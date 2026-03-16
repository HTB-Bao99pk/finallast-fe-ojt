import { useState, useEffect } from "react";
import { Search, Bell, User } from "lucide-react";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import StatsCards from "../components/StatsCards";
import SpendTrendChart from "../components/SpendTrendChart";
import FavoriteCategoriesChart from "../components/FavoriteCategoriesChart";
import RecentOrdersSection from "../components/RecentOrdersSection";
import QuickActionsSection from "../components/QuickActionsSection";

export default function CustomerDashboardPage() {
  const [user] = useState({
    name: "John Doe",
    avatar: "JD",
    role: "Member",
    notifications: 2,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="flex items-center justify-between px-6 py-4">
          {/* Search Bar */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search orders, stores, products..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4 ml-6">
            {/* Notifications */}
            <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Bell size={20} />
              {user.notifications > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {user.notifications}
                </span>
              )}
            </button>

            {/* User Profile */}
            <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg">
              <div className="text-right hidden md:block">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-gray-500">{user.role}</p>
              </div>
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold">
                {user.avatar}
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Customer Home</h1>
          <p className="text-gray-600 mt-1">
            Quickly view orders, offers and activity across Capital Coffee.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="mb-8">
          <StatsCards />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <SpendTrendChart />
          </div>
          <div>
            <FavoriteCategoriesChart />
          </div>
        </div>

        {/* Recent Orders */}
        <div className="mb-8">
          <RecentOrdersSection />
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <QuickActionsSection />
        </div>
      </main>
    </div>
  );
}
