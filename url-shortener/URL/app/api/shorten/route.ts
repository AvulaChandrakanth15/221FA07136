import { type NextRequest, NextResponse } from "next/server"
import { customLogger } from "@/lib/logger"
import { urlStorage } from "@/lib/storage"

export async function POST(request: NextRequest) {
  const startTime = Date.now()

  try {
    const body = await request.json()
    const { url, customAlias, expiryHours } = body

    customLogger.info("URL shortening request received", {
      originalUrl: url,
      customAlias,
      expiryHours,
      timestamp: new Date().toISOString(),
    })

    // Validation
    if (!url || !urlStorage.isValidUrl(url)) {
      customLogger.warn("Invalid URL provided", { url })
      return NextResponse.json({ error: "Invalid URL provided" }, { status: 400 })
    }

    // Generate or use custom short code
    let shortCode = customAlias || urlStorage.generateShortCode()

    // Check if custom alias already exists
    if (customAlias && urlStorage.hasUrl(shortCode)) {
      customLogger.warn("Custom alias already exists", { customAlias })
      return NextResponse.json({ error: "Custom alias already exists" }, { status: 409 })
    }

    // Ensure unique short code
    while (urlStorage.hasUrl(shortCode) && !customAlias) {
      shortCode = urlStorage.generateShortCode()
    }

    // Calculate expiry
    const expiresAt = expiryHours ? new Date(Date.now() + expiryHours * 60 * 60 * 1000) : undefined

    // Store URL
    urlStorage.setUrl(shortCode, {
      originalUrl: url,
      shortCode,
      createdAt: new Date(),
      expiresAt,
      clickCount: 0,
    })

    const responseTime = Date.now() - startTime
    customLogger.info("URL shortened successfully", {
      shortCode,
      originalUrl: url,
      responseTime: `${responseTime}ms`,
    })

    return NextResponse.json({
      shortUrl: `${request.nextUrl.origin}/${shortCode}`,
      shortCode,
      originalUrl: url,
      expiresAt: expiresAt?.toISOString(),
    })
  } catch (error) {
    const responseTime = Date.now() - startTime
    customLogger.error("Error shortening URL", {
      error: error instanceof Error ? error.message : "Unknown error",
      responseTime: `${responseTime}ms`,
    })

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
