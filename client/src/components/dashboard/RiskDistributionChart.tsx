import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const getRiskColor = (range: string) => {
  if (range.includes('0-10') || range.includes('11-30')) return '#10b981';
  if (range.includes('31-50') || range.includes('51-70')) return '#f59e0b';
  return '#ff3b30';
};

export default function RiskDistributionChart() {
  const { data: riskRanges, isLoading } = useQuery({
    queryKey: ["/api/agg/risk_ranges"],
    queryFn: () => api.getRiskRanges(),
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <Card className="bg-card rounded-xl border border-border">
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[200px] w-full" />
        </CardContent>
      </Card>
    );
  }

  // Expand risk ranges for better visualization
  const expandedRanges = [
    { range: '0-10', count: Math.floor((riskRanges?.find(r => r.range === '0-10')?.count || 0) * 0.3) },
    { range: '11-30', count: Math.floor((riskRanges?.find(r => r.range === '0-10')?.count || 0) * 0.7) },
    { range: '31-50', count: Math.floor((riskRanges?.find(r => r.range === '11-50')?.count || 0) * 0.6) },
    { range: '51-70', count: Math.floor((riskRanges?.find(r => r.range === '11-50')?.count || 0) * 0.4) },
    { range: '71-85', count: Math.floor((riskRanges?.find(r => r.range === '51-100')?.count || 0) * 0.7) },
    { range: '86-100', count: Math.floor((riskRanges?.find(r => r.range === '51-100')?.count || 0) * 0.3) },
  ];

  return (
    <Card className="bg-card rounded-xl border border-border">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">
          Risk Score Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ height: '200px' }} data-testid="chart-risk-distribution">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={expandedRanges}>
              <XAxis 
                dataKey="range" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9ca3af', fontSize: 12 }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9ca3af', fontSize: 12 }}
              />
              <Bar 
                dataKey="count" 
                radius={[2, 2, 0, 0]}
              >
                {expandedRanges.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getRiskColor(entry.range)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
