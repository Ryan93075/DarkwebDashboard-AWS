import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, EyeOff, Copy } from "lucide-react";
import { useState, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function CredentialsPanel() {
  const [search, setSearch] = useState("");
  const [visibleCredentials, setVisibleCredentials] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const { data: credentials, isLoading } = useQuery({
    queryKey: ["/api/credentials", { search, limit: 50 }],
    queryFn: () => api.searchCredentials({ search, limit: 50 }),
    refetchInterval: 60000,
    enabled: true,
  });

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  const maskCredential = (credential: string) => {
    if (credential.includes('@')) {
      const [username, domain] = credential.split('@');
      return `${username.charAt(0)}***@${domain}`;
    }
    return `${credential.substring(0, 1)}***${credential.length > 3 ? credential.substring(credential.length - 1) : ''}`;
  };

  const toggleCredentialVisibility = (credential: string) => {
    const newVisible = new Set(visibleCredentials);
    if (newVisible.has(credential)) {
      newVisible.delete(credential);
    } else {
      newVisible.add(credential);
    }
    setVisibleCredentials(newVisible);
  };

  const copyCredential = async (credential: string) => {
    try {
      await navigator.clipboard.writeText(credential);
      toast({
        title: "Copied",
        description: "Credential copied to clipboard",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to copy credential",
        variant: "destructive",
      });
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-destructive';
    if (score >= 60) return 'text-yellow-500';
    return 'text-yellow-400';
  };

  const getActionBadgeClass = (action: string) => {
    if (action.includes('critical') || action.includes('immediate')) return 'threat-critical';
    if (action.includes('alert') || action.includes('notify')) return 'threat-high';
    return 'threat-medium';
  };

  // Debounced search
  const debouncedSearch = useMemo(() => {
    const timer = setTimeout(() => {
      // Search is already handled by the query key change
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  if (isLoading) {
    return (
      <Card className="bg-card rounded-xl border border-border">
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card rounded-xl border border-border">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground mb-4">
          Leaked Credentials
        </CardTitle>
        
        {/* Search Box */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="text"
            placeholder="Search credentials..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-credentials"
          />
        </div>
        
        {/* Filter Options */}
        <div className="flex items-center space-x-2 mb-4">
          <Select defaultValue="all">
            <SelectTrigger className="flex-1" data-testid="select-risk-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Risk Levels</SelectItem>
              <SelectItem value="critical">Critical (80+)</SelectItem>
              <SelectItem value="high">High (60-79)</SelectItem>
              <SelectItem value="medium">Medium (30-59)</SelectItem>
              <SelectItem value="low">Low (0-29)</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            variant="secondary" 
            size="sm"
            onClick={() => setVisibleCredentials(new Set())}
            data-testid="button-hide-all-credentials"
          >
            <EyeOff className="mr-1 h-4 w-4" />
            Hide All
          </Button>
        </div>
      </CardHeader>
      
      {/* Credentials List */}
      <CardContent className="p-6 space-y-4 max-h-96 overflow-y-auto">
        {credentials?.map((cred, index) => (
          <div 
            key={`${cred.onionurl}-${cred.credential}-${index}`}
            className="border border-border rounded-lg p-4 hover:bg-muted/20 transition-colors"
            data-testid={`credential-item-${index}`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <p className="text-sm font-medium text-primary cursor-pointer hover:text-primary/80">
                  {cred.onionurl}
                </p>
                <div className="flex items-center mt-1">
                  <span className="credential-masked text-xs">
                    {visibleCredentials.has(cred.credential) ? cred.credential : maskCredential(cred.credential)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-2 h-6 w-6 p-0"
                    onClick={() => toggleCredentialVisibility(cred.credential)}
                    data-testid={`button-toggle-visibility-${index}`}
                  >
                    {visibleCredentials.has(cred.credential) ? (
                      <EyeOff className="h-3 w-3" />
                    ) : (
                      <Eye className="h-3 w-3" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-1 h-6 w-6 p-0"
                    onClick={() => copyCredential(cred.credential)}
                    data-testid={`button-copy-credential-${index}`}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <span className={`text-xs font-medium ${getRiskColor(cred.risk_score)}`}>
                Risk: {cred.risk_score}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{formatTimeAgo(cred.timestamp)}</span>
              <Badge className={`threat-badge ${getActionBadgeClass('monitor')}`}>
                monitor
              </Badge>
            </div>
          </div>
        ))}
        
        {credentials?.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No credentials found</p>
            {search && (
              <p className="text-sm text-muted-foreground mt-1">
                Try adjusting your search terms
              </p>
            )}
          </div>
        )}
      </CardContent>
      
      {/* Credentials Pagination */}
      <div className="p-6 border-t border-border">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {credentials?.length || 0} credentials
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-primary hover:text-primary/80"
            data-testid="button-load-more-credentials"
          >
            Load More
          </Button>
        </div>
      </div>
    </Card>
  );
}
