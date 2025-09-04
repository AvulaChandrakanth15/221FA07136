interface UrlData {
  originalUrl: string
  shortCode: string
  createdAt: Date
  expiresAt?: Date
  clickCount: number
}

interface ClickData {
  timestamp: Date
  referrer?: string
  userAgent?: string
  ip?: string
}

class UrlStorage {
  private urlDatabase = new Map<string, UrlData>()
  private analytics = new Map<string, ClickData[]>()

  // URL management
  setUrl(shortCode: string, data: UrlData) {
    this.urlDatabase.set(shortCode, data)
    if (!this.analytics.has(shortCode)) {
      this.analytics.set(shortCode, [])
    }
  }

  getUrl(shortCode: string): UrlData | undefined {
    return this.urlDatabase.get(shortCode)
  }

  hasUrl(shortCode: string): boolean {
    return this.urlDatabase.has(shortCode)
  }

  updateClickCount(shortCode: string) {
    const urlData = this.urlDatabase.get(shortCode)
    if (urlData) {
      urlData.clickCount++
      this.urlDatabase.set(shortCode, urlData)
    }
  }

  // Analytics management
  addClick(shortCode: string, clickData: ClickData) {
    const existing = this.analytics.get(shortCode) || []
    existing.push(clickData)
    this.analytics.set(shortCode, existing)
  }

  getAnalytics(shortCode: string): ClickData[] {
    return this.analytics.get(shortCode) || []
  }

  // Utility functions
  generateShortCode(): string {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    let result = ""
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  isValidUrl(url: string): boolean {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }
}

// Singleton instance
export const urlStorage = new UrlStorage()
