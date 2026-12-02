import type { Report } from "../../types/types"
import { DataTable } from "../../components/common"
import { formatDateTime } from "../../utils/demoTime"
import { reportTypeLabel } from "./intakeModel"
import { reportPeople } from "./reportPeople"
import ReportStatusBadges from "./ReportStatusBadges"
import type { ReportSection } from "./ReportTabs"

export default function ReportTable({
  reports,
  onOpen,
  compact = false,
}: {
  reports: Report[]
  onOpen: (id: string, section?: ReportSection) => void
  compact?: boolean
}) {
  return (
    <div className={`table-scroll ${!compact ? "reports-table-scroll" : ""}`}>
      <DataTable>
        <thead>
          <tr>
            <th scope="col">Mã phản ánh</th>
            {!compact && <th scope="col">Người gửi phản ánh</th>}
            <th scope="col">Nội dung / Loại phản ánh</th>
            <th scope="col">Thời gian</th>
            <th scope="col">Số tiền</th>
            <th
              scope="col"
              className="report-status-column"
              aria-label="Tiếp nhận / Phân tích"
            >
              <span className="report-status-heading">
                <span>Tiếp nhận</span>
                <span>Phân tích</span>
              </span>
            </th>
            {!compact && <th scope="col">Thao tác</th>}
          </tr>
        </thead>
        <tbody>
          {reports.map((r) => (
            <tr key={r.id} onClick={() => onOpen(r.id)}>
              <td>
                <b className="id-link">{r.id}</b>
              </td>
              {!compact && (
                <td className="sender-cell">
                  <button
                    type="button"
                    className="sender-link"
                    aria-label={`Xem người gửi ${r.id}: ${reportPeople(r).senderName}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      onOpen(r.id)
                    }}
                  >
                    <span className="sender-avatar" aria-hidden="true">
                      {reportPeople(r)
                        .senderName.split(" ")
                        .slice(-2)
                        .map((part) => part[0])
                        .join("")}
                    </span>
                    <span>
                      <strong>{reportPeople(r).senderName}</strong>
                      <small>
                        {reportPeople(r).birthYear
                          ? `${reportPeople(r).birthYear} · `
                          : ""}
                        {reportPeople(r).residence || r.area}
                      </small>
                    </span>
                  </button>
                </td>
              )}
              <td>
                <div className="cell-title" title={r.title}>
                  {r.title}
                </div>
                <span className="cell-sub">
                  {reportTypeLabel(r.behavior)}
                  {r.behaviorOther ? `: ${r.behaviorOther}` : ""}
                </span>
              </td>
              <td className="num-cell">
                <span>{formatDateTime(r.receivedAt)}</span>
              </td>
              <td className="num-cell">
                <b>
                  {r.transferStatus === "Không"
                    ? "Không phát sinh chuyển tiền"
                    : r.transferStatus === "Chưa rõ"
                      ? "Chưa xác định"
                      : r.amount
                        ? `${r.amount} triệu`
                        : "—"}
                </b>
              </td>
              <td className="report-status-column">
                <ReportStatusBadges report={r} />
              </td>
              {!compact && (
                <td>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={(event) => {
                      event.stopPropagation()
                      onOpen(r.id, "processing")
                    }}
                  >
                    Kiểm tra phản ánh
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </DataTable>
      {reports.length === 0 && (
        <div className="empty">Không có kết quả phù hợp.</div>
      )}
    </div>
  )
}
