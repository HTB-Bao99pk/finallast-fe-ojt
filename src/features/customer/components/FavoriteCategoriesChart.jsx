import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

// Hardcoded favorite categories data
const categoriesData = [
  { name: "Coffee", value: 45, color: "#8B4513" },
  { name: "Pastries", value: 30, color: "#F4A460" },
  { name: "Tea", value: 15, color: "#CD853F" },
  { name: "Others", value: 10, color: "#D2B48C" },
];

export default function FavoriteCategoriesChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Favorite Categories</CardTitle>
        <CardDescription>
          Share of categories you frequently buy (mock data)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoriesData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {categoriesData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `${value}%`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
