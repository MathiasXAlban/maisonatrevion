import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Loader2, Save } from "lucide-react";

interface SiteSetting {
  id: string;
  key: string;
  value: unknown;
  description: string | null;
}

const AdminSettings = () => {
  const [settings, setSettings] = useState<Record<string, SiteSetting>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [localSettings, setLocalSettings] = useState<Record<string, string>>({});

  const { toast } = useToast();

  const fetchSettings = async () => {
    try {
      const { data, error } = await (supabase
        .from("site_settings" as any)
        .select("*")
        .order("key") as any);

      if (error) throw error;

      const settingsMap: Record<string, SiteSetting> = {};
      const localMap: Record<string, string> = {};

      (data || []).forEach((setting: any) => {
        settingsMap[setting.key] = setting;
        localMap[setting.key] =
          typeof setting.value === "string" ? setting.value : JSON.stringify(setting.value);
      });

      setSettings(settingsMap);
      setLocalSettings(localMap);
    } catch (error) {
      console.error("Error fetching settings:", error);
      toast({
        title: "Error",
        description: "Failed to fetch settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const updateSetting = async (key: string, value: string) => {
    setIsSaving(true);
    try {
      // Parse value if it's a boolean string or JSON
      let parsedValue: unknown = value;
      if (value === "true" || value === "false") {
        parsedValue = value;
      } else if (value.startsWith("{") || value.startsWith("[")) {
        try {
          parsedValue = JSON.parse(value);
        } catch {
          parsedValue = value;
        }
      }

      const { error } = await (supabase
        .from("site_settings" as any)
        .update({ value: parsedValue })
        .eq("key", key) as any);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Setting updated",
      });

      fetchSettings();
    } catch (error) {
      console.error("Error updating setting:", error);
      toast({
        title: "Error",
        description: "Failed to update setting",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = (key: string, currentValue: string) => {
    const newValue = currentValue === "true" ? "false" : "true";
    setLocalSettings((prev) => ({ ...prev, [key]: newValue }));
    updateSetting(key, newValue);
  };

  const handleInputChange = (key: string, value: string) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleInputSave = (key: string) => {
    updateSetting(key, localSettings[key]);
  };

  const getCategoryVisibility = (): Record<string, boolean> => {
    try {
      const value = localSettings["categories_visible"];
      if (!value) return {};
      return typeof value === "string" ? JSON.parse(value) : value;
    } catch {
      return {};
    }
  };

  const toggleCategoryVisibility = (category: string) => {
    const current = getCategoryVisibility();
    const updated = { ...current, [category]: !current[category] };
    const newValue = JSON.stringify(updated);
    setLocalSettings((prev) => ({ ...prev, categories_visible: newValue }));
    updateSetting("categories_visible", newValue);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  const categoryVisibility = getCategoryVisibility();
  const categories = [
    { key: "real_estate", label: "Real Estate" },
    { key: "automobiles", label: "Automobiles" },
    { key: "timepieces", label: "Timepieces" },
    { key: "collectibles", label: "Collectibles" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">Configure site settings</p>
      </div>

      <div className="grid gap-6">
        {/* Homepage Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Homepage</CardTitle>
            <CardDescription>Control homepage display options</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="featured-toggle">Featured Listings</Label>
                <p className="text-sm text-slate-500">
                  Show featured listings section on homepage
                </p>
              </div>
              <Switch
                id="featured-toggle"
                checked={localSettings["homepage_featured_enabled"] === "true"}
                onCheckedChange={() =>
                  handleToggle(
                    "homepage_featured_enabled",
                    localSettings["homepage_featured_enabled"] || "true"
                  )
                }
                disabled={isSaving}
              />
            </div>
          </CardContent>
        </Card>

        {/* Category Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Categories</CardTitle>
            <CardDescription>Control which categories are visible</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {categories.map((category) => (
              <div key={category.key} className="flex items-center justify-between">
                <Label htmlFor={`category-${category.key}`}>{category.label}</Label>
                <Switch
                  id={`category-${category.key}`}
                  checked={categoryVisibility[category.key] !== false}
                  onCheckedChange={() => toggleCategoryVisibility(category.key)}
                  disabled={isSaving}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Limits Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Limits</CardTitle>
            <CardDescription>Configure system limits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Label htmlFor="max-listings">Max Listings Per User</Label>
                <p className="text-sm text-slate-500">
                  Maximum number of listings a user can create
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id="max-listings"
                  type="number"
                  value={localSettings["max_listings_per_user"] || "50"}
                  onChange={(e) =>
                    handleInputChange("max_listings_per_user", e.target.value)
                  }
                  className="w-24"
                />
                <Button
                  size="sm"
                  onClick={() => handleInputSave("max_listings_per_user")}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Maintenance Mode */}
        <Card>
          <CardHeader>
            <CardTitle>Maintenance</CardTitle>
            <CardDescription>Site maintenance controls</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="maintenance-toggle">Maintenance Mode</Label>
                <p className="text-sm text-slate-500">
                  Put the site in maintenance mode (users will see a maintenance page)
                </p>
              </div>
              <Switch
                id="maintenance-toggle"
                checked={localSettings["site_maintenance_mode"] === "true"}
                onCheckedChange={() =>
                  handleToggle(
                    "site_maintenance_mode",
                    localSettings["site_maintenance_mode"] || "false"
                  )
                }
                disabled={isSaving}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminSettings;
