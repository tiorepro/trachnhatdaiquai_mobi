# TN Đại Quái v3.7.1 (21/12/2026)

Bản sửa nhỏ trên v3.7. Kết quả lọc (giờ, hạng, hạng con, điểm, thứ tự) không đổi so với v3.7 và v3.6.5.

## Sửa
1. **Lý do "Tọa không giao lưu niên" (sách 8.3) hiện lại đầy đủ.** v3.7 chỉ dùng phép kiểm sơ bộ của thẻ Năm nên có năm Tọa không giao lưu niên, kết quả 0 giờ mà không nêu lý do (ví dụ Tuổi 1993, Tọa 0°, năm 2026, Nhập trạch, Cơ bản). Nay cả thẻ Năm và thông báo "Không tìm thấy ngày nào" dùng đúng phép kiểm của bộ lọc (`toaGiaoLuuNien`), như v3.6.5.
2. **Năm xem 1900 không còn lỗi khi lọc.** Ngày trước Lập xuân của năm âm lịch 1900 thuộc năm Tiết 1899; `calculateAllYearlySats` nay nhận năm 1899. Dò năm gợi ý không vượt quá 2100.
3. **Màn hình không còn đứng khi thẻ Năm dò các năm gợi ý.** Khi đo năm khác, bộ lọc cứ 10 ngày nhường giao diện một lần. Trên máy thử, lần đứng lâu nhất giảm từ khoảng 1,8 giây xuống khoảng 0,1 giây. Số giờ đo được không đổi (25/25 tổ hợp).

## Kiểm thử
- `node tests/test_v36.js`: 92 đạt (85 cũ + 7 mới cho v3.7.1).
- `node tests/ui_test_jsdom.js` (cần `npm install jsdom`): không lỗi JS; dòng lưu niên kiểm ở thẻ Năm.
- So v3.7 và v3.7.1 trên 60 tổ hợp ngẫu nhiên: kết quả lọc giống hệt.
- Lưu ý: bộ 412 + 31 kiểm thử trong gói v3.7 gốc không có ở đây; nên giữ lại và chạy cùng.

## File đổi
mobile-ui.js, fengshui.js, tests/test_v36.js, tests/ui_test_jsdom.js, CHANGELOG_v3.7.1.md
