import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";

export default function QuickActionsSection() {
  const quickActions = [
    {
      title: "Reorder Last",
      description: "Customer frequently used features",
      icon: "🔄",
    },
    {
      title: "Find Nearest Store",
      description: "Locate stores near you",
      icon: "📍",
    },
    {
      title: "View Promo Codes",
      description: "Available discounts and offers",
      icon: "🎟️",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {quickActions.map((action, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base">{action.title}</CardTitle>
                    <CardDescription className="text-xs mt-1">
                      {action.description}
                    </CardDescription>
                  </div>
                  <span className="text-2xl">{action.icon}</span>
                </div>
                <Button className="w-full bg-black text-white hover:bg-gray-800">
                  {action.title}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Today's Suggestion Card */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-base">Today's Suggestion</CardTitle>
            <span className="text-sm text-red-500 font-semibold">Hot</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="w-20 h-20 bg-gray-300 rounded flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <p className="font-medium">Caramel Macchiato size L + extra shot</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  View
                </Button>
                <Button size="sm" className="bg-black text-white">
                  Add to cart
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
