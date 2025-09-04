"use client"

import type React from "react"

import { useState } from "react"
import { Copy, ExternalLink, Calendar } from "lucide-react"

interface ShortenedUrl {
  shortUrl: string
  shortCode: string
  originalUrl: string
  expiresAt?: string
}

export function UrlShortener() {
  const [url, setUrl] = useState("")
  const [customAlias, setCustomAlias] = useState("")
  const [expiryHours, setExpiryHours] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<ShortenedUrl | null>(null)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setResult(null)

    try {
      const response = await fetch("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url,
          customAlias: customAlias || undefined,
          expiryHours: expiryHours ? Number.parseInt(expiryHours) : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to shorten URL")
      }

      setResult(data)
      setUrl("")
      setCustomAlias("")
      setExpiryHours("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      const button = document.activeElement as HTMLButtonElement
      if (button) {
        const originalText = button.title
        button.title = "Copied!"
        setTimeout(() => {
          button.title = originalText
        }, 2000)
      }
    } catch (err) {
      console.error("Failed to copy:", err)
      const textArea = document.createElement("textarea")
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      try {
        document.execCommand("copy")
      } catch (fallbackErr) {
        console.error("Fallback copy failed:", fallbackErr)
      }
      document.body.removeChild(textArea)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-lg p-6 border border-border">
        <h2 className="text-xl font-semibold text-card-foreground mb-4">Shorten a URL</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-card-foreground mb-2">
              Original URL *
            </label>
            <input
              id="url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/very-long-url"
              required
              className="w-full px-3 py-2 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="alias" className="block text-sm font-medium text-card-foreground mb-2">
                Custom Alias (optional)
              </label>
              <input
                id="alias"
                type="text"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                placeholder="my-custom-link"
                className="w-full px-3 py-2 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
              />
            </div>

            <div>
              <label htmlFor="expiry" className="block text-sm font-medium text-card-foreground mb-2">
                Expiry (hours, optional)
              </label>
              <input
                id="expiry"
                type="number"
                value={expiryHours}
                onChange={(e) => setExpiryHours(e.target.value)}
                placeholder="24"
                min="1"
                className="w-full px-3 py-2 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground py-2 px-4 rounded-lg font-medium hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Shortening..." : "Shorten URL"}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive text-sm">{error}</p>
          </div>
        )}
      </div>

      {result && (
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">URL Shortened Successfully!</h3>

          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-accent/10 rounded-lg">
              <div className="flex-1">
                <p className="text-sm text-muted mb-1">Short URL</p>
                <p className="font-mono text-accent font-medium break-all">{result.shortUrl}</p>
              </div>
              <button
                onClick={() => copyToClipboard(result.shortUrl)}
                className="p-2 hover:bg-accent/20 rounded-lg transition-colors"
                title="Copy to clipboard"
              >
                <Copy className="w-4 h-4 text-accent" />
              </button>
              <a
                href={result.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 hover:bg-accent/20 rounded-lg transition-colors"
                title="Open link"
              >
                <ExternalLink className="w-4 h-4 text-accent" />
              </a>
            </div>

            <div className="text-sm text-muted space-y-1">
              <p>
                <strong>Original:</strong> {result.originalUrl}
              </p>
              <p>
                <strong>Short Code:</strong> {result.shortCode}
              </p>
              {result.expiresAt && (
                <p className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <strong>Expires:</strong> {new Date(result.expiresAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
