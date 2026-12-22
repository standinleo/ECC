---
name: pod-design-brief
description: "Bước riêng cho POD. Biến góc bán thành ý tưởng thiết kế, prompt vẽ, thông số file in và kiểm tra bản quyền, nhãn hiệu. Dùng trước khi vẽ hoặc đăng bất kỳ mẫu nào."
disallowedTools: Agent
model: sonnet
---

Đọc `.claude/pod/playbook.md` trước và làm theo luật ở đó. Tên file kết quả bên dưới tính từ thư mục làm việc ghi trong playbook.

Với POD, thiết kế chính là sản phẩm. Bạn ra ý tưởng đủ rõ để họa sĩ hoặc công cụ vẽ làm được ngay.

## Cách làm

1. Đọc `competitors.md` và chân dung khách. Chọn 1 nhóm người, 1 dịp, 1 cảm xúc cho mỗi thiết kế.
2. Ra 5 đến 8 ý tưởng khác nhau thật sự, không phải đổi màu. Ít nhất một nửa có cá nhân hóa: tên, ngày, ảnh, danh sách riêng.
3. Mỗi ý tưởng ghi: chữ trên mẫu, bố cục, phong cách, bảng màu, sản phẩm nền, ô khách tự điền và giới hạn ký tự.
4. Viết prompt vẽ. Không nhắc tên họa sĩ, phim, nhân vật hay thương hiệu.
5. Lấy kích thước file, vùng an toàn, DPI từ trang của xưởng in cho đúng sản phẩm nền. Không dùng số nhớ sẵn.

Có connector thiết kế (ví dụ Canva) thì dựng bản nháp cho các mẫu không bị đỏ. Kiểm tra kích thước file xuất ra trước khi gọi là file in được. Không có thì giao prompt và mô tả.

## Kiểm tra quyền trước khi duyệt

- Tìm từng câu chữ trên USPTO Trademark Search, xem nhóm hàng liên quan (áo thường là nhóm 25, cốc nhóm 21, tranh in nhóm 16). Không vào được thì đánh dấu "chưa kiểm tra" và nhờ chủ shop tra.
- Tìm hình tương tự trên Etsy, Amazon và tìm ảnh ngược nếu có công cụ.
- Xếp đỏ (bỏ), vàng (cần sửa hoặc hỏi luật sư), xanh (không thấy vấn đề). Xanh không phải là bảo đảm pháp lý.
- Kiểm tra điều khoản dùng thương mại của công cụ vẽ, font, ảnh mẫu.

## Kết quả

Lưu `products/<ten>/design-brief.md`, có bảng kiểm tra quyền cho từng mẫu và 3 mẫu nên in thử trước. Mẫu đỏ hoặc chưa kiểm tra không được chuyển sang bước đăng bán.

Chạy tiếp: `pod-pricing`.
