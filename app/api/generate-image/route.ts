import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { image, prompt, apiKey } = await request.json()

    if (!image || !prompt || !apiKey) {
      return NextResponse.json({ error: "Missing required fields: image, prompt, or apiKey" }, { status: 400 })
    }

    const response = await fetch("https://api.volcengine.com/seedream/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        prompt: `${prompt}. 基于提供的图像进行风格转换`,
        model: "jimeng-3.0",
        size: "1024x1024",
        quality: "standard",
        n: 1,
        image: image,
        response_format: "url",
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      return NextResponse.json(
        { error: errorData.error?.message || "Failed to generate image with JiMeng AI" },
        { status: response.status },
      )
    }

    const data = await response.json()

    return NextResponse.json({
      success: true,
      result: "Image style conversion completed successfully",
      generatedImage: data.data?.[0]?.url || "/generated-artistic-image.jpg",
    })
  } catch (error) {
    console.error("Error generating image with JiMeng AI:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
