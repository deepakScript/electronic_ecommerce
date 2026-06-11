import type { Request, Response } from 'express'
import os from 'os'
import process from 'process'

export type HealthStatus = 'healthy' | 'degraded'

export interface HealthResponse {
  status: HealthStatus
  timestamp: string
  uptime: number
  system: {
    platform: string
    loadAverage: number[]
    freeMemory: number
    totalMemory: number
  }
  memoryUsage: NodeJS.MemoryUsage
  responseTimeMs: number
  checks: {
    server: 'ok'
    database?: 'ok' | 'error'
    kafka?: 'ok' | 'error'
  }
}

/**
 * Optional dependency checks (replace with real ones)
 */
async function checkDatabase(): Promise<'ok' | 'error'> {
  try {
    // Example:
    // await db.query('SELECT 1')
    return 'ok'
  } catch {
    return 'error'
  }
}

async function checkKafka(): Promise<'ok' | 'error'> {
  try {
    // Example:
    // await producer.describeCluster()
    return 'ok'
  } catch {
    return 'error'
  }
}

function getSystemInfo() {
  return {
    platform: os.platform(),
    loadAverage: os.loadavg(),
    freeMemory: os.freemem(),
    totalMemory: os.totalmem(),
  }
}

function getMemoryUsage() {
  return process.memoryUsage()
}

/**
 * MAIN HEALTH HANDLER (import this in app.ts)
 */
export async function healthHandler(req: Request, res: Response) {
  const start = Date.now()

  let status: HealthStatus = 'healthy'

  const [database, kafka] = await Promise.all([
    checkDatabase(),
    checkKafka(),
  ])

  if (database === 'error' || kafka === 'error') {
    status = 'degraded'
  }

  const response: HealthResponse = {
    status,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    system: getSystemInfo(),
    memoryUsage: getMemoryUsage(),
    responseTimeMs: Date.now() - start,
    checks: {
      server: 'ok',
      database,
      kafka,
    },
  }

  return res.status(status === 'healthy' ? 200 : 503).json(response)
}