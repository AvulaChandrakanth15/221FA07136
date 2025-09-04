interface LogEntry {
  level: "info" | "warn" | "error"
  message: string
  metadata?: Record<string, any>
  timestamp: string
  requestId?: string
}

class CustomLogger {
  private logs: LogEntry[] = []
  private maxLogs = 1000 // Keep last 1000 logs in memory

  private generateRequestId(): string {
    return Math.random().toString(36).substring(2, 15)
  }

  private addLog(level: LogEntry["level"], message: string, metadata?: Record<string, any>) {
    const logEntry: LogEntry = {
      level,
      message,
      metadata,
      timestamp: new Date().toISOString(),
      requestId: this.generateRequestId(),
    }

    // Add to in-memory storage
    this.logs.push(logEntry)

    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
    }

    // Console output for development
    const logMessage = `[${logEntry.timestamp}] ${level.toUpperCase()}: ${message}`
    const logData = metadata ? { ...metadata, requestId: logEntry.requestId } : { requestId: logEntry.requestId }

    switch (level) {
      case "info":
        console.log(logMessage, logData)
        break
      case "warn":
        console.warn(logMessage, logData)
        break
      case "error":
        console.error(logMessage, logData)
        break
    }
  }

  info(message: string, metadata?: Record<string, any>) {
    this.addLog("info", message, metadata)
  }

  warn(message: string, metadata?: Record<string, any>) {
    this.addLog("warn", message, metadata)
  }

  error(message: string, metadata?: Record<string, any>) {
    this.addLog("error", message, metadata)
  }

  // Get recent logs for debugging/monitoring
  getRecentLogs(count = 50): LogEntry[] {
    return this.logs.slice(-count)
  }

  // Get logs by level
  getLogsByLevel(level: LogEntry["level"], count = 50): LogEntry[] {
    return this.logs.filter((log) => log.level === level).slice(-count)
  }

  // Clear logs (useful for testing)
  clearLogs() {
    this.logs = []
  }
}

export const customLogger = new CustomLogger()
