import type { PointerEvent as ReactPointerEvent, RefObject } from "react"
import {
  CANVAS_H,
  GROUP_SIZE,
  PAGE_SIZE,
  fitLabel,
  type EdgeView,
  type GraphEdge,
  type GraphNode,
  type View,
} from "./graphModel"

export default function GraphCanvas({
  svgRef,
  view,
  panning,
  dragging,
  nodes,
  edges,
  edgeViews,
  positions,
  activeNodes,
  dimming,
  selected,
  showLabels,
  hasMatchingReports,
  groupCount,
  groupPage,
  groupReportsCount,
  reportPageSafe,
  reportPages,
  filteredEntitiesCount,
  entityPageSafe,
  entityPages,
  onSurfaceMove,
  onEndGesture,
  onStartPan,
  onStartDrag,
  onClearIfNotMoved,
  onChoose,
  onHover,
  onGroupPage,
  onReportPage,
  onEntityPage,
}: {
  svgRef: RefObject<SVGSVGElement | null>
  view: View
  panning: boolean
  dragging: boolean
  nodes: GraphNode[]
  edges: GraphEdge[]
  edgeViews: EdgeView[]
  positions: Map<string, { x: number; y: number }>
  activeNodes: Set<string>
  dimming: boolean
  selected: string
  showLabels: boolean
  hasMatchingReports: boolean
  groupCount: number
  groupPage: number
  groupReportsCount: number
  reportPageSafe: number
  reportPages: number
  filteredEntitiesCount: number
  entityPageSafe: number
  entityPages: number
  onSurfaceMove: (e: ReactPointerEvent) => void
  onEndGesture: (e?: ReactPointerEvent<Element>) => void
  onStartPan: (e: ReactPointerEvent<SVGSVGElement>) => void
  onStartDrag: (e: ReactPointerEvent<SVGGElement>, nodeId: string) => void
  onClearIfNotMoved: () => void
  onChoose: (id: string) => void
  onHover: (id: string) => void
  onGroupPage: (delta: number) => void
  onReportPage: (delta: number) => void
  onEntityPage: (delta: number) => void
}) {
  return (
    <div className="card explorer-map">
      <div className="graph-legend">
        <span className="legend-item">
          <i className="dot dot-group" /> Nhóm phản ánh
        </span>
        <span className="legend-item">
          <i className="dot dot-report" /> Phản ánh
        </span>
        <span className="legend-item">
          <i className="dot dot-account" /> Tài khoản
        </span>
        <span className="legend-item">
          <i className="dot dot-phone" /> Điện thoại
        </span>
        <span className="legend-item">
          <i className="dot dot-website" /> Website
        </span>
        <span className="legend-item">
          <i className="dot dot-name" /> Tên đối tượng
        </span>
        <span className="legend-item legend-line">
          <i className="line line-confirmed" /> Đã xác nhận
        </span>
        <span className="legend-item legend-line">
          <i className="line line-suggested" /> Gợi ý
        </span>
      </div>
      <div className="map-viewport graph-canvas">
        <svg
          ref={svgRef}
          className={`relationship-map ${panning ? "is-panning" : ""} ${dragging ? "is-dragging" : ""}`}
          height={CANVAS_H}
          viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
          aria-label="Sơ đồ quan hệ có nguồn"
          role="group"
          data-node-count={nodes.length}
          data-edge-count={edges.length}
          onPointerMove={onSurfaceMove}
          onPointerUp={onEndGesture}
          onPointerCancel={onEndGesture}
          onPointerLeave={(e) => {
            if (!dragging && !panning) onEndGesture(e)
          }}
          onPointerDown={onStartPan}
          onClick={onClearIfNotMoved}
        >
          <defs>
            <marker
              id="arrow-suggested"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path className="arrow-suggested" d="M0,1 L9,5 L0,9 z" />
            </marker>
            <marker
              id="arrow-confirmed"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path className="arrow-confirmed" d="M0,1 L9,5 L0,9 z" />
            </marker>
          </defs>
          <g>
            {edgeViews.map(
              ({ edge, d, active, midX, label, labelW, labelY }) => {
                const labelVisible =
                  showLabels && dimming && edge.status !== "structure" && active
                return (
                  <g
                    key={edge.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`Quan hệ ${edge.from.title} → ${edge.to.title}: ${edge.relation}`}
                    className={`map-edge is-${edge.status} ${dimming ? "" : "is-quiet"} ${active ? "is-direct" : "is-dim"} ${selected === edge.id ? "is-selected" : ""}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation()
                      onChoose(edge.id)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        onChoose(edge.id)
                      }
                    }}
                    onMouseEnter={() => onHover(edge.id)}
                    onMouseLeave={() => onHover("")}
                  >
                    <path className="edge-hit" d={d} />
                    <path
                      className="edge-line"
                      d={d}
                      markerEnd={
                        edge.status === "structure"
                          ? undefined
                          : `url(#arrow-${edge.status})`
                      }
                    />
                    <title>
                      {edge.from.title} {edge.relation} {edge.to.title} ·{" "}
                      {edge.reports.length} phản ánh nguồn ·{" "}
                      {edge.status === "confirmed"
                        ? "Cán bộ đã xác nhận"
                        : edge.status === "suggested"
                          ? "Hệ thống gợi ý"
                          : "Quan hệ nhóm"}
                    </title>
                    {labelVisible && (
                      <g className="edge-label-card" pointerEvents="none">
                        <rect
                          x={midX - labelW / 2}
                          y={labelY - 10}
                          width={labelW}
                          height="20"
                          rx="10"
                        />
                        <text x={midX} y={labelY + 4} textAnchor="middle">
                          {label}
                        </text>
                      </g>
                    )}
                  </g>
                )
              },
            )}
            {nodes.map((node) => {
              const p = positions.get(node.id) || { x: node.x, y: node.y }
              const dim = dimming && !activeNodes.has(node.id)
              return (
                <g
                  key={node.id}
                  tabIndex={0}
                  role="button"
                  aria-label={`${node.kind === "group" ? "Nhóm" : node.entity?.label || "Phản ánh"} ${node.title}`}
                  aria-pressed={selected === node.id}
                  className={`map-node map-${node.kind} ${node.entity ? `t-${node.entity.type}` : ""} ${dim ? "is-dim" : ""} ${selected === node.id ? "is-selected" : ""}`}
                  transform={`translate(${p.x},${p.y})`}
                  onPointerDown={(e) => onStartDrag(e, node.id)}
                  onLostPointerCapture={() => onEndGesture()}
                  onClick={(e) => {
                    e.stopPropagation()
                    onChoose(node.id)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      onChoose(node.id)
                    }
                  }}
                  onMouseEnter={() => onHover(node.id)}
                  onMouseLeave={() => onHover("")}
                >
                  <rect
                    className="node-box"
                    width={node.w}
                    height={node.h}
                    rx="7"
                  />
                  <circle className="node-dot" cx="17" cy="21" r="4" />
                  <text className="node-title" x="29" y="26">
                    {fitLabel(node.title, "600 14px system-ui", node.w - 46)}
                  </text>
                  <text className="node-sub" x="29" y="46">
                    {fitLabel(node.sub, "400 12px system-ui", node.w - 42)}
                  </text>
                  {node.kind !== "group" && node.confirmed && (
                    <text
                      className="node-check"
                      x={node.w - 16}
                      y={node.h - 12}
                      textAnchor="end"
                    >
                      ✓
                    </text>
                  )}
                  <title>
                    {node.title} · {node.sub}
                  </title>
                </g>
              )
            })}
          </g>
          {!hasMatchingReports && (
            <text className="map-hint" x="40" y="60">
              Không có dữ liệu phù hợp
            </text>
          )}
        </svg>
      </div>
      <div className="map-pagination">
        <button disabled={groupPage === 0} onClick={() => onGroupPage(-1)}>
          Nhóm trước
        </button>
        <span>
          Nhóm {groupCount ? groupPage + 1 : 0}/
          {Math.ceil(groupCount / GROUP_SIZE)}
        </span>
        <button
          disabled={(groupPage + 1) * GROUP_SIZE >= groupCount}
          onClick={() => onGroupPage(1)}
        >
          Nhóm sau
        </button>
        {groupReportsCount > PAGE_SIZE && (
          <>
            <button
              disabled={reportPageSafe === 0}
              onClick={() => onReportPage(-1)}
            >
              Phản ánh trước
            </button>
            <span>
              {reportPageSafe * PAGE_SIZE + 1}–
              {Math.min((reportPageSafe + 1) * PAGE_SIZE, groupReportsCount)}/
              {groupReportsCount} phản ánh
            </span>
            <button
              disabled={reportPageSafe + 1 >= reportPages}
              onClick={() => onReportPage(1)}
            >
              Phản ánh sau
            </button>
          </>
        )}
        {filteredEntitiesCount > PAGE_SIZE && (
          <>
            <button
              disabled={entityPageSafe === 0}
              onClick={() => onEntityPage(-1)}
            >
              Thực thể trước
            </button>
            <span>
              {entityPageSafe + 1}/{entityPages} trang thực thể
            </span>
            <button
              disabled={entityPageSafe + 1 >= entityPages}
              onClick={() => onEntityPage(1)}
            >
              Thực thể sau
            </button>
          </>
        )}
      </div>
    </div>
  )
}
