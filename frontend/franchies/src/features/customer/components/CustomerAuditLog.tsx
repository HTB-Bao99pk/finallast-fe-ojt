import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table";
import { Badge } from "../../../components/ui/badge";

// Hardcoded sample audit logs
const sampleAuditLogs = [
  {
    id: "LOG001",
    timestamp: "2026-03-14 14:30",
    action: "UPDATE",
    field: "email",
    oldValue: "old.email@example.com",
    newValue: "new.email@example.com",
    changedBy: "Admin User",
    reason: "Customer requested email change",
  },
  {
    id: "LOG002",
    timestamp: "2026-03-13 10:15",
    action: "CREATE",
    field: "customer_record",
    oldValue: "N/A",
    newValue: "CUST001",
    changedBy: "System",
    reason: "New customer registration",
  },
  {
    id: "LOG003",
    timestamp: "2026-03-10 09:45",
    action: "UPDATE",
    field: "status",
    oldValue: "inactive",
    newValue: "active",
    changedBy: "Support Team",
    reason: "Customer reactivation",
  },
  {
    id: "LOG004",
    timestamp: "2026-03-08 16:20",
    action: "DELETE",
    field: "address",
    oldValue: "123 Old Street",
    newValue: "N/A",
    changedBy: "Customer",
    reason: "User requested deletion",
  },
  {
    id: "LOG005",
    timestamp: "2026-03-05 11:00",
    action: "UPDATE",
    field: "phone",
    oldValue: "0912345678",
    newValue: "0987654321",
    changedBy: "Customer",
    reason: "Phone number update",
  },
];

export default function CustomerAuditLog({ customerId, maxItems = 10 }: { customerId: any; maxItems?: any }) {
  const logs = sampleAuditLogs.slice(0, maxItems);

  const getActionBadge = (action: any) => {
    const variants = {
      CREATE: "bg-green-100 text-green-800",
      UPDATE: "bg-blue-100 text-blue-800",
      DELETE: "bg-red-100 text-red-800",
    };
    return (variants as any)[action] || "bg-gray-100 text-gray-800";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audit Logs</CardTitle>
        <CardDescription>Change history for customer {customerId}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          {logs.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[150px]">Timestamp</TableHead>
                  <TableHead className="min-w-[80px]">Action</TableHead>
                  <TableHead className="min-w-[100px]">Field</TableHead>
                  <TableHead className="min-w-[150px]">Old Value</TableHead>
                  <TableHead className="min-w-[150px]">New Value</TableHead>
                  <TableHead className="min-w-[120px]">Changed By</TableHead>
                  <TableHead className="min-w-[150px]">Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-sm">{log.timestamp}</TableCell>
                    <TableCell>
                      <Badge className={getActionBadge(log.action)}>
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium text-sm">{log.field}</TableCell>
                    <TableCell className="text-sm text-gray-600">{log.oldValue}</TableCell>
                    <TableCell className="text-sm text-gray-600">{log.newValue}</TableCell>
                    <TableCell className="text-sm">{log.changedBy}</TableCell>
                    <TableCell className="text-sm">{log.reason}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center text-gray-500 py-8">No audit logs found</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
