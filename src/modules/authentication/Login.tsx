import { useEffect, useState } from "react"
import AppearanceToggle from "../../components/common/AppearanceToggle"
import BrandMark from "../../components/common/BrandMark"
import { Button, Field, Modal } from "../../components/common"
import "./login.css"

type Destination = "dashboard" | "new-report" | "accounts"
const demoRoles: { role: string; account: string; destination: Destination }[] =
  [
    {
      role: "Người dân / Tổ chức",
      account: "cong.dan.demo",
      destination: "new-report",
    },
    {
      role: "Cán bộ tiếp nhận",
      account: "tiep.nhan.demo",
      destination: "dashboard",
    },
    {
      role: "Cán bộ phân tích",
      account: "phan.tich.demo",
      destination: "dashboard",
    },
    {
      role: "Cán bộ xử lý hồ sơ",
      account: "xu.ly.demo",
      destination: "dashboard",
    },
    {
      role: "Lãnh đạo theo dõi",
      account: "lanh.dao.demo",
      destination: "dashboard",
    },
    {
      role: "Quản trị hệ thống",
      account: "quan.tri.demo",
      destination: "accounts",
    },
    {
      role: "Kiểm tra, giám sát",
      account: "giam.sat.demo",
      destination: "dashboard",
    },
  ]

type TracerNodeType = "account" | "report" | "phone" | "person" | "website"
type TracerNode = {
  id: string
  label: string
  subLabel?: string
  typeLabel: string
  type: TracerNodeType
  x: number
  y: number
  r: number
}
const CENTER_ID = "DEMO-TK-001"
const TRACER_NODES: TracerNode[] = [
  {
    id: CENTER_ID,
    label: CENTER_ID,
    subLabel: "VCB",
    typeLabel: "TÀI KHOẢN · VCB",
    type: "account",
    x: 270,
    y: 175,
    r: 24,
  },
  {
    id: "PA-001",
    label: "PA-001",
    typeLabel: "PHẢN ÁNH",
    type: "report",
    x: 96,
    y: 82,
    r: 18,
  },
  {
    id: "PA-002",
    label: "PA-002",
    typeLabel: "PHẢN ÁNH",
    type: "report",
    x: 96,
    y: 268,
    r: 18,
  },
  {
    id: "DEMO-SDT-001",
    label: "DEMO-SDT-001",
    typeLabel: "ĐIỆN THOẠI",
    type: "phone",
    x: 386,
    y: 74,
    r: 18,
  },
  {
    id: "Nguyễn Văn A*",
    label: "Nguyễn Văn A*",
    typeLabel: "ĐỐI TƯỢNG",
    type: "person",
    x: 454,
    y: 185,
    r: 19,
  },
  {
    id: "xacminh-demo.example",
    label: "xacminh-demo.example",
    typeLabel: "WEBSITE",
    type: "website",
    x: 392,
    y: 286,
    r: 18,
  },
]
const TRACER_EDGES = [
  {
    source: "PA-001",
    target: CENTER_ID,
    label: "chuyển tiền đến",
    verified: true,
    dur: "2.2s",
    begin: "0s",
  },
  {
    source: "PA-001",
    target: "DEMO-SDT-001",
    label: "gọi điện/liên hệ",
    verified: true,
    dur: "2.8s",
    begin: "0.4s",
  },
  {
    source: "PA-001",
    target: "xacminh-demo.example",
    label: "truy cập",
    verified: false,
    dur: "3.2s",
    begin: "0.9s",
  },
  {
    source: "PA-002",
    target: CENTER_ID,
    label: "chuyển tiền đến",
    verified: true,
    dur: "2.4s",
    begin: "0.7s",
  },
  {
    source: "PA-002",
    target: "DEMO-SDT-001",
    label: "gọi điện/liên hệ",
    verified: false,
    dur: "3s",
    begin: "1.2s",
  },
  {
    source: "DEMO-SDT-001",
    target: "Nguyễn Văn A*",
    label: "đứng tên/liên hệ",
    verified: false,
    dur: "2.1s",
    begin: "0.3s",
  },
  {
    source: "Nguyễn Văn A*",
    target: CENTER_ID,
    label: "đứng tên TK",
    verified: true,
    dur: "2s",
    begin: "1s",
  },
  {
    source: "xacminh-demo.example",
    target: CENTER_ID,
    label: "gắn mã QR",
    verified: false,
    dur: "2.5s",
    begin: "0.6s",
  },
]

function tracerEdgePath(edge: (typeof TRACER_EDGES)[number]) {
  const s = TRACER_NODES.find((n) => n.id === edge.source)!
  const t = TRACER_NODES.find((n) => n.id === edge.target)!
  const dx = t.x - s.x
  const dy = t.y - s.y
  const dist = Math.hypot(dx, dy) || 1
  const ux = dx / dist
  const uy = dy / dist
  const x1 = s.x + ux * (s.r + 3)
  const y1 = s.y + uy * (s.r + 3)
  const x2 = t.x - ux * (t.r + 8)
  const y2 = t.y - uy * (t.r + 8)
  return {
    d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    mx: ((x1 + x2) / 2).toFixed(1),
    my: ((y1 + y2) / 2).toFixed(1),
  }
}

function TracerIcon({ type }: { type: TracerNodeType }) {
  const props = {
    stroke: "currentColor",
    strokeWidth: type === "account" ? 1.8 : 1.6,
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  } as const
  if (type === "account")
    return (
      <g transform="translate(-8,-8)" {...props}>
        <path d="M8 1.5L2.5 3.8v4.1c0 3.3 2.3 5.9 5.5 6.8 3.2-.9 5.5-3.5 5.5-6.8V3.8L8 1.5z" />
        <path d="M5.6 8.1l1.7 1.7 3.3-3.4" />
      </g>
    )
  if (type === "phone")
    return (
      <g transform="translate(-7,-7)" {...props}>
        <path d="M12 9.8v1.6a1.1 1.1 0 0 1-1.2 1.1 10.6 10.6 0 0 1-4.6-1.7 10.2 10.2 0 0 1-3.2-3.2A10.6 10.6 0 0 1 1.3 3a1.1 1.1 0 0 1 1.1-1.2H4a1.1 1.1 0 0 1 1.1.9c.1.5.2 1 .4 1.5a1.1 1.1 0 0 1-.2 1.1l-.7.7a8.5 8.5 0 0 0 3.2 3.2l.7-.7a1.1 1.1 0 0 1 1.1-.2c.5.2 1 .3 1.5.4a1.1 1.1 0 0 1 .9 1.1z" />
      </g>
    )
  if (type === "website")
    return (
      <g transform="translate(-7,-7)" {...props}>
        <circle cx="7" cy="7" r="5.5" />
        <line x1="1.5" y1="7" x2="12.5" y2="7" />
        <path d="M7 1.5a8 8 0 0 1 2.2 5.5A8 8 0 0 1 7 12.5 8 8 0 0 1 4.8 7 8 8 0 0 1 7 1.5z" />
      </g>
    )
  if (type === "person")
    return (
      <g transform="translate(-7,-7)" {...props}>
        <circle cx="7" cy="4.5" r="2.6" />
        <path d="M2 12.5c.8-2.4 2.8-3.5 5-3.5s4.2 1.1 5 3.5" />
      </g>
    )
  return (
    <g transform="translate(-7,-7)" {...props}>
      <path d="M8.5 1.5H4A1.5 1.5 0 0 0 2.5 3v8A1.5 1.5 0 0 0 4 12.5h6a1.5 1.5 0 0 0 1.5-1.5V4.5z" />
      <polyline points="8.5 1.5 8.5 4.5 11.5 4.5" />
    </g>
  )
}

export default function Login({
  onLogin,
}: {
  onLogin: (role: string, screen: Destination) => void
}) {
  const [authOpen, setAuthOpen] = useState(false)
  const [selected, setSelected] = useState(2)
  const [account, setAccount] = useState(demoRoles[2].account)
  const [password, setPassword] = useState("demo1234")
  const [showPassword, setShowPassword] = useState(false)
  const [modal, setModal] = useState<"vneid" | "forgot" | null>(null)
  const [error, setError] = useState("")
  const [tracerNode, setTracerNode] = useState(CENTER_ID)
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedMotion(query.matches)
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  const centerNode = TRACER_NODES[0]
  const activeTracerNode =
    TRACER_NODES.find((n) => n.id === tracerNode) ?? centerNode
  const linkedNodes = new Set([tracerNode])
  const linkedEdges = new Set<number>()
  TRACER_EDGES.forEach((edge, index) => {
    if (edge.source === tracerNode || edge.target === tracerNode) {
      linkedEdges.add(index)
      linkedNodes.add(edge.source)
      linkedNodes.add(edge.target)
    }
  })
  const tracerRelCount = TRACER_EDGES.filter(
    (edge) => edge.source === tracerNode || edge.target === tracerNode,
  ).length
  const enter = () =>
    onLogin(demoRoles[selected].role, demoRoles[selected].destination)
  return (
    <div className="access-page">
      <header className="access-site-header">
        <a href="#" className="access-site-brand">
          <BrandMark />
          <span>SCAMGRAPH</span>
        </a>
        <div className="access-header-tools">
          <span className="portal-label">Cổng thông tin nghiệp vụ</span>
          <AppearanceToggle />
        </div>
      </header>
      <main className="sample-hero">
        <section
          className="tracer-scene"
          aria-label="Minh họa mạng liên kết giả lập"
        >
          <div className="tracer-board">
            <div className="tracer-toolbar">
              <div className="toolbar-left">
                <span className="tracer-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="tracer-title mono">NETWORK TRACER v2.0</span>
              </div>
              <div className="toolbar-right">
                <span className="tracer-live-pill">
                  <span className="live-dot" aria-hidden="true" />
                  Đang quét
                </span>
                <span className="tracer-badge">Mô phỏng</span>
              </div>
            </div>
            <div className="tracer-viewport">
              <div className="scanner-line" aria-hidden="true" />
              <svg
                className="tracer-svg"
                viewBox="0 0 540 350"
                role="group"
                aria-label="Đồ thị liên kết thực thể giả lập"
                onClick={() => setTracerNode(CENTER_ID)}
              >
                <defs>
                  {(["verified", "suggested"] as const).map((kind) =>
                    ["", "-active"].map((suffix) => (
                      <marker
                        key={`${kind}${suffix}`}
                        id={`tracer-arr-${kind}${suffix}`}
                        viewBox="0 0 10 10"
                        refX="9"
                        refY="5"
                        markerUnits="userSpaceOnUse"
                        markerWidth={suffix ? 11 : 10}
                        markerHeight={suffix ? 11 : 10}
                        orient="auto"
                      >
                        <path
                          d="M 0 1.5 L 10 5 L 0 8.5 z"
                          className={`mk-${kind}${suffix}`}
                        />
                      </marker>
                    )),
                  )}
                </defs>
                <g aria-hidden="true">
                  <circle
                    cx={centerNode.x}
                    cy={centerNode.y}
                    r={centerNode.r}
                    className="radar-ring"
                  />
                  <circle
                    cx={centerNode.x}
                    cy={centerNode.y}
                    r={centerNode.r}
                    className="radar-ring delay"
                  />
                </g>
                {TRACER_EDGES.map((edge, index) => {
                  const path = tracerEdgePath(edge)
                  const active = linkedEdges.has(index)
                  const kind = edge.verified ? "verified" : "suggested"
                  return (
                    <path
                      key={`edge-${index}`}
                      d={path.d}
                      className={`tracer-edge-line is-${kind} ${active ? "is-active" : "is-dim"} ${
                        !edge.verified && !reducedMotion
                          ? "edge-dashed-flow"
                          : ""
                      }`}
                      markerEnd={`url(#tracer-arr-${kind}${active ? "-active" : ""})`}
                    />
                  )
                })}
                {!reducedMotion &&
                  TRACER_EDGES.map((edge, index) => {
                    const active = linkedEdges.has(index)
                    return (
                      <circle
                        key={`packet-${index}`}
                        r={active ? 3.2 : 2.2}
                        className={`tracer-packet is-${edge.verified ? "verified" : "suggested"} ${active ? "is-active" : "is-dim"}`}
                      >
                        <animateMotion
                          dur={edge.dur}
                          begin={edge.begin}
                          repeatCount="indefinite"
                          path={tracerEdgePath(edge).d}
                        />
                      </circle>
                    )
                  })}
                {TRACER_EDGES.map((edge, index) => {
                  const path = tracerEdgePath(edge)
                  const active = linkedEdges.has(index)
                  const width = Math.max(54, edge.label.length * 5.4 + 14)
                  return (
                    <g
                      key={`label-${index}`}
                      transform={`translate(${path.mx},${path.my})`}
                      className={`tracer-edge-label is-${edge.verified ? "verified" : "suggested"} ${active ? "is-active" : "is-dim"}`}
                      aria-hidden="true"
                    >
                      <rect
                        x={-width / 2}
                        y={-8.5}
                        width={width}
                        height={17}
                        rx={4}
                      />
                      <text y={3} textAnchor="middle">
                        {edge.label}
                      </text>
                    </g>
                  )
                })}
                {TRACER_NODES.map((node, index) => {
                  const selected = node.id === tracerNode
                  const connected = linkedNodes.has(node.id)
                  return (
                    <g
                      key={node.id}
                      className={`tracer-entity node-${node.type} ${selected ? "is-selected" : ""} ${connected ? "" : "is-dim"}`}
                      transform={`translate(${node.x},${node.y})`}
                      role="button"
                      tabIndex={0}
                      aria-label={`${node.label} - ${node.typeLabel}`}
                      aria-pressed={selected}
                      onClick={(e) => {
                        e.stopPropagation()
                        setTracerNode(node.id)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          e.stopPropagation()
                          setTracerNode(node.id)
                        } else if (e.key === "Escape") {
                          setTracerNode(CENTER_ID)
                        }
                      }}
                    >
                      {node.id === CENTER_ID ? (
                        <circle
                          r={node.r}
                          className="tracer-core-glow"
                          aria-hidden="true"
                        />
                      ) : (
                        <circle
                          r={node.r}
                          className="node-ping"
                          style={{
                            animationDelay: `${(index * 0.55).toFixed(2)}s`,
                          }}
                          aria-hidden="true"
                        />
                      )}
                      <circle r={node.r} className="node-circle" />
                      <TracerIcon type={node.type} />
                      <text
                        className="node-label"
                        y={node.r + 14}
                        textAnchor="middle"
                      >
                        {node.label}
                      </text>
                      {node.subLabel && (
                        <text
                          className="node-sub"
                          y={node.r + 26}
                          textAnchor="middle"
                        >
                          {node.subLabel}
                        </text>
                      )}
                    </g>
                  )
                })}
              </svg>
            </div>
            <div className="tracer-bottom">
              <div className="entity-meta" aria-live="polite">
                <small>
                  THỰC THỂ MINH HỌA · {activeTracerNode.typeLabel}
                </small>
                <div className="entity-meta-value">
                  <span className="mono">{activeTracerNode.label}</span>
                  <span className="entity-rel-count">
                    {tracerRelCount} liên kết
                  </span>
                </div>
              </div>
              <div className="tracer-bottom-right">
                <div className="tracer-legend">
                  <span className="legend-item">
                    <span className="legend-solid" aria-hidden="true" />
                    Xác nhận
                  </span>
                  <span className="legend-item">
                    <span className="legend-dashed" aria-hidden="true" />
                    Gợi ý
                  </span>
                </div>
                <span className="tracer-status">● Liên kết giả lập</span>
              </div>
            </div>
          </div>
        </section>
        <section className="sample-message">
          <span className="sample-status">● Môi trường trình diễn</span>
          <h1>
            Phân Tích Và Truy Vết
            <br />
            <span>Tội Phạm Công Nghệ Cao</span>
          </h1>
          <p className="hero-desc">
            Nền tảng chuyên trách hỗ trợ nghiệp vụ điều tra, phân tích mạng lưới
            liên kết và đối chiếu nguồn phản ánh lừa đảo trên không gian mạng.
          </p>
          <div className="sample-ctas">
            <button
              className="access-vneid"
              onClick={() => {
                setAuthOpen(false)
                setModal("vneid")
              }}
            >
              <span className="vneid-star" aria-hidden="true">
                ★
              </span>
              <span>Đăng nhập bằng VNeID</span>
              <small>mô phỏng</small>
            </button>
            <button
              className="sample-account"
              onClick={() => setAuthOpen(true)}
            >
              Tài khoản Cán bộ
            </button>
          </div>
          <p className="sample-demo-note">
            Demo — dữ liệu giả lập. VNeID không kết nối thật.
          </p>
        </section>
      </main>
      {authOpen && (
        <Modal title="Xác thực hệ thống" onClose={() => setAuthOpen(false)}>
          <div className="access-card">
            <p className="auth-subtitle">
              Chọn phương thức đăng nhập để vào bàn làm việc
            </p>
            <button
              className="access-vneid btn-full"
              onClick={() => {
                setAuthOpen(false)
                setModal("vneid")
              }}
            >
              Đăng nhập bằng VNeID · mô phỏng
            </button>
            <div className="auth-divider">HOẶC TÀI KHOẢN DEMO</div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (
                  account.trim() !== demoRoles[selected].account ||
                  password !== "demo1234"
                ) {
                  setError(
                    "Chỉ dùng tài khoản mẫu đã chọn và mật khẩu demo1234.",
                  )
                  return
                }
                setError("")
                enter()
              }}
            >
              <Field label="Vai trò demo">
                <select
                  value={selected}
                  onChange={(e) => {
                    const index = Number(e.target.value)
                    setSelected(index)
                    setAccount(demoRoles[index].account)
                    setPassword("demo1234")
                    setError("")
                  }}
                >
                  {demoRoles.map((item, index) => (
                    <option key={item.role} value={index}>
                      {item.role}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Tài khoản">
                <input
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  required
                  placeholder="Mã cán bộ hoặc tên người dùng mẫu"
                />
              </Field>
              <label className="field" htmlFor="demo-password">
                <span className="field-label">Mật khẩu</span>
                <div className="access-password">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="demo-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="off"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                      {showPassword && <path d="m3 3 18 18" />}
                    </svg>
                  </button>
                </div>
              </label>
              <button
                type="button"
                className="access-forgot"
                onClick={() => {
                  setAuthOpen(false)
                  setModal("forgot")
                }}
              >
                Bạn quên mật khẩu?
              </button>
              {error && (
                <p className="access-error" role="alert">
                  {error}
                </p>
              )}
              <Button type="submit" className="full">
                Đăng nhập
              </Button>
            </form>
            <p className="access-demo">
              Chỉ dùng tài khoản mẫu có sẵn. Không nhập thông tin thật.
            </p>
          </div>
        </Modal>
      )}
      {modal && (
        <Modal
          title={
            modal === "vneid" ? "VNeID · mô phỏng" : "Thông tin tài khoản demo"
          }
          onClose={() => setModal(null)}
          footer={
            modal === "vneid" ? (
              <Button onClick={enter}>Tiếp tục bằng tài khoản demo</Button>
            ) : undefined
          }
        >
          {modal === "vneid" ? (
            <>
              <div className="access-qr" aria-hidden="true">
                <svg viewBox="0 0 100 100">
                  <path
                    d="M8 8h27v27H8Zm57 0h27v27H65ZM8 65h27v27H8Z"
                    fill="none"
                    stroke="#0b1321"
                    strokeWidth="6"
                  />
                  <path
                    d="M17 17h9v9h-9Zm57 0h9v9h-9ZM17 74h9v9h-9ZM43 8h8v17h-8Zm0 30h14v14H43Zm22 5h8v20h-8Zm17 0h10v8H82ZM43 65h8v27h-8Zm16 11h14v8H59Zm23-11h10v27H82ZM8 43h21v9H8Z"
                    fill="#0b1321"
                  />
                </svg>
                <span>QR MINH HỌA</span>
              </div>
              <p>
                Không quét bằng ứng dụng thật. Không kết nối VNeID hoặc thu thập
                thông tin định danh.
              </p>
              <p className="muted">
                Tiếp tục với vai trò: {demoRoles[selected].role}.
              </p>
            </>
          ) : (
            <p>
              Tài khoản demo được điền sẵn khi chọn vai trò. Mật khẩu mẫu:{" "}
              <b>demo1234</b>. Chức năng khôi phục mật khẩu thật chưa được triển
              khai.
            </p>
          )}
        </Modal>
      )}
    </div>
  )
}
