import { useEffect, useLayoutEffect, useState } from "react"
import type { AlertItem, Report } from "../../types/types"
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
} from "../../components/common"
import { formatDateTime } from "../../utils/demoTime"

export default function Alerts({
  alerts,
  reports,
  selectedId,
  onSelectionChange,
  onOpen,
  onGraph,
  onCreate,
  allowCreate = false,
}: {
  alerts: AlertItem[]
  reports: Report[]
  selectedId: string
  onSelectionChange: (id: string) => void
  onOpen: (id: string) => void
  onGraph: (clusterId: string) => void
  allowCreate?: boolean
  onCreate: (clusterId?: string) => void
}) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  const [level, setLevel] = useState("Tất cả mức độ")
  const filtered = alerts.filter(
    (alert) => level === "Tất cả mức độ" || alert.level === level,
  )
  const requested = alerts.find((alert) => alert.id === selectedId)
  const selected =
    filtered.find((alert) => alert.id === requested?.id) || filtered[0]
  useEffect(() => {
    if (selected && selected.id !== selectedId) onSelectionChange(selected.id)
  }, [selected?.id, selectedId, onSelectionChange])
  const related = !selected
    ? []
    : selected.clusterId
      ? reports.filter((report) => report.cluster === selected.clusterId)
      : reports.filter((report) => report.id === selected.reportId)
  const total = related.reduce((sum, report) => sum + report.amount, 0)
  return (
    <div className="page-stack">
      <PageHeader
        title="Cảnh báo cần rà soát"
        description={
          <>
            {" "}
            Điểm minh họa dùng để ưu tiên xác minh, không phải kết luận vi
            phạm.{" "}
          </>
        }
        action={<> </>}
      />
      <div className="alert-layout" data-priority={selected?.level}>
        <Card className="alert-list">
          <div className="alert-list-head">
            <span>{alerts.length} cảnh báo đang mở</span>
            <select
              aria-label="Lọc mức độ cảnh báo"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option>Tất cả mức độ</option>
              <option>Cao</option>
              <option>Trung bình</option>
              <option>Thấp</option>
            </select>
          </div>
          {filtered.map((alert) => {
            const items = alert.clusterId
              ? reports.filter((report) => report.cluster === alert.clusterId)
              : reports.filter((report) => report.id === alert.reportId)
            const amount = items.reduce((sum, report) => sum + report.amount, 0)
            return (
              <button
                className={`alert-row ${
                  selected?.id === alert.id ? "active" : ""
                }`}
                aria-pressed={selected?.id === alert.id}
                onClick={() => onOpen(alert.id)}
                key={alert.id}
              >
                <div
                  className={`score ${
                    alert.level === "Cao"
                      ? "high"
                      : alert.level === "Trung bình"
                        ? "medium"
                        : "low"
                  }`}
                >
                  {alert.score}
                </div>
                <div>
                  <div className="alert-row-top">
                    <b>
                      {alert.subjectId} · {alert.title}
                    </b>
                    <Badge
                      tone={
                        alert.level === "Cao"
                          ? "red"
                          : alert.level === "Trung bình"
                            ? "orange"
                            : "green"
                      }
                    >
                      {alert.level}
                    </Badge>
                  </div>
                  <p>{alert.description}</p>
                  <span>
                    {items.length} phản ánh · {amount} triệu đồng
                  </span>
                  <p>
                    Nguồn mới nhất:{" "}
                    {formatDateTime(
                      [...items]
                        .map((r) => r.receivedAt || "")
                        .sort()
                        .at(-1),
                    )}
                  </p>
                  <Badge tone="gray">Cần rà soát</Badge>
                </div>
              </button>
            )
          })}
          {filtered.length === 0 && (
            <div className="empty">Không có kết quả phù hợp.</div>
          )}
        </Card>
        {selected ? (
          <Card className="alert-side">
            <div
              className="score-ring"
              style={{
                background: `conic-gradient(var(--priority-color, var(--red)) 0 ${selected.score}%,#e9edf1 ${selected.score}%)`,
              }}
            >
              <div>
                <b>{selected.score}</b>
                <span>/100</span>
              </div>
            </div>
            <div className="risk-title">Mức rủi ro {selected.level}</div>
            <p className="muted center">
              {selected.subjectId} · {selected.title}
            </p>
            <div className="factor-mini">
              <span>{selected.description}</span>
              <b>Đã ghi nhận</b>
            </div>
            <div className="factor-mini">
              <span>Số phản ánh liên quan</span>
              <b>{related.length}</b>
            </div>
            <div className="factor-mini">
              <span>Tổng số tiền phản ánh</span>
              <b>{total} triệu</b>
            </div>
            <Button className="full" onClick={() => onOpen(selected.id)}>
              Xem lý do cảnh báo
            </Button>
            {selected.clusterId && (
              <>
                <Button
                  variant="secondary"
                  className="full"
                  onClick={() => onGraph(selected.clusterId!)}
                >
                  Mở sơ đồ liên kết
                </Button>
                {allowCreate && (
                  <Button
                    variant="ghost"
                    className="full"
                    onClick={() => onCreate(selected.clusterId)}
                  >
                    Tạo hồ sơ
                  </Button>
                )}
              </>
            )}
          </Card>
        ) : (
          <Card className="alert-side alert-empty">
            <EmptyState>
              {alerts.length
                ? "Không có cảnh báo phù hợp bộ lọc. Chọn mức độ khác để xem chi tiết."
                : "Không có cảnh báo trong phạm vi tài khoản."}
            </EmptyState>
          </Card>
        )}
      </div>
    </div>
  )
}
