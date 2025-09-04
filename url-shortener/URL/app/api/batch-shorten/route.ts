import { type NextRequest, NextResponse } from "next/server"
import { customLogger } from "@/lib/logger"
import { urlStorage } from "@/lib/storage"

export async function POST(request: NextRequest) {
  const startTime = Date.now()

  try {
    const body = await request.json()
    const { urls } = body

    customLogger.info("Batch URL shortening request received", {
      urlCount: urls?.length || 0,
      timestamp: new Date().toISOString(),
    })

    if (!Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json({ error: "URLs array is required" }, { status: 400 })
    }

    if (urls.length > 100) {
      return NextResponse.json({ error: "Maximum 100 URLs allowed per batch" }, { status: 400 })
    }

    const results = await Promise.all(
      urls.map(async (urlData: { url: string; customAlias?: string; expiryHours?: number }) => {
        try {
          const { url, customAlias, expiryHours } = urlData

          if (!urlStorage.isValidUrl(url)) {
            return {
              originalUrl: url,
              error: "Invalid URL",
            }
          }

          let shortCode = customAlias || urlStorage.generateShortCode()

          if (customAlias && urlStorage.hasUrl(shortCode)) {
            return {
              originalUrl: url,
              error: "Custom alias already exists",
            }
          }

          while (urlStorage.hasUrl(shortCode) && !customAlias) {
            shortCode = urlStorage.generateShortCode()
          }

          const expiresAt = expiryHours ? new Date(Date.now() + expiryHours * 60 * 60 * 1000) : undefined

          urlStorage.setUrl(shortCode, {
            originalUrl: url,
            shortCode,
            createdAt: new Date(),
            expiresAt,
            clickCount: 0,
          })

          return {
            shortUrl: `${request.nextUrl.origin}/${shortCode}`,
            shortCode,
            originalUrl: url,
            expiresAt: expiresAt?.toISOString(),
          }
        } catch (error) {
          return {
            originalUrl: urlData.url,
            error: "Processing failed",
          }
        }
      }),
    )

    const responseTime = Date.now() - startTime
    const successCount = results.filter((r) => !r.error).length

    customLogger.info("Batch URL shortening completed", {
      totalUrls: urls.length,
      successCount,
      failureCount: urls.length - successCount,
      responseTime: `${responseTime}ms`,
    })

    return NextResponse.json({
      results,
      summary: {
        total: urls.length,
        successful: successCount,
        failed: urls.length - successCount,
      },
    })
  } catch (error) {
    const responseTime = Date.now() - startTime
    customLogger.error("Error in batch URL shortening", {
      error: error instanceof Error ? error.message : "Unknown error",
      responseTime: `${responseTime}ms`,
    })

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
