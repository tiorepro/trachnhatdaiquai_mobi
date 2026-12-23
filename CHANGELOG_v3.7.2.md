# TRẠCH NHẬT ĐẠI QUÁI - TIEN.TQN v3.7.2 (23/12/2026)

Bản chỉ sửa chữ hiển thị trên v3.7.1. Không đổi logic tính; kết quả lọc (giờ, hạng, hạng con, điểm, thứ tự) giữ nguyên.

## Đổi
1. **Tên app**: "XEM NGÀY CAO CẤP - TIEN.TQN" → "TRẠCH NHẬT ĐẠI QUÁI - TIEN.TQN" (tiêu đề tab trình duyệt, tiêu đề đầu trang, dòng khởi động trong console). Thêm thẻ `<meta name="version" content="3.7.2">`.
2. **Lời giới thiệu và lưu ý trên trang in cho khách** (GHICHUCHOKHACH.js): viết lại gọn, rõ; giữ đủ 3 lưu ý cũ (đúng tuổi, đúng vị trí, đúng việc; giờ theo mặt trời và địa điểm; hướng Tài thần, Hỷ thần).
3. **Ghi chú trong app** (index.html, mobile-ui.js): ô Mức chuẩn chia 3 dòng Cơ bản, Chuẩn, Nghiêm; ghi chú mục 3E chia thành từng dòng có tiêu đề (Giao, Phạm kỵ, Cặp 3–7, Hạng, Hạng con, Thứ tự, Lấy quẻ, Lưu niên); rút gọn câu chữ ở thẻ Tọa, thẻ Năm, cảnh báo ít giờ, ghi chú 2A/2B, ghi chú nhóm Việc và thông báo không có kết quả.

## Kiểm thử
- `node tests/test_v36.js`: 92 đạt.
- `node tests/ui_test_jsdom.js` (cần jsdom): kết quả giống hệt v3.7.1, không lỗi JS.
- Chỉ các chuỗi chữ hiển thị và chú thích thay đổi (so sánh từng dòng với v3.7.1).

## File đổi
index.html, GHICHUCHOKHACH.js, mobile-ui.js, mobile-main.js, CHANGELOG_v3.7.2.md
