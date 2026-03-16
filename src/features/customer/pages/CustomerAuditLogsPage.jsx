import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import CustomerAuditLog from "../components/CustomerAuditLog";

export default function CustomerAuditLogsPage() {
  const { customerId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Audit Logs</h1>
          <p className="text-gray-600">Change history for customer {customerId}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate(`/customers/${customerId}`)}
        >
          Back to Profile
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Complete Audit History</CardTitle>
          <CardDescription>
            All modifications and actions related to this customer account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CustomerAuditLog customerId={customerId} maxItems={50} />
        </CardContent>
      </Card>
    </div>
  );
}
