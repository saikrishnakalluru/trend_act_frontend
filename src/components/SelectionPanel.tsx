import React, { useState, useEffect } from 'react';
import { api, CategorySummary } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Loader2, User, Sparkles, MapPin } from 'lucide-react';

interface SelectionPanelProps {
    onSelect: (trendId: string, influencerId: string) => void;
    selectedTrendId?: string;
}

export function SelectionPanel({ onSelect, selectedTrendId }: SelectionPanelProps) {
    const [data, setData] = useState<CategorySummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [categoryList, setCategoryList] = useState<string[]>([]);
    const [categoriesLoading, setCategoriesLoading] = useState(false);
    const [influencerList, setInfluencerList] = useState<string[]>([]);
    const [influencersLoading, setInfluencersLoading] = useState(false);
    const [trendList, setTrendList] = useState<{trend_id: string, trend_name: string, occasion: string}[]>([]);
    const [trendsLoading, setTrendsLoading] = useState(false);

    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [selectedInfluencer, setSelectedInfluencer] = useState<string>('');
    const [selectedTrend, setSelectedTrend] = useState<string>(selectedTrendId || '');

    useEffect(() => {
        loadData();
        fetchCategories();
    }, []);

    const loadData = async () => {
        try {
            const resp = await api.getHierarchicalTrends();
            setData(resp.categories);
            if (resp.categories.length > 0) {
                setSelectedCategory(resp.categories[0].category);
            }
        } catch (e) {
            console.error('Failed to load hierarchical data', e);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        console.log('[SelectionPanel] Fetching categories from API');
        setCategoriesLoading(true);
        try {
            const fetchedCategories = await api.getCategories();
            console.log('[SelectionPanel] Categories received:', fetchedCategories);
            if (fetchedCategories && fetchedCategories.length > 0) {
                setCategoryList(fetchedCategories);
                console.log('[SelectionPanel] categoryList updated to:', fetchedCategories);
            }
        } catch (error) {
            console.error('[SelectionPanel] Failed to fetch categories:', error);
        } finally {
            setCategoriesLoading(false);
        }
    };

    const fetchInfluencersByCategory = async (category: string) => {
        if (!category) return;
        
        console.log('[SelectionPanel] Fetching influencers for category:', category);
        setInfluencersLoading(true);
        setInfluencerList([]);
        setTrendList([]);
        try {
            const fetchedInfluencers = await api.getCelebritiesByCategory(category);
            console.log('[SelectionPanel] Influencers received:', fetchedInfluencers);
            if (fetchedInfluencers && fetchedInfluencers.length > 0) {
                setInfluencerList(fetchedInfluencers);
                console.log('[SelectionPanel] influencerList updated to:', fetchedInfluencers);
            } else {
                setInfluencerList([]);
            }
        } catch (error) {
            console.error('[SelectionPanel] Failed to fetch influencers:', error);
            setInfluencerList([]);
        } finally {
            setInfluencersLoading(false);
        }
    };

    const fetchTrendsForCelebrity = async (celebrityName: string) => {
        if (!celebrityName) return;
        
        console.log('[SelectionPanel] Fetching trends for celebrity:', celebrityName);
        setTrendsLoading(true);
        setTrendList([]);
        try {
            const fetchedTrends = await api.getTrendsForCelebrity(celebrityName);
            console.log('[SelectionPanel] Trends received:', fetchedTrends);
            if (fetchedTrends && fetchedTrends.length > 0) {
                setTrendList(fetchedTrends);
                console.log('[SelectionPanel] trendList updated to:', fetchedTrends);
            } else {
                setTrendList([]);
            }
        } catch (error) {
            console.error('[SelectionPanel] Failed to fetch trends:', error);
            setTrendList([]);
        } finally {
            setTrendsLoading(false);
        }
    };

    const handleCategoryDropdownClick = () => {
        console.log('[SelectionPanel] Category dropdown clicked');
        if (!categoriesLoading) {
            fetchCategories();
        }
    };

    const categories = data.map(c => c.category);
    // Use categoryList from API if available, otherwise fall back to hierarchical data
    const displayCategories = categoryList.length > 0 ? categoryList : categories;
    const currentCategory = data.find(c => c.category === selectedCategory);
    const influencers = currentCategory?.influencers || [];
    // Use influencerList from API if available, otherwise fall back to hierarchical data
    const displayInfluencers = influencerList.length > 0 ? influencerList : influencers.map(i => i.name);
    const currentInfluencer = influencers.find(i => i.influencer_id === selectedInfluencer || i.name === selectedInfluencer);
    const hierarchicalTrends = currentInfluencer?.trends || [];
    // Use trendList from API if available, otherwise fall back to hierarchical data
    const displayTrends = trendList.length > 0 ? trendList : hierarchicalTrends;

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newCategory = e.target.value;
        setSelectedCategory(newCategory);
        setSelectedInfluencer('');
        setSelectedTrend('');
        // Fetch influencers for the newly selected category
        fetchInfluencersByCategory(newCategory);
    };

    const handleInfluencerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const influencerValue = e.target.value;
        setSelectedInfluencer(influencerValue);
        setSelectedTrend('');
        
        // Fetch trends for the selected influencer/celebrity
        fetchTrendsForCelebrity(influencerValue);
    };

    const handleTrendChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const trendId = e.target.value;
        setSelectedTrend(trendId);
        if (trendId && selectedInfluencer) {
            // Try to find influencer_id from hierarchical data, otherwise use name
            const influencerId = currentInfluencer?.influencer_id || selectedInfluencer;
            onSelect(trendId, influencerId);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <Card className="border-2 border-tiger-orange/10 shadow-xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-blue-50">
                <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-tiger-orange" />
                    Select Your Experience
                </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Category Dropdown */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-tiger-blue" />
                            Category ({displayCategories.length} options)
                        </label>
                        <div className="flex gap-2">
                            <select
                                value={selectedCategory}
                                onChange={handleCategoryChange}
                                className="flex-1 p-3 rounded-xl border-2 border-gray-100 bg-gray-50 focus:border-tiger-orange focus:ring-0 transition-all font-medium"
                                disabled={categoriesLoading}
                            >
                                <option value="" disabled>Select Category</option>
                                {displayCategories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                            <button
                                onClick={handleCategoryDropdownClick}
                                disabled={categoriesLoading}
                                className="px-3 py-2 rounded-xl border-2 border-gray-100 bg-gray-50 hover:bg-gray-100 disabled:opacity-50 transition-colors"
                                title="Refresh categories from database"
                            >
                                {categoriesLoading ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    '🔄'
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Influencer Dropdown */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <User className="h-4 w-4 text-tiger-blue" />
                            Influencer ({displayInfluencers.length} options)
                        </label>
                        <select
                            value={selectedInfluencer}
                            onChange={handleInfluencerChange}
                            disabled={!selectedCategory || influencersLoading}
                            className="w-full p-3 rounded-xl border-2 border-gray-100 bg-gray-50 focus:border-tiger-orange focus:ring-0 transition-all font-medium disabled:opacity-50"
                        >
                            <option value="">{influencersLoading ? 'Loading...' : 'Select Influencer'}</option>
                            {displayInfluencers.map(name => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Trend & Occasion Dropdown */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-tiger-blue" />
                            Trend & Occasion ({displayTrends.length} options)
                        </label>
                        <select
                            value={selectedTrend}
                            onChange={handleTrendChange}
                            disabled={!selectedInfluencer || trendsLoading}
                            className="w-full p-3 rounded-xl border-2 border-gray-100 bg-gray-50 focus:border-tiger-orange focus:ring-0 transition-all font-medium disabled:opacity-50"
                        >
                            <option value="">{trendsLoading ? 'Loading...' : 'Select Trend'}</option>
                            {displayTrends.map(t => (
                                <option key={t.trend_id} value={t.trend_id}>
                                    {t.trend_name} ({t.occasion})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
