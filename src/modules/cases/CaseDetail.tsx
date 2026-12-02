import { useLayoutEffect, useState } from "react"
import type {
  CaseFile,
  Report,
  ReportVersion,
  StaffAccount,
} from "../../types/types"
import type { Operation } from "../../core/operations"
import { Badge, Button, Tabs } from "../../components/common"
import { getEntities } from "../../utils/entity"
import CaseMessages from "./CaseMessages"
import CaseTab from "./CaseTab"
import CaseWorkPanel from "./CaseWorkPanel"
import {
  caseReceiptLabel,
  openSourceRequests,
  pendingOpinions,
} from "./receiptWorkflow"
import ReportModal from "./ReportModal"
import SourceRequests from "./SourceRequests"

export default function CaseDetail({
  item,
  initialTab,
  reports,
  actor,
  accounts,
  onAction,
  onBack,
  onLogs,
  onReport,
  onDraftChange,
}: {
  item: CaseFile
  initialTab: string
  reports: Report[]
  actor: StaffAccount
  accounts: StaffAccount[]
  onAction: (op: Operation) => boolean
  onBack: () => void
  onLogs?: () => void
  onReport: (id: string) => void
  onDraftChange: (value: boolean) => void
}) {
  const [tab, setTab] = useState(initialTab),
    [preview, setPreview] = useState<{ version?: ReportVersion } | null>(null)
  const [workDirty, setWorkDirty] = useState(false),
    [sourceDirty, setSourceDirty] = useState(false),
    [opinionDirty, setOpinionDirty] = useState(false)
  useLayoutEffect(
    () => onDraftChange(workDirty || sourceDirty || opinionDirty),
    [workDirty, sourceDirty, opinionDirty, onDraftChange],
  )
  const related = reports.filter((r) => item.reportIds.includes(r.id))
  const total = related.reduce((n, r) => n + r.amount, 0)
  const tabs = [
    "Tổng quan",
    "Ý kiến / Yêu cầu",
    "Phản ánh liên quan",
    "Thực thể",
    "Tài liệu",
    "Lịch sử xử lý",
  ]
  const snapshot = preview?.version?.snapshot
  const previewItem = snapshot
    ? { ...item, ...snapshot, note: preview!.version!.content }
    : item
  return (
    <div className="page-stack">
      <button className="back-link" onClick={onBack}>
        ← Quay lại danh sách hồ sơ
      </button>
      <div className="detail-hero case-hero">
        <div>
          <div className="detail-code">{item.id}</div>
          <h1 className="page-heading">{item.name}</h1>
          <div className="hero-meta">
            <Badge tone="blue">{item.status}</Badge>
            <span>
              {item.officer} · {item.reportIds.length} phản ánh · {total} triệu
              đồng
            </span>
          </div>
        </div>
        <div className="hero-buttons">
          {onLogs && (
            <Button variant="secondary" onClick={onLogs}>
              Xem nhật ký
            </Button>
          )}
          <Button
            onClick={() => setPreview({ version: item.reportVersions?.at(-1) })}
          >
            Xem báo cáo
          </Button>
        </div>
      </div>
      <div className="receipt-case-summary">
        <span>{caseReceiptLabel(item)}</span>
        <span>
          {openSourceRequests(item).length} yêu cầu nguồn đang mở ·{" "}
          {pendingOpinions(item).length} kiến nghị chờ xem xét
        </span>
      </div>
      <Tabs items={tabs} active={tab} onChange={setTab} />
      <div style={{ display: tab === "Tổng quan" ? "block" : "none" }}>
        <CaseWorkPanel
          item={item}
          reports={reports}
          actor={actor}
          accounts={accounts}
          onAction={onAction}
          onDraftChange={setWorkDirty}
          onPreview={(version) => setPreview({ version })}
        />
      </div>
      <div
        className="page-stack"
        style={{ display: tab === "Ý kiến / Yêu cầu" ? "flex" : "none" }}
      >
        <SourceRequests
          item={item}
          actor={actor}
          onAction={onAction}
          onDraftChange={setSourceDirty}
        />
        <CaseMessages
          item={item}
          actor={actor}
          accounts={accounts}
          onAction={onAction}
          onDraftChange={setOpinionDirty}
        />
      </div>
      {tab !== "Tổng quan" && tab !== "Ý kiến / Yêu cầu" && (
        <CaseTab
          tab={tab}
          item={item}
          related={related}
          entities={getEntities(related)}
          onReport={onReport}
        />
      )}
      {preview && (
        <ReportModal
          item={previewItem}
          reports={snapshot?.reports || related}
          version={preview.version}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  )
}
