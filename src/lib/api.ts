import axios from 'axios';

const API_BASE_URL = '/api';

export interface Trend {
  trend_id: string;
  trend_name: string;
  description: string;
  occasion: string;
  approximate_date: string;
  platform: string[];
  momentum: string;
  virality_score: number;
  style_details: {
    aesthetic: string;
    colors: string[];
    clothing_items: string[];
    hashtags: string[];
  };
  influencer_id: string;
  influencer_name: string;
  discovered_at: string;
}

export interface TrendListResponse {
  trends: Trend[];
  total: number;
}

export interface ImageSynthesisResponse {
  image_url: string;
  trend_id: string;
  influencer_name: string;
  generation_time: number;
  cached?: boolean;
}

export interface VirtualTryOnResponse {
  result_image_url: string;
  detected_items: string[];
  processing_time: number;
}

export interface TrendSummary {
  trend_id: string;
  trend_name: string;
  occasion: string;
}

export interface InfluencerSummary {
  influencer_id: string;
  name: string;
  trends: TrendSummary[];
}

export interface CategorySummary {
  category: string;
  influencers: InfluencerSummary[];
}

export interface HierarchicalTrendResponse {
  categories: CategorySummary[];
}

export interface CelebrityTrend {
  trend_name: string;
  description: string;
  virality_score: number;
  love_count: number;
  celebrities: string[];
  celebrity_social_handles: string[];
  celebrity_image_links: string[];
  celebrity_events: string[];
  influencers: string[];
  influencer_social_handles: string[];
  influencer_image_links: string[];
  influencer_events: string[];
}

export interface CelebrityFashionDiscoveryResponse {
  trends: CelebrityTrend[];
  location: string;
  discovery_date: string;
}

export const api = {
  getHierarchicalTrends: async (): Promise<HierarchicalTrendResponse> => {
    const response = await axios.get(`${API_BASE_URL}/trends/hierarchical`);
    return response.data;
  },

  discoverTrends: async (n_trends: number = 5, category?: string): Promise<TrendListResponse> => {
    const response = await axios.post(`${API_BASE_URL}/trends/discover`, {
      n_trends,
      category,
    });
    return response.data;
  },

  discoverCelebrityFashionTrends: async (
    n_trends: number = 10, 
    location: string = "Global"
  ): Promise<CelebrityFashionDiscoveryResponse> => {
    const response = await axios.post(`${API_BASE_URL}/trends/discover-celebrity-fashion`, {
      n_trends,
      location,
    });
    return response.data;
  },

  getTrend: async (trendId: string): Promise<Trend> => {
    const response = await axios.get(`${API_BASE_URL}/trends/${trendId}`);
    return response.data;
  },

  checkImage: async (trendId: string): Promise<ImageSynthesisResponse> => {
    const response = await axios.get(`${API_BASE_URL}/synthesis/check/${trendId}`);
    return response.data;
  },

  generateImage: async (
    trendId: string,
    force: boolean = false,
    influencerName?: string,
    stylePreferences?: Record<string, any>
  ): Promise<ImageSynthesisResponse> => {
    const response = await axios.post(`${API_BASE_URL}/synthesis/generate`, {
      trend_id: trendId,
      influencer_name: influencerName,
      style_preferences: stylePreferences,
      force: force,
    });
    return response.data;
  },

  applyVirtualTryOn: async (
    userImage: string,
    outfitItems: string[],
    trendId?: string
  ): Promise<VirtualTryOnResponse> => {
    const response = await axios.post(`${API_BASE_URL}/tryon/apply`, {
      user_image: userImage,
      outfit_items: outfitItems,
      trend_id: trendId,
    });
    return response.data;
  },

  getCategories: async (): Promise<string[]> => {
    const response = await axios.get(`${API_BASE_URL}/trends/categories`);
    return response.data;
  },

  getCelebritiesByCategory: async (category: string): Promise<string[]> => {
    const response = await axios.get(`${API_BASE_URL}/trends/categories/${encodeURIComponent(category)}/celebrities`);
    return response.data;
  },

  getTrendsForCelebrity: async (celebrityName: string): Promise<{trend_id: string, trend_name: string, occasion: string}[]> => {
    const response = await axios.get(`${API_BASE_URL}/trends/celebrities/${encodeURIComponent(celebrityName)}/trends`);
    return response.data;
  },

  refreshCategoriesCache: async (): Promise<void> => {
    await axios.post(`${API_BASE_URL}/trends/categories/refresh`);
  },
};
