import type { Report } from "../../types/types"
import { dayKey, formatDateTime, nowISO, seedTimestamp } from "../../utils/demoTime"
import { normalizeEntity, sameEntity, type EntityKey } from "../../utils/entity"

export type Entity = {
  id: string
  value: string
  normalized: string
  type: EntityKey
  label: string
  relation: string
  tag: string
  bank?: string
}

export type NodeKind = "group" | "report" | "entity"

export type GraphNode = {
  id: string
  kind: NodeKind
  title: string
  sub: string
  x: number
  y: number
  w: number
  h: number
  reports: Report[]
  entity?: Entity
  confirmed: boolean
}

export type EdgeStatus = "confirmed" | "suggested" | "structure"

export type GraphEdge = {
  id: string
  from: GraphNode
  to: GraphNode
  relation: string
  reports: Report[]
  status: EdgeStatus
}

export type EdgeView = {
  edge: GraphEdge
  d: string
  active: boolean
  midX: number
  midY: number
  label: string
  labelW: number
  labelY: number
}

export type View = { x: number; y: number; w: number; h: number }

export const PAGE_SIZE = 5
export const GROUP_SIZE = 3
export const NODE_W = 208
export const GROUP_W = 224
export const ROW_H = 100
export const COL = { group: 32, report: 400, entity: 772 }
export const CANVAS_H = 560

const labelMeasure =
  typeof document !== "undefined"
    ? document.createElement("canvas").getContext("2d")
    : null
const textWidthCache = new Map<string, number>()

export function textWidth(value: string, font: string): number {
  const key = `${font}|${value}`
  const cached = textWidthCache.get(key)
  if (cached !== undefined) return cached
  let width = value.length * 7
  if (labelMeasure) {
    labelMeasure.font = font
    width = labelMeasure.measureText(value).width
  }
  if (textWidthCache.size > 2000) textWidthCache.clear()
  textWidthCache.set(key, width)
  return width
}

export function fitLabel(value: string, font: string, max = 168): string {
  if (textWidth(value, font) <= max) return value
  let short = value
  while (short.length && textWidth(short + "…", font) > max)
    short = short.slice(0, -1)
  return short + "…"
}

export function entityValue(r: Report, type: EntityKey): string | undefined {
  return type === "name" ? r.people?.subjectName : r[type]
}

export function entitiesOf(reports: Report[]): Entity[] {
  const definitions = [
    ["account", "Tài khoản", "chuyển tiền đến", "TK"],
    ["phone", "Điện thoại", "gọi điện/liên hệ", "SĐT"],
    ["website", "Website", "truy cập", "WEB"],
    ["name", "Tên đối tượng", "đứng tên/nhắc đến", "TÊN"],
  ] as const
  return definitions.flatMap(([type, label, relation, tag]) => {
    const seen = new Map<string, Entity>()
    for (const r of reports) {
      const raw = entityValue(r, type)?.trim()
      const normalized = normalizeEntity(type, raw)
      if (!raw || !normalized || seen.has(normalized)) continue
      seen.set(normalized, {
        id: `${type}:${normalized}`,
        value: raw,
        normalized,
        type,
        label,
        relation,
        tag,
        bank:
          type === "account"
            ? reports.find(
                (item) =>
                  normalizeEntity("account", item.account) === normalized &&
                  item.bank,
              )?.bank
            : undefined,
      })
    }
    return Array.from(seen.values())
  })
}

export function stressData(): Report[] {
  const now = new Date()
  return Array.from({ length: 1000 }, (_, i) => ({
    id: `THU-TAI-${String(i + 1).padStart(4, "0")}`,
    title: `Phản ánh thử tải riêng ${i + 1}`,
    source: "Thử tải độc lập",
    area: "Địa bàn giả lập",
    occurredAt: seedTimestamp(i % 7, 8, 0, now),
    receivedAt: seedTimestamp(i % 7, 9, 0, now),
    updatedAt: nowISO(),
    amount: 1,
    status: "Đã phân tích",
    behavior: `Tình huống giả lập nhóm ${(i % 4) + 1}`,
    account: "THU-TAI-TK-001",
    phone: `THU-TAI-SDT-${(i % 3) + 1}`,
    website: `thu-tai-${(i % 2) + 1}.example`,
    content:
      "Dữ liệu thử tải riêng, ghi nhận chuyển tiền đến THU-TAI-TK-001. Không thuộc bộ 12 phản ánh và không được dùng để lập hồ sơ demo.",
  }))
}

export function buildGraphLayout(params: {
  data: Report[]
  clusterId: string
  query: string
  type: string
  grouping: string
  groupPage: number
  reportPage: number
  entityPage: number
  selected: string
  hover: string
  isolate: boolean
  showLabels: boolean
  offsets: Record<string, { x: number; y: number }>
}) {
  const {
    data,
    clusterId,
    query,
    type,
    grouping,
    groupPage,
    reportPage,
    entityPage,
    selected,
    hover,
    isolate,
    showLabels,
    offsets,
  } = params

  const needle = query.trim().toLowerCase()
  const matchingReports = data.filter((r) => {
    const typeMatch = type === "all" || Boolean(entityValue(r, type as EntityKey))
    const searchMatch =
      !needle ||
      `${r.id} ${r.title} ${r.people?.subjectName || ""} ${r.account || ""} ${r.phone || ""} ${r.website || ""}`
        .toLowerCase()
        .includes(needle) ||
      (["account", "phone", "website", "name"] as const).some((k) => {
        const normNeedle = normalizeEntity(k, needle)
        const normVal = normalizeEntity(k, entityValue(r, k))
        return Boolean(normNeedle && normVal && normVal.includes(normNeedle))
      })
    return typeMatch && searchMatch
  })

  const total = matchingReports.reduce((sum, r) => sum + r.amount, 0)
  const confirmedReports = matchingReports.filter((r) => r.cluster === clusterId)

  const groupMap = new Map<string, Report[]>()
  matchingReports.forEach((r) => {
    const key =
      grouping === "behavior"
        ? r.behavior
        : dayKey(r.receivedAt || "") || "Chưa có ngày"
    groupMap.set(key, [...(groupMap.get(key) || []), r])
  })
  const groups = Array.from(groupMap, ([key, items]) => ({
    id: `group:${key}`,
    key,
    items,
  }))

  const shownGroups = groups.slice(
    groupPage * GROUP_SIZE,
    groupPage * GROUP_SIZE + GROUP_SIZE,
  )
  const groupReports = shownGroups.flatMap((g) => g.items)
  const reportPages = Math.max(1, Math.ceil(groupReports.length / PAGE_SIZE))
  const reportPageSafe = Math.min(reportPage, reportPages - 1)
  const drawnReports = groupReports.slice(
    reportPageSafe * PAGE_SIZE,
    reportPageSafe * PAGE_SIZE + PAGE_SIZE,
  )

  const drawnEntities = entitiesOf(drawnReports)
  const filteredEntities = drawnEntities.filter((e) => {
    if (type !== "all" && e.type !== type) return false
    if (!needle) return true
    const normNeedle = normalizeEntity(e.type, needle)
    return (
      e.value.toLowerCase().includes(needle) ||
      Boolean(normNeedle && e.normalized.includes(normNeedle))
    )
  })
  const entityPages = Math.max(1, Math.ceil(filteredEntities.length / PAGE_SIZE))
  const entityPageSafe = Math.min(entityPage, entityPages - 1)
  const pageEntities = filteredEntities.slice(
    entityPageSafe * PAGE_SIZE,
    entityPageSafe * PAGE_SIZE + PAGE_SIZE,
  )

  const entityScore = (e: Entity) =>
    drawnReports.reduce(
      (best, r, i) =>
        i < best && sameEntity(e.type, entityValue(r, e.type), e.value)
          ? i
          : best,
      Number.POSITIVE_INFINITY,
    )
  const shownEntities = [...pageEntities].sort(
    (a, b) => entityScore(a) - entityScore(b),
  )

  const nodes: GraphNode[] = [
    ...shownGroups.map((g, i) => ({
      id: g.id,
      kind: "group" as const,
      title:
        grouping === "day" && /^\d{4}-\d{2}-\d{2}$/.test(g.key)
          ? `${g.key.slice(8)}/${g.key.slice(5, 7)}/${g.key.slice(0, 4)}`
          : g.key,
      sub: `${g.items.length} phản ánh · ${g.items.reduce((s, r) => s + r.amount, 0)} triệu`,
      x: COL.group,
      y: 32 + i * (ROW_H + 60),
      w: GROUP_W,
      h: 74,
      reports: g.items,
      confirmed: g.items.every((r) => r.cluster === clusterId),
    })),
    ...drawnReports.map((r, i) => ({
      id: r.id,
      kind: "report" as const,
      title: r.id,
      sub: `${r.amount} triệu · ${formatDateTime(r.receivedAt).slice(0, 10)}`,
      x: COL.report,
      y: 32 + i * ROW_H,
      w: NODE_W,
      h: 62,
      reports: [r],
      confirmed: r.cluster === clusterId,
    })),
    ...shownEntities.map((e, i) => {
      const entityReports = matchingReports.filter((r) =>
        sameEntity(e.type, entityValue(r, e.type), e.value),
      )
      return {
        id: e.id,
        kind: "entity" as const,
        title: e.value,
        sub:
          e.type === "account"
            ? e.bank || "Tài khoản ngân hàng"
            : e.type === "name"
              ? "TÊN · danh xưng chưa xác minh"
              : `${e.tag} · ${e.label}`,
        x: COL.entity,
        y: 32 + i * ROW_H,
        w: NODE_W,
        h: 62,
        reports: entityReports,
        entity: e,
        confirmed: entityReports.some((r) => r.cluster === clusterId),
      }
    }),
  ]

  const edges: GraphEdge[] = []
  for (const reportNode of nodes) {
    if (reportNode.kind !== "report") continue
    const reportRecord = reportNode.reports[0]
    if (!reportRecord) continue
    const groupNode = nodes.find(
      (n) => n.kind === "group" && n.reports.some((r) => r.id === reportNode.id),
    )
    if (groupNode) {
      edges.push({
        id: `${groupNode.id}->${reportNode.id}`,
        from: groupNode,
        to: reportNode,
        relation: "Thuộc nhóm khám phá",
        reports: reportNode.reports,
        status: "structure",
      })
    }
    for (const entityNode of nodes) {
      if (!entityNode.entity) continue
      if (
        sameEntity(
          entityNode.entity.type,
          entityValue(reportRecord, entityNode.entity.type),
          entityNode.entity.value,
        )
      ) {
        edges.push({
          id: `${reportNode.id}->${entityNode.id}`,
          from: reportNode,
          to: entityNode,
          relation: entityNode.entity.relation,
          reports: reportNode.reports,
          status: reportNode.confirmed ? "confirmed" : "suggested",
        })
      }
    }
  }

  const positions = new Map(
    nodes.map((n) => [
      n.id,
      { x: n.x + (offsets[n.id]?.x || 0), y: n.y + (offsets[n.id]?.y || 0) },
    ]),
  )
  const chosenNode = nodes.find((n) => n.id === selected)
  const chosenEdge = edges.find((e) => e.id === selected)
  const base = isolate ? selected : hover || selected
  const directEdges = edges.filter(
    (e) => e.id === base || e.from.id === base || e.to.id === base,
  )
  const activeNodes = new Set([
    base,
    ...directEdges.flatMap((e) => [e.from.id, e.to.id]),
  ])
  const dimming = Boolean(base)

  const edgeViews: EdgeView[] = edges.map((edge) => {
    const a = positions.get(edge.from.id) || { x: edge.from.x, y: edge.from.y }
    const b = positions.get(edge.to.id) || { x: edge.to.x, y: edge.to.y }
    const x1 = a.x + edge.from.w
    const y1 = a.y + edge.from.h / 2
    const x2 = b.x - (edge.status === "structure" ? 0 : 8)
    const y2 = b.y + edge.to.h / 2
    const dx = Math.max(48, Math.abs(x2 - x1) / 2)
    const d = `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`
    const active = !dimming || directEdges.includes(edge)
    const midX = (x1 + x2) / 2
    const midY = (y1 + y2) / 2
    const label = fitLabel(edge.relation, "400 11px system-ui", 150)
    const labelW = textWidth(label, "400 11px system-ui") + 16
    return { edge, d, active, midX, midY, label, labelW, labelY: midY }
  })

  let lastLabelY = Number.NEGATIVE_INFINITY
  edgeViews
    .filter(
      (v) => showLabels && dimming && v.edge.status !== "structure" && v.active,
    )
    .sort((a, b) => a.midY - b.midY)
    .forEach((v) => {
      v.labelY = Math.max(v.midY, lastLabelY + 26)
      lastLabelY = v.labelY
    })

  return {
    matchingReports,
    total,
    confirmedReports,
    groups,
    shownGroups,
    groupReports,
    reportPages,
    reportPageSafe,
    drawnReports,
    filteredEntities,
    entityPages,
    entityPageSafe,
    shownEntities,
    nodes,
    edges,
    positions,
    chosenNode,
    chosenEdge,
    activeNodes,
    dimming,
    edgeViews,
  }
}
