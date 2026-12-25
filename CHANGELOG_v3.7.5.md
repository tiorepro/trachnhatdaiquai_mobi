# TRẠCH NHẬT ĐẠI QUÁI - TIEN.TQN v3.7.5 (26/12/2026)

Bản chỉ thêm một ghi chú trên v3.7.4. Không đổi cách tính Đại Quái; giờ, hạng, hạng con, điểm và thứ tự giữ nguyên.

## Thêm
1. **Đại Quái giữa hai tuổi** (mobile-ui.js): khi nhập Tuổi xem 2, thẻ Tuổi có thêm dòng ghi hai tuổi hợp hay kỵ theo Đại Quái, cùng câu chữ với bot 1.27.0. Chỉ để tham khảo, không loại giờ. Bản in cho khách không có dòng này.
2. Số phiên bản 3.7.5 ở thẻ `<meta name="version">` và dòng khởi động trong console.

## Nguồn
- Tài liệu Học Viện Phong Thủy Minh Việt: phạm kỵ (tr.88-100), thân duyên cứu xung (tr.110-111).
- Tổng hợp Huyền Không Đại Quái V2, tài liệu của Thầy: quy tắc giao.
- Từ kinh nghiệm và kiến thức riêng của Thầy: mỗi tuổi xét riêng, quan hệ giữa hai tuổi chỉ ghi chú.
- Và các tài liệu tổng hợp khác.

## Kiểm thử
- `node tests/test_v36.js`: 92 đạt, 0 lỗi.
- 8.281 cặp tuổi (1940 đến 2030): câu ghi chú trùng từng chữ với bot 1.27.0.

## File đổi
index.html, mobile-main.js, mobile-ui.js, CHANGELOG_v3.7.5.md
