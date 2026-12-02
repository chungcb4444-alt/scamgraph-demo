import type { StaffAccount } from "../../types/types"

export const R = {
  citizen: "Người dân / Tổ chức",
  reception: "Cán bộ tiếp nhận",
  analyst: "Cán bộ phân tích",
  worker: "Cán bộ xử lý hồ sơ",
  leader: "Lãnh đạo theo dõi",
  supervisor: "Kiểm tra, giám sát",
  admin: "Quản trị hệ thống",
} as const

export const UNIT = "Đơn vị nghiệp vụ A"

export const accountSeeds: StaffAccount[] = [
  {
    id: "cong.dan.demo",
    name: "Nguyễn Hoàng Minh",
    role: R.citizen,
    unitId: UNIT,
    active: true,
    kind: "citizen",
  },
  {
    id: "tiep.nhan.demo",
    name: "Trần Minh Tuấn",
    role: R.reception,
    unitId: UNIT,
    active: true,
    kind: "staff",
  },
  {
    id: "phan.tich.demo",
    name: "Nguyễn Xuân Sơn",
    role: R.analyst,
    unitId: UNIT,
    active: true,
    kind: "staff",
  },
  {
    id: "xu.ly.demo",
    name: "Lê Minh Anh",
    role: R.worker,
    unitId: UNIT,
    active: true,
    kind: "staff",
  },
  {
    id: "xu.ly.huy",
    name: "Trần Quốc Huy",
    role: R.worker,
    unitId: UNIT,
    active: true,
    kind: "staff",
  },
  {
    id: "lanh.dao.demo",
    name: "Nguyễn Duy Hoàng",
    role: R.leader,
    unitId: UNIT,
    active: true,
    kind: "staff",
  },
  {
    id: "giam.sat.demo",
    name: "Lê Quốc Bảo",
    role: R.supervisor,
    unitId: UNIT,
    active: true,
    kind: "staff",
  },
  {
    id: "quan.tri.demo",
    name: "Quản trị hệ thống",
    role: R.admin,
    unitId: UNIT,
    active: true,
    kind: "staff",
  },
]

// Update only former placeholder names; account identity and permissions stay intact.
export const formerStaffNames: Record<string, string> = {
  "Nguyễn Phân Tích": "Nguyễn Xuân Sơn",
  "Nguyễn Lãnh Đạo": "Nguyễn Duy Hoàng",
  "Nguyễn Tiếp Nhận": "Trần Minh Tuấn",
  "Nguyễn Giám Sát": "Lê Quốc Bảo",
}

export function renameStaffAccount(account: StaffAccount): StaffAccount {
  const seed = accountSeeds.find((a) => a.id === account.id)
  return account.kind === "staff" &&
    seed &&
    formerStaffNames[account.name] === seed.name
    ? { ...account, name: seed.name }
    : account
}

export const accountForRole = (role: string) =>
  accountSeeds.find((a) => a.role === role)?.id || "phan.tich.demo"

export function initialAccount() {
  try {
    const id =
      JSON.parse(localStorage.getItem("scamgraph-demo-account") || "null") ||
      accountForRole(
        JSON.parse(localStorage.getItem("scamgraph-demo-role") || "null"),
      )
    for (const suffix of ["form", "step"]) {
      const oldKey = `scamgraph-demo-wizard-${suffix}`,
        raw = localStorage.getItem(oldKey),
        key = `scamgraph-intake:${id}:${suffix}`
      if (raw !== null) {
        if (!localStorage.getItem(key)) localStorage.setItem(key, raw)
        localStorage.setItem(`${oldKey}:account-migration-backup`, raw)
        localStorage.removeItem(oldKey)
      }
    }
    return id as string
  } catch {
    return "phan.tich.demo"
  }
}

export function migrateAccounts() {
  try {
    const old = JSON.parse(
      localStorage.getItem("scamgraph-demo-account-roles") || "{}",
    )
    return accountSeeds.map((a) => ({
      ...a,
      role:
        a.kind === "staff" &&
        Object.values(R)
          .filter((r) => r !== R.citizen)
          .includes(old[a.id])
          ? old[a.id]
          : a.role,
    }))
  } catch {
    return accountSeeds
  }
}
