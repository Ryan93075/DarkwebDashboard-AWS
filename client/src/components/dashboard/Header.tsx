import { Eye, Download, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

interface HeaderProps {
  lastUpdated?: string;
}

export default function Header({ lastUpdated }: HeaderProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Loading...";
    return new Date(dateString).toLocaleString();
  };

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Eye className="text-destructive text-2xl" />
              <h1 className="text-2xl font-bold text-foreground">DarkEye</h1>
            </div>
            <div className="text-sm text-muted-foreground">
              Last updated: <span data-testid="text-last-updated">{formatDate(lastUpdated)}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Quick Filters */}
            <div className="flex items-center space-x-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-32" data-testid="select-label-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Labels</SelectItem>
                  <SelectItem value="threat">Threat</SelectItem>
                  <SelectItem value="benign">Benign</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
              
              <Input 
                type="date" 
                className="w-36" 
                defaultValue="2025-01-01"
                data-testid="input-date-from"
              />
              <span className="text-muted-foreground text-sm">to</span>
              <Input 
                type="date" 
                className="w-36" 
                defaultValue="2025-01-15"
                data-testid="input-date-to"
              />
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">Risk:</span>
                <Slider
                  defaultValue={[50]}
                  max={100}
                  step={1}
                  className="w-20"
                  data-testid="slider-risk-filter"
                />
                <span className="text-xs text-muted-foreground w-8">50+</span>
              </div>
            </div>
            
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-export">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
