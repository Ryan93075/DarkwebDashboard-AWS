import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Globe, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SitesTable() {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("risk_desc");
  const limit = 5;

  const { data: threatsResponse, isLoading } = useQuery({
    queryKey: ["/api/threats", { limit, page, sort }],
    queryFn: () => api.getThreats({ limit, page, sort }),
    refetchInterval: 60000,
  });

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

  const getThreatBadgeClass = (label: string) => {
    switch (label.toLowerCase()) {
      case 'threat': return 'threat-critical';
      case 'medium': return 'threat-medium';
      case 'benign': return 'threat-benign';
      default: return 'threat-medium';
    }
  };

  const getUrgencyBadgeClass = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'high': return 'urgency-high';
      case 'medium': return 'urgency-medium';
      case 'low': return 'urgency-low';
      default: return 'urgency-medium';
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-destructive';
    if (score >= 60) return 'text-yellow-500';
    if (score >= 40) return 'text-yellow-400';
    return 'text-emerald-500';
  };

  const getRiskBarWidth = (score: number) => `${score}%`;

  const totalPages = Math.ceil((threatsResponse?.total || 0) / limit);

  if (isLoading) {
    return (
      <Card className="bg-card rounded-xl border border-border">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card rounded-xl border border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground">
            Indexed Dark Web Sites
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-48" data-testid="select-sort-sites">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="risk_desc">Sort by Risk Score</SelectItem>
                <SelectItem value="timestamp_desc">Sort by Last Seen</SelectItem>
                <SelectItem value="urgency">Sort by Urgency</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              variant="outline" 
              size="sm"
              data-testid="button-filter-sites"
            >
              <Filter className="mr-1 h-4 w-4" />
              Filter
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr className="text-left">
                <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Domain
                </th>
                <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Label
                </th>
                <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Risk Score
                </th>
                <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Last Seen
                </th>
                <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Urgency
                </th>
                <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {threatsResponse?.threats.map((threat) => (
                <tr 
                  key={threat.id} 
                  className="table-row cursor-pointer hover:bg-muted/20 transition-colors"
                  data-testid={`row-site-${threat.id}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Globe className="text-muted-foreground mr-2 h-4 w-4" />
                      <span className="text-sm font-medium text-primary hover:text-primary/80">
                        {threat.onionurl}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={`threat-badge ${getThreatBadgeClass(threat.label)}`}>
                      {threat.label}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-16 bg-muted rounded-full h-2 mr-2">
                        <div 
                          className={`h-2 rounded-full ${
                            threat.risk_score >= 80 ? 'bg-destructive' :
                            threat.risk_score >= 60 ? 'bg-yellow-500' :
                            threat.risk_score >= 40 ? 'bg-yellow-400' : 'bg-emerald-500'
                          }`}
                          style={{ width: getRiskBarWidth(threat.risk_score) }}
                        />
                      </div>
                      <span className={`text-sm font-medium ${getRiskColor(threat.risk_score)}`}>
                        {threat.risk_score}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {formatTimeAgo(threat.timestamp)}
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={`threat-badge ${getUrgencyBadgeClass(threat.urgency)}`}>
                      {threat.urgency}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-primary hover:text-primary/80"
                      data-testid={`button-investigate-site-${threat.id}`}
                    >
                      {threat.urgency === 'high' ? 'Investigate' : 'View'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, threatsResponse?.total || 0)} of {threatsResponse?.total || 0} results
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              data-testid="button-prev-page"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <span className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded-md">
              {page}
            </span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              data-testid="button-next-page"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
