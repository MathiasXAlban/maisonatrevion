import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Users, CheckCircle, Clock, Star, XCircle } from "lucide-react";

interface DashboardStats {
  totalListings: number;
  pendingListings: number;
  approvedListings: number;
  rejectedListings: number;
  featuredListings: number;
  totalUsers: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalListings: 0,
    pendingListings: 0,
    approvedListings: 0,
    rejectedListings: 0,
    featuredListings: 0,
    totalUsers: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch listing counts by status (using type assertion since types may not be updated)
        const { data: listings, error: listingsError } = await (supabase
          .from("listings" as any)
          .select("status, is_featured") as any);

        if (listingsError) throw listingsError;

        // Fetch user count
        const { count: userCount, error: usersError } = await (supabase
          .from("profiles" as any)
          .select("*", { count: "exact", head: true }) as any);

        if (usersError) throw usersError;

        const listingsData = listings || [];
        setStats({
          totalListings: listingsData.length,
          pendingListings: listingsData.filter((l: any) => l.status === "pending").length,
          approvedListings: listingsData.filter((l: any) => l.status === "approved").length,
          rejectedListings: listingsData.filter((l: any) => l.status === "rejected").length,
          featuredListings: listingsData.filter((l: any) => l.is_featured).length,
          totalUsers: userCount || 0,
        });
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Listings",
      value: stats.totalListings,
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Pending Review",
      value: stats.pendingListings,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
    {
      title: "Approved",
      value: stats.approvedListings,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Rejected",
      value: stats.rejectedListings,
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
    },
    {
      title: "Featured",
      value: stats.featuredListings,
      icon: Star,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-slate-600",
      bgColor: "bg-slate-100",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Overview of your marketplace</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {isLoading ? "..." : stat.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <a
            href="/admin/listings?status=pending"
            className="block p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="font-medium text-slate-900">Review Pending Listings</p>
                <p className="text-sm text-slate-500">
                  {stats.pendingListings} listings awaiting approval
                </p>
              </div>
            </div>
          </a>
          <a
            href="/admin/users"
            className="block p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-slate-600" />
              <div>
                <p className="font-medium text-slate-900">Manage Users</p>
                <p className="text-sm text-slate-500">
                  View and manage {stats.totalUsers} registered users
                </p>
              </div>
            </div>
          </a>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
