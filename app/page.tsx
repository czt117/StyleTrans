"use client"

import type React from "react"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Upload,
  ImageIcon,
  X,
  Palette,
  Sparkles,
  Wand2,
  Loader2,
  AlertCircle,
  CheckCircle,
  Key,
  ShoppingCart,
  Eye,
  EyeOff,
  Download,
  RotateCcw,
  ArrowRight,
  Copy,
} from "lucide-react"

const STYLE_PRESETS = [
  {
    id: "oil-painting",
    name: "Oil Painting",
    description: "Classic oil painting with rich textures and brushstrokes",
    prompt:
      "Transform this image into a classical oil painting with rich textures, visible brushstrokes, and warm color palette",
    thumbnail: "/ai-styles/oil-painting.png",
  },
  {
    id: "watercolor",
    name: "Watercolor",
    description: "Soft watercolor with flowing colors and transparency",
    prompt:
      "Convert this image to a watercolor painting with soft flowing colors, transparency effects, and organic paint bleeds",
    thumbnail: "/watercolor-painting-style-example.jpg",
  },
  {
    id: "cartoon",
    name: "Cartoon",
    description: "Vibrant cartoon style with bold outlines",
    prompt: "Transform this image into a vibrant cartoon style with bold outlines, flat colors, and simplified forms",
    thumbnail: "/cartoon-animation-style-example.jpg",
  },
  {
    id: "sketch",
    name: "Pencil Sketch",
    description: "Detailed pencil sketch with shading",
    prompt: "Convert this image to a detailed pencil sketch with realistic shading, cross-hatching, and fine line work",
    thumbnail: "/pencil-sketch-drawing-style-example.jpg",
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    description: "Futuristic cyberpunk with neon colors",
    prompt:
      "Transform this image into cyberpunk style with neon colors, futuristic elements, and high contrast lighting",
    thumbnail: "/cyberpunk-neon-futuristic-style-example.jpg",
  },
  {
    id: "vintage-poster",
    name: "Vintage Poster",
    description: "Retro poster style with bold typography",
    prompt:
      "Convert this image to a vintage poster style with retro colors, bold graphics, and classic design elements",
    thumbnail: "/vintage-retro-poster-style-example.jpg",
  },
  {
    id: "ink-wash",
    name: "Ink Wash",
    description: "Traditional Chinese ink wash painting",
    prompt:
      "Transform this image into traditional Chinese ink wash painting style with flowing black ink and minimalist composition",
    thumbnail: "/chinese-ink-wash-painting-style-example.jpg",
  },
  {
    id: "pixel-art",
    name: "Pixel Art",
    description: "Retro 8-bit pixel art style",
    prompt:
      "Convert this image to pixel art style with 8-bit aesthetics, limited color palette, and blocky pixel details",
    thumbnail: "/8bit-pixel-art-retro-game-style-example.jpg",
  },
]

interface ApiKeyInfo {
  valid: boolean
  remaining: number
  total: number
  name: string
}

export default function HomePage() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [uploadedFileName, setUploadedFileName] = useState<string>("")
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null)
  const [customPrompt, setCustomPrompt] = useState("")
  const [isCustomStyle, setIsCustomStyle] = useState(false)
  const [apiKey, setApiKey] = useState("")
  const [apiKeyInfo, setApiKeyInfo] = useState<ApiKeyInfo | null>(null)
  const [isValidatingKey, setIsValidatingKey] = useState(false)
  const [keyValidationError, setKeyValidationError] = useState<string | null>(null)
  const [showApiKey, setShowApiKey] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [generationError, setGenerationError] = useState<string | null>(null)
  const [estimatedTime, setEstimatedTime] = useState<number | null>(null)

  useEffect(() => {
    const savedApiKey = localStorage.getItem("ai-converter-api-key")
    if (savedApiKey) {
      setApiKey(savedApiKey)
      validateApiKey(savedApiKey)
    }
  }, [])

  const validateApiKey = async (key: string) => {
    if (!key.trim()) {
      setApiKeyInfo(null)
      setKeyValidationError(null)
      return
    }

    setIsValidatingKey(true)
    setKeyValidationError(null)

    try {
      const response = await fetch("/api/validate-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ apiKey: key }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to validate API key")
      }

      setApiKeyInfo(data)
      localStorage.setItem("ai-converter-api-key", key)
    } catch (error) {
      setKeyValidationError(error instanceof Error ? error.message : "Failed to validate API key")
      setApiKeyInfo(null)
      localStorage.removeItem("ai-converter-api-key")
    } finally {
      setIsValidatingKey(false)
    }
  }

  const handleApiKeyChange = (value: string) => {
    setApiKey(value)
    const timeoutId = setTimeout(() => {
      validateApiKey(value)
    }, 500)

    return () => clearTimeout(timeoutId)
  }

  const clearApiKey = () => {
    setApiKey("")
    setApiKeyInfo(null)
    setKeyValidationError(null)
    localStorage.removeItem("ai-converter-api-key")
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileUpload(files[0])
    }
  }, [])

  const handleFileUpload = (file: File) => {
    if (file.type.startsWith("image/")) {
      setUploadedFileName(file.name)
      const reader = new FileReader()
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const removeImage = () => {
    setUploadedImage(null)
    setUploadedFileName("")
    setGeneratedImage(null)
  }

  const handleStyleSelect = (styleId: string) => {
    setSelectedStyle(styleId)
    setIsCustomStyle(false)
    setCustomPrompt("")
  }

  const handleCustomStyleToggle = () => {
    setIsCustomStyle(true)
    setSelectedStyle(null)
  }

  const getSelectedStylePrompt = () => {
    if (isCustomStyle) return customPrompt
    const style = STYLE_PRESETS.find((s) => s.id === selectedStyle)
    return style?.prompt || ""
  }

  const handleGenerate = async () => {
    if (!uploadedImage || (!selectedStyle && !customPrompt) || !apiKey || !apiKeyInfo?.valid) {
      setGenerationError("Please ensure you have uploaded an image, selected a style, and entered a valid API key.")
      return
    }

    if (apiKeyInfo.remaining <= 0) {
      setGenerationError("Your API key has no remaining usage. Please purchase a new key.")
      return
    }

    setIsGenerating(true)
    setGenerationError(null)
    setGeneratedImage(null)
    setGenerationProgress(0)
    setEstimatedTime(25)

    try {
      const progressInterval = setInterval(() => {
        setGenerationProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + Math.random() * 15
        })
        setEstimatedTime((prev) => (prev && prev > 1 ? prev - 1 : 1))
      }, 1000)

      const prompt = getSelectedStylePrompt()

      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: uploadedImage,
          prompt,
          apiKey,
        }),
      })

      const data = await response.json()

      clearInterval(progressInterval)
      setGenerationProgress(100)
      setEstimatedTime(0)

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate image")
      }

      setGeneratedImage(data.generatedImage)
      if (apiKeyInfo) {
        setApiKeyInfo({
          ...apiKeyInfo,
          remaining: Math.max(0, apiKeyInfo.remaining - 1),
        })
      }
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : "An unexpected error occurred")
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadImage = async () => {
    if (!generatedImage) return

    try {
      const response = await fetch(generatedImage)
      const blob = await response.blob()

      const styleName = isCustomStyle
        ? "custom-style"
        : STYLE_PRESETS.find((s) => s.id === selectedStyle)
            ?.name.toLowerCase()
            .replace(/\s+/g, "-") || "styled"

      const originalName = uploadedFileName.replace(/\.[^/.]+$/, "") || "image"
      const fileName = `${originalName}-${styleName}.jpg`

      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error("Download failed:", error)
    }
  }

  const resetGeneration = () => {
    setGeneratedImage(null)
    setGenerationError(null)
    setGenerationProgress(0)
  }

  const copyImageToClipboard = async () => {
    if (!generatedImage) return

    try {
      const response = await fetch(generatedImage)
      const blob = await response.blob()
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
    } catch (error) {
      console.error("Copy failed:", error)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-heading text-3xl font-black text-foreground">AI Style Converter</h1>
              <p className="text-muted-foreground mt-1">Transform your images with JiMeng AI artistic styles</p>
            </div>
            <div className="flex items-center gap-4">
              {apiKeyInfo && (
                <div className="flex items-center gap-2 text-sm">
                  <Key className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">Credits:</span>
                  <Badge variant={apiKeyInfo.remaining > 5 ? "default" : "destructive"}>
                    {apiKeyInfo.remaining}/{apiKeyInfo.total}
                  </Badge>
                </div>
              )}
              <ImageIcon className="h-8 w-8 text-primary" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Upload Section */}
          <Card className="border-2 border-dashed border-border bg-card">
            <CardContent className="p-8">
              <div className="text-center space-y-4">
                <h2 className="font-heading text-2xl font-bold text-card-foreground">Upload Your Image</h2>
                <p className="text-muted-foreground">Drag and drop an image or click to browse</p>

                {!uploadedImage ? (
                  <div
                    className={`relative border-2 border-dashed rounded-lg p-12 transition-colors ${
                      isDragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="flex flex-col items-center space-y-4">
                      <Upload className="h-12 w-12 text-muted-foreground" />
                      <div className="space-y-2">
                        <p className="text-lg font-medium text-card-foreground">Drop your image here</p>
                        <p className="text-sm text-muted-foreground">Supports JPG, PNG, WEBP up to 5MB</p>
                      </div>
                      <Button className="mt-4">Browse Files</Button>
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="relative rounded-lg overflow-hidden border border-border">
                      <img
                        src={uploadedImage || "/placeholder.svg"}
                        alt="Uploaded image"
                        className="w-full max-w-md mx-auto h-auto"
                      />
                      <Button variant="destructive" size="sm" className="absolute top-2 right-2" onClick={removeImage}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      {uploadedFileName && <span className="font-medium">{uploadedFileName}</span>} uploaded
                      successfully! Ready for style conversion.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {uploadedImage && (
            <Card className="bg-card">
              <CardContent className="p-8">
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <div className="flex items-center justify-center gap-2">
                      <Palette className="h-6 w-6 text-primary" />
                      <h2 className="font-heading text-2xl font-bold text-card-foreground">Choose Your Style</h2>
                    </div>
                    <p className="text-muted-foreground">Select a preset style or create your own custom prompt</p>
                  </div>

                  {/* Preset Styles Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {STYLE_PRESETS.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => handleStyleSelect(style.id)}
                        className={`group relative p-4 rounded-lg border-2 transition-all hover:scale-105 ${
                          selectedStyle === style.id
                            ? "border-primary bg-primary/5 shadow-lg"
                            : "border-border hover:border-primary/50 bg-card"
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="relative overflow-hidden rounded-md">
                            <img
                              src={style.thumbnail || "/placeholder.svg"}
                              alt={`${style.name} style example`}
                              className="w-full h-24 object-cover"
                            />
                            {selectedStyle === style.id && (
                              <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                                  <div className="w-2 h-2 rounded-full bg-primary-foreground"></div>
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="text-left">
                            <h3 className="font-semibold text-sm text-card-foreground">{style.name}</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">{style.description}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Custom Style Option */}
                  <div className="border-t border-border pt-6">
                    <button
                      onClick={handleCustomStyleToggle}
                      className={`w-full p-4 rounded-lg border-2 transition-all ${
                        isCustomStyle ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 bg-card"
                      }`}
                    >
                      <div className="flex items-center justify-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        <span className="font-semibold text-card-foreground">Custom Style</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Describe your own unique style</p>
                    </button>

                    {isCustomStyle && (
                      <div className="mt-4 space-y-3">
                        <Label htmlFor="custom-prompt" className="text-sm font-medium text-card-foreground">
                          Describe your desired style
                        </Label>
                        <Textarea
                          id="custom-prompt"
                          placeholder="e.g., Transform this image into a dreamy impressionist painting with soft pastels and ethereal lighting..."
                          value={customPrompt}
                          onChange={(e) => setCustomPrompt(e.target.value)}
                          className="min-h-[100px] resize-none"
                        />
                        <p className="text-xs text-muted-foreground">
                          Be specific about colors, textures, and artistic techniques for best results.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {uploadedImage && (selectedStyle || (isCustomStyle && customPrompt)) && (
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-primary" />
                  JiMeng AI API Key Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">
                        Enter your JiMeng AI API key to generate styled images. Each generation uses 1 credit.
                      </p>
                      <Button variant="link" className="h-auto p-0 text-primary" asChild>
                        <a href="#" className="flex items-center gap-1">
                          <ShoppingCart className="h-3 w-3" />
                          Purchase JiMeng AI Keys
                        </a>
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="api-key" className="text-sm font-medium text-card-foreground">
                      JiMeng AI API Key
                    </Label>
                    <div className="relative">
                      <Input
                        id="api-key"
                        type={showApiKey ? "text" : "password"}
                        placeholder="jimeng-..."
                        value={apiKey}
                        onChange={(e) => handleApiKeyChange(e.target.value)}
                        className="font-mono pr-20"
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowApiKey(!showApiKey)}
                          className="h-8 w-8 p-0"
                        >
                          {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        {apiKey && (
                          <Button type="button" variant="ghost" size="sm" onClick={clearApiKey} className="h-8 w-8 p-0">
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>

                    {isValidatingKey && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Validating JiMeng AI key...
                      </div>
                    )}

                    {keyValidationError && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{keyValidationError}</AlertDescription>
                      </Alert>
                    )}

                    {apiKeyInfo && (
                      <div className="p-4 rounded-lg bg-muted/50 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium text-card-foreground">Valid JiMeng AI Key</span>
                          </div>
                          <Badge variant="outline">{apiKeyInfo.name}</Badge>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Credits Remaining</span>
                            <span className="font-medium text-card-foreground">
                              {apiKeyInfo.remaining} / {apiKeyInfo.total}
                            </span>
                          </div>
                          <Progress value={(apiKeyInfo.remaining / apiKeyInfo.total) * 100} className="h-2" />
                          {apiKeyInfo.remaining <= 5 && apiKeyInfo.remaining > 0 && (
                            <p className="text-xs text-amber-600">Low credits remaining. Consider purchasing more.</p>
                          )}
                          {apiKeyInfo.remaining === 0 && (
                            <p className="text-xs text-destructive">
                              No credits remaining. Please purchase a new JiMeng AI key.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Progress Indicator */}
          {uploadedImage && (
            <div className="flex items-center justify-center">
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-primary"></div>
                  <span>Image Uploaded</span>
                </div>
                <div className="w-8 h-px bg-border"></div>
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-3 h-3 rounded-full ${selectedStyle || isCustomStyle ? "bg-primary" : "bg-border"}`}
                  ></div>
                  <span>Select Style</span>
                </div>
                <div className="w-8 h-px bg-border"></div>
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-3 h-3 rounded-full ${generatedImage ? "bg-primary" : isGenerating ? "bg-accent animate-pulse" : "bg-border"}`}
                  ></div>
                  <span>Generate</span>
                </div>
              </div>
            </div>
          )}

          {uploadedImage && (selectedStyle || (isCustomStyle && customPrompt)) && apiKeyInfo?.valid && (
            <Card className="bg-card">
              <CardContent className="p-6 text-center space-y-4">
                {!isGenerating && !generatedImage && !generationError && (
                  <>
                    <div className="space-y-2">
                      <h3 className="font-heading text-lg font-bold text-card-foreground">Ready to Generate</h3>
                      <p className="text-muted-foreground">
                        Click the button below to transform your image with JiMeng AI
                        {apiKeyInfo.remaining > 0 && (
                          <span className="block text-xs mt-1">
                            This will use 1 credit ({apiKeyInfo.remaining - 1} remaining after)
                          </span>
                        )}
                      </p>
                    </div>
                    <Button onClick={handleGenerate} size="lg" className="px-8" disabled={apiKeyInfo.remaining <= 0}>
                      <Wand2 className="h-5 w-5 mr-2" />
                      Generate with JiMeng AI
                    </Button>
                  </>
                )}

                {isGenerating && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      <h3 className="font-heading text-lg font-bold text-card-foreground">Generating Your Image</h3>
                    </div>
                    <p className="text-muted-foreground">
                      JiMeng AI is working its magic... Estimated time: {estimatedTime} seconds
                    </p>
                    <div className="space-y-2">
                      <Progress value={generationProgress} className="w-full max-w-md mx-auto" />
                      <p className="text-xs text-muted-foreground">{Math.round(generationProgress)}% complete</p>
                    </div>
                  </div>
                )}

                {generationError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{generationError}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          )}

          {generatedImage && (
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-primary" />
                  Your Styled Image
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="text-center">
                      <h4 className="font-semibold text-card-foreground mb-2">Original</h4>
                      <div className="relative rounded-lg overflow-hidden border border-border">
                        <img src={uploadedImage || "/placeholder.svg"} alt="Original image" className="w-full h-auto" />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center md:hidden">
                    <ArrowRight className="h-6 w-6 text-muted-foreground rotate-90 md:rotate-0" />
                  </div>

                  <div className="space-y-3">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <h4 className="font-semibold text-card-foreground">Styled Result</h4>
                        <Badge variant="secondary">
                          {isCustomStyle ? "Custom Style" : STYLE_PRESETS.find((s) => s.id === selectedStyle)?.name}
                        </Badge>
                      </div>
                      <div className="relative rounded-lg overflow-hidden border border-border">
                        <img
                          src={generatedImage || "/placeholder.svg"}
                          alt="Generated styled image"
                          className="w-full h-auto"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button onClick={downloadImage} className="flex-1 sm:flex-none">
                    <Download className="h-4 w-4 mr-2" />
                    Download Image
                  </Button>
                  <Button
                    variant="outline"
                    onClick={copyImageToClipboard}
                    className="flex-1 sm:flex-none bg-transparent"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy to Clipboard
                  </Button>
                  <Button variant="outline" onClick={resetGeneration} className="flex-1 sm:flex-none bg-transparent">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Try Another Style
                  </Button>
                </div>

                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Love your result? Share it with others or generate more images with different styles.
                  </p>
                  <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                    <span>
                      File: {uploadedFileName.replace(/\.[^/.]+$/, "")}-
                      {isCustomStyle
                        ? "custom-style"
                        : STYLE_PRESETS.find((s) => s.id === selectedStyle)
                            ?.name.toLowerCase()
                            .replace(/\s+/g, "-")}
                      .jpg
                    </span>
                    <span>•</span>
                    <span>High Quality JPG</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
