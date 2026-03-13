import { useState } from 'react';
import { Sparkles, TrendingUp, Users, Palette } from 'lucide-react';
import { Button } from './ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Badge } from './ui/Badge';
import { api, Trend } from '@/lib/api';

export function TrendDiscovery() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTrend, setSelectedTrend] = useState<Trend | null>(null);

  const handleDiscoverTrends = async () => {
    setLoading(true);
    try {
      const response = await api.discoverTrends(5);
      setTrends(response.trends);
    } catch (error) {
      console.error('Error discovering trends:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMomentumColor = (momentum: string) => {
    switch (momentum) {
      case 'rising':
        return 'bg-gradient-to-r from-green-400 to-emerald-500 text-white';
      case 'stable':
        return 'bg-gradient-to-r from-blue-400 to-cyan-500 text-white';
      case 'declining':
        return 'bg-gradient-to-r from-orange-400 to-red-500 text-white';
      default:
        return 'bg-gradient-to-r from-gray-400 to-gray-500 text-white';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-gradient-to-r from-purple-100 to-pink-100 p-6 rounded-2xl shadow-md">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-tiger-purple to-tiger-pink bg-clip-text text-transparent">
            Trend Discovery
          </h2>
          <p className="text-gray-700 font-medium">
            Discover the latest fashion and beauty trends powered by AI
          </p>
        </div>
        <Button onClick={handleDiscoverTrends} disabled={loading} size="lg" className="bg-gradient-to-r from-tiger-purple to-tiger-pink hover:shadow-xl transition-all">
          <Sparkles className="mr-2 h-5 w-5" />
          {loading ? 'Discovering...' : 'Discover Trends'}
        </Button>
      </div>

      {trends.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {trends.map((trend) => (
            <Card
              key={trend.trend_id}
              className="cursor-pointer transition-all hover:shadow-lg"
              onClick={() => setSelectedTrend(trend)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-xl">{trend.trend_name}</CardTitle>
                  <Badge className={getMomentumColor(trend.momentum)}>
                    {trend.momentum}
                  </Badge>
                </div>
                <CardDescription className="line-clamp-2">
                  {trend.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      Virality: {trend.virality_score}/100
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {trend.platform.map((platform) => (
                      <Badge key={platform} variant="outline">
                        {platform}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Influencer: {trend.influencer_name}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedTrend && (
        <Card className="mt-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{selectedTrend.trend_name}</CardTitle>
                <CardDescription>{selectedTrend.description}</CardDescription>
              </div>
              <Button variant="outline" onClick={() => setSelectedTrend(null)}>
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
                <Palette className="h-5 w-5" />
                Style Signals
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Aesthetic</p>
                  <p className="text-base">{selectedTrend.style_details.aesthetic}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Colors</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedTrend.style_details.colors.map((color) => (
                      <Badge key={color} variant="secondary">
                        {color}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Clothing Items</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedTrend.style_details.clothing_items.map((item) => (
                      <Badge key={item} variant="outline">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
                <Users className="h-5 w-5" />
                Featured Influencer
              </h3>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="font-medium">{selectedTrend.influencer_name}</span>
                <span className="text-sm text-muted-foreground">ID: {selectedTrend.influencer_id}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
