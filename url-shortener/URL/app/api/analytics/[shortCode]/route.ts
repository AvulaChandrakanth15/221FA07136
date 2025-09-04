import { type NextRequest, NextResponse } from "next/server"
import { customLogger } from "@/lib/logger"
import { urlStorage } from "@/lib/storage"

export async function GET(request: NextRequest, { params }: { params: { shortCode: string } }) {
  const startTime = Date.now()

  try {
    const { shortCode } = params

    customLogger.info("Analytics request received", {
      shortCode,
      timestamp: new Date().toISOString(),
    })

    const urlData = urlStorage.getUrl(shortCode)
    if (!urlData) {
      customLogger.warn("Analytics requested for non-existent short code", { shortCode })
      return NextResponse.json({ error: "Short URL not found" }, { status: 404 })
    }

    const clickData = urlStorage.getAnalytics(shortCode)

    // Calculate analytics
    const totalClicks = clickData.length
    const uniqueClicks = new Set(clickData.map((c) => c.ip)).size

    // Group clicks by date
    const clicksByDate = clickData.reduce(
      (acc, click) => {
        const date = click.timestamp.toISOString().split("T")[0]
        acc[date] = (acc[date] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    // Group clicks by referrer
    const clicksByReferrer = clickData.reduce(
      (acc, click) => {
        const referrer = click.referrer || "Direct"
        acc[referrer] = (acc[referrer] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const responseTime = Date.now() - startTime
    customLogger.info("Analytics retrieved successfully", {
      shortCode,
      totalClicks,
      responseTime: `${responseTime}ms`,
    })

    return NextResponse.json({
      shortCode,
      originalUrl: urlData.originalUrl,
      createdAt: urlData.createdAt.toISOString(),
      expiresAt: urlData.expiresAt?.toISOString(),
      analytics: {
        totalClicks,
        uniqueClicks,
        clicksByDate,
        clicksByReferrer,
        recentClicks: clickData.slice(-10).map((c) => ({
          timestamp: c.timestamp.toISOString(),
          referrer: c.referrer,
          userAgent: c.userAgent,
        })),
      },
    })
  } catch (error) {
    const responseTime = Date.now() - startTime
    customLogger.error("Error retrieving analytics", {
      shortCode: params.shortCode,
      error: error instanceof Error ? error.message : "Unknown error",
      responseTime: `${responseTime}ms`,
    })

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
