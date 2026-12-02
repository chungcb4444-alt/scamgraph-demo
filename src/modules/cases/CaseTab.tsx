import type { CaseFile, Report } from "../../types/types"
import { Card } from "../../components/common"
import { formatDateTime } from "../../utils/demoTime"
import type { getEntities } from "../../utils/entity"
import ReportTable from "../reports/ReportTable"

export default function CaseTab({
  tab,
  item,
  related,
  entities,
  onReport,
}: {
  tab: string
  item: CaseFile
  related: Report[]
  entities: ReturnType<typeof getEntities>
  onReport: (id: string) => void
}) {
  if (tab === "Phản ánh liên quan")
    return (
      <Card className="table-card">
        <ReportTable reports={related} onOpen={onReport} />
        {related.length === 0 && (
          <div className="empty">Không có kết quả phù hợp.</div>
        )}
      </Card>
    )
  if (tab === "Thực thể") {
    const list = [
      ...entities.accounts.map((value) => [
        "TK",
        value,
        related.find((report) => report.account === value)?.bank ||
          "Ngân hàng chưa xác định",
      ]),
      ...entities.phones.map((value) => [
        "SĐT",
        value,
        "Số điện thoại giả lập",
      ]),
      ...entities.websites.map((value) => ["WEB", value, "Website giả lập"]),
    ]
    return (
      <Card className="entity-list">
        {list.map(([type, value, detail]) => (
          <div key={value}>
            <span>{type}</span>
            <b>{value}</b>
            <small>{detail} · Cần xác minh</small>
          </div>
        ))}
        {list.length === 0 && (
          <div className="empty">Không có thực thể được ghi nhận.</div>
        )}
      </Card>
    )
  }
  if (tab === "Tài liệu") {
    const documents = related.filter((report) => report.attachment)
    return (
      <Card className="detail-card">
        {documents.map((report) => (
          <div className="file-row" key={report.id}>
            <div className="file-icon">PNG</div>
            <div>
              <b>anh-chuyen-khoan-mau-{report.id}.png</b>
              <span>Tài liệu giả lập · Đính kèm từ {report.id}</span>
            </div>
            <details>
              <summary>Xem bằng chứng mẫu</summary>
              <p>
                Ảnh chuyển khoản mô phỏng · {report.amount} triệu đồng ·{" "}
                {report.account || "Chưa có tài khoản"}. Không phải chứng từ
                thật.
              </p>
            </details>
          </div>
        ))}
        {(item.workItems || [])
          .filter((w) => w.attachment)
          .map((w, i) => (
            <div className="file-row" key={`work-${i}`}>
              <div className="file-icon">MẪU</div>
              <div>
                <b>Tài liệu bổ sung {i + 1}</b>
                <span>
                  {w.author} · {formatDateTime(w.time)}
                </span>
                <p>{w.content}</p>
                <small>Tài liệu giả lập</small>
              </div>
            </div>
          ))}
        {documents.length === 0 &&
          !(item.workItems || []).some((w) => w.attachment) && (
            <div className="empty">Hồ sơ chưa có tài liệu đính kèm.</div>
          )}
      </Card>
    )
  }
  return (
    <Card className="timeline">
      {(item.history || []).map((entry, index) => (
        <div key={`${entry}-${index}`}>
          <i />
          <b>{entry.split(" · ")[1] || entry}</b>
          <span>{formatDateTime(entry.split(" · ")[0])}</span>
        </div>
      ))}
    </Card>
  )
}
