import { useEffect, useState } from "react"
import {
  migrateCase,
  migrateReport,
  renameStaffAccount,
} from "../modules/authentication/access"
import { migrateStoredData } from "../utils/demoTime"

export const MAX_LOG_ENTRIES = 300
export const MAX_REPORT_VERSIONS = 10
export const MAX_PREVIOUS_SUBMISSIONS = 5

export function capLogs<T>(logs: T[]): T[] {
  return logs.length > MAX_LOG_ENTRIES ? logs.slice(0, MAX_LOG_ENTRIES) : logs
}

export const STORAGE_KEYS = {
  session: "scamgraph-demo-session",
  account: "scamgraph-demo-account",
  accounts: "scamgraph-demo-accounts",
  reports: "scamgraph-demo-reports",
  cases: "scamgraph-demo-cases",
  logs: "scamgraph-demo-logs",
  screen: "scamgraph-demo-screen",
  selectedReport: "scamgraph-demo-selected-report",
  selectedCase: "scamgraph-demo-selected-case",
  selectedCluster: "scamgraph-demo-selected-cluster",
  clusters: "scamgraph-demo-clusters",
} as const

export function useStoredState<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    const initialValue =
      typeof initial === "function" ? (initial as () => T)() : initial
    try {
      const stored = localStorage.getItem(key)
      const parsed = stored ? JSON.parse(stored) : initialValue
      if (parsed === null || typeof parsed !== typeof initialValue)
        return initialValue
      if (Array.isArray(initialValue)) {
        if (!Array.isArray(parsed)) return initialValue
        if (
          key.endsWith("reports") &&
          !parsed.every(
            (r) =>
              r &&
              typeof r.id === "string" &&
              typeof r.title === "string" &&
              typeof r.amount === "number" &&
              Number.isFinite(r.amount),
          )
        )
          return initialValue
        if (
          key.endsWith("cases") &&
          !parsed.every(
            (c) =>
              c &&
              typeof c.id === "string" &&
              Array.isArray(c.reportIds) &&
              Array.isArray(c.history),
          )
        )
          return initialValue
        if (
          key.endsWith("logs") &&
          !parsed.every(
            (l) =>
              l && typeof l.action === "string" && typeof l.target === "string",
          )
        )
          return initialValue
      }
      if (key.endsWith("wizard-step") && ![1, 2, 3, 4].includes(parsed))
        return initialValue
      const migrated = migrateStoredData(key, parsed)
      if (stored && JSON.stringify(migrated) !== JSON.stringify(parsed)) {
        try {
          if (!localStorage.getItem(`${key}:migration-backup-v1`))
            localStorage.setItem(`${key}:migration-backup-v1`, stored)
        } catch {
          /* Keep loaded data even if backup storage is unavailable. */
        }
      }
      if (key === STORAGE_KEYS.reports && Array.isArray(migrated))
        return migrated.map(migrateReport) as T
      if (key === STORAGE_KEYS.cases && Array.isArray(migrated))
        return migrated.map(migrateCase) as T
      if (key === STORAGE_KEYS.accounts && Array.isArray(migrated))
        return migrated.map(renameStaffAccount) as T
      if (key === STORAGE_KEYS.logs && Array.isArray(migrated))
        return capLogs(migrated) as T
      return migrated as T
    } catch {
      return initialValue
    }
  })
  useEffect(() => {
    try {
      const payload =
        key === STORAGE_KEYS.logs && Array.isArray(value) ? capLogs(value) : value
      localStorage.setItem(key, JSON.stringify(payload))
    } catch {
      console.warn("Không thể lưu trạng thái demo trên trình duyệt này.")
    }
  }, [key, value])
  return [value, setValue] as const
}

/** Write multiple localStorage entries atomically, rolling back all keys if any write fails. */
export function commitStoredEntries(entries: [string, unknown][]) {
  const backups = entries.map(
    ([key]) => [key, localStorage.getItem(key)] as const,
  )
  try {
    for (const [key, value] of entries) {
      const payload =
        key === STORAGE_KEYS.logs && Array.isArray(value) ? capLogs(value) : value
      localStorage.setItem(key, JSON.stringify(payload))
    }
  } catch (e) {
    for (const [key, value] of backups) {
      try {
        if (value === null) localStorage.removeItem(key)
        else localStorage.setItem(key, value)
      } catch {
        /* Preserve memory if storage remains unavailable. */
      }
    }
    throw e
  }
}
