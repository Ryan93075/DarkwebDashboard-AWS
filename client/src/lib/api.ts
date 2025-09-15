import type { 
  SummaryResponse, 
  ThreatsResponse, 
  TopSitesResponse, 
  RiskRangesResponse, 
  LabelsResponse, 
  TimeSeriesResponse, 
  CredentialsResponse 
} from "@shared/schema";

const API_BASE = "/api";

export const api = {
  getSummary: async (): Promise<SummaryResponse> => {
    const response = await fetch(`${API_BASE}/summary`);
    if (!response.ok) throw new Error("Failed to fetch summary");
    return response.json();
  },

  getThreats: async (params: { limit?: number; page?: number; sort?: string } = {}): Promise<ThreatsResponse> => {
    const searchParams = new URLSearchParams();
    if (params.limit) searchParams.set("limit", params.limit.toString());
    if (params.page) searchParams.set("page", params.page.toString());
    if (params.sort) searchParams.set("sort", params.sort);

    const response = await fetch(`${API_BASE}/threats?${searchParams}`);
    if (!response.ok) throw new Error("Failed to fetch threats");
    return response.json();
  },

  getTopSites: async (limit = 20): Promise<TopSitesResponse> => {
    const response = await fetch(`${API_BASE}/sites/top?limit=${limit}`);
    if (!response.ok) throw new Error("Failed to fetch top sites");
    return response.json();
  },

  getRiskRanges: async (): Promise<RiskRangesResponse> => {
    const response = await fetch(`${API_BASE}/agg/risk_ranges`);
    if (!response.ok) throw new Error("Failed to fetch risk ranges");
    return response.json();
  },

  getLabels: async (): Promise<LabelsResponse> => {
    const response = await fetch(`${API_BASE}/agg/labels`);
    if (!response.ok) throw new Error("Failed to fetch labels");
    return response.json();
  },

  getTimeSeries: async (params: { from?: string; to?: string; interval?: string } = {}): Promise<TimeSeriesResponse> => {
    const searchParams = new URLSearchParams();
    if (params.from) searchParams.set("from", params.from);
    if (params.to) searchParams.set("to", params.to);
    if (params.interval) searchParams.set("interval", params.interval);

    const response = await fetch(`${API_BASE}/ts?${searchParams}`);
    if (!response.ok) throw new Error("Failed to fetch time series");
    return response.json();
  },

  searchCredentials: async (params: { search?: string; limit?: number; page?: number } = {}): Promise<CredentialsResponse> => {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set("search", params.search);
    if (params.limit) searchParams.set("limit", params.limit.toString());
    if (params.page) searchParams.set("page", params.page.toString());

    const response = await fetch(`${API_BASE}/credentials?${searchParams}`);
    if (!response.ok) throw new Error("Failed to search credentials");
    return response.json();
  }
};
