import { useState } from "react";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Label } from "../../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";

interface PreferencesState {
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  newsletter: boolean;
  languagePreference: string;
  themePreference: string;
  orderUpdates: boolean;
  promotionalEmails: boolean;
}

interface CustomerPreferencesFormProps {
  customerId: string;
}

export default function CustomerPreferencesForm({ customerId }: CustomerPreferencesFormProps) {
  const [preferences, setPreferences] = useState<PreferencesState>({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    newsletter: true,
    languagePreference: "en",
    themePreference: "light",
    orderUpdates: true,
    promotionalEmails: true,
  });

  const [isSaved, setIsSaved] = useState(true);

  const handleToggle = (key: keyof PreferencesState) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setIsSaved(false);
  };

  const handleSelectChange = (key: keyof PreferencesState, value: string) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: value,
    }));
    setIsSaved(false);
  };

  const handleSave = () => {
    // TODO: Call API to save preferences
    // await updateCustomerPreferences(customerId, preferences);
    setIsSaved(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer Preferences</CardTitle>
        <CardDescription>Manage preferences for customer {customerId}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Notification Preferences */}
        <div className="space-y-4">
          <h3 className="font-semibold">Notification Preferences</h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="email-notifications">Email Notifications</Label>
              <button
                id="email-notifications"
                onClick={() => handleToggle("emailNotifications")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  preferences.emailNotifications ? "bg-blue-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    preferences.emailNotifications ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="sms-notifications">SMS Notifications</Label>
              <button
                id="sms-notifications"
                onClick={() => handleToggle("smsNotifications")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  preferences.smsNotifications ? "bg-blue-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    preferences.smsNotifications ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="push-notifications">Push Notifications</Label>
              <button
                id="push-notifications"
                onClick={() => handleToggle("pushNotifications")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  preferences.pushNotifications ? "bg-blue-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    preferences.pushNotifications ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Email Preferences */}
        <div className="space-y-4">
          <h3 className="font-semibold">Email Preferences</h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="newsletter">Subscribe to Newsletter</Label>
              <button
                id="newsletter"
                onClick={() => handleToggle("newsletter")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  preferences.newsletter ? "bg-blue-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    preferences.newsletter ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="order-updates">Order Updates</Label>
              <button
                id="order-updates"
                onClick={() => handleToggle("orderUpdates")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  preferences.orderUpdates ? "bg-blue-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    preferences.orderUpdates ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="promotional">Promotional Emails</Label>
              <button
                id="promotional"
                onClick={() => handleToggle("promotionalEmails")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  preferences.promotionalEmails ? "bg-blue-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    preferences.promotionalEmails ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Display Preferences */}
        <div className="space-y-4">
          <h3 className="font-semibold">Display Preferences</h3>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="language">Language Preference</Label>
              <Select
                value={preferences.languagePreference}
                onValueChange={(value: string) => handleSelectChange("languagePreference", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="vi">Tiếng Việt</SelectItem>
                  <SelectItem value="zh">中文</SelectItem>
                  <SelectItem value="ja">日本語</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="theme">Theme Preference</Label>
              <Select
                value={preferences.themePreference}
                onValueChange={(value: string) => handleSelectChange("themePreference", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light Mode</SelectItem>
                  <SelectItem value="dark">Dark Mode</SelectItem>
                  <SelectItem value="auto">Auto (System Default)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex gap-4 justify-end pt-4 border-t">
          <Button
            onClick={handleSave}
            disabled={isSaved}
          >
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
