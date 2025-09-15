import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Header from "@/components/dashboard/Header";
import SummaryCards from "@/components/dashboard/SummaryCards";
import TimeSeriesChart from "@/components/dashboard/TimeSeriesChart";
import ClassificationChart from "@/components/dashboard/ClassificationChart";
import RiskDistributionChart from "@/components/dashboard/RiskDistributionChart";
import AlertsStrip from "@/components/dashboard/AlertsStrip";
import SitesTable from "@/components/dashboard/SitesTable";
import CredentialsPanel from "@/components/dashboard/CredentialsPanel";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["/api/summary"],
    queryFn: () => api.getSummary(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (summaryLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-6 space-y-6">
          <Skeleton className="h-16 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header lastUpdated={summary?.last_updated} />
      
      <main className="container mx-auto px-6 py-6 space-y-6">
        <SummaryCards />
        
        {/* Main Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TimeSeriesChart />
          </div>
          
          <div className="space-y-6">
            <ClassificationChart />
            <RiskDistributionChart />
          </div>
        </div>

        <AlertsStrip />

        {/* Data Tables Section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <SitesTable />
          </div>
          <CredentialsPanel />
        </div>
      </main>
    </div>
  );
}
