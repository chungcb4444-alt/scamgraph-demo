import { useMemo, useState } from "react"
import type { LogItem } from "../../types/types"
import {
  Badge,
  Card,
  DataTable,
  EmptyState,
  FilterField,
  PageHeader,
} from "../../components/common"
import { dayKey, formatDateTime } from "../../utils/demoTime"

export default function Logs({
  logs,
  onOpen,
}: {
  logs: LogItem[]
  onOpen: (x: LogItem) => void
}) {
  const [q, setQ] = useState("")
  const [action, setAction] = useState("Tất cả thao tác")
  const [user, setUser] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const actions = Array.from(new Set(logs.map((x) => x.action)))
  const filtered = useMemo(
    () =>
      logs.filter(
        (x) =>
          `${x.user} ${x.target} ${x.action} ${x.detail || ""}`
            .toLowerCase()
            .includes(q.toLowerCase()) &&
          (action === "Tất cả thao tác" || x.action === action) &&
          (!user || x.user === user) &&
          (!from || dayKey(x.time) >= from) &&
          (!to || dayKey(x.time) <= to),
      ),
    [logs, q, action, user, from, to],
  )
  return (
    <div className="page-stack">
      <PageHeader
        title="Nhật ký hệ thống"
        description="Theo dõi thao tác và thay đổi dữ liệu trong môi trường demo."
        action={<Badge tone="green">Ghi nhận tự động</Badge>}
      />
      <Card className="filter-card audit-filter">
        <FilterField label="Tìm kiếm">
          <div className="search-wrap">
            <span>⌕</span>
            <input
              placeholder="Tìm tài khoản, đối tượng..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </FilterField>
        <FilterField label="Thao tác">
          <select value={action} onChange={(e) => setAction(e.target.value)}>
            <option>Tất cả thao tác</option>
            {actions.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Người thao tác">
          <select value={user} onChange={(e) => setUser(e.target.value)}>
            <option value="">Tất cả tài khoản</option>
            {Array.from(new Set(logs.map((x) => x.user))).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Từ ngày">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </FilterField>
        <FilterField label="Đến ngày">
          <input
            type="date"
            min={from}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </FilterField>
      </Card>
      <Card className="table-card audit-card">
        <DataTable>
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Tài khoản</th>
              <th>Vai trò</th>
              <th>Thao tác</th>
              <th>Đối tượng tác động</th>
              <th>Kết quả</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((x, i) => (
              <tr key={`${x.time}-${i}`} onClick={() => onOpen(x)}>
                <td className="num-cell">{formatDateTime(x.time)}</td>
                <td>
                  <b>{x.user}</b>
                </td>
                <td>{x.role}</td>
                <td>
                  <span className="action-tag">{x.action}</span>
                  {x.detail && (
                    <details
                      className="audit-changes"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <summary>Chi tiết thay đổi</summary>
                      <p>{x.detail}</p>
                      <button className="text-action" onClick={() => onOpen(x)}>
                        Mở sự kiện
                      </button>
                    </details>
                  )}
                </td>
                <td>
                  <b className="id-link">{x.target}</b>
                </td>
                <td>
                  <Badge
                    tone={
                      x.result === "Thành công"
                        ? "green"
                        : x.result === "Cảnh báo"
                          ? "orange"
                          : "red"
                    }
                  >
                    {x.result}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
        {!filtered.length && (
          <EmptyState>Không có sự kiện phù hợp bộ lọc.</EmptyState>
        )}
      </Card>
    </div>
  )
}
