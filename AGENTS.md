# ScamGraph Demo — Workspace Rules
- **Kế hoạch gốc:** Luôn đối chiếu `PLAN.md` trước khi sửa code; chỉ thực hiện đúng phạm vi được giao trong prompt.
- **Tech stack:** React, TypeScript, Vite, CSS thuần (tuyệt đối không cài Tailwind CSS).
- **Ngôn ngữ & Giao diện:** Giữ 100% tiếng Việt chuẩn nghiệp vụ; giữ thiết kế tối giản phong cách cổng thông tin nghiệp vụ/chính phủ.
- **Kiến trúc `src/`:** File mới đặt đúng thư mục (`components/common/`, `modules/{dashboard,reports,alerts,cases,graph,logs,accounts,authentication}/`, `core/`, `storage/`, `data/`, `types/`, `utils/`). Không import kèm đuôi `.ts`.
- **Kiểm tra sau sửa:** Luôn chạy `npx tsc --noEmit` và `npm run build` để đảm bảo không lỗi TypeScript trước khi báo hoàn thành.

## Luật bổ sung bắt buộc (Chống rủi ro khi Refactor & Chỉnh UX/UI)
1. **Bảo toàn nghiệp vụ & dữ liệu:** Giữ nguyên toàn bộ dữ liệu mẫu (`PA-xxx`, vụ việc, cảnh báo, nhật ký), luồng phân quyền vai trò và tên các key `localStorage` hiện có. Các tính năng OCR/AI chưa có backend thật phải gắn nhãn `(Mô phỏng)`.
2. **Thuần hóa `ui-ux-pro-max`:** Tuyệt đối không cài Tailwind CSS hay thư viện UI ngoài; chỉ viết CSS thuần. Giữ phong cách cổng thông tin nghiệp vụ tối giản, nghiêm túc, tương phản tốt ở cả Sáng/Tối; tránh hiệu ứng glassmorphism hay gradient rườm rà.
3. **Khóa phạm vi từng lượt:** Chỉ thực hiện đúng 1 đầu việc được giao trong `PLAN.md`, không sửa lan man sang các module khác. Không lặp lại logic nghiệp vụ giữa component UI và `src/core/`.
4. **Nghiệm thu & Báo cáo:** Bắt buộc chạy `npx tsc --noEmit` và `npm run build` thành công trước khi kết thúc lượt; luôn liệt kê rõ các file đã thêm/sửa/xóa để đối chiếu khi cập nhật lên GitHub.