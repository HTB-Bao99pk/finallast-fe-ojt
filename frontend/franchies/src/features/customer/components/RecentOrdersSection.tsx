import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";

// Hardcoded recent orders
const recentOrders = [
  {
    id: "OD-24061",
    store: "Capital Coffee - District 1",
    status: "Preparing",
    time: "Today + 13:25",
    total: "89,000đ",
  },
  {
    id: "OD-24012",
    store: "Capital Coffee - Thu Duc",
    status: "Delivered",
    time: "Yesterday + 19:10",
    total: "129,000đ",
  },
  {
    id: "OD-23974",
    store: "Capital Coffee - Binh Thanh",
    status: "Cancelled",
    time: "02/03 + 08:40",
    total: "59,000đ",
  },
];

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    Preparing: "bg-yellow-100 text-yellow-800",
    Delivered: "bg-green-100 text-green-800",
    Cancelled: "bg-red-100 text-red-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
};

export default function RecentOrdersSection() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg">Recent Orders</CardTitle>
          <CardDescription>Your latest orders</CardDescription>
        </div>
        <Button variant="ghost" className="text-blue-600">
          View all
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentOrders.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{order.id}</p>
                  <Badge className={getStatusColor(order.status)}>
                    {order.status}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">{order.store}</p>
                <p className="text-xs text-gray-500">{order.time}</p>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-medium">{order.total}</p>
                <Button variant="default" size="sm" className="bg-black text-white">
                  Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
