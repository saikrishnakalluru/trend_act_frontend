import { useState, useEffect } from 'react';
import { Wand2, Download, Loader2 } from 'lucide-react';
import { Button } from './ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Badge } from './ui/Badge';
import { api, Trend } from '@/lib/api';

export function ImageSynthesis() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [selectedTrend, setSelectedTrend] = useState<string>('');
  const [selectedInfluencer, setSelectedInfluencer] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingTrends, setLoadingTrends] = useState(false);

  useEffect(() => {
    loadTrends();
  }, []);

  const loadTrends = async () => {
    setLoadingTrends(true);
    try {
      const response = await api.discoverTrends(5);
      setTrends(response.trends);
    } catch (error) {
      console.error('Error loading trends:', error);
    } finally {
      setLoadingTrends(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!selectedTrend) return;

    setLoading(true);
    try {
      const response = await api.generateImage(
        selectedTrend,
        false, // force
        selectedInfluencer || undefined
      );
      setGeneratedImage(response.image_url);
    } catch (error) {
      console.error('Error generating image:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectedTrendData = trends.find((t) => t.trend_id === selectedTrend);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-100 to-teal-100 p-6 rounded-2xl shadow-md">
        <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-tiger-blue to-tiger-teal bg-clip-text text-transparent">
          Image Synthesis
        </h2>
        <p className="text-gray-700 font-medium">
          Generate influencer-style images based on discovered trends
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Select Trend</CardTitle>
            <CardDescription>Choose a trend to generate an image for</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingTrends ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  {trends.map((trend) => (
                    <div
                      key={trend.trend_id}
                      className={`cursor-pointer rounded-lg border p-4 transition-all hover:shadow-md ${selectedTrend === trend.trend_id
                        ? 'border-primary bg-primary/5'
                        : ''
                        }`}
                      onClick={() => {
                        setSelectedTrend(trend.trend_id);
                        setSelectedInfluencer('');
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{trend.trend_name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {trend.description}
                          </p>
                        </div>
                        <Badge>{trend.virality_score}</Badge>
                      </div>
                    </div>
                  ))}
                </div>

                {selectedTrendData && (
                  <div className="space-y-3 rounded-lg border p-4">
                    <h4 className="font-semibold">Featured Influencer</h4>
                    <div
                      className={`cursor-pointer rounded-md border p-2 transition-all hover:bg-accent border-primary bg-primary/5`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{selectedTrendData.influencer_name}</span>
                        <Badge variant="outline" className="text-xs">
                          {selectedTrendData.influencer_id}
                        </Badge>
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleGenerateImage}
                  disabled={!selectedTrend || loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-5 w-5" />
                      Generate Image
                    </>
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Generated Image</CardTitle>
            <CardDescription>AI-generated influencer style image</CardDescription>
          </CardHeader>
          <CardContent>
            {generatedImage ? (
              <div className="space-y-4">
                <div className="overflow-hidden rounded-lg border">
                  <img
                    src={generatedImage}
                    alt="Generated influencer"
                    className="h-auto w-full"
                  />
                </div>
                <Button variant="outline" className="w-full">
                  <Download className="mr-2 h-4 w-4" />
                  Download Image
                </Button>
              </div>
            ) : (
              <div className="flex h-96 items-center justify-center rounded-lg border border-dashed">
                <div className="text-center">
                  <Wand2 className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    Select a trend and click generate to create an image
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
