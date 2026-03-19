import { Card, CardContent } from "../../../components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatsCards() {
  const stats = [
    {
      title: "Loyalty Points",
      value: "2,430",
      icon: "⭐",
      trend: "+12.5%",
      trendUp: true,
    },
    {
      title: "Orders in Progress",
      value: "2",
      icon: "📦",
      trend: "+8.2%",
      trendUp: true,
    },
    {
      title: "Available Offers",
      value: "5",
      icon: "🎟️",
      trend: "-",
      trendUp: false,
    },
    {
      title: "Stores Visited",
      value: "14",
      icon: "📍",
      trend: "+4.3%",
      trendUp: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} className="bg-white">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold">{stat.value}</p>
                {stat.trend !== "-" && (
                  <div
                    className={`flex items-center gap-1 text-sm ${
                      stat.trendUp ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {stat.trendUp ? (
                      <TrendingUp size={16} />
                    ) : (
                      <TrendingDown size={16} />
                    )}
                    <span>{stat.trend}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
