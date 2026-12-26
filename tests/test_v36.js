// ==========================================
// KIỂM THỬ v3.6 / v3.6.1 / v3.6.2 / v3.6.3 / v3.6.4 / v3.6.5 / v3.7.1 / v3.8.0 — chạy: node tests/test_v36.js (từ thư mục app). Không cần cài thêm gì.
// Nạp các file lõi vào một ngữ cảnh giả lập trình duyệt rồi kiểm từng thay đổi của v3.6 và các bất biến cũ.
// ==========================================
const vm = require('vm'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..');
const el = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, addEventListener() {}, innerHTML: '', textContent: '', value: '' });
const ctx = { console, Math, Date, JSON, Set, Map, Array, Object, String, Number, parseInt, parseFloat, isNaN, Promise, setTimeout, clearTimeout, AbortController };
ctx.window = ctx; ctx.document = { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, createElement: el, body: el() };
vm.createContext(ctx);
let src = '';
for (const f of ['constants.js', 'calendar.js', 'fengshui.js', 'huyenkhong.js', 'giaocachcuc.js', 'optimizer.js', 'mobile-ui.js']) src += fs.readFileSync(path.join(DIR, f), 'utf8') + '\n;\n';
vm.runInContext(src, ctx, { filename: 'app.js' });
const G = n => vm.runInContext(n, ctx);

let pass = 0, fail = 0;
function ok(cond, name) { if (cond) pass++; else { fail++; console.log('  ✗ ' + name); } }
const section = t => console.log('• ' + t);

async function loc(by, deg, year, fsOver, tuoi2) {
    const M = G('MOBILE_STATE');
    const birthInfo = G('getYearCanChiInfo')(by), toaInfo = deg == null ? null : G('findDataByDegree')(deg);
    M.selectedMonths = Array.from({ length: 12 }, (_, i) => i + 1);
    M.inputData = { birthYear: by, toaDo: deg, viewYear: year, locationName: '', birthInfo, toaInfo, coToa: !!toaInfo, yearInfo: G('getYearCanChiInfo')(year), satsInfo: G('calculateAllYearlySats')(year), hanhTuoiArr: [], vanTuoiArr: [], hanhToaArr: [], vanToaArr: [], birthYear2: tuoi2 || null, birthInfo2: tuoi2 ? G('getYearCanChiInfo')(tuoi2) : null };
    await G('generateAllDates')();
    const fs0 = Object.assign({ tietKhi: [], can: [], chi: [], hanhPairs: {}, vanPairs: {}, chiPairs: {}, hanhPillar: {}, vanPillar: {}, hkdq: {}, giadinh: {}, giao: { mode: 'theo-viec', khongPhamKy: false, tinhCaPhamKy: false }, mucChuan: 'chuan', hangMin: 'tat', sapXep: 'lich', loaiThanSat: false, loaiSatNamToa: false, viec: '' }, fsOver || {});
    return G('computeFilteredDates')(M.inputData, fs0);
}
const soGio = r => r.reduce((n, d) => n + d.passingHours.length, 0);
const gioList = r => r.flatMap(d => d.passingHours.map(h => ({ d, h })));

(async () => {
    // ---------- 1. Lịch pháp (hồi quy) ----------
    section('Lịch pháp (hồi quy)');
    const tkTime = (y, ten) => { const t = G('getTietKhiInstants')(y).find(x => x.name === ten); const g = G('jdnToGregorian')(Math.floor(t.jdLocal + 0.5)); return g.day + '/' + g.month + ' ' + G('formatLocalHM')(t.jdLocal); };
    ok(tkTime(2026, 'Lập xuân') === '4/2 03:02', 'Lập xuân 2026 = 4/2 03:02');
    ok(tkTime(2026, 'Đông chí') === '22/12 03:50', 'Đông chí 2026 = 22/12 03:50');
    const tet = y => { const g = G('jdnToGregorian')(G('getLunarNewYearJDN')(y)); return g.day + '/' + g.month; };
    ok(tet(2026) === '17/2' && tet(2027) === '6/2' && tet(2034) === '19/2', 'Tết 2026, 2027, 2034');
    ok(G('getDateInfo')(G('getJulianDayNumber')(1, 1, 2000)).dayCanChi === 'Mậu Ngọ', 'Can Chi ngày 1/1/2000 = Mậu Ngọ');

    // ---------- 2. L1: Tọa dùng đúng quẻ theo độ số ----------
    section('L1 – Tọa đúng quẻ theo độ số');
    const giai = G('giaiSauTruToiUu');
    for (const [deg, que] of [[2, 'Địa Lôi Phục'], [357, 'Thuần Khôn'], [81, 'Trạch Hỏa Cách'], [75, 'Thuần Ly'], [182, 'Thiên Phong Cấu'], [177, 'Thuần Càn'], [261, 'Sơn Thủy Mông'], [255, 'Thuần Khảm']]) {
        const t = G('findDataByDegree')(deg);
        ok(t.que === que, `findDataByDegree(${deg}).que = ${que}`);
        const sol = giai({ 'Trụ Tuổi': 'Quý Dậu', 'Trụ Tọa': t.canChi, 'Trụ Ngày': 'Bính Dần', 'Trụ Tháng': 'Canh Tý', 'Trụ Năm': 'Bính Ngọ' }, { 'Trụ Tọa': t.que });
        ok(sol.queChinh['Trụ Tọa'] === que, `bộ giải dùng ${que} cho Tọa ${deg}°`);
    }
    ok(JSON.stringify(G('getHanhFromCanChi')('Canh Dần', 'Trạch Hỏa Cách')) === '[4]' && JSON.stringify(G('getVanFromCanChi')('Canh Dần', 'Trạch Hỏa Cách')) === '[2]', 'Hành/Vận của Cách = 4/2');
    // Tọa 81° (Cách) không còn được tính như Thuần Ly
    const r81 = await loc(1993, 81, 2026, { viec: 'Nhập trạch (nhà mới)' });
    ok(gioList(r81).every(({ h }) => !h.ketQuaGio || true) && soGio(r81) > 0, 'Tọa 81° có kết quả');

    // ---------- 3. Mỗi trụ một quẻ, thân duyên theo họ đã phân bổ (C1, C5) ----------
    section('C1/C5 – mỗi trụ một quẻ, thân duyên theo phân bổ');
    const qh = G('quanHeGiaoCanChi');
    // Đỉnh (Mậu Ngọ) và Đại Quá (Bính Ngọ) có chung họ Hằng - Ích theo bảng, nhưng nếu phân bổ khác họ thì không thân duyên
    ok(qh('Mậu Ngọ', 'Bính Ngọ').thanDuyen === true, 'cách cũ: Đỉnh–Đại Quá thân duyên (chung một họ bất kỳ)');
    ok(qh('Mậu Ngọ', 'Bính Ngọ', { phanBo: true, hoA: 'Ký Tế - Vị Tế', hoB: 'Hằng - Ích' }).thanDuyen === false, 'phân bổ khác họ → không thân duyên');
    ok(qh('Mậu Ngọ', 'Bính Ngọ', { phanBo: true, hoA: 'Hằng - Ích', hoB: 'Hằng - Ích' }).thanDuyen === true, 'phân bổ cùng họ → thân duyên');
    ok(qh('Mậu Ngọ', 'Bính Ngọ', { phanBo: true, hoA: null, hoB: 'Hằng - Ích' }).thanDuyen === false, 'trụ KXĐ/Hỗn tạp không có thân duyên');
    // Giáp Tý chỉ xét quẻ Thuần Khôn (Phụ Mẫu) khi có ngữ cảnh
    const solGT = giai({ 'Trụ Tuổi': 'Giáp Tý', 'Trụ Tọa': 'Giáp Thìn', 'Trụ Ngày': 'Bính Dần', 'Trụ Tháng': 'Canh Tý', 'Trụ Năm': 'Bính Ngọ', 'Trụ Giờ': 'Mậu Tý' }, { 'Trụ Tọa': 'Hỏa Trạch Khuê' });
    ok(solGT.queChinh['Trụ Tuổi'] === 'Thuần Khôn', 'Tuổi Giáp Tý dùng quẻ Phụ Mẫu Thuần Khôn');
    const ctxGT = G('nguCanhTuLoiGiai')(solGT);
    ok(ctxGT.que.tuoi === 'Thuần Khôn' && ctxGT.que.toa === 'Hỏa Trạch Khuê', 'ngữ cảnh lấy đúng quẻ đã chọn');
    const giGT = G('phanTichGiaoNhatKhoa')({ tuoi: 'Giáp Tý', toa: 'Giáp Thìn', ngay: 'Bính Dần', thang: 'Canh Tý', nam: 'Bính Ngọ', gio: 'Mậu Tý' }, ctxGT);
    ok(giGT.quanHe['tuoi|toa'] && typeof giGT.luuNienGiaoToa === 'boolean' && typeof giGT.tuongDongHaiTo === 'boolean', 'phân tích giao trả đủ trường mới');

    // ---------- 4. L2: việc không đòi giao vẫn lên hạng A ----------
    section('L2 – Hội chợ có hạng A');
    const rHC = await loc(1993, 120, 2026, { viec: 'Hội chợ, triển lãm, bán đấu giá' });
    ok(gioList(rHC).some(({ h }) => h.hang === 'A'), 'Hội chợ có ít nhất 1 giờ hạng A');
    const rHCA = await loc(1993, 120, 2026, { viec: 'Hội chợ, triển lãm, bán đấu giá', hangMin: 'A' });
    ok(soGio(rHCA) > 0 && gioList(rHCA).every(({ h }) => h.hang === 'A'), 'Hội chợ + chỉ A có kết quả, toàn hạng A');

    // ---------- 5. Mức Chuẩn / Nghiêm: bất biến ----------
    section('Mức Chuẩn / Nghiêm – bất biến');
    const ntC = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)', mucChuan: 'chuan' });
    const ntN = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)', mucChuan: 'nghiem' });
    const ntB = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)', mucChuan: 'co-ban' });
    const key = ({ d, h }) => d.jdn + '_' + h.chi;
    const setC = new Set(gioList(ntC).map(key)), setB = new Set(gioList(ntB).map(key));
    ok(gioList(ntN).every(x => setC.has(key(x))), 'Nghiêm ⊆ Chuẩn');
    ok(gioList(ntC).every(x => setB.has(key(x))), 'Chuẩn ⊆ Cơ bản');
    ok(gioList(ntC).every(({ h }) => h.soGiaoDia === 4 && h.soGiaoNhan === 4), 'Chuẩn: cả 4 nhật khóa giao Tọa và Tuổi');
    // Tương đồng hai tổ: mọi giờ Nghiêm đều đạt; có giờ Chuẩn không đạt
    const d0 = G('MOBILE_STATE').inputData;
    const kiemNghiem = ({ d, h }) => {
        const tn = G('resolveTruNen')(d0, { ...d, thangCanChiTK: h.thangCanChiGio, namCanChiTK: h.namCanChiGio });
        const g = G('resolveTruGio')(h.hourCanChi, tn), c = G('nguCanhTuLoiGiai')(g.sol6);
        const cc = { tuoi: d0.birthInfo.canChi, toa: d0.toaInfo.canChi, ngay: d.dayCanChi, thang: h.thangCanChiGio, nam: h.namCanChiGio, gio: h.hourCanChi };
        return G('phanTichGiaoNhatKhoa')(cc, c);
    };
    // (ngữ cảnh inputData lúc này là của lần lọc cuối = Cơ bản, cùng Tuổi/Tọa)
    ok(gioList(ntN).every(x => kiemNghiem(x).tuongDongHaiTo), 'Nghiêm: hai tổ đều tương đồng');
    ok(gioList(ntC).some(x => !kiemNghiem(x).tuongDongHaiTo), 'có giờ Chuẩn chưa tương đồng hai tổ (điều kiện có tác dụng)');

    // ---------- 6. Lưu niên giao Tọa (sách 8.3) ----------
    section('Lưu niên giao Tọa');
    G('MOBILE_STATE').inputData = { coToa: true, toaInfo: G('findDataByDegree')(2) };
    ok(G('toaGiaoLuuNien')(G('MOBILE_STATE').inputData, 'Bính Ngọ') === false, 'Tọa Phục (2°) không giao lưu niên Bính Ngọ');
    const rLN = await loc(1993, 2, 2026, { viec: 'Nhập trạch (nhà mới)', mucChuan: 'co-ban' });
    ok(soGio(rLN) === 0, 'Tọa Phục 2026: Việc đòi giao → không có giờ nào');
    const rLN2 = await loc(1993, 2, 2026, {});
    ok(soGio(rLN2) > 0, 'Tọa Phục 2026: xem chung (tắt giao) vẫn ra giờ');

    // ---------- 7. Không nhập Tọa ----------
    section('Không nhập Tọa');
    const rKT = await loc(1993, null, 2026, { viec: 'Nhập trạch (nhà mới)' });
    ok(soGio(rKT) > 0, 'không Tọa: Nhập trạch mức Chuẩn vẫn chạy');
    const giKT = G('phanTichGiaoNhatKhoa')({ tuoi: 'Quý Dậu', ngay: 'Bính Dần', thang: 'Canh Tý', nam: 'Bính Ngọ', gio: 'Mậu Tý' });
    ok(giKT.coToa === false && giKT.nhanDia === true && giKT.soGiaoDia === 4 && giKT.luuNienGiaoToa === true, 'không Tọa: mọi điều kiện về Tọa coi như đạt');
    const rKTpair = await loc(1993, null, 2026, { hanhPairs: { 'toa-ngay': ['Hợp Thập'] } });
    ok(soGio(rKTpair) === 4248, 'không Tọa: bộ lọc cặp có Tọa được bỏ qua');

    // ---------- 8. Tuổi xem 2 ----------
    section('Tuổi xem 2');
    const r1 = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)' });
    const r2 = await loc(1990, 120, 2026, { viec: 'Nhập trạch (nhà mới)' });
    const r12 = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)' }, 1990);
    const s1 = new Set(gioList(r1).map(key)), s2 = new Set(gioList(r2).map(key));
    ok(gioList(r12).every(x => s1.has(key(x)) && s2.has(key(x))), 'Tuổi 1 + Tuổi 2 ⊆ từng tuổi riêng');
    const rTrung = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)' }, 1993);
    ok(soGio(rTrung) === soGio(r1), 'Tuổi 2 trùng Tuổi 1 → kết quả như 1 tuổi');

    // ---------- 9. Loại giờ Tọa phạm sát năm ----------
    section('Loại giờ Tọa phạm sát năm');
    const rTT = await loc(1993, 180, 2026, { loaiSatNamToa: true });
    ok(soGio(rTT) === 0, 'Tọa sơn Ngọ năm Ngọ (Thái Tuế) bị loại cả năm');
    const rOK = await loc(1993, 120, 2026, { loaiSatNamToa: true });
    ok(soGio(rOK) === 4248, 'Tọa 120° năm 2026 không phạm nên không loại giờ nào');

    // ---------- 10. Sửa nhỏ ----------
    section('Sửa nhỏ');
    ok(G('isTamHop')('Tý', 'Tý') === false && G('isTamHop')('Tý', 'Thìn') === true, 'Tam Hợp: cùng Chi không tính');
    const rNH = await loc(1993, 120, 2026, { chiPairs: { 'gio-ngay': ['Nhị Hợp'] } });
    ok(soGio(rNH) > 0 && gioList(rNH).every(({ d, h }) => G('isLucHop')(d.dayCanChi.split(' ')[1], h.hourCanChi.split(' ')[1])), 'Ô "Nhị Hợp" lọc đúng Lục hợp');
    // Điểm Giờ–Ngày lấy đúng quẻ đã chọn (Giáp Tý → Khôn 1/1)
    ok(JSON.stringify(G('hvTheoQue')('Giáp Tý', 'Thuần Khôn')) === JSON.stringify({ hanh: [1], van: [1] }), 'Hành/Vận theo quẻ đã chọn');

    // ---------- v3.6.1: Đối chiếu sách Trạch Nhật Cao Cấp HKĐQ (tr.88–100, 110–111) ----------
    section('v3.6.1 Đối chiếu bảng phạm kỵ tr.88–100 và luật phá tr.110–111');
    {
        const QH = G('quanHeGiaoCanChi');
        // 58 cặp xung trong bảng sách (bỏ 3 mục: Đồng Nhân–Thái không xung, chép lỗi; Hoán–Ly, Tiểu Súc–Tỷ trái ví dụ tr.111 và luật thân duyên).
        const SACH = [["Mậu Ngọ","Hỏa Phong Đỉnh","Giáp Tý","Thuần Khôn"],["Giáp Ngọ","Thuần Càn","Mậu Tý","Thủy Lôi Truân"],["Bính Thìn","Thuần Đoài","Nhâm Tuất","Trạch Địa Tụy"],["Nhâm Thìn","Sơn Thiên Đại Súc","Bính Tuất","Thuần Cấn"],["Bính Thân","Lôi Thủy Giải","Canh Dần","Thuần Ly"],["Bính Dần","Phong Hỏa Gia Nhân","Canh Thân","Thuần Khảm"],["Nhâm Ngọ","Thuần Tốn","Mậu Tý","Thủy Lôi Truân"],["Mậu Ngọ","Hỏa Phong Đỉnh","Nhâm Tý","Thuần Chấn"],["Canh Tý","Phong Lôi Ích","Giáp Ngọ","Thuần Càn"],["Canh Ngọ","Lôi Phong Hằng","Giáp Tý","Thuần Khôn"],["Canh Thân","Thuần Khảm","Giáp Dần","Thủy Hỏa Ký Tế"],["Giáp Thân","Hỏa Thủy Vị Tế","Canh Dần","Thuần Ly"],["Canh Ngọ","Lôi Phong Hằng","Nhâm Tý","Thuần Chấn"],["Canh Tý","Phong Lôi Ích","Nhâm Ngọ","Thuần Tốn"],["Quý Sửu","Sơn Hỏa Bí","Kỷ Mùi","Địa Phong Thăng"],["Kỷ Sửu","Thiên Lôi Vô Vọng","Quý Mùi","Trạch Thủy Khốn"],["Kỷ Tị","Lôi Thiên Đại Tráng","Đinh Hợi","Lôi Địa Dự"],["Đinh Tị","Phong Thiên Tiểu Súc","Kỷ Hợi","Phong Địa Quán"],["Tân Mùi","Thiên Thủy Tụng","Đinh Sửu","Trạch Lôi Tùy"],["Đinh Mùi","Sơn Phong Cổ","Tân Sửu","Địa Hỏa Minh Di"],["Tân Dậu","Lôi Sơn Tiểu Quá","Quý Mão","Lôi Trạch Quy Muội"],["Quý Dậu","Phong Sơn Tiệm","Tân Mão","Phong Trạch Trung Phu"],["Mậu Dần","Lôi Hỏa Phong","Bính Thân","Lôi Thủy Giải"],["Bính Dần","Phong Hỏa Gia Nhân","Mậu Thân","Phong Thủy Hoán"],["Nhâm Thìn","Sơn Thiên Đại Súc","Mậu Tuất","Địa Sơn Khiêm"],["Mậu Thìn","Thiên Trạch Lý","Nhâm Tuất","Trạch Địa Tụy"],["Mậu Thìn","Thiên Trạch Lý","Canh Tuất","Thiên Địa Bĩ"],["Mậu Tuất","Địa Sơn Khiêm","Canh Thìn","Địa Thiên Thái"],["Mậu Thân","Phong Thủy Hoán","Giáp Dần","Thủy Hỏa Ký Tế"],["Giáp Thân","Hỏa Thủy Vị Tế","Mậu Dần","Lôi Hỏa Phong"],["Canh Thân","Sơn Thủy Mông","Nhâm Dần","Thiên Hỏa Đồng Nhân"],["Canh Dần","Trạch Hỏa Cách","Nhâm Thân","Địa Thủy Sư"],["Kỷ Tị","Lôi Thiên Đại Tráng","Tân Hợi","Thủy Địa Tỷ"],["Tân Tị","Hỏa Thiên Đại Hữu","Kỷ Hợi","Phong Địa Quán"],["Đinh Sửu","Trạch Lôi Tùy","Kỷ Mùi","Địa Phong Thăng"],["Đinh Mùi","Sơn Phong Cổ","Kỷ Sửu","Thiên Lôi Vô Vọng"],["Quý Mùi","Trạch Thủy Khốn","Tân Sửu","Địa Hỏa Minh Di"],["Quý Sửu","Sơn Hỏa Bí","Tân Mùi","Thiên Thủy Tụng"],["Ất Hợi","Hỏa Địa Tấn","Đinh Tị","Phong Thiên Tiểu Súc"],["Đinh Hợi","Lôi Địa Dự","Ất Tị","Thủy Thiên Nhu"],["Tân Dậu","Lôi Sơn Tiểu Quá","Kỷ Mão","Thủy Trạch Tiết"],["Kỷ Dậu","Hỏa Sơn Lữ","Tân Mão","Phong Trạch Trung Phu"],["Bính Ngọ","Trạch Phong Đại Quá","Giáp Tý","Địa Lôi Phục"],["Bính Tý","Sơn Lôi Di","Giáp Ngọ","Thiên Phong Cấu"],["Bính Tý","Sơn Lôi Di","Giáp Ngọ","Thuần Càn"],["Giáp Tý","Thuần Khôn","Bính Ngọ","Trạch Phong Đại Quá"],["Nhâm Tý","Thuần Chấn","Bính Ngọ","Trạch Phong Đại Quá"],["Bính Tý","Sơn Lôi Di","Nhâm Ngọ","Thuần Tốn"],["Giáp Dần","Thủy Hỏa Ký Tế","Nhâm Thân","Địa Thủy Sư"],["Giáp Thân","Hỏa Thủy Vị Tế","Nhâm Dần","Thiên Hỏa Đồng Nhân"],["Quý Dậu","Phong Sơn Tiệm","Đinh Mão","Sơn Trạch Tổn"],["Quý Mão","Lôi Trạch Quy Muội","Đinh Dậu","Trạch Sơn Hàm"],["Quý Sửu","Sơn Hỏa Bí","Đinh Mùi","Sơn Phong Cổ"],["Tân Tị","Hỏa Thiên Đại Hữu","Ất Hợi","Hỏa Địa Tấn"],["Ất Tị","Thủy Thiên Nhu","Tân Hợi","Thủy Địa Tỷ"],["Đinh Sửu","Trạch Lôi Tùy","Quý Mùi","Trạch Thủy Khốn"],["Bính Tuất","Thuần Cấn","Canh Thìn","Địa Thiên Thái"],["Canh Tuất","Thiên Địa Bĩ","Bính Thìn","Thuần Đoài"]];
        const thieu = SACH.filter(([c1, q1, c2, q2]) => !QH(c1, c2, { queA: q1, queB: q2 }).phamKy.length);
        ok(SACH.length === 58 && thieu.length === 0, 'App nhận đủ 58 cặp kỵ của sách' + (thieu.length ? ': thiếu ' + thieu.map(x => x[1] + '–' + x[3]).join(', ') : ''));
        const pb = (c1, q1, h1, c2, q2, h2) => QH(c1, c2, { queA: q1, queB: q2, phanBo: true, hoA: h1, hoB: h2 });
        const bc = pb('Quý Sửu', 'Sơn Hỏa Bí', 'Cấn - Đoài', 'Đinh Mùi', 'Sơn Phong Cổ', 'Cấn - Đoài');
        ok(bc.phamKy.length > 0 && !bc.thanDuyen, 'Bí–Cổ cùng họ Cấn–Đoài nhưng 2 Tử Tức cùng Âm → không được cứu, phạm kỵ');
        const hl = pb('Mậu Thân', 'Phong Thủy Hoán', 'Khảm - Ly', 'Canh Dần', 'Thuần Ly', 'Khảm - Ly');
        ok(hl.thanDuyen && !hl.phamKy.length && hl.nh.includes('Hợp Ngũ'), 'Hoán–Ly (mẫu–nữ) xung vẫn dùng được, giữ hợp ngũ ngũ hành (ví dụ tr.111)');
        const sd = pb('Nhâm Dần', 'Thiên Hỏa Đồng Nhân', 'Càn - Khôn', 'Nhâm Thân', 'Địa Thủy Sư', 'Càn - Khôn');
        ok(sd.thanDuyen && !sd.phamKy.length, 'Đồng Nhân–Sư (phu thê chính phối) xung vẫn có thân duyên (ví dụ tr.111)');
        // 3 ví dụ phá ngày, phá giờ dùng được trong sách
        const PHA = [
            [{ gio: 'Nhâm Dần', ngay: 'Nhâm Thân', thang: 'Ất Dậu', nam: 'Canh Thìn' }, { gio: 'Thiên Hỏa Đồng Nhân', ngay: 'Địa Thủy Sư', thang: 'Thiên Sơn Độn', nam: 'Địa Thiên Thái' }, { gio: 'Càn - Khôn', ngay: 'Càn - Khôn', thang: 'Bĩ - Thái', nam: 'Bĩ - Thái' }],
            [{ gio: 'Đinh Tị', ngay: 'Mậu Thân', thang: 'Canh Dần', nam: 'Tân Tị' }, { gio: 'Phong Thiên Tiểu Súc', ngay: 'Phong Thủy Hoán', thang: 'Thuần Ly', nam: 'Hỏa Thiên Đại Hữu' }, { gio: 'Càn - Khôn', ngay: 'Khảm - Ly', thang: 'Khảm - Ly', nam: 'Khảm - Ly' }],
            [{ gio: 'Mậu Tý', ngay: 'Canh Ngọ', thang: 'Mậu Tý', nam: 'Canh Ngọ' }, { gio: 'Thủy Lôi Truân', ngay: 'Lôi Phong Hằng', thang: 'Thủy Lôi Truân', nam: 'Lôi Phong Hằng' }, { gio: 'Hằng - Ích', ngay: 'Hằng - Ích', thang: 'Hằng - Ích', nam: 'Hằng - Ích' }]
        ];
        PHA.forEach(([cc, que, ho], i) => {
            const gi = G('phanTichGiaoNhatKhoa')(cc, { que, ho });
            const ly = G('kiemTraChuanSach')(gi, cc, null, 'chuan').filter(x => x.startsWith('phá') || x.includes('phạm kỵ'));
            ok(ly.length === 0, 'Ví dụ phá dùng được tr.111–112 số ' + (i + 1) + (ly.length ? ': ' + ly.join(', ') : ''));
        });
        const gi2 = G('phanTichGiaoNhatKhoa')({ gio: 'Đinh Mùi', ngay: 'Quý Sửu', thang: 'Đinh Mùi', nam: 'Quý Sửu' }, { que: { gio: 'Sơn Phong Cổ', ngay: 'Sơn Hỏa Bí', thang: 'Sơn Phong Cổ', nam: 'Sơn Hỏa Bí' }, ho: { gio: 'Cấn - Đoài', ngay: 'Cấn - Đoài', thang: 'Cấn - Đoài', nam: 'Cấn - Đoài' } });
        ok(G('kiemTraChuanSach')(gi2, { gio: 'Đinh Mùi', ngay: 'Quý Sửu', thang: 'Đinh Mùi', nam: 'Quý Sửu' }, null, 'chuan').some(x => x.startsWith('phá')), 'Ngày Bí – tháng Cổ (2 Tử Tức cùng Âm) bị tính phá');
    }

    // ---------- v3.6.2: Hạng con theo kinh nghiệm sách tr.77 (mục 2), tr.52–54 ----------
    section('v3.6.2 Hạng con (Lý tưởng / Tốt / Được)');
    {
        const PT = G('phanTichGiaoNhatKhoa');
        const HC = (cc, que, ho) => PT(cc, { que, ho }).cachCuc.hangCon;
        const CA = [
            ['9-1-3-8 → Lý tưởng (1 Hợp thập + 1 Hà Đồ)', 3, { gio: 'Kỷ Sửu', ngay: 'Mậu Tuất', thang: 'Giáp Thân', nam: 'Kỷ Tị' }, { gio: 'Thiên Lôi Vô Vọng', ngay: 'Địa Sơn Khiêm', thang: 'Hỏa Thủy Vị Tế', nam: 'Lôi Thiên Đại Tráng' }, { gio: 'Bĩ - Thái', ngay: 'Càn - Khôn', thang: 'Ký Tế - Vị Tế', nam: 'Bĩ - Thái' }],
            ['2-8-4-9 → Lý tưởng', 3, { gio: 'Nhâm Ngọ', ngay: 'Bính Thân', thang: 'Đinh Dậu', nam: 'Mậu Thìn' }, { gio: 'Thuần Tốn', ngay: 'Lôi Thủy Giải', thang: 'Trạch Sơn Hàm', nam: 'Thiên Trạch Lý' }, { gio: 'Chấn - Tốn', ngay: 'Ký Tế - Vị Tế', thang: 'Tổn - Hàm', nam: 'Càn - Khôn' }],
            ['9-1-9-1 → Tốt (2 Hợp thập cùng loại)', 2, { gio: 'Kỷ Sửu', ngay: 'Mậu Tuất', thang: 'Kỷ Sửu', nam: 'Mậu Tuất' }, { gio: 'Thiên Lôi Vô Vọng', ngay: 'Địa Sơn Khiêm', thang: 'Thiên Lôi Vô Vọng', nam: 'Địa Sơn Khiêm' }, { gio: 'Bĩ - Thái', ngay: 'Càn - Khôn', thang: 'Bĩ - Thái', nam: 'Càn - Khôn' }],
            ['6-4-9-1 → không thành 2 Hợp thập (tr.52 không trộn), nhưng là 2 Hà Đồ 16 với 49 → Được', 1, { gio: 'Bính Tuất', ngay: 'Quý Tị', thang: 'Kỷ Sửu', nam: 'Mậu Tuất' }, { gio: 'Thuần Cấn', ngay: 'Trạch Thiên Quải', thang: 'Thiên Lôi Vô Vọng', nam: 'Địa Sơn Khiêm' }, { gio: 'Cấn - Đoài', ngay: 'Càn - Khôn', thang: 'Bĩ - Thái', nam: 'Càn - Khôn' }],
            ['1-6-3-8 → Được (2 Hà Đồ 16 với 38)', 1, { gio: 'Kỷ Mùi', ngay: 'Quý Hợi', thang: 'Giáp Thân', nam: 'Kỷ Tị' }, { gio: 'Địa Phong Thăng', ngay: 'Sơn Địa Bác', thang: 'Hỏa Thủy Vị Tế', nam: 'Lôi Thiên Đại Tráng' }, { gio: 'Bĩ - Thái', ngay: 'Càn - Khôn', thang: 'Ký Tế - Vị Tế', nam: 'Bĩ - Thái' }],
            ['1-6-2-7 → không (Thủy với Hỏa)', 0, { gio: 'Kỷ Mùi', ngay: 'Quý Hợi', thang: 'Đinh Tị', nam: 'Mậu Tý' }, { gio: 'Địa Phong Thăng', ngay: 'Sơn Địa Bác', thang: 'Phong Thiên Tiểu Súc', nam: 'Thủy Lôi Truân' }, { gio: 'Bĩ - Thái', ngay: 'Càn - Khôn', thang: 'Càn - Khôn', nam: 'Ký Tế - Vị Tế' }],
            ['3-7-3-8 → không (Hợp thập không dùng 3–7)', 0, { gio: 'Giáp Thìn', ngay: 'Ất Mùi', thang: 'Giáp Thân', nam: 'Kỷ Tị' }, { gio: 'Hỏa Trạch Khuê', ngay: 'Thủy Phong Tỉnh', thang: 'Hỏa Thủy Vị Tế', nam: 'Lôi Thiên Đại Tráng' }, { gio: 'Ký Tế - Vị Tế', ngay: 'Khảm - Ly', thang: 'Ký Tế - Vị Tế', nam: 'Bĩ - Thái' }],
            ['3-8-3-8 → không (chỉ 1 loại cặp Hà Đồ)', 0, { gio: 'Giáp Thìn', ngay: 'Bính Thân', thang: 'Giáp Thân', nam: 'Kỷ Tị' }, { gio: 'Hỏa Trạch Khuê', ngay: 'Lôi Thủy Giải', thang: 'Hỏa Thủy Vị Tế', nam: 'Lôi Thiên Đại Tráng' }, { gio: 'Ký Tế - Vị Tế', ngay: 'Ký Tế - Vị Tế', thang: 'Ký Tế - Vị Tế', nam: 'Bĩ - Thái' }]
        ];
        CA.forEach(([ten, mong, cc, que, ho]) => { const v = HC(cc, que, ho); ok(v === mong, ten + (v !== mong ? ' (ra ' + v + ')' : '')); });
        const r = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)', mucChuan: 'chuan' });
        const ds = gioList(r);
        ok(ds.every(({ h }) => [0, 1, 2, 3].includes(h.hangCon)), 'Mọi giờ có hạng con 0–3');
        ok(r.every(d => d.passingHours.every((h, i, a) => i === 0 || G('THU_TU_HANG')[a[i - 1].hang] < G('THU_TU_HANG')[h.hang] || a[i - 1].hangCon >= h.hangCon)), 'Trong cùng hạng, giờ có hạng con cao xếp trước');
        const rc = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)', mucChuan: 'chuan', hangMin: 'A-con' });
        const dc = gioList(rc);
        ok(dc.length === ds.filter(({ h }) => h.hang === 'A' && h.hangCon > 0).length && dc.every(({ h }) => h.hang === 'A' && h.hangCon > 0), 'Ô lọc "chỉ A có hạng con" đúng: ' + dc.length + ' giờ');
    }

    // ---------- v3.6.3: Ô 3B Nam tử / Nữ tử ----------
    section('v3.6.3 Ô lọc 3B Gia đình cụ thể');
    {
        const so = async gd => soGio(await loc(1993, 120, 2026, { giadinh: gd }));
        const nam = await so({ 'Càn - Khôn': ['Nam tử'] }), nu = await so({ 'Càn - Khôn': ['Nữ tử'] }), cha = await so({ 'Càn - Khôn': ['Cha'] });
        const tat = soGio(await loc(1993, 120, 2026, {}));
        ok(nam > 0 && nu > 0, 'Chọn Nam tử, Nữ tử (Càn–Khôn) có kết quả: ' + nam + ', ' + nu + ' giờ');
        ok(cha > 0 && nam < tat && nu < tat, 'Ô 3B vẫn là điều kiện lọc (ít giờ hơn khi không lọc)');
        const ca2 = await so({ 'Càn - Khôn': ['Nam tử', 'Nữ tử'] });
        ok(ca2 >= Math.max(nam, nu), 'Chọn cả Nam tử và Nữ tử = đạt một trong hai');
    }

    // ---------- v3.6.4: chiều Sinh/Khắc Nhập, Thoái thần, Tam ban quái ----------
    section('v3.6.4 Chiều Sinh/Khắc Nhập Giờ–Ngày (Ngày làm chủ)');
    {
        const dir = G('checkDirectedRelations'), TT = G('THU_TU_CHU_TRU');
        ok(TT.ngay < TT.gio && TT.toa < TT.ngay && TT.tuoi < TT.toa, 'Thứ tự trụ chủ: Tuổi > Tọa > Ngày > … > Giờ');
        // Giờ Thủy 1 sinh Ngày Mộc 3 → Sinh Nhập (đích = Ngày)
        ok(dir(3, 1).includes('Sinh Nhập') && !dir(1, 3).includes('Sinh Nhập'), 'checkDirectedRelations(Ngày=3, Giờ=1) = Sinh Nhập');
        const r = await loc(1993, 120, 2026, { hanhPairs: { 'gio-ngay': ['Sinh Nhập'] } });
        const ds = gioList(r);
        const ELEM = { 1: 'Thủy', 6: 'Thủy', 2: 'Hỏa', 7: 'Hỏa', 3: 'Mộc', 8: 'Mộc', 4: 'Kim', 9: 'Kim' }, SINH = { 'Kim': 'Thủy', 'Thủy': 'Mộc', 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim' };
        ok(ds.length > 0, 'Ô 2A Giờ ↔ Ngày: Sinh Nhập có kết quả: ' + ds.length + ' giờ');
        ok(ds.every(({ d, h }) => h.hanhGioArr.some(hg => G('getHanhFromCanChi')(d.dayCanChi).some(hn => SINH[ELEM[hg]] === ELEM[hn]))), 'Mọi giờ đạt đều có Giờ sinh Ngày (không còn Ngày sinh Giờ)');
    }
    section('v3.6.4 Thoái thần (sách tr.112–113)');
    {
        const giai = G('giaiSauTruToiUu'), PT = G('phanTichGiaoNhatKhoa'), NC = G('nguCanhTuLoiGiai');
        const pt = c => { const sol = giai({ 'Trụ Tuổi': 'Quý Dậu', 'Trụ Ngày': c.ngay, 'Trụ Tháng': c.thang, 'Trụ Năm': c.nam, 'Trụ Giờ': c.gio }, {}); return PT({ tuoi: 'Quý Dậu', ...c }, NC(sol)).cachCuc; };
        const a = pt({ gio: 'Canh Tý', ngay: 'Nhâm Thân', thang: 'Canh Tý', nam: 'Tân Tị' }).thoaiThan;
        ok(a && a.sinhXuat.join() === 'Năm' && a.khacXuat.join() === 'Giờ,Tháng' && a.hung === false, 'Ví dụ tr.112: Ngày Thủy 1 sinh xuất Năm, khắc xuất Giờ, Tháng; khóa hợp cách (Ai tinh) nên không hung');
        const b = pt({ gio: 'Canh Tý', ngay: 'Nhâm Thìn', thang: 'Tân Mão', nam: 'Tân Tị' }).thoaiThan;
        ok(b && b.sinhXuat.join() === 'Năm' && b.khacXuat.join() === 'Giờ,Tháng', 'Ví dụ tr.113: Ngày Thủy 6 sinh xuất Năm, khắc xuất Giờ, Tháng');
        const c = pt({ gio: 'Đinh Hợi', ngay: 'Nhâm Tuất', thang: 'Bính Dần', nam: 'Bính Ngọ' }).thoaiThan;
        ok(c && c.khacXuat.join() === 'Giờ' && c.hung === true, 'Khóa không trụ nào giao Ngày + Ngày khắc xuất Giờ → thoái thần luận hung');
        ok(pt({ gio: 'Đinh Mão', ngay: 'Giáp Dần', thang: 'Canh Thìn', nam: 'Canh Thìn' }).thoaiThan === null, 'Ví dụ tr.111 (Giờ, Tháng, Năm khắc nhập Ngày) → không có thoái thần');
        const html = G('renderCachCucHtml')(PT({ gio: 'Canh Tý', ngay: 'Nhâm Thân', thang: 'Canh Tý', nam: 'Tân Tị', tuoi: 'Quý Dậu' }), { nhan: [] }, null, 'B', {});
        ok(!html.includes('Thoái thần'), '[v3.6.5] Khóa đã hợp cách: không hiện nhãn Thoái thần');
        const solH = giai({ 'Trụ Tuổi': 'Quý Dậu', 'Trụ Ngày': 'Nhâm Tuất', 'Trụ Tháng': 'Bính Dần', 'Trụ Năm': 'Bính Ngọ', 'Trụ Giờ': 'Đinh Hợi' }, {});
        const htmlH = G('renderCachCucHtml')(PT({ tuoi: 'Quý Dậu', gio: 'Đinh Hợi', ngay: 'Nhâm Tuất', thang: 'Bính Dần', nam: 'Bính Ngọ' }, NC(solH)), { nhan: [] }, null, 'C', {});
        ok(htmlH.includes('⚠ Thoái thần: Ngày khắc xuất Giờ (khóa chưa hợp cách)'), '[v3.6.5] Khóa chưa hợp cách: hiện cảnh báo Thoái thần');
    }
    section('v3.6.4 Tam ban quái (tham khảo, ngoài sách)');
    {
        const PT = G('phanTichGiaoNhatKhoa');
        const tb = (cc, que) => PT(cc, { que, ho: {} }).cachCuc.tamBan;
        ok(tb({ gio: 'Mậu Tý', ngay: 'Giáp Tý', thang: 'Nhâm Thân', nam: 'Giáp Tý' }, { gio: 'Thủy Lôi Truân', ngay: 'Thuần Khôn', thang: 'Địa Thủy Sư', nam: 'Thuần Khôn' }) === '1-4-7', 'Vận 4-1-7-1 → Tam ban 1-4-7');
        ok(tb({ gio: 'Giáp Tý', ngay: 'Giáp Tý', thang: 'Giáp Tý', nam: 'Giáp Tý' }, { gio: 'Thuần Khôn', ngay: 'Thuần Khôn', thang: 'Thuần Khôn', nam: 'Thuần Khôn' }) === null, 'Cùng một vận (thuần thanh) không gọi là Tam ban');
        ok(tb({ gio: 'Mậu Tý', ngay: 'Giáp Tý', thang: 'Nhâm Thân', nam: 'Kỷ Mùi' }, { gio: 'Thủy Lôi Truân', ngay: 'Thuần Khôn', thang: 'Địa Thủy Sư', nam: 'Địa Phong Thăng' }) === null, 'Vận 4-1-7-2 → không phải Tam ban');
        const r = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)' });
        ok(gioList(r).length > 0, 'Lọc Nhập trạch vẫn chạy bình thường sau khi thêm nhãn');
    }

    section('v3.7.1 Sửa nhỏ');
    {
        // 1. Năm xem 1900: ngày trước Lập xuân thuộc năm Tiết 1899, phải tính được sát năm và lọc không lỗi
        ok(G('calculateAllYearlySats')(1899) !== null, 'calculateAllYearlySats(1899) có số liệu');
        let loi1900 = null; try { await loc(1950, 120, 1900, { viec: 'Nhập trạch (nhà mới)', mucChuan: 'co-ban' }); } catch (e) { loi1900 = e; }
        ok(!loi1900, 'Năm xem 1900 lọc không lỗi');
        // 2. Lý do lưu niên: dùng đúng phép kiểm của bộ lọc
        const M = G('MOBILE_STATE');
        const d0 = { birthYear: 1993, toaDo: 0, viewYear: 2026, birthInfo: G('getYearCanChiInfo')(1993), toaInfo: G('findDataByDegree')(0), coToa: true, yearInfo: G('getYearCanChiInfo')(2026) };
        ok(G('toaGiaoLuuNien')(d0, 'Bính Ngọ') === false, 'Tọa 0° không giao lưu niên Bính Ngọ (phép kiểm của bộ lọc)');
        ok(G('kiemTraNamGiao')(d0).dayToa > 0, 'Kiểm sơ bộ không đủ để báo (vì vậy phải dùng thêm toaGiaoLuuNien)');
        const r0 = await loc(1993, 0, 2026, { viec: 'Nhập trạch (nhà mới)', mucChuan: 'co-ban' });
        ok(soGio(r0) === 0, 'Tọa 0°/2026 Nhập trạch Cơ bản = 0 giờ');
        // 3. Đo năm khác có nhường giao diện nhưng kết quả không đổi
        const d1 = { ...M.inputData, birthYear: 1993, toaDo: 120, viewYear: 2026, locationName: '', birthInfo: G('getYearCanChiInfo')(1993), toaInfo: G('findDataByDegree')(120), coToa: true, yearInfo: G('getYearCanChiInfo')(2026), satsInfo: G('calculateAllYearlySats')(2026), birthYear2: null, birthInfo2: null };
        ok(await G('demGioGiaoChuan')(d1, 2026) === 218, 'Đo điều kiện giao Chuẩn 1993/120° năm 2026 = 218 giờ');
        const rTh = await loc(1993, 120, 2026, { viec: 'Nhập trạch (nhà mới)' });
        ok(soGio(rTh) === 218, 'Bộ lọc chính NT Chuẩn 1993/120° 2026 vẫn 218 giờ');
    }

    // ---------- v3.8 Hành và vận xét riêng ----------
    section('v3.8 Hành phải hợp mới lên A, vận hợp thêm là Lý tưởng');
    for (const [by, deg, viec, t2] of [[1985, 90, 'Nhập trạch (nhà mới)', null], [1978, null, 'Khai trương', null], [1993, 180, '', 1995], [1985, 315, 'Hội chợ, triển lãm, bán đấu giá', null]]) {
        const moi = gioList(await loc(by, deg, 2027, { viec, mucChuan: 'co-ban' }, t2)), cu = gioList(await loc(by, deg, 2027, { viec, mucChuan: 'co-ban', hanhTruoc: false }, t2));
        const ten = `${by}/${deg}/${viec || 'chung'}`, cuTheo = new Map(cu.map(x => [x.d.jdn + x.h.chi, x.h.hang]));
        ok(moi.length === cu.length, ten + ': không mất giờ nào');
        ok(moi.every(x => x.h.hang === cuTheo.get(x.d.jdn + x.h.chi) || (x.h.hang === 'B' && cuTheo.get(x.d.jdn + x.h.chi) === 'A' && x.h.hanhThieu)), ten + ': hạng chỉ đổi A xuống B khi hành chưa hợp');
        const dem = h => [...h.cachCucHtml.matchAll(/Hành: nền (\d)\/(\d), trụ (\d)\/3 · Vận: nền (\d)\/(\d), trụ (\d)\/3/g)].map(m => m.slice(1).map(Number));
        if (/^Hội chợ/.test(viec)) ok(moi.every(x => x.h.hang === cuTheo.get(x.d.jdn + x.h.chi)), ten + ': được miễn điều kiện hành');
        else ok(moi.filter(x => x.h.hang === 'A').every(x => dem(x.h).length === (t2 ? 2 : 1) && dem(x.h).every(m => m[0] === m[1] && m[2] >= 2)), ten + ': mọi giờ A đủ hành');
        ok(moi.filter(x => x.h.hang === 'A').every(x => !!x.h.lyTuong === dem(x.h).every(m => m[0] === m[1] && m[2] >= 2 && m[3] === m[4] && m[5] >= 2)), ten + ': Lý tưởng đúng khi hành và vận đều đủ');
        ok(cu.every(x => !/Hành: nền|Lý tưởng: hành/.test(x.h.cachCucHtml) && !x.h.lyTuong), ten + ': tắt luật mới thì như bản 3.7.5');
    }

    console.log(`\nKẾT QUẢ: ${pass} đạt, ${fail} lỗi`);
    process.exit(fail ? 1 : 0);
})().catch(e => { console.error('LỖI KIỂM THỬ:', e); process.exit(1); });
