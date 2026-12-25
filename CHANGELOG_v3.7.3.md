# TRẠCH NHẬT ĐẠI QUÁI - TIEN.TQN v3.7.3 (25/12/2026)

Bản chỉ sửa một tên nạp âm trên v3.7.2. Không đổi cách tính; kết quả lọc (giờ, hạng, hạng con, điểm, thứ tự) giữ nguyên.

## Đổi
1. **Nạp âm Mậu Thân, Kỷ Dậu**: "Đại Trạch Thổ" → "Đại Dịch Thổ", ở cả hai bảng Lục Thập Hoa Giáp và Lạc Thư (constants.js). Tên này hiện ở thẻ Tuổi và thẻ Năm. Nay giống web Xem Ngày Tốt Xấu.
2. Số phiên bản 3.7.3 ở thẻ `<meta name="version">` và dòng khởi động trong console.

Nguồn: tên do Thầy chọn ngày 25/12/2026. Từ kinh nghiệm và kiến thức riêng của Thầy.

## Kiểm thử
- `node tests/test_v36.js`: 92 đạt, 0 lỗi.
- So từng dòng với v3.7.2: chỉ khác tên nạp âm và số phiên bản.

## File đổi
constants.js, index.html, mobile-main.js, CHANGELOG_v3.7.3.md
