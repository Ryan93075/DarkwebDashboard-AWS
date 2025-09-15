import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";

declare global {
  interface Window {
    LightweightCharts: any;
  }
}

export default function TimeSeriesChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);

  const { data: timeSeries, isLoading } = useQuery({
    queryKey: ["/api/ts"],
    queryFn: () => api.getTimeSeries(),
    refetchInterval: 60000,
  });

  useEffect(() => {
    // Load TradingView Lightweight Charts
    if (!window.LightweightCharts) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/lightweight-charts@4.1.3/dist/lightweight-charts.standalone.production.js';
      script.async = true;
      script.onload = () => {
        if (timeSeries && chartContainerRef.current) {
          initChart();
        }
      };
      document.head.appendChild(script);
    } else if (timeSeries && chartContainerRef.current) {
      initChart();
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [timeSeries]);

  const initChart = () => {
    if (!chartContainerRef.current || !window.LightweightCharts || !timeSeries) return;

    // Clear any existing chart
    if (chartRef.current) {
      chartRef.current.remove();
    }

    const chart = window.LightweightCharts.createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 300,
      layout: {
        background: { color: 'transparent' },
        textColor: '#9ca3af',
      },
      grid: {
        vertLines: { color: '#1f2937' },
        horzLines: { color: '#1f2937' },
      },
      rightPriceScale: {
        borderColor: '#1f2937',
      },
      timeScale: {
        borderColor: '#1f2937',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const areaSeries = chart.addAreaSeries({
      lineColor: '#3b82f6',
      topColor: 'rgba(59, 130, 246, 0.3)',
      bottomColor: 'rgba(59, 130, 246, 0.05)',
    });

    // Transform data for the chart
    const chartData = timeSeries.map(item => ({
      time: item.date,
      value: item.count,
    }));

    areaSeries.setData(chartData);
    chartRef.current = chart;

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);
  };

  if (isLoading) {
    return (
      <Card className="bg-card rounded-xl border border-border">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card rounded-xl border border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground">
            Threat Activity Timeline
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Button 
              size="sm" 
              className="px-3 py-1 text-sm bg-primary text-primary-foreground"
              data-testid="button-timeframe-24h"
            >
              24H
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              className="px-3 py-1 text-sm text-muted-foreground hover:text-foreground"
              data-testid="button-timeframe-7d"
            >
              7D
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              className="px-3 py-1 text-sm text-muted-foreground hover:text-foreground"
              data-testid="button-timeframe-30d"
            >
              30D
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div 
          ref={chartContainerRef} 
          style={{ height: '300px' }} 
          data-testid="chart-time-series"
        />
      </CardContent>
    </Card>
  );
}
