import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Download, CheckCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AlertsStrip() {
  const { data: threatsResponse, isLoading } = useQuery({
    queryKey: ["/api/threats", { limit: 10, sort: "risk_desc" }],
    queryFn: () => api.getThreats({ limit: 10, sort: "risk_desc" }),
    refetchInterval: 30000,
  });

  // Filter critical threats (risk > 80 or urgency high)
  const criticalThreats = threatsResponse?.threats.filter(
    threat => threat.risk_score > 80 || threat.urgency === "high"
  ).slice(0, 3) || [];

  if (isLoading) {
    return (
      <Card className="bg-card rounded-xl border border-border alert-card">
        <CardContent className="p-6">
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatTimeAgo = (timestamp: Date | string) => {
    const now = new Date();
    const timestampDate = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    const diff = now.getTime() - timestampDate.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  return (
    <Card className="bg-card rounded-xl border border-border alert-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center">
            <AlertTriangle className="text-destructive mr-2 h-5 w-5" />
            Critical Alerts
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-mark-all-read"
            >
              <CheckCheck className="mr-1 h-4 w-4" />
              Mark All Read
            </Button>
            <Button 
              size="sm" 
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-export-alerts"
            >
              <Download className="mr-1 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {criticalThreats.map((threat) => (
            <div 
              key={threat.id} 
              className="bg-destructive/5 border border-destructive/20 rounded-lg p-4"
              data-testid={`alert-card-${threat.id}`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="threat-badge threat-critical">Critical</span>
                <span className="text-xs text-muted-foreground">
                  {formatTimeAgo(threat.timestamp)}
                </span>
              </div>
              <p className="text-sm font-medium text-foreground mb-1">
                {threat.onionurl}
              </p>
              <p className="text-xs text-muted-foreground mb-3">
                Risk Score: {threat.risk_score} | {threat.credentials.length} credentials detected
              </p>
              <div className="flex items-center space-x-2">
                <Button 
                  size="sm" 
                  className="text-xs bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid={`button-investigate-${threat.id}`}
                >
                  Investigate
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="text-xs text-muted-foreground hover:text-foreground"
                  data-testid={`button-dismiss-${threat.id}`}
                >
                  Dismiss
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
