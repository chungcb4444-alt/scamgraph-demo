import type { Cluster, Report } from "../../types/types"
import { Badge, Button } from "../../components/common"
import { PAGE_SIZE, type GraphEdge, type GraphNode } from "./graphModel"

export default function GraphInspector({
  cluster,
  loadMode,
  chosenNode,
  chosenEdge,
  sources,
  sourceQuery,
  sourcePage,
  canLink,
  hasBasis,
  onSourceQueryChange,
  onSourcePageChange,
  onPreviewReport,
  onReport,
  onLink,
}: {
  cluster: Cluster
  loadMode: boolean
  chosenNode?: GraphNode
  chosenEdge?: GraphEdge
  sources: Report[]
  sourceQuery: string
  sourcePage: number
  canLink: (report: Report) => boolean
  hasBasis: (report: Report) => boolean
  onSourceQueryChange: (value: string) => void
  onSourcePageChange: (updater: (v: number) => number) => void
  onPreviewReport: (report: Report) => void
  onReport: (id: string) => void
  onLink: (id: string, confirm: boolean) => boolean
}) {
  const relationFor = () =>
    chosenEdge?.relation ||
    chosenNode?.entity?.relation ||
    (chosenNode?.kind === "group" ? "Thuộc nhóm khám phá" : "Phản ánh nguồn")
  const sourceFiltered = sources.filter((r) =>
    `${r.id} ${r.title} ${r.content}`
      .toLowerCase()
      .includes(sourceQuery.trim().toLowerCase()),
  )
  const sourcePages = Math.max(1, Math.ceil(sourceFiltered.length / PAGE_SIZE))
  const sourcePageSafe = Math.min(sourcePage, sourcePages - 1)
  const sourceTotal = sources.reduce((s, r) => s + r.amount, 0)
  const confirmedSources = sources.filter((r) => r.cluster === cluster.id).length

  return (
    <aside className="card explorer-details">
      <h2>
        {chosenEdge
          ? "Căn cứ quan hệ"
          : chosenNode
            ? "Thông tin nút"
            : "Tổng quan liên kết"}
      </h2>
      <strong>
        {chosenEdge
          ? `${chosenEdge.from.title} → ${chosenEdge.to.title}`
          : chosenNode?.title || (loadMode ? "Dữ liệu thử tải riêng" : cluster.id)}
      </strong>
      <div className="inspector-badges">
        {chosenNode && (
          <Badge tone={chosenNode.kind === "entity" ? "purple" : "blue"}>
            {chosenNode.kind === "group"
              ? "Nhóm phản ánh"
              : chosenNode.entity?.label || "Phản ánh"}
          </Badge>
        )}
        {chosenEdge && (
          <Badge tone={chosenEdge.status === "confirmed" ? "green" : "orange"}>
            {chosenEdge.status === "confirmed"
              ? "Cán bộ đã xác nhận"
              : chosenEdge.status === "suggested"
                ? "Hệ thống gợi ý"
                : "Quan hệ nhóm"}
          </Badge>
        )}
      </div>
      <p className="relation-explanation">
        {chosenEdge
          ? `${chosenEdge.from.title} ${chosenEdge.relation} ${chosenEdge.to.title}`
          : chosenNode?.entity
            ? chosenNode.entity.type === "name"
              ? "Tên/danh xưng do bên bị phản ánh tự giới thiệu, chưa xác minh danh tính."
              : `${chosenNode.entity.relation} · ${chosenNode.entity.label}`
            : chosenNode?.kind === "group"
              ? "Nhóm khám phá theo tiêu chí đang chọn. Không phải xác nhận liên kết."
              : "Chọn nút hoặc đường nối để xem ý nghĩa quan hệ và phản ánh nguồn."}
      </p>
      <dl>
        <div>
          <dt>Phản ánh nguồn</dt>
          <dd>{sources.length}</dd>
        </div>
        <div>
          <dt>Đã xác nhận liên kết</dt>
          <dd>{confirmedSources}</dd>
        </div>
        <div>
          <dt>Tổng số tiền</dt>
          <dd>{sourceTotal} triệu đồng</dd>
        </div>
      </dl>
      <p className="muted">
        Chỉ phản ánh những gì nguồn dữ liệu ghi nhận. Không xác nhận quyền sở
        hữu tài khoản hay danh tính.
      </p>
      <input
        aria-label="Tìm phản ánh nguồn"
        placeholder="Tìm mã hoặc nội dung nguồn..."
        value={sourceQuery}
        onChange={(e) => onSourceQueryChange(e.target.value)}
      />
      <div className="source-list">
        {sourceFiltered
          .slice(
            sourcePageSafe * PAGE_SIZE,
            sourcePageSafe * PAGE_SIZE + PAGE_SIZE,
          )
          .map((r) => {
            const confirmed = r.cluster === cluster.id
            const rejected = r.rejectedClusters?.includes(cluster.id)
            return (
              <div
                className="source-evidence"
                key={r.id}
                role="button"
                tabIndex={0}
                aria-label={`${loadMode ? "Xem nguồn thử tải" : "Mở nguồn"} ${r.id}`}
                onClick={() =>
                  loadMode ? onPreviewReport(r) : onReport(r.id)
                }
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    loadMode ? onPreviewReport(r) : onReport(r.id)
                  }
                }}
              >
                <div className="source-head">
                  <b>{r.id}</b>
                  <Badge
                    tone={confirmed ? "green" : rejected ? "gray" : "orange"}
                  >
                    {confirmed
                      ? "Đã xác nhận"
                      : rejected
                        ? "Đã loại bỏ"
                        : "Gợi ý"}
                  </Badge>
                </div>
                <span className="source-relation">{relationFor()}</span>
                <span>{r.content}</span>
                <div
                  className="source-actions"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <button
                    className="source-open"
                    onClick={() =>
                      loadMode ? onPreviewReport(r) : onReport(r.id)
                    }
                  >
                    {loadMode ? "Xem nguồn thử tải →" : "Mở nguồn →"}
                  </button>
                  {!loadMode && !rejected && canLink(r) && (
                    <Button
                      variant={confirmed ? "secondary" : "primary"}
                      disabled={!confirmed && !hasBasis(r)}
                      onClick={() => onLink(r.id, !confirmed)}
                    >
                      {confirmed ? "Hủy xác nhận" : "Xác nhận liên kết"}
                    </Button>
                  )}
                </div>
                {!loadMode &&
                  !confirmed &&
                  !rejected &&
                  canLink(r) &&
                  !hasBasis(r) && (
                    <small className="source-note">
                      Chưa có thực thể trùng khớp đã xác nhận để làm căn cứ.
                    </small>
                  )}
              </div>
            )
          })}
        {!sourceFiltered.length && <p>Không có phản ánh nguồn phù hợp.</p>}
      </div>
      <div className="map-pagination">
        <button
          aria-label="Nguồn trước"
          disabled={sourcePageSafe === 0}
          onClick={() => onSourcePageChange((v) => v - 1)}
        >
          ←
        </button>
        <span>
          Trang {sourcePageSafe + 1}/{sourcePages} · {sourceFiltered.length}{" "}
          nguồn
        </span>
        <button
          aria-label="Nguồn sau"
          disabled={sourcePageSafe + 1 >= sourcePages}
          onClick={() => onSourcePageChange((v) => v + 1)}
        >
          →
        </button>
      </div>
    </aside>
  )
}
