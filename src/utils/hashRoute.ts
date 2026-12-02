import type { Screen } from "../modules/authentication/access"

export type HashRoute = {
  screen: Screen
  id?: string
}

const SIMPLE_SCREENS: Screen[] = [
  "dashboard",
  "reports",
  "new-report",
  "graph",
  "alerts",
  "cases",
  "accounts",
  "logs",
]

export function parseHashRoute(hash: string): HashRoute | null {
  const clean = hash.replace(/^#\/?/, "").trim()
  if (!clean) return null
  const [head, rawId] = clean.split("/")
  const id = rawId ? decodeURIComponent(rawId) : undefined
  if (head === "reports" && id) return { screen: "report-detail", id }
  if (head === "cases" && id) return { screen: "case-detail", id }
  if (head === "graph" && id) return { screen: "graph", id }
  if (SIMPLE_SCREENS.includes(head as Screen))
    return { screen: head as Screen }
  return null
}

export function formatHashRoute(
  screen: Screen,
  ids: { reportId?: string; caseId?: string; clusterId?: string },
): string {
  if (screen === "report-detail" && ids.reportId)
    return `#/reports/${encodeURIComponent(ids.reportId)}`
  if (screen === "case-detail" && ids.caseId)
    return `#/cases/${encodeURIComponent(ids.caseId)}`
  if (screen === "graph" && ids.clusterId)
    return `#/graph/${encodeURIComponent(ids.clusterId)}`
  return `#/${screen}`
}
