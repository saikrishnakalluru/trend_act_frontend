import { useState, useRef, useEffect } from 'react';
import { Upload, Shirt, Loader2, X, Sparkles } from 'lucide-react';
import { Button } from './ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Badge } from './ui/Badge';
import { api, Trend } from '@/lib/api';

const OUTFIT_ITEMS = [
  'Upper Body',
  'Lower Body',
  'Full Body',
];

export function VirtualTryOn() {
  const [userImage, setUserImage] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>(['Full Body']);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [trends, setTrends] = useState<Trend[]>([]);
  const [selectedTrend, setSelectedTrend] = useState<string>('');
  const [loadingTrends, setLoadingTrends] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleItem = (item: string) => {
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleApplyTryOn = async () => {
    if (!userImage || !selectedTrend) return;

    setLoading(true);
    try {
      const response = await api.applyVirtualTryOn(userImage, selectedItems, selectedTrend);
      setResultImage(response.result_image_url);
    } catch (error) {
      console.error('Error applying virtual try-on:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setUserImage(null);
    setSelectedItems(['Full Body']);
    setResultImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-orange-100 to-yellow-100 p-6 rounded-2xl shadow-md">
        <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-tiger-orange to-tiger-yellow bg-clip-text text-transparent">
          Virtual Try-On
        </h2>
        <p className="text-gray-700 font-medium">
          Upload your photo and try on influencer-inspired trends
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>1. Select Trend Outfit</CardTitle>
              <CardDescription>
                Choose the trend-inspired outfit to try on
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingTrends ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                  {trends.map((trend) => (
                    <div
                      key={trend.trend_id}
                      className={`cursor-pointer rounded-lg border p-3 transition-all hover:shadow-sm ${selectedTrend === trend.trend_id
                          ? 'border-primary bg-primary/5 shadow-md'
                          : ''
                        }`}
                      onClick={() => setSelectedTrend(trend.trend_id)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-semibold">{trend.trend_name}</h3>
                          <p className="text-xs text-muted-foreground">Influencer: {trend.influencer_name}</p>
                        </div>
                        <Badge variant="outline" className="text-[10px]">{trend.momentum}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2. Upload Your Photo</CardTitle>
              <CardDescription>
                Upload a clear photo of yourself
              </CardDescription>
            </CardHeader>
            <CardContent>
              {userImage ? (
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-lg border max-h-80">
                    <img
                      src={userImage}
                      alt="User upload"
                      className="h-auto w-full object-contain"
                    />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute right-2 top-2"
                      onClick={handleReset}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div
                  className="flex h-48 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors hover:border-primary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-10 w-10 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground text-center">
                    Click to upload or drag photo
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>3. Apply Try-On</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {OUTFIT_ITEMS.map((item) => (
                  <Badge
                    key={item}
                    variant={selectedItems.includes(item) ? "default" : "outline"}
                    className="cursor-pointer px-3 py-1"
                    onClick={() => toggleItem(item)}
                  >
                    {item}
                  </Badge>
                ))}
              </div>

              <Button
                onClick={handleApplyTryOn}
                disabled={!userImage || !selectedTrend || loading}
                className="w-full bg-gradient-to-r from-tiger-orange to-tiger-yellow"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Swapping Outfit...
                  </>
                ) : (
                  <>
                    <Shirt className="mr-2 h-5 w-5" />
                    Try on Outfit
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Result</CardTitle>
            <CardDescription>Your virtual try-on result</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col items-center justify-center">
            {resultImage ? (
              <div className="space-y-4 w-full">
                <div className="overflow-hidden rounded-lg border shadow-inner">
                  <img
                    src={resultImage}
                    alt="Try-on result"
                    className="h-auto w-full"
                  />
                </div>
                <Button variant="outline" className="w-full" onClick={() => setResultImage(null)}>
                  Change Settings
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center opacity-50">
                <Shirt className="h-16 w-16 text-muted-foreground mb-4" />
                <p className="text-sm font-medium">
                  Upload photo and select trend to see the magic
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
