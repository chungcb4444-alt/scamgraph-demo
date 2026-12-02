import type { ReactNode } from "react"
import type { StaffAccount } from "../../types/types"
import {
  R,
  allowedScreens,
  type Screen,
} from "../../modules/authentication/access"
import AppearanceToggle from "./AppearanceToggle"
import BrandMark from "./BrandMark"
import Button from "./Button"
import Field from "./Field"

const navItems: { screen: Screen; label: string; icon: string }[] = [
  { screen: "dashboard", label: "Tổng quan", icon: "TQ" },
  { screen: "reports", label: "Phản ánh", icon: "PA" },
  { screen: "graph", label: "Phân tích liên kết", icon: "LK" },
  { screen: "alerts", label: "Cảnh báo", icon: "CB" },
  { screen: "cases", label: "Hồ sơ vụ việc", icon: "HS" },
  { screen: "accounts", label: "Tài khoản và phân quyền", icon: "PQ" },
  { screen: "logs", label: "Nhật ký hệ thống", icon: "NK" },
]

export default function AppChrome({
  actor,
  activeScreen,
  accounts,
  accountId,
  dirty,
  onNavigate,
  onSwitchAccount,
  onReset,
  onLogout,
  onFormDirty,
  children,
}: {
  actor: StaffAccount
  activeScreen: Screen
  accounts: StaffAccount[]
  accountId: string
  dirty: boolean
  onNavigate: (screen: Screen) => void
  onSwitchAccount: (id: string) => void
  onReset: () => void
  onLogout: () => void
  onFormDirty: () => void
  children: ReactNode
}) {
  const role = actor.role
  const citizen = actor.kind === "citizen"
  const admin = role === R.admin
  const labels: Partial<Record<Screen, string>> = {
    reports: citizen
      ? "Phản ánh của tôi"
      : role === R.reception
        ? "Tiếp nhận phản ánh"
        : role === R.analyst
          ? "Phản ánh phân tích"
          : "Phản ánh liên quan",
    cases: role === R.worker ? "Hồ sơ được giao" : "Hồ sơ vụ việc",
    dashboard: "Điều hành xử lý",
    "new-report": citizen ? "Gửi phản ánh" : "Tạo phiếu tiếp nhận",
  }

  return (
    <div
      className={`app-shell ${activeScreen === "new-report" ? "intake-shell" : ""} ${citizen ? "citizen-shell" : ""} ${admin ? "admin-shell" : ""}`}
    >
      <aside className="sidebar">
        <div className="brand">
          <BrandMark />
          <div className="brand-name">
            Phân Tích Và Truy Vết Tội Phạm Công Nghệ Cao
          </div>
        </div>
        <nav className="nav">
          {allowedScreens(actor).map((s) => {
            const base = navItems.find((n) => n.screen === s)
            return (
              <button
                key={s}
                className={`nav-item ${
                  activeScreen === s ||
                  (s === "reports" && activeScreen === "report-detail") ||
                  (s === "cases" && activeScreen === "case-detail")
                    ? "active"
                    : ""
                }`}
                onClick={() => onNavigate(s)}
              >
                <span className="nav-icon">{base?.icon || "PA"}</span>
                <span>{labels[s] || base?.label || s}</span>
              </button>
            )
          })}
        </nav>
        <div className="sidebar-foot">
          <div className="user-avatar">
            {actor.name
              .split(" ")
              .slice(-2)
              .map((x) => x[0])
              .join("")}
          </div>
          <div className="sidebar-user">
            <strong>{actor.name}</strong>
            <span>{role}</span>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <span className="current-unit">{actor.unitId}</span>
          <div className="top-actions">
            <span className="demo-label">Dữ liệu giả lập</span>
            <AppearanceToggle />
            <details className="account-tools">
              <summary>Tài khoản thử nghiệm</summary>
              <div className="account-popover">
                <Field label="Chuyển tài khoản thử nghiệm">
                  <select
                    value={accountId}
                    onChange={(e) => {
                      onSwitchAccount(e.target.value)
                      e.currentTarget
                        .closest("details")
                        ?.removeAttribute("open")
                    }}
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id} disabled={!a.active}>
                        {a.name} · {a.role}
                        {a.active ? "" : " (Đã khóa)"}
                      </option>
                    ))}
                  </select>
                </Field>
                <small>Tài khoản hiện tại: {actor.id}</small>
                {admin && (
                  <Button variant="ghost" onClick={onReset}>
                    Đặt lại dữ liệu thử nghiệm
                  </Button>
                )}
              </div>
            </details>
            <Button
              variant="ghost"
              onClick={() => {
                if (
                  dirty &&
                  !window.confirm(
                    "Đăng xuất và bỏ thay đổi chưa lưu? Bản nháp tiếp nhận được giữ riêng.",
                  )
                )
                  return
                onLogout()
              }}
            >
              Đăng xuất
            </Button>
          </div>
        </header>
        <main
          className={`content ${
            activeScreen === "reports"
              ? "reports-workspace"
              : activeScreen === "report-detail"
                ? "report-detail-workspace"
                : ""
          }`}
          onChangeCapture={(e) => {
            if (
              (e.target as HTMLElement).closest(
                ".entity-form,.reception-panel .role-form,.report-intake .intake-card,.modal",
              )
            )
              onFormDirty()
          }}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
