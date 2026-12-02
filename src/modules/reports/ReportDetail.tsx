import { useLayoutEffect, useState } from "react"
import type {
  CaseFile,
  Cluster,
  LogItem,
  Report,
  StaffAccount,
} from "../../types/types"
import type { Operation } from "../../core/operations"
import {
  Badge,
  Button,
  Card,
  CardHead,
  DetailRows,
  Field,
  Modal,
} from "../../components/common"
import ReportPrivacy from "../../components/common/ReportPrivacy"
import SensitiveInput from "../../components/common/SensitiveInput"
import SensitiveValue from "../../components/common/SensitiveValue"
import { permit, R, screenAllowed } from "../authentication/access"
import { formatDateTime, nowISO } from "../../utils/demoTime"
import { sameEntity } from "../../utils/entity"
import { REPORT_TYPES, reportTypeLabel } from "./intakeModel"
import ReceptionPanel from "./ReceptionPanel"
import ReportHistory from "./ReportHistory"
import ReportPeople from "./ReportPeople.tsx"
import { reportPeople } from "./reportPeople"
import ReportStatement from "./ReportStatement"
import ReportStatusBadges from "./ReportStatusBadges"
import ReportTabs, { type ReportSection } from "./ReportTabs"

export default function ReportDetail({
  report,
  initialTab,
  logs,
  reports,
  clusters,
  canAnalyze,
  canReveal,
  actor,
  accounts,
  cases,
  onAction,
  onBack,
  onGraph,
  onLog,
  onUpdate,
  notify,
}: {
  report: Report
  initialTab: ReportSection
  logs: LogItem[]
  reports: Report[]
  clusters: Cluster[]
  canAnalyze: boolean
  canReveal: boolean
  actor: StaffAccount
  accounts: StaffAccount[]
  cases: CaseFile[]
  onAction: (op: Operation) => boolean
  onBack: () => void
  onGraph: () => void
  onLog: (a: string, t: string, d?: string) => void
  onUpdate: (
    report: Report,
    intent?: "extract-save" | "extract-start",
  ) => boolean
  notify: (x: string) => void
}) {
  const [extracted, setExtracted] = useState(report.extracted ?? true)
  const [preview, setPreview] = useState(false)
  const [draft, setDraft] = useState({
    analysisNote: report.analysisNote || "",
    subjectName: reportPeople(report).subjectName || "",
    socialAccount:
      report.socialAccount || reportPeople(report).subjectSocial || "",
    account: report.account || "",
    bank: report.bank || "",
    phone: report.phone || "",
    website: report.website || "",
    amount: String(report.amount),
    behavior: report.behavior,
    behaviorOther: report.behaviorOther || "",
  })
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState("")
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  const evidence = clusters
    .map((cluster) => ({
      cluster,
      matches: reports
        .filter((r) => r.cluster === cluster.id && r.id !== report.id)
        .map((r) => ({
          report: r,
          fields: (["account", "phone", "website"] as const).filter((key) =>
            sameEntity(key, report[key], r[key]),
          ),
        }))
        .filter((match) => match.fields.length > 0),
    }))
    .filter((candidate) => candidate.matches.length > 0)
  const save = () => {
    if (!Number.isFinite(Number(draft.amount)) || Number(draft.amount) < 0)
      return setError("Số tiền phải là số không âm.")
    if (draft.behavior === "Khác" && !draft.behaviorOther.trim())
      return setError("Nhập mô tả loại phản ánh khác trước khi lưu.")
    const { subjectName, ...checkedDraft } = draft
    const {
      senderName: _senderName,
      senderContact: _senderContact,
      ...people
    } = reportPeople(report)
    const next: Report = {
      ...report,
      ...checkedDraft,
      people: {
        ...people,
        subjectName: subjectName.trim(),
        subjectSocial: draft.socialAccount.trim(),
      },
      behaviorOther:
        draft.behavior === "Khác" ? draft.behaviorOther.trim() : undefined,
      initialBehavior: report.initialBehavior || report.behavior,
      initialBehaviorOther: report.initialBehaviorOther ?? report.behaviorOther,
      amount: Number(draft.amount),
      extracted: true,
      reviewed: true,
      status: "Đã kiểm tra",
      updatedAt: nowISO(),
      rejectedClusters: [],
    }
    const entityChanged = (["account", "phone", "website"] as const).some(
      (key) => draft[key] !== (report[key] || ""),
    )
    if (entityChanged && report.cluster) {
      next.cluster = undefined
      next.status = "Đã kiểm tra"
    }
    if (!canAnalyze || !onUpdate(next, "extract-save")) return
    if (
      subjectName !== (reportPeople(report).subjectName || "") ||
      draft.socialAccount !==
        (report.socialAccount || reportPeople(report).subjectSocial || "")
    )
      onLog(
        "Cập nhật bên bị phản ánh",
        report.id,
        "Đã điều chỉnh tên tự xưng hoặc tài khoản mạng xã hội. Chưa xác minh danh tính.",
      )
    if (
      report.behavior !== next.behavior ||
      report.behaviorOther !== next.behaviorOther
    )
      onLog(
        "Điều chỉnh loại phản ánh",
        report.id,
        `Trước: ${report.behavior}${report.behaviorOther ? ": " + report.behaviorOther : ""}; sau: ${next.behavior}${next.behaviorOther ? ": " + next.behaviorOther : ""}`,
      )
    onLog(
      "Kiểm tra thông tin trích xuất",
      report.id,
      (["account", "bank", "phone", "website", "amount"] as const)
        .map(
          (key) =>
            `${{ account: "Tài khoản", bank: "Ngân hàng", phone: "Điện thoại", website: "Website", amount: "Số tiền (triệu)" }[key]} — trước: ${report[key] ?? "Chưa có"}; sau: ${next[key] ?? "Chưa có"}`,
        )
        .join(". ") +
        (entityChanged && report.cluster
          ? ` Liên kết — trước: ${report.cluster}; sau: chưa liên kết, cần xác nhận lại.`
          : ""),
    )
    setDirty(false)
    setError("")
  }
  return (
    <ReportPrivacy
      allowReveal={canReveal}
      onReveal={(label) =>
        onLog(
          "Xem thông tin đã che",
          report.id,
          `Trường: ${label}. Không ghi giá trị cá nhân vào nhật ký.`,
        )
      }
    >
      <div className="page-stack report-detail-page">
        <button className="back-link" onClick={onBack}>
          ← Quay lại danh sách phản ánh
        </button>
        <div className="detail-hero">
          <div>
            <div className="detail-code">{report.id}</div>
            <h1 className="page-heading">{report.title}</h1>
            <div className="hero-meta">
              <ReportStatusBadges report={report} detailed />
              <span>
                {report.source} · Tiếp nhận {formatDateTime(report.receivedAt)}
              </span>
            </div>
          </div>
          {report.cluster && screenAllowed(actor, "graph") && (
            <Button onClick={onGraph}>Xem sơ đồ {report.cluster} →</Button>
          )}
        </div>
        <ReportTabs
          initialTab={initialTab}
          pending={
            permit(actor, "report.accept", report, cases) ||
            permit(actor, "report.receive", report, cases)
              ? "Phiếu đang chờ kiểm tra tiếp nhận hoặc bổ sung thông tin."
              : canAnalyze && (!report.reviewed || !report.cluster)
                ? "Phiếu được giao: kiểm tra trích xuất và xem xét căn cứ liên kết."
                : undefined
          }
          information={
            <div className="page-stack">
              <ReportPeople report={report} />
              <div className="report-information-grid">
                <Card className="detail-card">
                  <CardHead
                    title="Nội dung gốc"
                    sub="Dữ liệu giả lập do người gửi cung cấp"
                  />
                  <ReportStatement report={report} />
                </Card>
                <Card className="detail-card">
                  <CardHead title="Thông tin chung" />
                  {report.initialBehavior &&
                    (report.initialBehavior !== report.behavior ||
                      (report.initialBehaviorOther || "") !==
                        (report.behaviorOther || "")) && (
                      <p className="classification-note">
                        Phân loại đã được cán bộ cập nhật; phân loại ban đầu của
                        người gửi được giữ ở thông tin bên dưới.
                      </p>
                    )}
                  <DetailRows
                    rows={[
                      [
                        "Phát sinh sự việc",
                        report.occurredTimeUnknown
                          ? "Không nhớ chính xác"
                          : formatDateTime(report.occurredAt),
                      ],
                      ["Tiếp nhận phản ánh", formatDateTime(report.receivedAt)],
                      ["Địa bàn", report.area],
                      [
                        "Tình trạng theo lời khai",
                        report.transferStatus === "Không"
                          ? "Chưa phát sinh chuyển tiền"
                          : reportPeople(report).currentSituation ||
                            "Chưa cung cấp",
                      ],
                      [
                        "Số tiền",
                        report.transferStatus === "Không"
                          ? "Không phát sinh chuyển tiền"
                          : report.transferStatus === "Chưa rõ"
                            ? "Chưa xác định"
                            : `${report.amount} triệu đồng`,
                      ],
                      [
                        "Loại phản ánh",
                        reportTypeLabel(report.behavior) +
                          (report.behaviorOther
                            ? ": " + report.behaviorOther
                            : ""),
                      ],
                      [
                        "Phân loại ban đầu",
                        reportTypeLabel(
                          report.initialBehavior || report.behavior,
                        ) +
                          (report.initialBehaviorOther
                            ? ": " + report.initialBehaviorOther
                            : ""),
                      ],
                      [
                        "Kênh tiếp nhận",
                        report.source +
                          (report.sourceOther ? ": " + report.sourceOther : ""),
                      ],
                    ]}
                  />
                </Card>
                <Card className="detail-card">
                  <CardHead title="Tài liệu đính kèm" />
                  {report.attachment ? (
                    <div className="file-row">
                      <b>anh-chuyen-khoan-mau.png</b>
                      <Button
                        variant="secondary"
                        onClick={() => setPreview(true)}
                      >
                        Xem trước
                      </Button>
                    </div>
                  ) : (
                    <div className="empty">Không có tài liệu đính kèm.</div>
                  )}
                </Card>
              </div>
            </div>
          }
          processing={
            <div className="page-stack">
              {permit(actor, "report.accept", report, cases) ||
              permit(actor, "report.receive", report, cases) ? (
                <div>
                  <ReceptionPanel
                    report={report}
                    actor={actor}
                    accounts={accounts}
                    cases={cases}
                    onAction={onAction}
                    showSupplements={false}
                  />
                </div>
              ) : (
                <details className="report-handoff-summary">
                  <summary>
                    Tiến độ tiếp nhận · {report.intakeStatus || "Mới tiếp nhận"}
                  </summary>
                  <ReceptionPanel
                    report={report}
                    actor={actor}
                    accounts={accounts}
                    cases={cases}
                    onAction={onAction}
                    showSupplements={false}
                  />
                </details>
              )}

              {!canAnalyze && (
                <p className="access-note">
                  Chỉ xem thông tin phân tích.{" "}
                  {actor.role === R.analyst
                    ? "Phiếu cần được tiếp nhận bàn giao và giao cho tài khoản này trước khi chỉnh sửa."
                    : "Quyền chỉnh sửa thực thể và xác nhận liên kết thuộc cán bộ phân tích được giao."}
                </p>
              )}
              <div className="report-processing-grid">
                <Card className="extraction">
                  <CardHead
                    title="Thông tin trích xuất (Mô phỏng)"
                    sub="Mô phỏng theo kịch bản mẫu, không sử dụng OCR/AI hay API."
                  />
                  {!extracted ? (
                    <>
                      {actor.role === R.analyst && (
                        <Button
                          disabled={!canAnalyze}
                          onClick={() => {
                            setExtracted(true)
                            onUpdate(
                              { ...report, extracted: true },
                              "extract-start",
                            )
                            onLog("Trích xuất mô phỏng", report.id)
                          }}
                        >
                          Trích xuất thông tin
                        </Button>
                      )}
                    </>
                  ) : (
                    <div className="entity-form">
                      <p className="people-privacy-note">
                        Bấm Xem ở tài khoản / số điện thoại trước khi kiểm tra
                        hoặc sửa.
                      </p>
                      <Field label="Tên / danh xưng bên bị phản ánh">
                        <input
                          value={draft.subjectName}
                          readOnly={!canAnalyze}
                          onChange={(e) => {
                            setDraft({ ...draft, subjectName: e.target.value })
                            setDirty(true)
                          }}
                        />
                      </Field>
                      <SensitiveInput
                        label="Mạng xã hội bên bị phản ánh"
                        name="subjectSocial"
                        value={draft.socialAccount}
                        canEdit={canAnalyze}
                        onChange={(value) => {
                          setDraft({ ...draft, socialAccount: value })
                          setDirty(true)
                        }}
                      />
                      <Field label="Loại phản ánh">
                        <select
                          value={draft.behavior}
                          disabled={!canAnalyze}
                          onChange={(e) => {
                            setDraft({ ...draft, behavior: e.target.value })
                            setDirty(true)
                          }}
                        >
                          {Array.from(
                            new Set([...REPORT_TYPES, draft.behavior]),
                          ).map((type) => (
                            <option key={type}>{type}</option>
                          ))}
                        </select>
                      </Field>
                      {draft.behavior === "Khác" && (
                        <Field label="Mô tả loại phản ánh">
                          <input
                            value={draft.behaviorOther}
                            readOnly={!canAnalyze}
                            onChange={(e) => {
                              setDraft({
                                ...draft,
                                behaviorOther: e.target.value,
                              })
                              setDirty(true)
                            }}
                          />
                        </Field>
                      )}
                      {(
                        [
                          ["account", "Tài khoản ngân hàng"],
                          ["bank", "Ngân hàng"],
                          ["phone", "Số điện thoại"],
                          ["website", "Website"],
                          ["amount", "Số tiền (triệu đồng)"],
                        ] as const
                      ).map(([key, label]) =>
                        key === "account" || key === "phone" ? (
                          <SensitiveInput
                            key={key}
                            name={key}
                            label={label}
                            value={draft[key]}
                            canEdit={canAnalyze}
                            onChange={(value) => {
                              setDraft({ ...draft, [key]: value })
                              setDirty(true)
                            }}
                          />
                        ) : (
                          <Field label={label} key={key}>
                            <input
                              type={key === "amount" ? "number" : "text"}
                              min={key === "amount" ? 0 : undefined}
                              step={key === "amount" ? "any" : undefined}
                              value={draft[key]}
                              readOnly={!canAnalyze}
                              onChange={(e) => {
                                setDraft({ ...draft, [key]: e.target.value })
                                setDirty(true)
                              }}
                            />
                          </Field>
                        ),
                      )}
                      {error && (
                        <div role="alert" className="error-box">
                          {error}
                        </div>
                      )}
                      <p className="extraction-note">
                        Lưu thông tin đã kiểm tra để xem đề xuất liên kết. Kết
                        quả chỉ hỗ trợ xác minh; không phải kết luận vi phạm.
                      </p>
                      <Field label="Nhận định phân tích">
                        <textarea
                          rows={3}
                          value={draft.analysisNote}
                          readOnly={!canAnalyze}
                          onChange={(e) => {
                            setDraft({ ...draft, analysisNote: e.target.value })
                            setDirty(true)
                          }}
                        />
                      </Field>
                      {actor.role === R.analyst && (
                        <Button disabled={!canAnalyze} onClick={save}>
                          Lưu thông tin đã kiểm tra
                        </Button>
                      )}
                    </div>
                  )}
                </Card>
                <div className="page-stack">
                  {" "}
                  {extracted && report.reviewed && !dirty && (
                    <Card className="detail-card evidence-card">
                      <CardHead
                        title="Căn cứ liên kết mô phỏng"
                        sub="Đối chiếu chính xác thực thể đã lưu; cần cán bộ xác nhận, không tự động gán cụm."
                      />
                      {evidence.map(({ cluster, matches }) => (
                        <div className="candidate" key={cluster.id}>
                          <b>
                            {cluster.id} · {cluster.name}
                          </b>
                          {matches.map((match) => (
                            <p key={match.report.id}>
                              <strong>{match.report.id}</strong> ·{" "}
                              {match.fields.map((key) => (
                                <span className="evidence-field" key={key}>
                                  {
                                    {
                                      account: "Tài khoản",
                                      phone: "Điện thoại",
                                      website: "Website",
                                    }[key]
                                  }
                                  :{" "}
                                  {key === "website" ? (
                                    report[key]
                                  ) : (
                                    <SensitiveValue
                                      value={report[key]}
                                      label={`${key === "account" ? "tài khoản" : "điện thoại"} trong căn cứ liên kết`}
                                      name={key}
                                      inline
                                    />
                                  )}
                                </span>
                              ))}
                            </p>
                          ))}
                          {report.cluster === cluster.id ? (
                            <Badge tone="green">Đã xác nhận liên kết</Badge>
                          ) : report.rejectedClusters?.includes(cluster.id) ? (
                            <>
                              <Badge tone="gray">Đã loại bỏ đề xuất</Badge>
                              {actor.role === R.analyst && (
                                <Button
                                  variant="ghost"
                                  disabled={!canAnalyze}
                                  onClick={() => {
                                    onUpdate({
                                      ...report,
                                      rejectedClusters:
                                        report.rejectedClusters?.filter(
                                          (id) => id !== cluster.id,
                                        ),
                                    })
                                    onLog(
                                      "Khôi phục đề xuất",
                                      report.id,
                                      `Trước: loại bỏ ${cluster.id}; sau: chờ xem xét`,
                                    )
                                  }}
                                >
                                  Xem xét lại {cluster.id}
                                </Button>
                              )}
                            </>
                          ) : (
                            <>
                              {actor.role === R.analyst && (
                                <Button
                                  disabled={
                                    !canAnalyze || !report.reviewed || dirty
                                  }
                                  onClick={() => {
                                    onUpdate({
                                      ...report,
                                      cluster: cluster.id,
                                      updatedAt: nowISO(),
                                      status: "Có liên quan",
                                    })
                                    onLog(
                                      "Xác nhận liên kết",
                                      report.id,
                                      `Trước: ${report.cluster || "chưa liên kết"}; sau: ${cluster.id}; căn cứ ${matches.map((m) => m.report.id).join(", ")}`,
                                    )
                                  }}
                                >
                                  Xác nhận liên kết {cluster.id}
                                </Button>
                              )}
                              {actor.role === R.analyst && (
                                <Button
                                  variant="secondary"
                                  disabled={!canAnalyze}
                                  onClick={() => {
                                    onUpdate({
                                      ...report,
                                      rejectedClusters: [
                                        ...(report.rejectedClusters || []),
                                        cluster.id,
                                      ],
                                    })
                                    onLog(
                                      "Loại bỏ đề xuất liên kết",
                                      report.id,
                                      `Trước: đề xuất ${cluster.id}; sau: loại bỏ. Không thay đổi thành viên cụm.`,
                                    )
                                  }}
                                >
                                  Loại bỏ đề xuất {cluster.id}
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      ))}
                      {!evidence.length && (
                        <p className="muted">
                          Chưa có thực thể trùng khớp. Phản ánh được theo dõi
                          độc lập.
                        </p>
                      )}
                      {(!report.reviewed || dirty) && (
                        <p className="extraction-note">
                          Lưu thông tin đã kiểm tra trước khi xác nhận liên kết.
                        </p>
                      )}
                    </Card>
                  )}
                </div>
              </div>
            </div>
          }
          history={<ReportHistory report={report} logs={logs} />}
        />
        {preview && (
          <Modal
            title="Bằng chứng giao dịch mô phỏng"
            onClose={() => setPreview(false)}
          >
            <div className="receipt-preview">
              <b>{report.bank || "NGÂN HÀNG MẪU"}</b>
              <div className="receipt-amount">
                {(report.amount * 1000000).toLocaleString("vi-VN")} đ
              </div>
              <p>
                <SensitiveValue
                  value={report.account}
                  label="tài khoản trên tài liệu mẫu"
                  name="account"
                  inline
                />{" "}
                ·{" "}
                {report.occurredTimeUnknown
                  ? "Không nhớ chính xác"
                  : formatDateTime(report.occurredAt)}
              </p>
              <div className="watermark">TÀI LIỆU GIẢ LẬP</div>
            </div>
          </Modal>
        )}
      </div>
    </ReportPrivacy>
  )
}
