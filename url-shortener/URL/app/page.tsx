"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { UrlShortener } from "@/components/url-shortener"
import { Analytics } from "@/components/analytics"
import { BatchShortener } from "@/components/batch-shortener"

type ActiveView = "shorten" | "batch" | "analytics"

export default function HomePage() {
  const [activeView, setActiveView] = useState<ActiveView>("shorten")

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />

      <main className="flex-1 p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <header className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">URL Shortener</h1>
            <p className="text-muted text-balance">
              Fast, reliable link management with detailed analytics and batch processing capabilities.
            </p>
          </header>

          {activeView === "shorten" && <UrlShortener />}
          {activeView === "batch" && <BatchShortener />}
          {activeView === "analytics" && <Analytics />}
        </div>
      </main>
    </div>
  )
}
