import { useEffect, useState } from "react"
import type { AlertItem, CaseFile, Cluster, Report } from "../../types/types"
import { Badge, Button, Card, CardHead, PageHeader } from "../../components/common"
import { reportTypeLabel } from "../reports/intakeModel"
import { reportStages } from "../reports/reportStages"
import ReportTable from "../reports/ReportTable"
import { formatDateTime, lastSevenDays } from "../../utils/demoTime"
import { statusTone } from "../../utils/statusTone"

export default function Dashboard({
  reports,
  cases,
  clusters,
  alerts,
  onReports,
  onCase,
  onNew,
  onReport,
  onGraph,
  onAlert,
}: {
  reports: Report[]
  cases: CaseFile[]
  clusters: Cluster[]
  alerts: AlertItem[]
  onCase: (id: string) => void
  onReports: () => void
  onNew?: () => void
  onReport: (id: string) => void
  onGraph: (id: string) => void
  onAlert: (id: string) => void
}) {
  const clusterData = clusters
    .map((cluster) => {
      const related = reports.filter((report) => report.cluster === cluster.id)
      return {
        ...cluster,
        reports: related,
        total: related.reduce((sum, report) => sum + report.amount, 0),
      }
    })
    .filter((c) => c.reports.length > 0)
    .sort((a, b) => b.score - a.score)
  const topClusterAlert = alerts.find((a) => a.clusterId && a.level === "Cao")
  const behaviorCount = (behavior: string) =>
    reports.filter(
      (report) =>
        reportTypeLabel(report.behavior) === reportTypeLabel(behavior),
    ).length
  const [clock, setClock] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 30000)
    return () => window.clearInterval(timer)
  }, [])
  const recentDays = lastSevenDays(reports, clock)
  const largestDailyCount = Math.max(1, ...recentDays.map((item) => item.count))
  const behaviorShare = [
    behaviorCount("Giả danh ngân hàng"),
    behaviorCount("Giả danh cơ quan nhà nước"),
    behaviorCount("Đầu tư trực tuyến"),
  ].map((count) => (count / Math.max(1, reports.length)) * 100)
  const stats = [
    [
      String(reports.length),
      "Tổng phản ánh",
      `${reports.filter((r) => Boolean(r.cluster)).length} đã liên kết cụm`,
      "blue",
    ],
    [
      String(clusterData.length),
      "Cụm có liên quan",
      `${clusterData.filter((c) => c.risk === "Cao").length} cụm rủi ro cao`,
      "purple",
    ],
    [
      String(alerts.length),
      "Cảnh báo cần xem",
      `${alerts.filter((a) => a.level === "Cao").length} mức cao`,
      "red",
    ],
    [
      String(cases.filter((c) => c.status !== "Hoàn tất phân tích").length),
      "Hồ sơ đang xử lý",
      `${cases.filter((c) => c.status === "Chờ bổ sung").length} chờ bổ sung`,
      "orange",
    ],
  ]
  return (
    <div className="page-stack">
      <PageHeader
        title="Tổng quan công việc"
        description={
          <>
            {" "}
            Thống kê tính trực tiếp từ bộ dữ liệu giả lập đang lưu trên trình
            duyệt{" "}
          </>
        }
        action={
          <> {onNew && <Button onClick={onNew}>Tiếp nhận phản ánh</Button>} </>
        }
      />
      {topClusterAlert && (
        <div className="inline-alert">
          <div className="alert-symbol">!</div>
          <div>
            <b>
              {topClusterAlert.subjectId} đang ở mức rủi ro {topClusterAlert.level} (
              {topClusterAlert.score}/100)
            </b>
            <span>{topClusterAlert.description}</span>
          </div>
          <Button
            variant="secondary"
            onClick={() => onAlert(topClusterAlert.id)}
          >
            Xem cảnh báo
          </Button>
        </div>
      )}
      <div className="stats-grid">
        {stats.map(([n, label, sub, tone]) => (
          <div className="stat-card" key={label}>
            <div className={`stat-accent ${tone}`} />
            <div className="stat-label">{label}</div>
            <div className="stat-value">{n}</div>
            <div className={`stat-sub ${tone}`}>{sub}</div>
          </div>
        ))}
      </div>
      <Card className="work-queue">
        <CardHead
          title="Công việc cần xử lý"
          sub="Ưu tiên kiểm tra phản ánh và tiếp tục hồ sơ đang mở"
        />
        <div className="work-links">
          <button className="btn btn-secondary" onClick={onReports}>
            {
              reports.filter(
                (r) =>
                  reportStages(r).analysis !== "Đã kiểm tra" &&
                  reportStages(r).intake !== "Không hợp lệ",
              ).length
            }{" "}
            phản ánh chờ kiểm tra →
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => onAlert(alerts[0]?.id || "CB-001")}
          >
            {alerts.length} cảnh báo cần rà soát →
          </button>
        </div>
      </Card>
      <Card>
        <CardHead title="Hồ sơ gần đây" sub="Theo thời gian cập nhật hồ sơ" />
        <div className="recent-cases">
          {[...cases]
            .sort((a, b) => b.updated.localeCompare(a.updated))
            .slice(0, 3)
            .map((item) => (
              <button
                className="btn btn-secondary recent-case-item"
                key={item.id}
                onClick={() => onCase(item.id)}
              >
                <span className="id-link">{item.id}</span>
                <b>{item.name}</b>
                <span>
                  {item.officer} · {formatDateTime(item.updated)}
                </span>
                <Badge tone={statusTone(item.status)}>{item.status}</Badge>
              </button>
            ))}
        </div>
      </Card>
      <div className="dashboard-grid">
        <Card className="chart-card">
          <CardHead
            title="Phản ánh theo ngày"
            sub={`7 ngày lịch gần nhất, gồm hôm nay · Tiếp nhận: ${recentDays.reduce((sum, item) => sum + item.count, 0)} phản ánh · Giờ Việt Nam`}
          />
          <div className="daily-chart" aria-label="Thống kê phản ánh theo ngày">
            {recentDays.map(({ day, count }) => (
              <div className="daily-column" key={day}>
                <b>{count}</b>
                <div className="daily-track">
                  <span
                    style={{ height: `${(count / largestDailyCount) * 100}%` }}
                  />
                </div>
                <small>
                  {day.slice(8)}/{day.slice(5, 7)}
                </small>
              </div>
            ))}
          </div>
        </Card>
        <Card className="behavior-card">
          <CardHead title="Nhóm hành vi" sub="Theo số phản ánh" />
          <div className="donut-row">
            <div
              className="donut"
              style={{
                background: `conic-gradient(#0284c7 0 ${behaviorShare[0] ?? 0}%, #3781ca ${behaviorShare[0] ?? 0}% ${(behaviorShare[0] ?? 0) + (behaviorShare[1] ?? 0)}%, #d58335 ${(behaviorShare[0] ?? 0) + (behaviorShare[1] ?? 0)}% ${behaviorShare.reduce((a, b) => a + b, 0)}%, #53627c ${behaviorShare.reduce((a, b) => a + b, 0)}% 100%)`,
              }}
            >
              <div>
                <b>{reports.length}</b>
                <span>Phản ánh</span>
              </div>
            </div>
            <div className="legend-list">
              {[
                [
                  "Giả danh ngân hàng",
                  behaviorCount("Giả danh ngân hàng"),
                  "navy",
                ],
                [
                  "Giả danh cơ quan",
                  behaviorCount("Giả danh cơ quan nhà nước"),
                  "blue",
                ],
                [
                  "Đầu tư trực tuyến",
                  behaviorCount("Đầu tư trực tuyến"),
                  "orange",
                ],
                [
                  "Nhóm khác",
                  reports.length -
                    behaviorCount("Giả danh ngân hàng") -
                    behaviorCount("Giả danh cơ quan nhà nước") -
                    behaviorCount("Đầu tư trực tuyến"),
                  "gray",
                ],
              ].map(([x, n, c]) => (
                <div className="legend-line" key={x}>
                  <i className={String(c)} />
                  <span>{x}</span>
                  <b>{n}</b>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
      <div className="dashboard-grid lower">
        <Card className="table-card">
          <CardHead
            title="Phản ánh mới nhất"
            sub="Dữ liệu tiếp nhận gần đây"
            action="Xem tất cả →"
            onAction={onReports}
          />
          <ReportTable
            reports={[...reports]
              .sort((a, b) =>
                (b.receivedAt || "").localeCompare(a.receivedAt || ""),
              )
              .slice(0, 5)}
            onOpen={onReport}
            compact
          />
        </Card>
        <Card>
          <CardHead title="Cụm đáng chú ý" sub="Sắp xếp theo mức rủi ro" />
          <div className="cluster-list">
            {clusterData.map((cluster) => (
              <button
                className="cluster-item"
                onClick={() => onGraph(cluster.id)}
                key={cluster.id}
              >
                <div className="cluster-top">
                  <span className="cluster-id">{cluster.id}</span>
                  <Badge tone={cluster.risk === "Cao" ? "red" : "orange"}>
                    {cluster.risk}
                  </Badge>
                </div>
                <b>{cluster.name}</b>
                <div className="cluster-meta">
                  <span>{cluster.reports.length} phản ánh</span>
                  <span>{cluster.total} triệu đồng</span>
                </div>
                <div
                  className={`risk-line ${
                    cluster.risk !== "Cao" ? "orange" : ""
                  }`}
                >
                  <span style={{ width: `${cluster.score}%` }} />
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
