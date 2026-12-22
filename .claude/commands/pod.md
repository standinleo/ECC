---
name: pod
description: "Điều phối bộ agent POD, chọn đúng agent cho việc đang cần và chạy theo thứ tự."
---

# /pod

Yêu cầu của chủ shop: $ARGUMENTS

1. Đọc `.claude/pod/playbook.md`, rồi `brand.md` và các file đã có trong thư mục làm việc.
2. Chọn agent trong bảng. Yêu cầu trống thì xem file nào còn thiếu và làm bước kế tiếp chưa xong.
3. Chạy một agent mỗi lần, đọc kết quả rồi mới chạy agent sau. Nói rõ với agent tên sản phẩm và file đầu vào.
4. Dừng khi gặp việc cần chủ shop duyệt, hoặc khi kết luận là bỏ sản phẩm.

| Thứ tự | Việc | Agent |
|---|---|---|
| 1 | Săn nỗi đau, chân dung khách | `pod-pain-research` |
| 2 | Soi Meta Ad Library | `pod-ad-scout` |
| 3 | Mổ xẻ đối thủ | `pod-competitor-teardown` |
| 4 | Ý tưởng thiết kế, kiểm tra bản quyền | `pod-design-brief` |
| 5 | Tính giá và gói | `pod-pricing` |
| 6 | Trang sản phẩm | `pod-product-page` |
| 7 | Kịch bản và chữ quảng cáo | `pod-creative` |
| 8 | Chạy và đọc ads | `pod-ads-manager` |
| 9 | Mở nước mới | `pod-geo-expansion` |
| Hằng ngày | Đơn, khách, email | `pod-operations` |
| Hằng ngày | Báo cáo lãi lỗ | `pod-daily-report` |
| Hằng tuần | Nội dung miễn phí cho page | `pod-organic-content` |

Kết thúc bằng tiếng Việt: kết quả chính, việc chủ shop cần làm, bước kế tiếp.
