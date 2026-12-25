# TRẠCH NHẬT ĐẠI QUÁI - TIEN.TQN v3.7.4 (25/12/2026)

Bản chỉ thay bảng giờ Quý Nhân trên v3.7.3. Không đổi cách tính Đại Quái; kết quả lọc (giờ, hạng, hạng con, điểm, thứ tự) giữ nguyên. Chỉ nhãn ★ Quý Nhân ở từng giờ đổi.

## Đổi
1. **Bảng giờ Quý Nhân Đăng Thiên Môn** (constants.js): thay bằng bảng đã đối chiếu nguồn ngoài. Chia ngày đêm: cố định từ giờ Mão tới giờ Dậu quanh năm, hai giờ này tính cho cả ngày lẫn đêm.
2. **Mười hai tiết** (Kinh trập, Thanh minh, Lập hạ…) trước đây để trống, nay có giờ Quý Nhân giống khí đứng trước.
3. Số phiên bản 3.7.4 ở thẻ `<meta name="version">` và dòng khởi động trong console.

## Nguồn
- Tài liệu Minh Việt tr.141-150: cách tính, cặp khí và tiết (tr.148).
- 易師匯, 贵人登天时速查 (ly.yishihui.net): bảng đủ 240 giờ, khớp cách tính.
- 择日选时主要方法 (Vương Minh, blog Sina) và Giờ Quý Đăng Thiên Môn (Sách Vũ Phác): bảng 12 khí x 10 can đã chia ngày đêm.
- Giờ Tối Thiện: Quý Nhân Đăng Thiên Môn (totha.info): Mão, Dậu dùng cho cả ngày và đêm, dẫn Hiệp Kỷ.
- Và các tài liệu tổng hợp khác.

## Kiểm thử
- `node tests/test_v36.js`: 92 đạt, 0 lỗi.
- 240 ô (24 tiết khí x 10 can) tính lại từ quy tắc, trùng bảng đã chốt.

## File đổi
constants.js, index.html, mobile-main.js, CHANGELOG_v3.7.4.md
