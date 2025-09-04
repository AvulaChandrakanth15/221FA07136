"use client"

import type React from "react"

import { useState } from "react"
import { BarChart3, ExternalLink, Calendar, Users, MousePointer } from "lucide-react"

interface AnalyticsData {
  shortCode: string
  originalUrl: string
  createdAt: string
  expiresAt?: string
  analytics: {
    totalClicks: number
    uniqueClicks: number
    clicksByDate: Record<string, number>
    clicksByReferrer: Record<string, number>
    recentClicks: Array<{
      timestamp: string
      referrer?: string
      userAgent?: string
    }>
  }
}

export function Analytics() {
  const [shortCode, setShortCode] = useState("")
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const fetchAnalytics = async (code: string) => {
    if (!code.trim()) return

    setIsLoading(true)
    setError("")
    setAnalyticsData(null)

    try {
      const response = await fetch(`/api/analytics/${encodeURIComponent(code)}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch analytics")
      }

      setAnalyticsData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    fetchAnalytics(shortCode)
  }

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-lg p-6 border border-border">
        <h2 className="text-xl font-semibold text-card-foreground mb-4">URL Analytics</h2>
        <p className="text-muted mb-6">Enter a short code to view detailed analytics and performance metrics.</p>

        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            type="text"
            value={shortCode}
            onChange={(e) => setShortCode(e.target.value)}
            placeholder="Enter short code (e.g., abc123)"
            className="flex-1 px-3 py-2 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Loading..." : "Get Analytics"}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive text-sm">{error}</p>
          </div>
        )}
      </div>

      {analyticsData && (
        <div className="space-y-6">
          {/* URL Info */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold text-card-foreground mb-4">URL Information</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted mb-1">Short Code</p>
                <p className="font-mono text-accent">{analyticsData.shortCode}</p>
              </div>
              <div>
                <p className="text-sm text-muted mb-1">Original URL</p>
                <div className="flex items-center gap-2">
                  <p className="text-foreground break-all flex-1">{analyticsData.originalUrl}</p>
                  <a
                    href={analyticsData.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 hover:bg-accent/20 rounded transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-accent" />
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted" />
                  <span className="text-muted">Created:</span>
                  <span className="text-foreground">{new Date(analyticsData.createdAt).toLocaleString()}</span>
                </div>
                {analyticsData.expiresAt && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted" />
                    <span className="text-muted">Expires:</span>
                    <span className="text-foreground">{new Date(analyticsData.expiresAt).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="flex items-center gap-3 mb-2">
                <MousePointer className="w-5 h-5 text-chart-1" />
                <h4 className="font-semibold text-card-foreground">Total Clicks</h4>
              </div>
              <p className="text-3xl font-bold text-chart-1">{analyticsData.analytics.totalClicks}</p>
            </div>

            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-5 h-5 text-chart-2" />
                <h4 className="font-semibold text-card-foreground">Unique Visitors</h4>
              </div>
              <p className="text-3xl font-bold text-chart-2">{analyticsData.analytics.uniqueClicks}</p>
            </div>
          </div>

          {/* Clicks by Date */}
          {Object.keys(analyticsData.analytics.clicksByDate).length > 0 && (
            <div className="bg-card rounded-lg p-6 border border-border">
              <h4 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Clicks by Date
              </h4>
              <div className="space-y-2">
                {Object.entries(analyticsData.analytics.clicksByDate)
                  .sort(([a], [b]) => b.localeCompare(a))
                  .map(([date, clicks]) => (
                    <div key={date} className="flex items-center justify-between">
                      <span className="text-foreground">{date}</span>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-2 bg-chart-3 rounded"
                          style={{
                            width: `${Math.max(
                              (clicks / Math.max(...Object.values(analyticsData.analytics.clicksByDate))) * 100,
                              10,
                            )}px`,
                          }}
                        />
                        <span className="text-muted font-mono text-sm w-8 text-right">{clicks}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Clicks by Referrer */}
          {Object.keys(analyticsData.analytics.clicksByReferrer).length > 0 && (
            <div className="bg-card rounded-lg p-6 border border-border">
              <h4 className="font-semibold text-card-foreground mb-4">Traffic Sources</h4>
              <div className="space-y-2">
                {Object.entries(analyticsData.analytics.clicksByReferrer)
                  .sort(([, a], [, b]) => b - a)
                  .map(([referrer, clicks]) => (
                    <div key={referrer} className="flex items-center justify-between">
                      <span className="text-foreground break-all flex-1 mr-4">
                        {referrer === "Direct" ? "Direct Traffic" : referrer}
                      </span>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-2 bg-chart-4 rounded"
                          style={{
                            width: `${Math.max(
                              (clicks / Math.max(...Object.values(analyticsData.analytics.clicksByReferrer))) * 100,
                              10,
                            )}px`,
                          }}
                        />
                        <span className="text-muted font-mono text-sm w-8 text-right">{clicks}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Recent Clicks */}
          {analyticsData.analytics.recentClicks.length > 0 && (
            <div className="bg-card rounded-lg p-6 border border-border">
              <h4 className="font-semibold text-card-foreground mb-4">Recent Activity</h4>
              <div className="space-y-3">
                {analyticsData.analytics.recentClicks.map((click, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-input/50 rounded-lg">
                    <div>
                      <p className="text-sm text-foreground">{new Date(click.timestamp).toLocaleString()}</p>
                      <p className="text-xs text-muted">From: {click.referrer || "Direct"}</p>
                    </div>
                    {click.userAgent && <p className="text-xs text-muted max-w-xs truncate">{click.userAgent}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
