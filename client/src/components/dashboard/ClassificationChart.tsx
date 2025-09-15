import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = {
  'Threat': '#ff3b30',
  'Benign': '#10b981',
  'Medium': '#f59e0b',
  'Unknown': '#6b7280'
};

export default function ClassificationChart() {
  const { data: labels, isLoading } = useQuery({
    queryKey: ["/api/agg/labels"],
    queryFn: () => api.getLabels(),
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <Card className="bg-card rounded-xl border border-border">
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[200px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const total = labels?.reduce((sum, item) => sum + item.value, 0) || 0;

  return (
    <Card className="bg-card rounded-xl border border-border">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">
          Threat Classification
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ height: '200px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={labels}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {labels?.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[entry.name as keyof typeof COLORS] || '#6b7280'} 
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 space-y-2" data-testid="chart-classification-legend">
          {labels?.map((item) => (
            <div key={item.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: COLORS[item.name as keyof typeof COLORS] || '#6b7280' }}
                />
                <span>{item.name}</span>
              </div>
              <span className="font-medium">
                {item.value} ({total > 0 ? ((item.value / total) * 100).toFixed(1) : 0}%)
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
