import React, { useState } from 'react';
import { api } from '../lib/api';
import { SelectionPanel } from './SelectionPanel';
import { DiscoveryForm } from './DiscoveryForm';
import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Wand2, Shirt, Upload, Loader2, Download, ArrowRight, RefreshCw, X, Sparkles } from 'lucide-react';

export function Home() {
    // Selection State
    const [selectedTrendId, setSelectedTrendId] = useState<string>('');

    // Generation State
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);

    // Try-On State
    const [userImage, setUserImage] = useState<string | null>(null);
    const [isTryingOn, setIsTryingOn] = useState(false);
    const [tryOnResult, setTryOnResult] = useState<string | null>(null);

    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleSelect = async (trendId: string, _influencerId: string) => {
        setSelectedTrendId(trendId);
        setTryOnResult(null);

        // Auto-check for existing image
        try {
            const resp = await api.checkImage(trendId);
            setGeneratedImage(resp.image_url);
        } catch (e) {
            // Not in cache, that's fine
            setGeneratedImage(null);
        }
    };

    const handleGenerate = async (force: boolean = false) => {
        if (!selectedTrendId) return;
        setIsGenerating(true);
        try {
            const resp = await api.generateImage(selectedTrendId, force);
            setGeneratedImage(resp.image_url);
        } catch (e) {
            console.error('Generation failed', e);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setUserImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleTryOn = async () => {
        if (!userImage || !selectedTrendId) return;
        setIsTryingOn(true);
        try {
            const resp = await api.applyVirtualTryOn(userImage, ['Full Body'], selectedTrendId);
            setTryOnResult(resp.result_image_url);
        } catch (e) {
            console.error('Try-on failed', e);
        } finally {
            setIsTryingOn(false);
        }
    };

    const resetAll = () => {
        setSelectedTrendId('');
        setGeneratedImage(null);
        setUserImage(null);
        setTryOnResult(null);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="text-center space-y-2">
                <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                    Create Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-tiger-orange to-tiger-blue">Trend Experience</span>
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    From viral discovery to personal styling. Follow the steps below to see the future of fashion.
                </p>
            </div>

            {/* Step 1: Selection & Discovery */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3">
                    <SelectionPanel onSelect={handleSelect} selectedTrendId={selectedTrendId} />
                </div>
                <div className="lg:col-span-1">
                    <DiscoveryForm onDiscoveryComplete={() => window.location.reload()} />
                </div>
            </div>

            {/* Step 2: Generation */}
            {selectedTrendId && (
                <Card className="border-2 border-tiger-blue/10 shadow-2xl overflow-hidden transition-all">
                    <div className="grid md:grid-cols-2 gap-0">
                        <div className={`p-8 flex flex-col justify-center space-y-6 ${generatedImage ? 'bg-tiger-blue/5' : 'bg-white'}`}>
                            <div className="space-y-4">
                                <span className="inline-block px-3 py-1 rounded-full bg-tiger-blue/10 text-tiger-blue text-xs font-bold tracking-widest uppercase">
                                    Step 2: Visualize
                                </span>
                                <h3 className="text-3xl font-bold text-gray-900">Generate Trend Imagery</h3>
                                <p className="text-gray-600">
                                    We'll use Imagen 3 to create a high-fidelity visual of this trend for the selected influencer.
                                </p>
                            </div>

                            {!generatedImage ? (
                                <Button
                                    size="lg"
                                    onClick={() => handleGenerate(false)}
                                    disabled={isGenerating}
                                    className="w-full bg-gradient-to-r from-tiger-blue to-tiger-teal shadow-xl hover:shadow-tiger-blue/20 transition-all h-16 text-lg font-bold"
                                >
                                    {isGenerating ? (
                                        <>
                                            <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                                            Synthesizing...
                                        </>
                                    ) : (
                                        <>
                                            <Wand2 className="mr-2 h-6 w-6" />
                                            Generate Influencer Image
                                        </>
                                    )}
                                </Button>
                            ) : (
                                <div className="space-y-4 animate-in slide-in-from-left duration-500">
                                    <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex items-center gap-3">
                                        <div className="bg-green-500 rounded-full p-1 text-white">
                                            <ArrowRight className="h-4 w-4" />
                                        </div>
                                        <p className="text-green-800 font-medium text-sm">Image generated successfully!</p>
                                    </div>
                                    <Button variant="outline" onClick={() => handleGenerate(true)} className="w-full border-2 border-tiger-blue/20 text-tiger-blue hover:bg-tiger-blue/5">
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        Regenerate Version
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div className="bg-gray-100 min-h-[400px] flex items-center justify-center relative overflow-hidden group">
                            {generatedImage ? (
                                <img
                                    src={generatedImage}
                                    alt="Generated Trend"
                                    className="w-full h-full object-cover animate-in zoom-in-95 duration-700"
                                />
                            ) : (
                                <div className="text-center p-12 opacity-40">
                                    <div className="bg-white rounded-2xl p-6 shadow-inner inline-block mb-4">
                                        <Wand2 className="h-16 w-16 text-tiger-blue" />
                                    </div>
                                    <p className="text-sm font-medium">Visualization will appear here</p>
                                </div>
                            )}
                            {generatedImage && (
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Button variant="secondary" className="bg-white/90 backdrop-blur-sm">
                                        <Download className="h-5 w-5 mr-2" />
                                        Download
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            )}

            {/* Step 3: Virtual Try-On */}
            {generatedImage && (
                <div className="grid md:grid-cols-2 gap-8 animate-in slide-in-from-bottom duration-700">
                    {/* User Image Upload */}
                    <Card className="border-2 border-tiger-orange/10 shadow-xl overflow-hidden flex flex-col">
                        <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
                            <span className="text-[10px] font-bold text-tiger-orange uppercase tracking-widest">Step 3: Try It On</span>
                            <CardTitle className="text-2xl flex items-center gap-2">
                                <Shirt className="h-6 w-6 text-tiger-orange" />
                                Personal Virtual Fitting
                            </CardTitle>
                            <CardDescription>
                                Upload your photo to try on the generated trend outfit
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 flex-1 flex flex-col space-y-6">
                            <div
                                className={`relative flex-1 min-h-[300px] rounded-2xl border-4 border-dashed transition-all flex flex-col items-center justify-center p-4 cursor-pointer overflow-hidden ${userImage ? 'border-tiger-orange bg-orange-50/20' : 'border-gray-200 hover:border-tiger-orange/50 bg-gray-50'
                                    }`}
                                onClick={() => !userImage && fileInputRef.current?.click()}
                            >
                                {userImage ? (
                                    <>
                                        <img src={userImage} alt="User Upload" className="w-full h-full object-contain" />
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setUserImage(null); }}
                                            className="absolute top-4 right-4 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 shadow-lg"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </>
                                ) : (
                                    <div className="text-center space-y-4">
                                        <div className="p-6 bg-white rounded-full shadow-md inline-block">
                                            <Upload className="h-10 w-10 text-tiger-orange" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-700">Click or Drag Image</p>
                                            <p className="text-xs text-gray-500">Full body photo works best</p>
                                        </div>
                                    </div>
                                )}
                                <input ref={fileInputRef} type="file" onChange={handleImageUpload} className="hidden" accept="image/*" />
                            </div>

                            <Button
                                onClick={handleTryOn}
                                disabled={!userImage || isTryingOn}
                                className="w-full h-16 bg-tiger-orange hover:bg-tiger-orange/90 text-lg font-extrabold shadow-xl"
                            >
                                {isTryingOn ? (
                                    <>
                                        <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                                        AI Wardrobe Swap...
                                    </>
                                ) : (
                                    <>
                                        <Shirt className="mr-2 h-6 w-6" />
                                        Apply Virtual Try-On
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Result Card */}
                    <Card className="border-2 border-tiger-blue/10 shadow-2xl overflow-hidden flex flex-col bg-gradient-to-br from-white to-orange-50/10">
                        <CardHeader>
                            <CardTitle className="text-2xl flex items-center gap-2">
                                <Sparkles className="h-6 w-6 text-tiger-blue" />
                                The Reveal
                            </CardTitle>
                            <CardDescription>
                                See yourself in the influencer-inspired trend
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 flex-1 flex flex-col items-center justify-center">
                            {tryOnResult ? (
                                <div className="w-full space-y-6 animate-in zoom-in-95 duration-700">
                                    <div className="rounded-2xl border-8 border-white shadow-2xl overflow-hidden">
                                        <img src={tryOnResult} alt="Try On Result" className="w-full" />
                                    </div>
                                    <div className="flex gap-4">
                                        <Button className="flex-1 bg-tiger-blue">
                                            <Download className="h-4 w-4 mr-2" />
                                            Save Result
                                        </Button>
                                        <Button variant="outline" className="flex-1" onClick={() => setTryOnResult(null)}>
                                            Adjust Fitting
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center p-12 opacity-30">
                                    <div className="bg-gray-100 rounded-full p-8 inline-block mb-4">
                                        <Shirt className="h-16 w-16 text-gray-400" />
                                    </div>
                                    <p className="text-sm font-medium">Upload photo to see the magic</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Footer / Reset */}
            <div className="pt-12 pb-24 text-center">
                <Button variant="ghost" className="text-gray-400 hover:text-red-500" onClick={resetAll}>
                    Reset Entire Workflow
                </Button>
            </div>
        </div>
    );
}
