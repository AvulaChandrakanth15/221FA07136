import { type NextRequest, NextResponse } from "next/server"
import { customLogger } from "@/lib/logger"
import { urlStorage } from "@/lib/storage"

export async function GET(request: NextRequest, { params }: { params: { shortCode: string } }) {
  const startTime = Date.now()

  try {
    const { shortCode } = params

    customLogger.info("URL redirect request received", {
      shortCode,
      timestamp: new Date().toISOString(),
    })

    const urlData = urlStorage.getUrl(shortCode)
    if (!urlData) {
      customLogger.warn("Redirect attempted for non-existent short code", { shortCode })
      return NextResponse.json({ error: "Short URL not found" }, { status: 404 })
    }

    // Check if URL has expired
    if (urlData.expiresAt && urlData.expiresAt < new Date()) {
      customLogger.warn("Redirect attempted for expired URL", {
        shortCode,
        expiresAt: urlData.expiresAt.toISOString(),
      })
      return NextResponse.json({ error: "Short URL has expired" }, { status: 410 })
    }

    // Record analytics
    const clickData = {
      timestamp: new Date(),
      referrer: request.headers.get("referer") || undefined,
      userAgent: request.headers.get("user-agent") || undefined,
      ip: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
    }

    urlStorage.addClick(shortCode, clickData)
    urlStorage.updateClickCount(shortCode)

    const responseTime = Date.now() - startTime
    customLogger.info("URL redirect successful", {
      shortCode,
      originalUrl: urlData.originalUrl,
      clickCount: urlData.clickCount,
      responseTime: `${responseTime}ms`,
    })

    return NextResponse.redirect(urlData.originalUrl, 302)
  } catch (error) {
    const responseTime = Date.now() - startTime
    customLogger.error("Error during URL redirect", {
      shortCode: params.shortCode,
      error: error instanceof Error ? error.message : "Unknown error",
      responseTime: `${responseTime}ms`,
    })

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
