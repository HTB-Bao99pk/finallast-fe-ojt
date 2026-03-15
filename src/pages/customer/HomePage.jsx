import * as React from "react";
import { useEffect, useState } from "react";
import { Star, Package, TicketPercent, MapPin } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, } from "recharts";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Separator } from "../../components/ui/separator";
import { getCurrentCustomerProfile, getCustomerRecentOrders } from "../../features/customer/api/customerApi";
const spendTrend = [
    { month: "Jan", value: 180000 },
    { month: "Feb", value: 205000 },
    { month: "Mar", value: 195000 },
    { month: "Apr", value: 235000 },
    { month: "May", value: 225000 },
    { month: "Jun", value: 255000 },
];
const favoriteCategories = [
    { name: "Coffee", value: 36 },
    { name: "Tea", value: 24 },
    { name: "Bakery", value: 14 },
    { name: "Topping", value: 26 },
];
function getStatusColor(status) {
    if (status === "Delivered")
        return "text-emerald-600";
    if (status === "Cancelled")
        return "text-rose-600";
    return "text-amber-600";
}
function StatCard(props) {
    const { title, value, delta, icon } = props;
    return (<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-amber-100">{icon}</div>
          <div>
            <p className="text-gray-600 text-sm mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
          </div>
        </div>

        <div className={["rounded-full px-2 py-1 text-xs", delta.positive ? "text-emerald-600" : "text-rose-600"].join(" ")}>{delta.positive ? "↗" : "↘"} {delta.value}</div>
      </div>
    </div>);
}
export default function CustomerHomePage() {
    const brandAccentText = "text-amber-600";
    const pieColors = ["#7c2d12", "#f59e0b", "#b45309", "#9a3412"];
    
    const [customerProfile, setCustomerProfile] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
      const loadData = async () => {
        try {
          setIsLoading(true);
          // Fetch customer profile
          const profileRes = await getCurrentCustomerProfile();
          setCustomerProfile(profileRes.data);
          
          // Fetch recent orders
          const ordersRes = await getCustomerRecentOrders();
          setRecentOrders(ordersRes.data.orders || []);
        } catch (err) {
          console.error("Error loading customer data:", err);
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      };
      
      loadData();
    }, []);
    return (<div>
      <div className="mb-5">
        <h1 className="text-3xl font-bold text-gray-900">Customer Home</h1>
        <p className="text-gray-600 mt-1">Quickly view orders, offers and activity across Capital Coffee.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Loyalty Points" value={customerProfile?.loyaltyPoints?.toLocaleString() || "2,430"} delta={{ value: "+12.5%", positive: true }} icon={<Star className={["w-6 h-6", brandAccentText].join(" ")}/>}/>
        <StatCard title="Orders in Progress" value="2" delta={{ value: "+8.2%", positive: true }} icon={<Package className={["w-6 h-6", brandAccentText].join(" ")}/>}/>
        <StatCard title="Available Offers" value="5" delta={{ value: "-2.1%", positive: false }} icon={<TicketPercent className={["w-6 h-6", brandAccentText].join(" ")}/>}/>
        <StatCard title="Stores Visited" value={customerProfile?.totalOrders?.toString() || "14"} delta={{ value: "+4.3%", positive: true }} icon={<MapPin className={["w-6 h-6", brandAccentText].join(" ")}/>}/>
      </div>

      <div className="mt-4 grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="mb-2">
            <h3 className="text-lg font-semibold text-gray-900">Spend Trend</h3>
            <p className="text-sm text-gray-600">Total spend per month (mock data)</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={spendTrend} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="month"/>
                <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`}/>
                <Tooltip formatter={(v) => [`${v.toLocaleString()}đ`, "Spend"]}/>
                <Line type="monotone" dataKey="value" strokeWidth={3} dot={{ r: 4 }} stroke="#d97706"/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="mb-2">
            <h3 className="text-lg font-semibold text-gray-900">Favorite Categories</h3>
            <p className="text-sm text-gray-600">Share of categories you frequently buy (mock data)</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={favoriteCategories} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>
                  {favoriteCategories.map((cat, idx) => (<Cell key={cat.name} fill={pieColors[idx % pieColors.length]}/>))}
                </Pie>
                <Tooltip formatter={(v) => [`${v}%`, "Share"]}/>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold">Recent Orders</h3>
            <Button variant="outline" className="h-9 rounded-xl">View all</Button>
          </div>
          <div className="space-y-3">
            {recentOrders.map((o, idx) => (<div key={o.id}>
                <div className="flex flex-col gap-2 rounded-2xl border p-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{o.id}</span>
                      <Badge variant="secondary" className={["rounded-full", getStatusColor(o.status)].join(" ")}>{o.status}</Badge>
                    </div>
                    <p className="mt-1 truncate text-sm text-muted-foreground">{o.store}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{o.time}</p>
                  </div>

                  <div className="flex items-center justify-between gap-3 md:justify-end">
                    <div className="text-right">
                      <p className="text-sm font-semibold">{o.total}</p>
                      <p className="text-xs text-muted-foreground">Total</p>
                    </div>
                    <Button className="h-9 rounded-xl">Details</Button>
                  </div>
                </div>

                {idx !== recentOrders.length - 1 && <Separator className="my-3"/>}
              </div>))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="mb-2">
            <h3 className="text-base font-semibold">Quick Actions</h3>
            <p className="text-sm text-gray-600">Customer frequently used features</p>
          </div>
          <div className="space-y-3 pt-2">
            <Button className="h-11 w-full rounded-xl justify-start gap-2" variant="default">Reorder Last</Button>
            <Button className="h-11 w-full rounded-xl justify-start gap-2" variant="outline">Find Nearest Store</Button>
            <Button className="h-11 w-full rounded-xl justify-start gap-2" variant="outline">View Promo Codes</Button>

            <div className="rounded-2xl border p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Today's Suggestion</p>
                <Badge variant="secondary" className="rounded-full">Hot</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Caramel Macchiato size L • extra shot</p>
              <Button className="mt-3 h-10 w-full rounded-xl" variant="secondary">Add to cart</Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 text-xs text-muted-foreground">Mock UI • Demo data • Replace with real API later.</div>
    </div>);
}
