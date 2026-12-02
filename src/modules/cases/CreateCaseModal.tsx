import { useEffect, useRef, useState } from "react"
import type { CaseFile, Cluster } from "../../types/types"
import { Button, Field, Modal } from "../../components/common"
import { duplicateConsentKey, sameReportIds } from "./caseSources"

export default function CreateCaseModal({
  cluster,
  clusters,
  reportIds,
  reportCount,
  total,
  relatedCases,
  onOpenRelated,
  onClose,
  onCreate,
  onClusterChange,
}: {
  onClusterChange: (id: string) => void
  cluster: Cluster
  clusters: Cluster[]
  reportIds: string[]
  reportCount: number
  total: number
  relatedCases: CaseFile[]
  onOpenRelated: (id: string) => void
  onClose: () => void
  onCreate: (value: {
    name: string
    officer: string
    priority: string
    clusterId: string
    reportIds: string[]
    duplicateConsent?: string
  }) => boolean
}) {
  const [name, setName] = useState(
    `Xác minh ${cluster.name.toLowerCase()} ${cluster.id}`,
  )
  const signature = duplicateConsentKey(cluster.id, reportIds, relatedCases)
  const hasDuplicate = relatedCases.some((c) =>
    sameReportIds(c.reportIds, reportIds),
  )
  const [acknowledged, setAcknowledged] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const submitLock = useRef(false)
  useEffect(() => {
    setAcknowledged(null)
  }, [signature])
  const create = () => {
    if (submitLock.current || (hasDuplicate && acknowledged !== signature))
      return
    submitLock.current = true
    setSubmitting(true)
    const success = onCreate({
      name: name.trim(),
      officer: "Chưa phân công",
      priority: cluster.risk,
      clusterId: cluster.id,
      reportIds,
      duplicateConsent: hasDuplicate ? acknowledged! : undefined,
    })
    if (!success) {
      submitLock.current = false
      setSubmitting(false)
      setAcknowledged(null)
    }
  }
  return (
    <Modal
      title={`Tạo hồ sơ từ cụm ${cluster.id}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button
            disabled={
              submitting ||
              !name.trim() ||
              !reportIds.length ||
              (hasDuplicate && acknowledged !== signature)
            }
            onClick={create}
          >
            Xác nhận tạo hồ sơ
          </Button>
        </>
      }
    >
      <Field label="Chọn cụm nguồn">
        <select
          value={cluster.id}
          onChange={(e) => onClusterChange(e.target.value)}
        >
          {clusters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.id} · {c.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="linked-cluster">
        <span>CỤM LIÊN KẾT</span>
        <b>
          {cluster.id} · {cluster.name}
        </b>
        <small>
          {reportCount} phản ánh · {total} triệu đồng · Mức rủi ro{" "}
          {cluster.risk}
        </small>
      </div>
      {!!relatedCases.length && (
        <section
          className="related-source-cases"
          aria-label="Hồ sơ liên quan đã tồn tại"
        >
          <h3>Hồ sơ liên quan đã tồn tại</h3>
          {relatedCases.map((c) => (
            <article key={c.id}>
              <b>
                {c.id} · {c.name}
              </b>
              <p>
                {c.status} ·{" "}
                {sameReportIds(c.reportIds, reportIds)
                  ? "Cùng bộ phản ánh"
                  : "Khác bộ phản ánh"}
              </p>
              <small>Nguồn đã lưu: {c.reportIds.join(", ")}</small>
              <Button variant="secondary" onClick={() => onOpenRelated(c.id)}>
                Mở hồ sơ {c.id}
              </Button>
            </article>
          ))}
        </section>
      )}
      {hasDuplicate && (
        <label className="duplicate-case-consent">
          <input
            type="checkbox"
            checked={acknowledged === signature}
            onChange={(e) =>
              setAcknowledged(e.target.checked ? signature : null)
            }
          />
          Tôi đã kiểm tra hồ sơ cùng bộ phản ánh và vẫn muốn tạo hồ sơ mới.
        </label>
      )}
      <Field label="Tên hồ sơ" required>
        <input value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <p className="access-note">
        Hồ sơ mới chờ lãnh đạo phân công cán bộ xử lý. Mức ưu tiên ban đầu theo
        cụm: {cluster.risk}.
      </p>
    </Modal>
  )
}
