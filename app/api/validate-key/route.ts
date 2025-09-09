import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { apiKey } = await request.json()

    if (!apiKey) {
      return NextResponse.json({ error: "API key is required" }, { status: 400 })
    }

    // Simulate API key validation and usage check
    // In real implementation, this would check against NewAPI service
    const mockKeyData = {
      "sk-test-123": { valid: true, remaining: 25, total: 50, name: "Starter Pack" },
      "sk-test-456": { valid: true, remaining: 8, total: 100, name: "Pro Pack" },
      "sk-test-789": { valid: true, remaining: 0, total: 25, name: "Basic Pack" },
      "sk-invalid": { valid: false, remaining: 0, total: 0, name: "Invalid" },
    }

    const keyInfo = mockKeyData[apiKey as keyof typeof mockKeyData]

    if (!keyInfo || !keyInfo.valid) {
      return NextResponse.json({ error: "Invalid API key" }, { status: 401 })
    }

    if (keyInfo.remaining <= 0) {
      return NextResponse.json({ error: "API key has no remaining usage" }, { status: 403 })
    }

    return NextResponse.json({
      valid: true,
      remaining: keyInfo.remaining,
      total: keyInfo.total,
      name: keyInfo.name,
    })
  } catch (error) {
    console.error("Error validating API key:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
