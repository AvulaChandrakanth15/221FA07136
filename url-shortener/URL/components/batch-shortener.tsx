"use client"

import type React from "react"

import { useState } from "react"
import { Upload, X, Copy, ExternalLink } from "lucide-react"

interface BatchUrl {
  url: string
  customAlias?: string
  expiryHours?: number
}

interface BatchResult {
  shortUrl?: string
  shortCode?: string
  originalUrl: string
  expiresAt?: string
  error?: string
}

export function BatchShortener() {
  const [urls, setUrls] = useState<BatchUrl[]>([{ url: "" }])
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<BatchResult[]>([])
  const [error, setError] = useState("")

  const addUrl = () => {
    setUrls([...urls, { url: "" }])
  }

  const removeUrl = (index: number) => {
    if (urls.length > 1) {
      setUrls(urls.filter((_, i) => i !== index))
    }
  }

  const updateUrl = (index: number, field: keyof BatchUrl, value: string) => {
    const newUrls = [...urls]
    if (field === "expiryHours") {
      newUrls[index][field] = value ? Number.parseInt(value) : undefined
    } else {
      newUrls[index][field] = value || undefined
    }
    setUrls(newUrls)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setResults([])

    const validUrls = urls.filter((u) => u.url.trim())

    if (validUrls.length === 0) {
      setError("Please enter at least one URL")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/batch-shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ urls: validUrls }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to process batch")
      }

      setResults(data.results)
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
        <h2 className="text-xl font-semibold text-card-foreground mb-4">Batch URL Shortening</h2>
        <p className="text-muted mb-6">
          Shorten up to 100 URLs at once. Each URL can have its own custom alias and expiry time.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {urls.map((urlData, index) => (
            <div key={index} className="p-4 bg-input/50 rounded-lg border border-border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-card-foreground">URL {index + 1}</h4>
                {urls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeUrl(index)}
                    className="p-1 hover:bg-destructive/20 rounded text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <input
                  type="url"
                  value={urlData.url}
                  onChange={(e) => updateUrl(index, "url", e.target.value)}
                  placeholder="https://example.com/long-url"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={urlData.customAlias || ""}
                    onChange={(e) => updateUrl(index, "customAlias", e.target.value)}
                    placeholder="Custom alias (optional)"
                    className="px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                  />
                  <input
                    type="number"
                    value={urlData.expiryHours || ""}
                    onChange={(e) => updateUrl(index, "expiryHours", e.target.value)}
                    placeholder="Expiry hours (optional)"
                    min="1"
                    className="px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                  />
                </div>
              </div>
            </div>
          ))}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={addUrl}
              className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Add Another URL
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-primary text-primary-foreground py-2 px-4 rounded-lg font-medium hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? "Processing..." : "Shorten All URLs"}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive text-sm">{error}</p>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Batch Results</h3>

          <div className="space-y-3">
            {results.map((result, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  result.error ? "bg-destructive/10 border-destructive/20" : "bg-accent/10 border-accent/20"
                }`}
              >
                {result.error ? (
                  <div>
                    <p className="font-medium text-destructive mb-1">Failed</p>
                    <p className="text-sm text-muted break-all">{result.originalUrl}</p>
                    <p className="text-sm text-destructive mt-1">{result.error}</p>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-accent">Success</p>
                      <div className="flex gap-1">
                        <button
                          onClick={() => copyToClipboard(result.shortUrl!)}
                          className="p-1 hover:bg-accent/20 rounded transition-colors"
                          title="Copy to clipboard"
                        >
                          <Copy className="w-4 h-4 text-accent" />
                        </button>
                        <a
                          href={result.shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 hover:bg-accent/20 rounded transition-colors"
                          title="Open link"
                        >
                          <ExternalLink className="w-4 h-4 text-accent" />
                        </a>
                      </div>
                    </div>
                    <p className="text-sm font-mono text-accent break-all mb-1">{result.shortUrl}</p>
                    <p className="text-sm text-muted break-all">{result.originalUrl}</p>
                    {result.expiresAt && (
                      <p className="text-xs text-muted mt-1">Expires: {new Date(result.expiresAt).toLocaleString()}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
