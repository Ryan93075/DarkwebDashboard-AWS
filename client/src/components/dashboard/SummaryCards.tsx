import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, AlertTriangle, TrendingUp, Clock, ArrowUp, ArrowDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SummaryCards() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["/api/summary"],
    queryFn: () => api.getSummary(),
    refetchInterval: 30000,
  });

  const { data: timeSeries } = useQuery({
    queryKey: ["/api/ts"],
    queryFn: () => api.getTimeSeries(),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  // Calculate derived metrics
  const avgRiskScore = 67.3; // This would be calculated from the data
  const newToday = timeSeries?.[timeSeries.length - 1]?.count || 0;
  const yesterdayCount = timeSeries?.[timeSeries.length - 2]?.count || 0;
  const weeklyChange = Math.floor((summary?.total_threats || 0) * 0.12); // 12% growth simulation

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="bg-card rounded-xl border border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Threats</p>
              <p className="text-3xl font-bold text-foreground" data-testid="text-total-threats">
                {summary?.total_threats?.toLocaleString() || 0}
              </p>
            </div>
            <div className="bg-primary/10 p-3 rounded-lg">
              <Shield className="text-primary text-xl h-6 w-6" />
            </div>
          </div>
          <div className="flex items-center mt-2 text-sm">
            <ArrowUp className="text-primary mr-1 h-4 w-4" />
            <span className="text-primary">+12%</span>
            <span className="text-muted-foreground ml-1">from last week</span>
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-card rounded-xl border border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Critical Threats</p>
              <p className="text-3xl font-bold text-destructive" data-testid="text-critical-threats">
                {summary?.critical_threats || 0}
              </p>
            </div>
            <div className="bg-destructive/10 p-3 rounded-lg">
              <AlertTriangle className="text-destructive text-xl h-6 w-6" />
            </div>
          </div>
          <div className="flex items-center mt-2 text-sm">
            <ArrowUp className="text-destructive mr-1 h-4 w-4" />
            <span className="text-destructive">+5%</span>
            <span className="text-muted-foreground ml-1">from last week</span>
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-card rounded-xl border border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Avg Risk Score</p>
              <p className="text-3xl font-bold text-foreground" data-testid="text-avg-risk">
                {avgRiskScore}
              </p>
            </div>
            <div className="bg-accent/10 p-3 rounded-lg">
              <TrendingUp className="text-accent text-xl h-6 w-6" />
            </div>
          </div>
          <div className="flex items-center mt-2 text-sm">
            <ArrowDown className="text-emerald-500 mr-1 h-4 w-4" />
            <span className="text-emerald-500">-3.2%</span>
            <span className="text-muted-foreground ml-1">from last week</span>
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-card rounded-xl border border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">New Today</p>
              <p className="text-3xl font-bold text-foreground" data-testid="text-new-today">
                {newToday}
              </p>
            </div>
            <div className="bg-emerald-500/10 p-3 rounded-lg">
              <Clock className="text-emerald-500 text-xl h-6 w-6" />
            </div>
          </div>
          <div className="flex items-center mt-2 text-sm">
            <ArrowUp className="text-emerald-500 mr-1 h-4 w-4" />
            <span className="text-emerald-500">+{newToday - yesterdayCount}</span>
            <span className="text-muted-foreground ml-1">from yesterday</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
