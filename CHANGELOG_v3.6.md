# CHANGELOG v3.6 (20/12/2026)

Theo các mục Thầy chốt trong tài liệu "Rà soát app Trạch nhật Đại Quái v3.5".

## Sửa lỗi
- **Tọa đúng quẻ theo độ số (L1).** Tọa rơi vào 4 Can Chi lặp (Phục/Khôn, Cách/Ly, Cấu/Càn, Mông/Khảm) trước đây bị tính thành quẻ Phụ Mẫu. Nay `findDataByDegree` trả thêm `que`; bộ giải huyết thống, bộ giao, phạm kỵ, điểm và hiển thị đều dùng đúng quẻ đó.
- **Hạng A cho việc không đòi Tam Tài giao (L2).** Hội chợ, triển lãm, đấu giá nay lên hạng A khi đủ 3 trụ giao Ngày, không phạm kỵ, đúng cách cục đồng quái.
- **Điểm Giờ–Ngày và điểm 🔆 (L4).** Dùng Hành/Vận của đúng quẻ đã chọn, không lấy phần tử đầu của mảng.
- **Ô lọc "Nhị Hợp" (2D).** Bản cũ so với chữ "Lục Hợp" nên chọn Nhị Hợp không bao giờ đạt. Đã sửa.
- **Tam Hợp cùng một Chi.** Bản cũ tính Tý–Tý là Tam Hợp. Nay không tính.

## Quy tắc mới theo quyết định của Thầy
- **Mỗi trụ một quẻ, một họ (C1, C5).** Bộ giao xét quan hệ trên đúng quẻ bộ giải đã chọn (Can Chi lặp lấy quẻ Phụ Mẫu, kể cả Tuổi). Thân duyên (Nhất gia) xét theo họ đã phân bổ của chính nhật khóa; điều kiện miễn phạm kỵ và "phá ngày/giờ" cũng theo họ đã phân bổ. Trụ KXĐ/Hỗn tạp không có thân duyên.
- **Bậc ưu tiên cuối của bộ giải.** Khi nhiều cách phân bổ bằng nhau ở 3 bậc đã chốt, chọn cách cho nhiều cặp Tam Tài cùng họ nhất (nhật khóa–Tọa, nhật khóa–Tuổi, Ngày–Giờ/Tháng/Năm, Tuổi–Tọa). Không đổi 3 bậc đã chốt.
- **Tương đồng hai tổ (C6), ở mức Nghiêm.** Hai tổ Ngày-Tháng-Năm và Giờ-Ngày-Tháng phải có chung ít nhất một loại quan hệ (Hợp thập, Hà Đồ, Đồng quái, Ai Tinh, Nhất gia, Thất Tinh), không tính cặp chung Ngày–Tháng.
- **Lưu niên giao Tọa (sách 8.3).** Thẻ Tọa báo Tọa có giao quẻ lưu niên không. Khi Việc đòi Tam Tài giao, hoặc bật Tam Tài giao vừa/chặt, giờ nào có Trụ Năm không giao Tọa bị loại, kèm thông báo ở trang kết quả.
- **Tuổi xem 2 (không bắt buộc).** Xét như Tuổi chính: mọi điều kiện (Việc, Mức chuẩn, Tam Tài giao, phạm kỵ, Tầng 3, các cặp có Tuổi ở Tầng 2) phải đạt cho cả hai tuổi; hạng giờ lấy hạng thấp hơn. Bảng kết quả có cột TUỔI 2 và dòng Tuổi 2 trong ô cách cục.
- **Tọa không bắt buộc.** Để trống thì không xét Tọa: Tam Tài chỉ còn Thiên–Nhân, bỏ thần sát/Tránh–Chọn theo Tọa, bỏ qua các bộ lọc cặp có Tọa.
- **Nhãn Tuổi.** "Tuổi xem (năm sinh Âm lịch)"; Tuổi vẫn tính theo năm nhập.
- **Gộp ô Tam Tài giao và Mức chuẩn.** Đã chọn Việc thì ô Tam Tài giao ẩn, mức giao do Việc + Mức chuẩn quyết định. Ô Tam Tài giao chỉ dùng khi xem chung.
- **Công tắc mới ở 3E:** "Loại giờ khi Tọa phạm Thái Tuế, Tuế Phá, Tam Sát hoặc Ngũ Hoàng của năm (động thổ, tu tạo)", xét theo năm Tiết khí của từng giờ. Giờ không bị loại vẫn có nhãn cảnh báo.

## Kiểm thử
- `node tests/test_v36.js`: 49 kiểm tra, 0 lỗi.
- `node tests/ui_test_jsdom.js` (cần `npm install jsdom`): chạy app thật, mô phỏng nhập liệu, lọc, chọn, in; không có lỗi JavaScript.
- Chạy thử 70 tổ hợp ngẫu nhiên (Tuổi 1940–2020, Tọa ngẫu nhiên hoặc bỏ trống, năm 2026–2040, có/không Tuổi 2, nhiều bộ lọc): 0 lỗi.

---

# v3.6.1 (20/12/2026) — đối chiếu sách "Trạch Nhật Cao Cấp Huyền Không Đại Quái"

## Thay đổi
- Nhãn ô nhập: "Tuổi xem (Âm lịch)" (bỏ chữ "năm sinh").
- Thân duyên cứu xung theo sách tr.110–111: hai quẻ xung nhau cùng họ chỉ dùng được khi có Phụ Mẫu, hoặc nếu cả hai là Tử Tức thì phải một Âm một Dương. Áp dụng chung cho phạm kỵ và phá ngày/phá giờ (mức Chuẩn, Nghiêm).
  Chỉ 4 cặp bị ảnh hưởng: Bí–Cổ, Tùy–Khốn, Minh Di–Thăng, Vô Vọng–Tụng (Can Chi Quý Sửu–Đinh Mùi, Đinh Sửu–Quý Mùi, Tân Sửu–Kỷ Mùi, Kỷ Sửu–Tân Mùi) khi được phân bổ cùng họ.
- Bỏ dấu "ngoài bảng sách" ở 4 cặp Cấn–Thái, Bĩ–Đoài, Tỷ–Nhu, Tấn–Đại Hữu: cả 4 đều có ở trang 100.
- tests/test_v36.js thêm 8 kiểm tra (57 đạt).

## Kết quả đối chiếu (không đổi code)
- Bảng kỵ tr.88–100 có 61 cặp khác nhau. App nhận đủ 58 cặp có địa chi xung.
- 3 mục sách không theo: Đồng Nhân–Thái (tr.99, không xung; nhiều khả năng chép nhầm Mông–Đồng Nhân, cặp này app đã có),
  Hoán–Ly và Tiểu Súc–Tỷ (tr.100; trái với ví dụ "ngày phá có thể dùng" tr.111 dùng chính Hoán–Ly hợp ngũ, và trái luật thân duyên).
- App có thêm 2 cặp sách không liệt kê: Khôn–Tốn, Chấn–Càn (đồng vận Nhất vận, xung, không cùng họ) — giữ theo nguyên tắc tr.89.
- 50 nhật khóa ví dụ của chương III đều không có cặp phạm kỵ theo app.
- Sách không có mục Động thổ hay Xuất hành, nên không thêm.

---

# v3.6.2 (20/12/2026) — hạng con theo kinh nghiệm sách (đề xuất 4, Thầy đồng ý)

- Nguồn: sách "Trạch Nhật Cao Cấp HKĐQ" tr.77 "Kinh nghiệm gợi ý" mục 2, cùng tr.52–54 (Hợp thập, Hà Đồ của tứ trụ).
- Cách tính: lấy Huyền Không Ngũ Hành của 4 trụ Giờ, Ngày, Tháng, Năm (quẻ đã chọn), chia thành 2 cặp:
  - Lý tưởng: 1 cặp Hợp thập + 1 cặp Hà Đồ.
  - Tốt: 2 cặp Hợp thập cùng loại (như 9-1-9-1). Hai loại khác nhau (như 6-4-9-1) không tính, vì tr.52 ghi không trộn các cặp tổng 10.
  - Được: 2 cặp Hà Đồ đúng các bộ 1-6 với 3-8, 4-9 với 1-6, 3-8 với 2-7.
  - Hợp thập không tính cặp 3–7 (tr.53). Cặp phạm kỵ không tính.
- Hiển thị: nhãn hạng con cạnh hạng giờ và trong ô cách cục. Trong cùng hạng, giờ có hạng con cao xếp trước. "Ngày tốt nhất" xét thêm hạng con của các giờ A.
- Ô lọc mới: "Hạng giờ: chỉ A có hạng con (Lý tưởng, Tốt, Được)".
- Đo 1993/120° năm 2026, Nhập trạch Chuẩn: 124 giờ A gồm 3 Lý tưởng, 1 Tốt, 0 Được; 94 giờ B có 4 Lý tưởng. Cách tính sát sách nên ít hơn nhiều so với con số ước trong tài liệu rà soát (195 lý tưởng), vốn đếm rộng: có Hợp thập và Hà Đồ ở bất kỳ cặp nào.
- tests/test_v36.js thêm 11 kiểm tra (68 đạt); tests/ui_test_jsdom.js thêm kiểm tra ô lọc mới.

---

# v3.6.3 (21/12/2026) — sửa ô lọc 3B và ghi chú 3E

- Sửa lỗi ô 3B "Gia đình cụ thể": chọn Nam tử hoặc Nữ tử ở bất kỳ họ nào trước đây luôn ra 0 giờ, vì app so chữ "Nam tử" với "Nam". Ví dụ 1993/120° năm 2026, họ Càn–Khôn: Nam tử nay ra 115 giờ, Nữ tử 91 giờ.
- Ghi chú ở mục 3E, mục 2A/2B và ô "Loại giờ có cặp phạm kỵ" nay nêu đúng định nghĩa phạm kỵ của v3.6.1: chi xung mà không được thân duyên cứu (không cùng họ, hoặc cùng họ nhưng hai quẻ Tử Tức cùng Âm hay cùng Dương, sách tr.110–111).
- Cách tính Hợp thập của Việc giữ nguyên theo quyết định của Thầy (vẫn tính Hợp ngũ, Hợp thập ngũ ngũ hành như chương III).
- tests/test_v36.js thêm 3 kiểm tra (71 đạt).

---

# v3.6.4 (21/12/2026) — sau khi đối chiếu nguồn mở bên ngoài

Đối chiếu: bảng 64 quẻ (Can Chi, quái số, quái vận) của app khớp 64/64 với 3 nguồn độc lập (horosa-skill, xuan-kong-da-gua-digital, bảng chinesemetasoft); giờ giao 12 trung khí 2026 lệch Đài Thiên văn Hồng Kông ≤ 0,4 phút.

## Sửa
- **Chiều Sinh/Khắc Nhập Giờ–Ngày.** Sách lấy quẻ Ngày làm chủ (Giờ, Tháng, Năm sinh/khắc nhập Ngày). Bản cũ ở 3 chỗ lấy Giờ làm chủ: điểm Giờ–Ngày (khóa sắp xếp thứ 3 và điểm ngày), điểm 🔆 cặp Giờ với các trụ khác, và ô 2A "Giờ ↔ Ngày: Sinh/Khắc Nhập". Nay trụ nhận theo thứ tự Tuổi > Tọa > Ngày > Tháng > Năm > Giờ. Tập giờ và hạng không đổi; thứ tự giờ trong ngày đổi; ô 2A Giờ↔Ngày cho kết quả khác (1993/120° năm 2026: Sinh Nhập 767→819 giờ, Khắc Nhập 793→807 giờ). optimizer.js sửa cùng chiều (các hàm này hiện không được gọi).
- **Luật khắc Ngày–Tọa–Tuổi (Thầy chốt theo tr.60–61).** Giữ cách tính: Ngày khắc nhập Tọa, Ngày/Tọa khắc nhập Tuổi vẫn tính là tốt. Ghi chú ở mục 2A và trong code.

## Nhãn mới (chỉ hiển thị, không tính vào hạng)
- **Thoái thần (sách tr.112–113):** Ngày sinh xuất hoặc khắc xuất Giờ, Tháng, Năm (ngũ hành HKNH của quẻ đã chọn). Nếu nhật khóa không hợp cách (không trụ nào giao Ngày, không thuần thanh) thì hiện cảnh báo "⚠ Thoái thần … (khóa chưa hợp cách)", ngược lại ghi "đã hợp cách, vẫn dùng được".
- **Tam ban quái (ngoài sách, tham khảo):** quái vận 4 trụ Giờ, Ngày, Tháng, Năm cùng nhóm 1-4-7, 2-5-8 hoặc 3-6-9 và không cùng một vận.

## Kiểm thử
- tests/test_v36.js thêm 13 kiểm tra (84 đạt), gồm 2 ví dụ thoái thần của sách tr.112–113.

---

# v3.6.5 (21/12/2026)

- Nhãn Thoái thần chỉ hiện khi nhật khóa chưa hợp cách (lúc sách tr.112–113 luận hung), theo quyết định của Thầy. Khóa đã hợp cách thì không hiện nhãn. Bản v3.6.4 hiện nhãn ở 190/218 giờ Nhập trạch (1993/120° năm 2026), nay 0 giờ; xem chung 3120 → 43 giờ.
- tests/test_v36.js: 85 kiểm tra đạt.
