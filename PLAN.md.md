# Kế hoạch phát triển & hoàn thiện nhánh `refactor/src-structure`

- **Dự án:** ScamGraph Demo — Hệ thống Phân tích và Truy vết Tội phạm Công nghệ Cao
- **Tech stack:** React, TypeScript, Vite, CSS thuần (không Tailwind)
- **Nhánh gốc:** `refactor/src-structure`
- **Nguyên tắc bất di bất dịch:** Giữ nguyên ngôn ngữ giao diện tiếng Việt, giữ nguyên thiết kế tối giản phong cách cổng thông tin nghiệp vụ, và luôn đảm bảo `npx tsc --noEmit` + `npm run build` thành công sau mỗi bước.

---

## Phần A: Sửa lỗi trọng yếu ngay lập tức (Hotfix & Core Graph)

### 1. Sửa hiệu năng khởi tạo state trong `App.tsx`
- **Vấn đề:** `initialAccount()` và `migrateAccounts()` đang được truyền trực tiếp làm giá trị vào `useStoredState`, khiến chúng đọc/ghi `localStorage` ở mọi lần render.
- **Giải pháp:** Chuyển sang lazy initializer `useStoredState(() => initialAccount())`.

### 2. Khôi phục luồng dữ liệu "Gợi ý" trong `LinkGraph.tsx`
- **Vấn đề:** `App.tsx` đang lọc cứng `reports.filter(r => r.cluster === activeCluster.id)`, khiến đồ thị chỉ nhận các phản ánh đã xác nhận. Hệ quả là cạnh nét đứt "Gợi ý", trạng thái "Đã loại bỏ" và nút "Xác nhận liên kết" bị vô hiệu hóa hoàn toàn; bấm "Hủy xác nhận" làm phản ánh biến mất khỏi đồ thị.
- **Giải pháp:**
  - Viết selector thuần `selectGraphData(reports, activeClusterId)` trả về cả: (a) các phản ánh đã xác nhận thuộc cụm, và (b) các phản ánh ứng viên có ít nhất 1 thực thể trùng khớp nhưng chưa xác nhận và chưa bị loại.
  - Khi bấm "Hủy xác nhận" trên đồ thị, chuyển trạng thái phản ánh về ứng viên (cạnh nét đứt) thay vì xóa khỏi màn hình.

### 3. Đồng bộ phân trang thực thể & chuẩn hóa so khớp
- **Vấn đề:** `shownEntities` lấy 5 thực thể đầu tiên của toàn bộ cụm thay vì 5 thực thể gắn với các phản ánh đang hiển thị trên trang hiện tại → gây lỗi nút mồ côi và thiếu cạnh nối. Ngoài ra, `entitiesOf` phân biệt hoa/thường còn `sameValue` thì không → sinh nút trùng.
- **Giải pháp:**
  - Tạo hàm dùng chung `normalizeEntity(type, value)` (chuẩn hóa khoảng trắng, chữ thường, định dạng SĐT/STK/URL) áp dụng thống nhất cho `LinkGraph.tsx`, `ReportDetail` và `operations.ts`.
  - Tính `shownEntities` dựa trực tiếp trên tập các phản ánh đang hiển thị ở trang phân trang hiện tại.

---

## Phần B: Giai đoạn 1 — Dọn dẹp & chuẩn hóa kiến trúc `src/` (Không đổi hành vi)

### 1. Cấu hình kiểm tra & dọn mã chết
- Thêm script `"typecheck": "tsc --noEmit"` vào `package.json`.
- Xóa các biến/hàm/import không dùng (`OperationsTabs`, `pageTitle`, import thừa).
- Thống nhất quy tắc import (bỏ đuôi `.ts` trong `operations.ts` và `access.ts`).

### 2. Giải phẫu `App.tsx` (từ ~137 KB xuống dưới 400 dòng)
Tách tuần tự theo thứ tự an toàn từ dữ liệu ra giao diện (kiểm tra build sau mỗi bước):
1. **Dữ liệu mẫu:** Chuyển `reportTemplates`, `caseTemplates`, `clusters`, `logTemplates`, `makeSampleData` sang `src/data/seed.ts`.
2. **Lưu trữ:** Chuyển `useStoredState`, hằng số `STORAGE_KEYS` và logic `commit` sang `src/storage/`.
3. **Tiện ích & thành phần chung:** Chuyển `DetailRows`, `statusTone`, `getEntities` sang `src/components/common/` và `src/utils/`.
4. **Các màn hình nội tuyến:** Tách về đúng các module chức năng:
   - `Dashboard` → `src/modules/dashboard/`
   - `Reports`, `ReportTable`, `ReportDetail`, `CitizenReportView` → `src/modules/reports/`
   - `Alerts`, `AlertDetail` → `src/modules/alerts/`
   - `Cases`, `CaseDetail`, `CaseTab`, `CreateCaseModal`, `ReportModal` → `src/modules/cases/`
   - `Logs` → `src/modules/logs/`

### 3. Sắp xếp lại lớp lõi, kiểu dữ liệu và CSS
- Đưa `operations.ts` vào `src/core/`.
- Tách `modules/authentication/access.ts` thành 3 file rõ ràng: `permissions.ts`, `migrations.ts`, `accountSeeds.ts`.
- Chia `types.ts` thành các file theo miền nghiệp vụ (`report.ts`, `case.ts`, `account.ts`, `log.ts`, `cluster.ts`) và re-export tại `src/types/index.ts`.
- Gom các file CSS vá lỗi ở gốc (`workspace-polish.css`, `workflowFixes.css`, `roleWork.css`) về module tương ứng hoặc `src/styles/`, đặt import CSS lên đầu `main.tsx`.

---

## Phần C: Giai đoạn 2 — Nâng cấp tính năng lõi & trải nghiệm truy vết

1. **Cụm động (Dynamic Clustering):**
   - Bỏ danh sách cứng `["CUM-001", "CUM-002"]` trong `operations.ts` và `App.tsx`.
   - Tự động gom cụm theo thành phần liên thông (connected components) dựa trên chỉ mục thực thể đã xác nhận; hỗ trợ tạo cụm mới, gộp cụm và tách cụm.
2. **Tính điểm rủi ro & cảnh báo động:**
   - Thay thế các con số đóng cứng trong `getAlerts` / `Dashboard` (ví dụ `PA-013`, `85/72 điểm`) bằng công thức tính từ dữ liệu thật: số lượng phản ánh liên quan, số thực thể dùng chung, tổng thiệt hại và thời gian phát sinh gần nhất.
3. **Tương tác đồ thị & điều hướng:**
   - Bổ sung `setPointerCapture` khi kéo thả nút trên `LinkGraph` để không bị mất dấu chuột khi kéo nhanh; thêm `role="button"` và hỗ trợ phím tắt cho `.source-evidence`.
   - Thêm hash routing (`#/reports/PA-001`, `#/cases/...`) để dùng được nút Back trình duyệt và chia sẻ link trực tiếp.
   - Đồng bộ sự kiện `storage` giữa nhiều tab trình duyệt cho `reports`, `cases`, `logs`.

---

## Phần D: Giai đoạn 3 — Tối ưu hiệu năng & Type-safety (Chuẩn bị mở rộng)

1. **Siết chặt TypeScript:** Bật `strict` và `noUncheckedIndexedAccess`; thay thế các chuỗi trạng thái/vai trò bằng union type cố định; hợp nhất các trường trạng thái trùng lặp (`status`, `intakeStatus`, `analysisStatus`).
2. **Tối ưu render `LinkGraph.tsx`:** Tách phần tính toán tọa độ/cạnh sang `graphModel.ts` (hàm thuần), tách UI thành `GraphCanvas`, `GraphInspector`, `GraphToolbar`; dùng `ref` + `requestAnimationFrame` khi kéo nút và cache `measureText`.
3. **Tải trang & lưu trữ:** Dùng `React.lazy` cho `LinkGraph` và `ReportIntake`; giới hạn số lượng bản ghi lịch sử snapshot và nhật ký hệ thống để tránh đầy `localStorage`.