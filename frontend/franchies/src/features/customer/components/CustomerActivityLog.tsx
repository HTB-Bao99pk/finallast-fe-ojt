import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table";

// Hardcoded sample activity data
const sampleActivityData = [
  {
    id: "ACT001",
    action: "Order Created",
    timestamp: "2026-03-14 14:30",
    details: "Order #ORD-2026-001 created",
    type: "order",
  },
  {
    id: "ACT002",
    action: "Payment Received",
    timestamp: "2026-03-13 10:15",
    details: "Payment of 5,000,000 VND received",
    type: "payment",
  },
  {
    id: "ACT003",
    action: "Profile Updated",
    timestamp: "2026-03-10 09:45",
    details: "Customer updated phone number",
    type: "profile",
  },
  {
    id: "ACT004",
    action: "Address Added",
    timestamp: "2026-03-08 16:20",
    details: "New shipping address added",
    type: "address",
  },
  {
    id: "ACT005",
    action: "Support Ticket Created",
    timestamp: "2026-03-05 11:00",
    details: "Support ticket #SUPT-001 created",
    type: "support",
  },
];

export default function CustomerActivityLog({ customerId, maxItems = 10 }: { customerId: any; maxItems?: any }) {
  const activities = sampleActivityData.slice(0, maxItems);

  const getTypeBadge = (type: any) => {
    const variants = {
      order: "bg-blue-100 text-blue-800",
      payment: "bg-green-100 text-green-800",
      profile: "bg-purple-100 text-purple-800",
      address: "bg-orange-100 text-orange-800",
      support: "bg-red-100 text-red-800",
    };
    return (variants as any)[type] || "bg-gray-100 text-gray-800";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Log</CardTitle>
        <CardDescription>Recent activities for customer {customerId}</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell className="text-sm">{activity.timestamp}</TableCell>
                  <TableCell className="font-medium">{activity.action}</TableCell>
                  <TableCell>
                    <Badge className={getTypeBadge(activity.type)}>
                      {activity.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">{activity.details}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center text-gray-500 py-8">No activity records found</div>
        )}
      </CardContent>
    </Card>
  );
}
