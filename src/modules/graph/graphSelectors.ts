import type { Report } from "../../types/types"
import { normalizeEntity } from "../../utils/entity"

export const GRAPH_LINK_KEYS = ["account", "phone", "website"] as const

/** Select confirmed reports in the active cluster plus unconfirmed, non-rejected candidates with at least one matching entity. */
export function selectGraphData(
  reports: Report[],
  activeClusterId: string,
): Report[] {
  const confirmed = reports.filter((r) => r.cluster === activeClusterId)
  if (!confirmed.length) return []

  const confirmedEntities = new Map<
    (typeof GRAPH_LINK_KEYS)[number],
    Set<string>
  >(
    GRAPH_LINK_KEYS.map((key) => [
      key,
      new Set(
        confirmed
          .map((r) => normalizeEntity(key, r[key]))
          .filter(Boolean),
      ),
    ]),
  )

  const candidates = reports.filter(
    (r) =>
      !r.cluster &&
      !r.rejectedClusters?.includes(activeClusterId) &&
      GRAPH_LINK_KEYS.some((key) => {
        const normalized = normalizeEntity(key, r[key])
        return Boolean(normalized && confirmedEntities.get(key)?.has(normalized))
      }),
  )

  return [...confirmed, ...candidates]
}
