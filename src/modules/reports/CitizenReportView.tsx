import type { ReactNode } from "react"
import type { Report } from "../../types/types"
import { Badge } from "../../components/common"
import ReportPrivacy from "../../components/common/ReportPrivacy"
import { formatDateTime } from "../../utils/demoTime"
import { reportTypeLabel } from "./intakeModel"
import ReportHistory from "./ReportHistory"
import ReportStatement from "./ReportStatement"
import ReportTabs, { type ReportSection } from "./ReportTabs"

export default function CitizenReportView({
  report,
  initialTab,
  processing,
  onBack,
}: {
  report: Report
  initialTab: ReportSection
  processing: ReactNode
  onBack: () => void
}) {
  return (
    <ReportPrivacy>
      <section className="report-intake report-detail-page citizen-report-detail">
        <button className="intake-link" onClick={onBack}>
          ← Xem danh sách phản ánh
        </button>
        <div className="detail-hero">
          <div>
            <div className="detail-code">{report.id}</div>
            <h1 className="page-heading">{report.title}</h1>
            <Badge tone="blue">{report.intakeStatus || "Mới tiếp nhận"}</Badge>
          </div>
        </div>
        <ReportTabs
          initialTab={initialTab}
          pending={
            report.intakeStatus === "Chờ bổ sung"
              ? "Phản ánh đang cần bạn bổ sung thông tin."
              : undefined
          }
          information={
            <div className="intake-card">
              <h2>
                {report.id} · {report.title}
              </h2>
              <p>
                Loại phản ánh: {reportTypeLabel(report.behavior)}
                {report.behaviorOther ? ": " + report.behaviorOther : ""}
              </p>
              <p>
                Phát sinh:{" "}
                {report.occurredTimeUnknown
                  ? "Không nhớ chính xác"
                  : formatDateTime(report.occurredAt)}
              </p>
              <p>
                Tiếp nhận: {formatDateTime(report.receivedAt)} · Giờ Việt Nam
              </p>
              <p>
                Số tiền:{" "}
                {report.transferStatus === "Không"
                  ? "Không phát sinh chuyển tiền"
                  : `${report.amount} triệu đồng`}
              </p>
              <Badge tone="blue">
                {report.intakeStatus || "Mới tiếp nhận"}
              </Badge>
              <div className="intake-content">
                <ReportStatement report={report} />
              </div>
              <p>Tài liệu: {report.attachment ? "01 ảnh mẫu" : "Không có"}</p>
            </div>
          }
          processing={processing}
          history={<ReportHistory report={report} logs={[]} />}
        />
      </section>
    </ReportPrivacy>
  )
}
