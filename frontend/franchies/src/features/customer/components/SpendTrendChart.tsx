import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// Hardcoded spend trend data
const spendData = [
  { month: "Jan", spend: 150000 },
  { month: "Feb", spend: 190000 },
  { month: "Mar", spend: 170000 },
  { month: "Apr", spend: 185000 },
  { month: "May", spend: 210000 },
  { month: "Jun", spend: 200000 },
  { month: "Jul", spend: 220000 },
  { month: "Aug", spend: 240000 },
  { month: "Sep", spend: 260000 },
];

export default function SpendTrendChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Spend Trend</CardTitle>
        <CardDescription>Total spend per month (mock data)</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={spendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip
              contentStyle={{
                backgroundColor: "#f3f4f6",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
              }}
              formatter={(value) => [value.toLocaleString(), "Spend"]}
            />
            <Line
              type="monotone"
              dataKey="spend"
              stroke="#f97316"
              strokeWidth={2}
              dot={{ fill: "#f97316", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
