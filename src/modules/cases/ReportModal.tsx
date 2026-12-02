import type { CaseFile, Report, ReportVersion } from "../../types/types"
import { Button, DetailRows, Modal } from "../../components/common"
import BrandMark from "../../components/common/BrandMark"
import { getEntities } from "../../utils/entity"
import { reportTypeLabel } from "../reports/intakeModel"

export default function ReportModal({
  item,
  reports,
  onClose,
  version,
}: {
  item: CaseFile
  reports: Report[]
  onClose: () => void
  version?: ReportVersion
}) {
  const entities = getEntities(reports)
  const total = reports.reduce((sum, report) => sum + report.amount, 0)
  const entityText =
    [...entities.accounts, ...entities.phones, ...entities.websites].join(
      ", ",
    ) || "Không có thực thể được ghi nhận"
  const source = item.clusterId
    ? `cụm ${item.clusterId}`
    : `phản ánh ${reports[0]?.id || "—"}`
  return (
    <Modal
      title={`Báo cáo tổng hợp ${item.id}`}
      onClose={onClose}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
          <Button onClick={() => window.print()}>In báo cáo</Button>
        </>
      }
    >
      <div className="report-doc">
        <div className="report-header">
          <BrandMark />
          <div>
            <b>Phân Tích Và Truy Vết Tội Phạm Công Nghệ Cao</b>
            <span>BÁO CÁO TỔNG HỢP HỒ SƠ</span>
          </div>
          <small>Demo — dữ liệu giả lập</small>
        </div>
        <div className="report-title">{item.name}</div>
        <DetailRows
          rows={[
            ["Mã hồ sơ", item.id],
            [
              "Phiên bản báo cáo",
              version
                ? `${version.version} · ${version.state}`
                : "Tổng hợp hiện tại (chưa lưu)",
            ],
            ["Ý kiến xem xét", version?.reviewNote || "Chưa có"],
            ["Nguồn hồ sơ", source],
            ["Trạng thái", item.status],
            ["Mức ưu tiên", item.priority],
            ["Cán bộ phụ trách", item.officer],
            ["Tổng số tiền", `${total} triệu đồng`],
          ]}
        />
        <div className="report-section">
          <b>Phản ánh liên quan</b>
          <p>
            {reports.length} phản ánh:{" "}
            {reports.map((report) => report.id).join(", ") || "Không có"}.
          </p>
        </div>
        <div className="report-section">
          <b>Loại phản ánh</b>
          <p>
            {reports
              .map(
                (r) =>
                  `${r.id}: ${reportTypeLabel(r.behavior)}${r.behaviorOther ? ": " + r.behaviorOther : ""}`,
              )
              .join("; ")}
          </p>
        </div>
        <div className="report-section">
          <b>Thực thể được ghi nhận</b>
          <p>{entityText}.</p>
        </div>
        <div className="report-section">
          <b>Lý do ưu tiên xác minh</b>
          <p>
            Hồ sơ được ưu tiên theo mức {item.priority.toLowerCase()}, dựa trên
            dữ liệu của {source} với tổng số tiền được phản ánh là {total} triệu
            đồng.
          </p>
        </div>
        <div className="report-section">
          <b>Nhận định cán bộ</b>
          <p>
            {item.note ||
              "Chưa có nhận định. Cần tiếp tục đối chiếu tài liệu và xác minh các đầu mối liên quan."}
          </p>
        </div>
        <div className="report-disclaimer">
          Kết quả hỗ trợ phân tích; cần cán bộ xác minh. Báo cáo không phải kết
          luận vi phạm.
        </div>
      </div>
    </Modal>
  )
}
