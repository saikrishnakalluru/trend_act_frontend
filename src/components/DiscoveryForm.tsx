import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Sparkles, Loader2, ListOrdered, Tag, Star, Users } from 'lucide-react';

interface DiscoveryFormProps {
    onDiscoveryComplete: () => void;
}

export function DiscoveryForm({ onDiscoveryComplete }: DiscoveryFormProps) {
    const [loading, setLoading] = useState(false);
    const [category, setCategory] = useState('Fashion');
    const [count, setCount] = useState(5);
    const [discoveryType, setDiscoveryType] = useState<'influencer' | 'celebrity'>('influencer');
    const [location, setLocation] = useState('Global');
    const [categories, setCategories] = useState<string[]>(['Fashion', 'Beauty', 'Lifestyle']);
    const [categoriesLoading, setCategoriesLoading] = useState(true);

    // Fetch categories on component mount
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const fetchedCategories = await api.getCategories();
                if (fetchedCategories && fetchedCategories.length > 0) {
                    setCategories(fetchedCategories);
                    setCategory(fetchedCategories[0]);
                }
            } catch (error) {
                console.error('Failed to fetch categories:', error);
            } finally {
                setCategoriesLoading(false);
            }
        };
        fetchCategories();
    }, []);

    const handleDiscover = async () => {
        setLoading(true);
        try {
            if (discoveryType === 'celebrity') {
                await api.discoverCelebrityFashionTrends(count, location);
            } else {
                await api.discoverTrends(count, category);
            }
            onDiscoveryComplete();
        } catch (e) {
            console.error('Discovery failed', e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="border-2 border-tiger-blue/10 shadow-lg bg-gradient-to-br from-white to-blue-50/30">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-tiger-blue">
                    <Sparkles className="h-5 w-5" />
                    Trend Discovery
                </CardTitle>
                <CardDescription>
                    Trigger AI agents to find the latest viral trends
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Discovery Type Toggle */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">
                        Discovery Type
                    </label>
                    <div className="flex gap-2">
                        <Button
                            onClick={() => setDiscoveryType('influencer')}
                            variant={discoveryType === 'influencer' ? 'default' : 'outline'}
                            className={`flex-1 ${discoveryType === 'influencer' ? 'bg-tiger-blue' : 'bg-white'}`}
                        >
                            <Users className="mr-2 h-4 w-4" />
                            Influencer Trends
                        </Button>
                        <Button
                            onClick={() => setDiscoveryType('celebrity')}
                            variant={discoveryType === 'celebrity' ? 'default' : 'outline'}
                            className={`flex-1 ${discoveryType === 'celebrity' ? 'bg-tiger-orange' : 'bg-white'}`}
                        >
                            <Star className="mr-2 h-4 w-4" />
                            Celebrity Fashion
                        </Button>
                    </div>
                </div>

                {/* Conditional Inputs */}
                {discoveryType === 'influencer' ? (
                    <div className="flex gap-4">
                        <div className="flex-1 space-y-1">
                            <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                                <Tag className="h-3 w-3" />
                                Category
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full p-2 rounded-lg border border-gray-200 bg-white font-medium focus:border-tiger-blue focus:ring-0"
                                disabled={categoriesLoading}
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="w-24 space-y-1">
                            <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                                <ListOrdered className="h-3 w-3" />
                                Count
                            </label>
                            <input
                                type="number"
                                min="1"
                                max="10"
                                value={count}
                                onChange={(e) => setCount(parseInt(e.target.value))}
                                className="w-full p-2 rounded-lg border border-gray-200 bg-white font-medium focus:border-tiger-blue focus:ring-0"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="flex gap-4">
                        <div className="flex-1 space-y-1">
                            <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                                <Tag className="h-3 w-3" />
                                Location
                            </label>
                            <select
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="w-full p-2 rounded-lg border border-gray-200 bg-white font-medium focus:border-tiger-orange focus:ring-0"
                            >
                                <option value="Global">Global</option>
                                <option value="North America">North America</option>
                                <option value="Europe">Europe</option>
                                <option value="Asia">Asia</option>
                            </select>
                        </div>
                        <div className="w-24 space-y-1">
                            <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                                <ListOrdered className="h-3 w-3" />
                                Count
                            </label>
                            <input
                                type="number"
                                min="1"
                                max="50"
                                value={count}
                                onChange={(e) => setCount(parseInt(e.target.value))}
                                className="w-full p-2 rounded-lg border border-gray-200 bg-white font-medium focus:border-tiger-orange focus:ring-0"
                            />
                        </div>
                    </div>
                )}

                <Button
                    onClick={handleDiscover}
                    disabled={loading}
                    className={`w-full font-bold ${
                        discoveryType === 'celebrity' 
                            ? 'bg-tiger-orange hover:bg-tiger-orange/90' 
                            : 'bg-tiger-blue hover:bg-tiger-blue/90'
                    }`}
                >
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {discoveryType === 'celebrity' ? 'Researching Celebrities...' : 'Deep Researching...'}
                        </>
                    ) : (
                        <>
                            <Sparkles className="mr-2 h-4 w-4" />
                            {discoveryType === 'celebrity' ? 'Discover Celebrity Trends' : 'Discover New Trends'}
                        </>
                    )}
                </Button>
            </CardContent>
        </Card>
    );
}
