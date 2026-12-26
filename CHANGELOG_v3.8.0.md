# TRẠCH NHẬT ĐẠI QUÁI - TIEN.TQN v3.8.0 (27/12/2026)

Bản trước: 3.7.5. Cùng lõi tính với bot xem ngày 1.31.0.

## Đổi
1. **Hành và vận xét riêng, hành là điều kiện của hạng A** (giaocachcuc.js). Giờ hạng A phải đủ các điều kiện cũ và hợp về ngũ hành:
   - Tuổi–Tọa, Tuổi–Ngày, Tọa–Ngày đều hợp hành (không nhập Tọa thì chỉ xét Tuổi–Ngày).
   - Ít nhất 2 trong 3 trụ Giờ, Tháng, Năm hợp hành với Ngày.
   - Hợp hành: cùng hành, hợp thập, Hà Đồ, hợp ngũ, hợp thập ngũ, hoặc sinh nhập, khắc nhập (trụ nhận: Tuổi, Tọa, Ngày). Cặp 3–7 vẫn nhận kèm cảnh báo.
2. **Lý tưởng**: giờ hạng A mà vận cũng hợp như vậy, có nhãn riêng và xếp trước. Hạng con cũ (Lý tưởng, Tốt, Được) nay ghi là "Tứ trụ lý tưởng, tốt, được" để khỏi lẫn.
3. Hội chợ, triển lãm, bán đấu giá là việc ngắn ngày, không đòi giao với Tuổi, Tọa, nên được miễn điều kiện hành: hạng như 3.7.5, có dòng đếm hành và vận để tham khảo.
4. Giờ chỉ hợp về vận xuống hạng B, dòng "Chưa lên A" ghi rõ cặp nào chưa hợp hành.
5. Mỗi giờ có dòng đếm riêng: "Hành: nền …, trụ … · Vận: nền …, trụ …".
6. Ghi chú bộ lọc giải thích hành, vận và ô 2A, 2B. Các ô lọc tay, mức chuẩn, cách cục theo việc, phạm kỵ, thân duyên giữ nguyên. Không giờ nào bị mất khỏi danh sách, chỉ đổi hạng.

## Nguồn
- Tài liệu Học Viện Phong Thủy Minh Việt: hợp hành với Tọa và gia chủ (tr.60-61); vận không bắt buộc (tr.56); "Lý tưởng: Ngũ hành + Quái Vận đều hợp. Tốt: Ngũ hành hợp + Quái vận không hợp" (tr.77 mục 4); hợp ngũ, hợp thập ngũ của hành (tr.99-100, 109).
- Từ kinh nghiệm và kiến thức riêng của Thầy: hành là điều kiện bắt buộc của hạng A, kể cả cặp Tuổi–Tọa, vận chỉ cộng thêm; hợp ngũ, hợp thập ngũ dùng cho cả hành (tr.75 ghi chỉ dùng cho vận).
- Và các tài liệu tổng hợp khác.

## Kiểm thử
- `node tests/test_v36.js`: 112 đạt, 0 lỗi (92 phép cũ, 20 phép mới).
- Tắt luật mới thì hạng, nhãn, thứ tự như 3.7.5.
- Đã mở giao diện ở khổ điện thoại trên Chrome máy tính. Chưa mở trên điện thoại thật.

## File đổi
giaocachcuc.js, mobile-ui.js, index.html, mobile-main.js, tests/test_v36.js, CHANGELOG_v3.8.0.md
