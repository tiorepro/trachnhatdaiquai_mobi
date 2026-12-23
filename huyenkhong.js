// ==========================================
// HUYENKHONG.JS - Huyền Không Đại Quái
// ==========================================
// Tra cứu quẻ theo độ số, tính Hành/Vận,
// phân tích quan hệ quẻ, Thất Tinh Đả Kiếp,
// đánh giá Âm Dương, Phụ Mẫu, Tử Tức, Huynh Đệ.
//
// HUYẾT THỐNG 6 TRỤ: logic Thầy Tiến (HTML)
//   - Phụ Mẫu ưu tiên tuyệt đối
//   - Tử Tức chỉ xác định khi đúng 1 gia đình có bằng chứng
//   - 0 họ / đụng ≥ 2 họ → KXĐ (tạp khí), không gán ép
//   - Huynh Đệ = quan hệ nhóm giữa các Tử Tức cùng họ
//   - Gán vai trò: 1 quẻ/trụ (ưu tiên Phụ Mẫu)
//   - Bằng chứng họ: mọi quẻ của 5 trụ kia (kể cả quẻ phụ)
// CÁC MODULE KHÁC: giữ nguyên bản gốc
// ==========================================

const TRUC_TAM_TAI = ['Trụ Tuổi', 'Trụ Tọa', 'Trụ Ngày'];

const NHAN_LY_DO_KXD = {
    khong_bang_chung: 'Không có huyết thống cùng họ',
    dung_nhieu_ho: 'Hỗn tạp: đụng nhiều họ, khí tạp',
    khong_tim_thay: 'Không tìm thấy quẻ trong database'
};

function nhanLyDoKXD(lyDoKXD) {
    return lyDoKXD ? (NHAN_LY_DO_KXD[lyDoKXD] || 'Không xác định') : null;
}

// ---------- TRA CỨU DỮ LIỆU THEO ĐỘ ----------
function findDataByDegree(degree) {
    let normalizedDegree = parseFloat(degree);
    if (isNaN(normalizedDegree)) return null;
    while (normalizedDegree >= 360) normalizedDegree -= 360;
    while (normalizedDegree < 0) normalizedDegree += 360;
    if (normalizedDegree === 360) normalizedDegree = 0;

    const findInRange = (data) => data.find(d => {
        if (d.from > d.to) return normalizedDegree >= d.from || normalizedDegree < d.to;
        return normalizedDegree >= d.from && normalizedDegree < d.to;
    });

    const detail = findInRange(huyenKhongData_DegreeMap);
    if (!detail) return null;

    return {
        phuong: findInRange(phuongData)?.name || 'N/A',
        huong: findInRange(huongData)?.name || 'N/A',
        son: findInRange(sonData)?.name || 'N/A',
        canChi: detail.canChi,
        // [v3.6] Quẻ đúng theo độ số. Với 4 Can Chi lặp (Giáp Tý, Canh Dần, Giáp Ngọ, Canh Thân) một Can Chi
        // có 2 quẻ, nhưng độ số Tọa chỉ rơi vào đúng 1 quẻ, nên Tọa phải dùng quẻ này (không đổi thành quẻ Phụ Mẫu).
        que: detail.queDich
    };
}

// ---------- LẤY HÀNH / VẬN TỪ CAN CHI ----------
// [v3.6] queCoDinh (không bắt buộc): chỉ lấy Hành/Vận của đúng quẻ này (Tọa theo độ số, hoặc quẻ bộ giải đã chọn).
function getHanhFromCanChi(canChi, queCoDinh) {
    if (!canChi || !hoaGiapData[canChi]) return [];
    if (queCoDinh) return chiTietQueCuaCanChi(canChi, queCoDinh).map(x => x.h);
    return hoaGiapData[canChi].map(item => item.h);
}

function getVanFromCanChi(canChi, queCoDinh) {
    if (!canChi || !hoaGiapData[canChi]) return [];
    if (queCoDinh) return chiTietQueCuaCanChi(canChi, queCoDinh).map(x => x.v);
    return hoaGiapData[canChi].map(item => item.v);
}

// ---------- FORMAT HIỂN THỊ HCCV & QUẺ ----------
// [v3.3] Ghép đúng Hành/Vận với TỪNG QUẺ của một Can Chi (không ghép theo chỉ số mảng).
// hoaGiapData["Giáp Tý"] liệt kê [Khôn (vận 1), Phục (vận 8)] còn huyenKhongQueMap["Giáp Tý"] liệt kê
// [Phục, Khôn] (theo độ số) nên ghép theo chỉ số làm Phục hiện vận 1 và Khôn hiện vận 8.
// 3 Can Chi lặp còn lại (Canh Dần, Giáp Ngọ, Canh Thân) hai mảng cùng thứ tự nên giữ nguyên.
function chiTietQueCuaCanChi(canChi, queCoDinh) {
    if (!canChi || !hoaGiapData[canChi]) return [];
    const ques = huyenKhongQueMap[canChi] || [];
    const hv = hoaGiapData[canChi];
    const all = ques.map((que, i) => {
        let x = hv[i] || hv[0];
        if (canChi === 'Giáp Tý' && hv.length === 2) x = (que === 'Thuần Khôn') ? hv[0] : hv[1];
        return { que, h: x.h, v: x.v };
    });
    if (queCoDinh) { const f = all.filter(x => x.que === queCoDinh); if (f.length) return f; }
    return all;
}


// ---------- TRA CỨU THÔNG TIN QUẺ ----------
function timThongTinQue(tenQue) {
    return HKDQ_DATABASE[tenQue] || [];
}

// ---------- PHÁT HIỆN THẤT TINH ĐẢ KIẾP ----------
function phatHienThatTinhDaKiep(ketQuaCacTru) {
    const cacCapThatTinh = [];
    const danhSachTru = Object.entries(ketQuaCacTru)
        .filter(([_, data]) => data.tenQue)
        .map(([tenTru, data]) => ({ tenTru, tenQue: data.tenQue }));

    for (let i = 0; i < danhSachTru.length; i++) {
        for (let j = i + 1; j < danhSachTru.length; j++) {
            const tru1 = danhSachTru[i], tru2 = danhSachTru[j];
            if (HKDQ_MAP_THAT_TINH[tru1.tenQue] && HKDQ_MAP_THAT_TINH[tru1.tenQue].includes(tru2.tenQue)) {
                cacCapThatTinh.push({
                    tru1: tru1.tenTru, que1: tru1.tenQue,
                    tru2: tru2.tenTru, que2: tru2.tenQue
                });
            }
        }
    }
    return cacCapThatTinh;
}

// ---------- PHÂN TÍCH HUYNH ĐỆ (logic Thầy Tiến) ----------
// Xét riêng: mỗi quẻ vẫn là Tử Tức.
// Xét chung: ≥ 2 Tử Tức cùng gia đình → cách cục Huynh Đệ.
function phanTichHuynhDe(ketQuaCacTru) {
    const giaDinhTuTuc = {};
    const danhSachHuynhDe = [];

    Object.values(ketQuaCacTru).forEach(tru => {
        if (tru.thongTinDuocChon && tru.thongTinDuocChon.vaiTroTongQuat === 'Tử Tức') {
            const giaDinh = tru.thongTinDuocChon.giaDinh;
            if (!giaDinhTuTuc[giaDinh]) giaDinhTuTuc[giaDinh] = [];
            giaDinhTuTuc[giaDinh].push(tru);
        }
    });

    let tongHuynhDe = 0;
    Object.entries(giaDinhTuTuc).forEach(([giaDinh, danhSach]) => {
        if (danhSach.length >= 2) {
            tongHuynhDe += danhSach.length;
            danhSachHuynhDe.push({
                giaDinh,
                soLuong: danhSach.length,
                cacQue: danhSach.map(tru => tru.tenQue),
                cacTru: danhSach.map(tru => tru.tenTru)
            });
        }
    });

    return {
        tongHuynhDe,
        danhSachHuynhDe,
        chiTiet: danhSachHuynhDe.length > 0
            ? danhSachHuynhDe.map(hd => `${hd.giaDinh}: ${hd.soLuong} quẻ`).join(', ')
            : 'Không có'
    };
}

// ---------- QUAN HỆ HÀNH ----------
function checkHanhRelations(h1, h2) {
    let results = [];
    if (h1 && h2) {
        if (h1 === h2) results.push("Cùng Quái");
        if (h1 + h2 === 5) results.push("Hợp Ngũ");
        if (h1 + h2 === 10) results.push("Hợp Thập");
        if (h1 + h2 === 15) results.push("Hợp Thập Ngũ");
        const pairs = [[1, 6], [2, 7], [3, 8], [4, 9]];
        if (pairs.some(p => (p[0] === h1 && p[1] === h2) || (p[0] === h2 && p[1] === h1))) {
            results.push("Hà Đồ");
        }
    }
    return results;
}

// ---------- QUAN HỆ VẬN ----------
function checkVanRelations(v1, v2) {
    let results = [];
    if (v1 && v2) {
        if (v1 === v2) results.push("Cùng Quái");
        if (v1 + v2 === 5) results.push("Hợp Ngũ");
        if (v1 + v2 === 10) results.push("Hợp Thập");
        if (v1 + v2 === 15) results.push("Hợp Thập Ngũ");
        const haDoPairs = [[1, 6], [2, 7], [3, 8], [4, 9]];
        if (haDoPairs.some(p => (p[0] === v1 && p[1] === v2) || (p[0] === v2 && p[1] === v1))) {
            results.push("Hà Đồ");
        }
        const aiTinhPairs = [[1, 3], [2, 4], [6, 8], [7, 9]];
        if (aiTinhPairs.some(p => (p[0] === v1 && p[1] === v2) || (p[0] === v2 && p[1] === v1))) {
            results.push("Điên Đảo Ai Tinh");
        }
    }
    return results;
}

// ---------- QUAN HỆ CÓ HƯỚNG (SINH/KHẮC) ----------
// h_dest = trụ nhận ("chủ"), h_src = trụ tác động. "Sinh Nhập": src sinh dest; "Khắc Nhập": src khắc dest.
// [v3.6.4] Trụ nhận theo thứ tự Tuổi > Tọa > Ngày > Tháng > Năm > Giờ. Thầy chốt theo sách tr.60–61:
// Ngày khắc nhập Tọa, Ngày/Tọa khắc nhập Tuổi vẫn là tốt (không theo câu tr.71 "ngày không được khắc tọa").
// Chiều ngược lại (Ngày sinh/khắc Giờ, Tháng, Năm) là sinh xuất/khắc xuất = thoái thần (tr.112–113), xem giaocachcuc.js.
function checkDirectedRelations(h_dest, h_src) {
    let results = [];
    if (h_dest && h_src) {
        const HANH_ELEMENT_MAP = { 1: 'Thủy', 2: 'Hỏa', 3: 'Mộc', 4: 'Kim', 5: 'Thổ', 6: 'Thủy', 7: 'Hỏa', 8: 'Mộc', 9: 'Kim' };
        const SINH_MAP = { 'Kim': 'Thủy', 'Thủy': 'Mộc', 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim' };
        const KHAC_MAP = { 'Kim': 'Mộc', 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim' };
        if (HANH_ELEMENT_MAP[h_dest] === SINH_MAP[HANH_ELEMENT_MAP[h_src]]) results.push("Sinh Nhập");
        if (HANH_ELEMENT_MAP[h_dest] === KHAC_MAP[HANH_ELEMENT_MAP[h_src]]) results.push("Khắc Nhập");
    }
    return results;
}

// ---------- ĐIỂM THANH THẾ (CHỈ THAM KHẢO, KHÔNG GÁN HỌ) ----------
function tinhDiemThanhThe(cacTruInput) {
    const diemThanhThe = {};
    const tanSuatGiaDinhTuTuc = {};

    for (const [tenTru, tenQue] of Object.entries(cacTruInput)) {
        if (!tenQue) continue;
        const thongTinList = timThongTinQue(tenQue);
        const giaDinhDaQuet = new Set();
        const heSoViTri = TRUC_TAM_TAI.includes(tenTru) ? 2 : 1;

        thongTinList.forEach(tt => {
            if (!diemThanhThe[tt.giaDinh]) diemThanhThe[tt.giaDinh] = 0;
            if (tt.vaiTroTongQuat === 'Phụ Mẫu') {
                diemThanhThe[tt.giaDinh] += 10 * heSoViTri;
            } else if (tt.vaiTroTongQuat === 'Tử Tức') {
                diemThanhThe[tt.giaDinh] += 1 * heSoViTri;
                giaDinhDaQuet.add(tt.giaDinh);
            }
        });

        giaDinhDaQuet.forEach(gd => {
            tanSuatGiaDinhTuTuc[gd] = (tanSuatGiaDinhTuTuc[gd] || 0) + 1;
        });
    }

    return { diemThanhThe, tanSuatGiaDinhTuTuc };
}

function sapXepGiaDinhTheoThanhThe(danhSachGiaDinh, diemThanhThe, tanSuatGiaDinhTuTuc) {
    return [...danhSachGiaDinh].sort((a, b) => {
        const diemDiff = (diemThanhThe[b] || 0) - (diemThanhThe[a] || 0);
        if (diemDiff !== 0) return diemDiff;
        return (tanSuatGiaDinhTuTuc[b] || 0) - (tanSuatGiaDinhTuTuc[a] || 0);
    });
}

function taoKetQuaQue({
    thongTinDuocChon,
    trangThai,
    tatCaThongTin,
    bangChungGiaDinh,
    lyDoKXD
}) {
    return {
        thongTinDuocChon,
        trangThai,
        tatCaThongTin,
        bangChungGiaDinh,
        lyDoKXD,
        lyDoKXDLabel: nhanLyDoKXD(lyDoKXD)
    };
}

function thuThapQueCuaTru(tenQueChinh, quePhu) {
    const ds = [];
    if (tenQueChinh) ds.push(tenQueChinh);
    if (Array.isArray(quePhu)) {
        quePhu.forEach(q => { if (q && !ds.includes(q)) ds.push(q); });
    }
    return ds;
}

// ---------- QUAN XÉT QUẺ THEO NGỮ CẢNH 6 TRỤ (logic Thầy Tiến) ----------
// Gán vai trò: 1 quẻ đã chọn / trụ.
// Bằng chứng huyết thống: mọi quẻ của 5 trụ còn lại (quẻ chính + quẻ phụ).
// Bỏ qua chính trụ và bỏ qua quẻ trùng tên — quẻ lưỡng họ không được
// tự làm bằng chứng cho chính nó.
function quanXetQueTheoNguCanh(tenQueCanXet, tenTruCanXet, tatCaCacTru, tatCaQueTheoTru) {
    const thongTinList = timThongTinQue(tenQueCanXet);

    if (!thongTinList || thongTinList.length === 0) {
        return taoKetQuaQue({
            thongTinDuocChon: null,
            trangThai: 'Không tìm thấy',
            tatCaThongTin: [],
            bangChungGiaDinh: [],
            lyDoKXD: 'khong_tim_thay'
        });
    }

    const tatCaThongTin = thongTinList;

    // BƯỚC 1: Phụ Mẫu — 16 quẻ cha mẹ, ưu tiên tuyệt đối
    const laPhuMau = thongTinList.find(tt => tt.vaiTroTongQuat === 'Phụ Mẫu');
    if (laPhuMau) {
        return taoKetQuaQue({
            thongTinDuocChon: laPhuMau,
            trangThai: 'Phụ Mẫu',
            tatCaThongTin,
            bangChungGiaDinh: [laPhuMau.giaDinh],
            lyDoKXD: null
        });
    }

    // BƯỚC 2: Tử Tức — chỉ nhận họ khi đúng 1 gia đình có bằng chứng
    const laTuTuc = thongTinList.some(tt => tt.vaiTroTongQuat === 'Tử Tức');
    if (laTuTuc) {
        const cacGiaDinhTiemNang = [...new Set(thongTinList.map(tt => tt.giaDinh))];
        const cacGiaDinhXuatHien = new Set();
        const nguonQue = tatCaQueTheoTru || {};

        for (const [tenTru, tenQueChinh] of Object.entries(tatCaCacTru)) {
            if (tenTru === tenTruCanXet) continue;
            const dsQue = thuThapQueCuaTru(tenQueChinh, nguonQue[tenTru]);
            dsQue.forEach(tenQue => {
                if (!tenQue || tenQue === tenQueCanXet) return;
                timThongTinQue(tenQue).forEach(tt => {
                    if (cacGiaDinhTiemNang.includes(tt.giaDinh)) {
                        cacGiaDinhXuatHien.add(tt.giaDinh);
                    }
                });
            });
        }

        const bangChungGiaDinh = Array.from(cacGiaDinhXuatHien);

        if (bangChungGiaDinh.length === 1) {
            const giaDinhDuyNhat = bangChungGiaDinh[0];
            const thongTinDuocChon = thongTinList.find(tt => tt.giaDinh === giaDinhDuyNhat) || null;
            return taoKetQuaQue({
                thongTinDuocChon,
                trangThai: 'Tử Tức',
                tatCaThongTin,
                bangChungGiaDinh,
                lyDoKXD: null
            });
        }

        return taoKetQuaQue({
            thongTinDuocChon: null,
            trangThai: 'KXĐ',
            tatCaThongTin,
            bangChungGiaDinh,
            lyDoKXD: bangChungGiaDinh.length === 0 ? 'khong_bang_chung' : 'dung_nhieu_ho'
        });
    }

    // BƯỚC 3: không phải Phụ Mẫu / Tử Tức → không gán ép
    return taoKetQuaQue({
        thongTinDuocChon: null,
        trangThai: 'KXĐ',
        tatCaThongTin,
        bangChungGiaDinh: [],
        lyDoKXD: 'khong_bang_chung'
    });
}

// ---------- GIẢI 6 TRỤ CÙNG LÚC — PHÂN BỔ HỌ TỐI ƯU (v3) ----------
// Quy ước đã chốt với Thầy Tiến:
//  - Giải CẢ 6 trụ (Tuổi, Tọa, Ngày, Tháng, Năm, Giờ) trong một bài toán chung.
//  - Quẻ Phụ Mẫu: họ cố định, ưu tiên tuyệt đối (kể cả khi Can Chi trùng có quẻ thứ 2).
//  - Quẻ Tử Tức (lưỡng họ): chọn 1 trong 2 họ. Quẻ của trụ khác cũng lưỡng họ thì được phân bổ
//    để các quẻ đều có gia đình. Bằng chứng giữa hai Tử Tức với nhau được tính. Huynh Đệ được phép.
//  - Thứ tự ưu tiên khi chấm một phương án: (1) ít trụ Tử Tức chưa có họ nhất, (2) có đủ Âm lẫn Dương,
//    (3) có Phụ Mẫu và Tử Tức (do chính quẻ quyết định, không phân bổ được).
//  - "Hỗn tạp": quẻ Tử Tức mà CẢ HAI họ của nó đều đã bị các quẻ Phụ Mẫu (cố định) chiếm → khí tạp, không phân bổ được.
//  - "KXĐ": không trụ nào khác có thể cùng họ với quẻ đó (không có bằng chứng huyết thống nào).
//  - Nhiều phương án tối ưu bằng nhau → chọn theo thứ tự trụ Tọa, Tuổi, Ngày, Giờ, Tháng, Năm,
//    ưu tiên họ được nhiều trụ khác có thể hỗ trợ nhất; trụ nào đổi họ giữa các phương án tối ưu thì ghi "Phân bổ".
// Cô Âm / Cô Dương: xét ở 2 nhóm — nhóm Tam Tài (Tuổi, Tọa, Ngày) và nhóm 6 trụ. Trụ KXĐ/Hỗn tạp không có âm dương nên bị bỏ ra.
function danhGiaCoAmDuong(ketQuaMap) {
    const dem = (dsTru) => {
        let am = 0, duong = 0;
        dsTru.forEach(t => {
            const k = ketQuaMap[t];
            if (k && k.thongTinDuocChon) { if (k.thongTinDuocChon.amDuong === 'Âm') am++; else if (k.thongTinDuocChon.amDuong === 'Dương') duong++; }
        });
        return duong > 0 && am === 0 ? 'Cô Dương' : (am > 0 && duong === 0 ? 'Cô Âm' : null);
    };
    return { tamTai: dem(TRUC_TAM_TAI), sauTru: dem(Object.keys(ketQuaMap)) };
}

const THU_TU_UU_TIEN_TRU = ['Trụ Tọa', 'Trụ Tuổi', 'Trụ Ngày', 'Trụ Giờ', 'Trụ Tháng', 'Trụ Năm'];
// [v3.6] Các cặp trụ tạo nên Tam Tài giao (dùng ở bậc ưu tiên cuối của bộ giải, xem diemPhuongAn)
const CAP_GIAO_TAM_TAI = [
    ['Trụ Ngày', 'Trụ Tọa'], ['Trụ Tháng', 'Trụ Tọa'], ['Trụ Năm', 'Trụ Tọa'], ['Trụ Giờ', 'Trụ Tọa'],
    ['Trụ Ngày', 'Trụ Tuổi'], ['Trụ Tháng', 'Trụ Tuổi'], ['Trụ Năm', 'Trụ Tuổi'], ['Trụ Giờ', 'Trụ Tuổi'],
    ['Trụ Ngày', 'Trụ Giờ'], ['Trụ Ngày', 'Trụ Tháng'], ['Trụ Ngày', 'Trụ Năm'], ['Trụ Tuổi', 'Trụ Tọa']
];
const _CACHE_GIAI_SAU_TRU = new Map();

function _queCuaCanChi(canChi) {
    if (!canChi || canChi === 'N/A') return [];
    return (typeof huyenKhongQueMap !== 'undefined' && huyenKhongQueMap[canChi]) || [];
}

// queCoDinhMap (không bắt buộc): { 'Trụ Tọa': 'Địa Lôi Phục', ... } — trụ nào có quẻ cố định thì chỉ dùng quẻ đó.
// [v3.6] Dùng cho Tọa: độ số đã chỉ đúng 1 quẻ, kể cả khi Can Chi của Tọa có 2 quẻ.
function giaiSauTruToiUu(canChiMap, queCoDinhMap) {
    const tenTrus = Object.keys(canChiMap);
    const qcd = queCoDinhMap || {};
    const cacheKey = tenTrus.map(t => t + '=' + canChiMap[t] + (qcd[t] ? '@' + qcd[t] : '')).join('|');
    if (_CACHE_GIAI_SAU_TRU.has(cacheKey)) return _CACHE_GIAI_SAU_TRU.get(cacheKey);

    // 1. Lựa chọn của từng trụ
    const trus = {};
    tenTrus.forEach(t => {
        const dsGoc = _queCuaCanChi(canChiMap[t]);
        const dsQue = (qcd[t] && dsGoc.includes(qcd[t])) ? [qcd[t]] : dsGoc;
        const quePM = dsQue.find(q => timThongTinQue(q).some(tt => tt.vaiTroTongQuat === 'Phụ Mẫu'));
        const dsDung = quePM ? [quePM] : dsQue;
        const luaChon = [];
        dsDung.forEach(q => timThongTinQue(q).forEach(tt => {
            if (tt.vaiTroTongQuat === 'Phụ Mẫu' || tt.vaiTroTongQuat === 'Tử Tức') luaChon.push({ que: q, tt });
        }));
        trus[t] = { dsQue, luaChon, laPM: !!quePM };
    });

    // 2. Họ cố định của các quẻ Phụ Mẫu; họ có thể hỗ trợ từ các trụ khác
    const hoPM = {};
    tenTrus.forEach(t => { if (trus[t].laPM) hoPM[t] = trus[t].luaChon[0].tt.giaDinh; });
    const hoCuaTru = {};
    tenTrus.forEach(t => { hoCuaTru[t] = new Set(trus[t].luaChon.map(o => o.tt.giaDinh)); });

    const trangThaiTru = {};   // PM | TT | HONTAP | KXD | KHONGTHAY
    const bangChung = {};
    // Lượt 1: nhận diện Hỗn tạp (cả hai họ đều bị Phụ Mẫu cố định chiếm). Trụ Hỗn tạp không được dùng làm bằng chứng cho trụ khác.
    tenTrus.forEach(t => {
        if (trus[t].luaChon.length && !trus[t].laPM) {
            const hoPMKhac = new Set(tenTrus.filter(r => r !== t && trus[r].laPM).map(r => hoPM[r]));
            if ([...hoCuaTru[t]].filter(h => hoPMKhac.has(h)).length >= 2) trangThaiTru[t] = 'HONTAP';
        }
    });
    tenTrus.forEach(t => {
        if (trangThaiTru[t]) { bangChung[t] = [...hoCuaTru[t]]; return; }
        if (trus[t].luaChon.length === 0) { trangThaiTru[t] = trus[t].dsQue.length ? 'KXD' : 'KHONGTHAY'; bangChung[t] = []; return; }
        const ev = new Set();
        tenTrus.forEach(r => { if (r !== t && trangThaiTru[r] !== 'HONTAP') hoCuaTru[t].forEach(h => { if (hoCuaTru[r].has(h)) ev.add(h); }); });
        bangChung[t] = [...ev];
        if (trus[t].laPM) { trangThaiTru[t] = 'PM'; return; }
        trangThaiTru[t] = ev.size === 0 ? 'KXD' : 'TT';
    });

    // 3. Liệt kê mọi phương án cho các trụ có thể phân bổ (PM, TT, HONTAP)
    const bien = tenTrus.filter(t => ['PM', 'TT'].includes(trangThaiTru[t]));
    const pot = {};   // pot[t][họ] = số trụ khác có thể cùng họ
    bien.forEach(t => {
        pot[t] = {};
        hoCuaTru[t].forEach(h => { pot[t][h] = bien.filter(r => r !== t && hoCuaTru[r].has(h)).length; });
    });
    const thuTu = THU_TU_UU_TIEN_TRU.filter(t => bien.includes(t)).concat(bien.filter(t => !THU_TU_UU_TIEN_TRU.includes(t)));
    const hopLe = bien;   // mọi trụ trong phương án đều hợp lệ (Hỗn tạp / KXĐ đã loại)

    let tot = null, dsToiUu = [];
    const chon = {};
    function diemPhuongAn() {
        const fam = {};
        bien.forEach(t => { fam[t] = chon[t].tt.giaDinh; });
        let chuaCoHo = 0;
        bien.forEach(t => {
            if (trangThaiTru[t] === 'PM') return;
            if (!bien.some(r => r !== t && fam[r] === fam[t])) chuaCoHo++;
        });
        let am = 0, duong = 0;
        hopLe.forEach(t => { if (chon[t].tt.amDuong === 'Âm') am++; else if (chon[t].tt.amDuong === 'Dương') duong++; });
        const thieuAmDuong = (am > 0 && duong > 0) || hopLe.length === 0 ? 0 : 1;
        // Nhóm Tam Tài (Tuổi, Tọa, Ngày): cũng cần có đủ Âm lẫn Dương
        let amTT = 0, duongTT = 0;
        TRUC_TAM_TAI.forEach(t => { if (chon[t]) { if (chon[t].tt.amDuong === 'Âm') amTT++; else if (chon[t].tt.amDuong === 'Dương') duongTT++; } });
        const thieuTamTai = (amTT > 0 && duongTT > 0) || (amTT + duongTT === 0) ? 0 : 1;
        // [v3.6] Bậc ưu tiên cuối (chỉ phân định các phương án đã bằng nhau ở 3 bậc trên): nhiều cặp cùng họ ở các cặp
        // tạo nên Tam Tài giao nhất (nhật khóa–Tọa, nhật khóa–Tuổi, Ngày–Giờ/Tháng/Năm, Tuổi–Tọa). Lý do: Thầy chốt thân duyên
        // xét theo họ ĐÃ PHÂN BỔ, nên khi có nhiều cách phân bổ cùng tối ưu thì chọn cách cho nhật khóa giao được nhiều nhất
        // (đúng nguyên tắc "tối ưu để chọn được nhiều ngày giờ tốt hơn"). Không đổi các bậc ưu tiên huyết thống đã chốt.
        let capCungHo = 0;
        CAP_GIAO_TAM_TAI.forEach(([a, b]) => { if (fam[a] && fam[b] && fam[a] === fam[b]) capCungHo++; });
        return [chuaCoHo, thieuAmDuong, thieuTamTai, -capCungHo];
    }
    function sanh(a, b) { for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] - b[i]; } return 0; }
    function duyet(i) {
        if (i === bien.length) {
            const d = diemPhuongAn();
            const c = tot ? sanh(d, tot) : -1;
            if (c < 0) { tot = d; dsToiUu = []; }
            if (c <= 0) dsToiUu.push(bien.map(t => chon[t]));
            return;
        }
        const t = bien[i];
        trus[t].luaChon.forEach(o => { chon[t] = o; duyet(i + 1); });
    }
    if (bien.length) duyet(0);

    // 4. Chọn 1 phương án đại diện (tiebreak) + gom các lựa chọn thay thế của từng trụ
    const idxTru = {}; bien.forEach((t, k) => { idxTru[t] = k; });
    function khoaUuTien(pa) {
        return thuTu.map(t => {
            const o = pa[idxTru[t]];
            return [-(pot[t][o.tt.giaDinh] || 0), trus[t].luaChon.indexOf(o)];
        });
    }
    let dai = null, khoaDai = null;
    dsToiUu.forEach(pa => {
        const k = khoaUuTien(pa);
        let tot2 = !khoaDai;
        if (khoaDai) {
            for (let i = 0; i < k.length && !tot2; i++) {
                if (k[i][0] !== khoaDai[i][0]) { tot2 = k[i][0] < khoaDai[i][0]; break; }
                if (k[i][1] !== khoaDai[i][1]) { tot2 = k[i][1] < khoaDai[i][1]; break; }
            }
        }
        if (tot2) { dai = pa; khoaDai = k; }
    });

    // Một trụ chỉ "làm bằng chứng" được cho một họ: nếu không thể làm mọi trụ Tử Tức đều có họ (tối ưu vẫn còn trụ chưa có họ)
    // thì các trụ chưa có họ ở ÍT NHẤT MỘT phương án tối ưu đều là Hỗn tạp (đụng nhiều họ, không phân bổ được).
    const honTapPhanBo = new Set();
    if (tot && tot[0] > 0) {
        dsToiUu.forEach(pa => {
            bien.forEach(t => {
                if (trangThaiTru[t] === 'PM') return;
                const f = pa[idxTru[t]].tt.giaDinh;
                if (!bien.some(r => r !== t && pa[idxTru[r]].tt.giaDinh === f)) honTapPhanBo.add(t);
            });
        });
    }

    // Lan truyền: trụ Tử Tức chỉ còn dựa vào trụ đã là Hỗn tạp thì cũng không còn họ hiển thị được.
    if (dai) {
        let doi = true;
        while (doi) {
            doi = false;
            bien.forEach(t => {
                if (trangThaiTru[t] === 'PM' || honTapPhanBo.has(t)) return;
                const f = dai[idxTru[t]].tt.giaDinh;
                if (!bien.some(r => r !== t && !honTapPhanBo.has(r) && dai[idxTru[r]].tt.giaDinh === f)) { honTapPhanBo.add(t); doi = true; }
            });
        }
    }

    const ketQua = {}, queChinh = {};
    tenTrus.forEach(t => {
        const T = trus[t];
        const tatCaThongTin = T.dsQue.flatMap(q => timThongTinQue(q));
        const st = trangThaiTru[t];
        const base = { tatCaThongTin, bangChungGiaDinh: bangChung[t], phanBo: 'xac_dinh', cacLuaChon: [] };
        if (st === 'KHONGTHAY') {
            queChinh[t] = '';
            ketQua[t] = { ...taoKetQuaQue({ thongTinDuocChon: null, trangThai: 'Không tìm thấy', tatCaThongTin, bangChungGiaDinh: [], lyDoKXD: 'khong_tim_thay' }), phanBo: 'xac_dinh', cacLuaChon: [] };
            return;
        }
        if (st === 'KXD') {
            queChinh[t] = T.dsQue[0] || '';
            ketQua[t] = { ...taoKetQuaQue({ thongTinDuocChon: null, trangThai: 'KXĐ', tatCaThongTin, bangChungGiaDinh: [], lyDoKXD: 'khong_bang_chung' }), phanBo: 'xac_dinh', cacLuaChon: [] };
            return;
        }
        if (st === 'HONTAP') {
            queChinh[t] = T.luaChon[0].que;
            ketQua[t] = { ...taoKetQuaQue({ thongTinDuocChon: null, trangThai: 'Hỗn tạp', tatCaThongTin, bangChungGiaDinh: bangChung[t], lyDoKXD: 'dung_nhieu_ho' }), phanBo: 'xac_dinh', cacLuaChon: [] };
            return;
        }
        const o = dai[idxTru[t]];
        queChinh[t] = o.que;
        const khacNhau = new Map();
        dsToiUu.forEach(pa => { const x = pa[idxTru[t]]; khacNhau.set(x.que + '|' + x.tt.vaiTroChiTiet + '|' + x.tt.giaDinh, x); });
        const cacLuaChon = [...khacNhau.values()].map(x => ({ que: x.que, giaDinh: x.tt.giaDinh, vaiTroChiTiet: x.tt.vaiTroChiTiet }));
        const phanBo = cacLuaChon.length > 1 ? 'phan_bo' : 'xac_dinh';
        if (honTapPhanBo.has(t)) {
            ketQua[t] = { ...taoKetQuaQue({ thongTinDuocChon: null, trangThai: 'Hỗn tạp', tatCaThongTin, bangChungGiaDinh: bangChung[t], lyDoKXD: 'dung_nhieu_ho' }), phanBo: 'xac_dinh', cacLuaChon: [] };
            return;
        }
        ketQua[t] = { ...taoKetQuaQue({ thongTinDuocChon: o.tt, trangThai: st === 'PM' ? 'Phụ Mẫu' : 'Tử Tức', tatCaThongTin, bangChungGiaDinh: bangChung[t], lyDoKXD: null }), phanBo, cacLuaChon };
    });
    const res = { ketQua, queChinh, soToiUu: dsToiUu.length, trangThaiTru };
    if (_CACHE_GIAI_SAU_TRU.size > 5000) _CACHE_GIAI_SAU_TRU.clear();
    _CACHE_GIAI_SAU_TRU.set(cacheKey, res);
    return res;
}

// Gộp kết quả giải thành cấu trúc mà bộ lọc / cảnh báo cần.
function tongHopGiaiSauTru(sol) {
    const ketQuaCacTru = {};
    Object.entries(sol.ketQua).forEach(([tenTru, kq]) => { if (sol.queChinh[tenTru]) ketQuaCacTru[tenTru] = { tenTru, tenQue: sol.queChinh[tenTru], ...kq }; });
    const thongKeAmDuong = { 'Dương': 0, 'Âm': 0, 'KXĐ': 0 };
    const thongKeVaiTro = { 'Phụ Mẫu': 0, 'Tử Tức': 0, 'Huynh Đệ': 0 };
    let soHonTap = 0, soKXD = 0;
    Object.entries(sol.ketQua).forEach(([tenTru, kq]) => {
        if (!kq.thongTinDuocChon) {
            thongKeAmDuong['KXĐ']++;
            if (kq.trangThai === 'Hỗn tạp') soHonTap++; else soKXD++;
        } else {
            thongKeAmDuong[kq.thongTinDuocChon.amDuong]++;
            if (kq.trangThai === 'Phụ Mẫu') thongKeVaiTro['Phụ Mẫu']++; else if (kq.trangThai === 'Tử Tức') thongKeVaiTro['Tử Tức']++;
        }
    });
    const thongTinHuynhDe = phanTichHuynhDe(ketQuaCacTru);
    thongKeVaiTro['Huynh Đệ'] = thongTinHuynhDe.tongHuynhDe;
    const co = danhGiaCoAmDuong(sol.ketQua);
    return { ketQuaCacTru, thongKeAmDuong, thongKeVaiTro, thongTinHuynhDe, soHonTap, soKXD, coAmDuong: co, cacCapThatTinh: phatHienThatTinhDaKiep(ketQuaCacTru) };
}

// ---------- PHÂN TÍCH NHẬT KHÓA ĐẦY ĐỦ ----------
function phanTichNhatKhoaDayDu(input) {
    const cacTruInput = {
        'Trụ Tuổi': input.truTuoi,
        'Trụ Tọa': input.truToa,
        'Trụ Ngày': input.truNgay,
        'Trụ Năm': input.truNam,
        'Trụ Tháng': input.truThang,
        'Trụ Giờ': input.truGio
    };

    const tatCaQueTheoTru = input.tatCaQueTheoTru || {};
    const { diemThanhThe, tanSuatGiaDinhTuTuc } = tinhDiemThanhThe(cacTruInput);

    const ketQuaCacTru = {};
    const thongKeAmDuong = { 'Dương': 0, 'Âm': 0, 'KXĐ': 0 };
    const thongKeVaiTro = { 'Phụ Mẫu': 0, 'Tử Tức': 0, 'Huynh Đệ': 0 };
    let coKXD = false;

    for (const [tenTru, tenQue] of Object.entries(cacTruInput)) {
        if (!tenQue) continue;

        const ketQua = quanXetQueTheoNguCanh(tenQue, tenTru, cacTruInput, tatCaQueTheoTru);
        const bangChungSapXep = sapXepGiaDinhTheoThanhThe(
            ketQua.bangChungGiaDinh,
            diemThanhThe,
            tanSuatGiaDinhTuTuc
        );

        ketQuaCacTru[tenTru] = {
            tenTru,
            tenQue,
            ...ketQua,
            bangChungGiaDinh: bangChungSapXep,
            goiYThanhThe: bangChungSapXep[0] || null,
            queConLai: []
        };

        if (ketQua.trangThai === 'KXĐ' || ketQua.trangThai === 'Không tìm thấy' || !ketQua.thongTinDuocChon) {
            thongKeAmDuong['KXĐ']++;
            coKXD = true;
        } else {
            thongKeAmDuong[ketQua.thongTinDuocChon.amDuong]++;
            if (ketQua.trangThai === 'Phụ Mẫu') thongKeVaiTro['Phụ Mẫu']++;
            else if (ketQua.trangThai === 'Tử Tức') thongKeVaiTro['Tử Tức']++;
        }
    }

    const thongTinHuynhDe = phanTichHuynhDe(ketQuaCacTru);
    thongKeVaiTro['Huynh Đệ'] = thongTinHuynhDe.tongHuynhDe;

    const cacCapThatTinh = phatHienThatTinhDaKiep(ketQuaCacTru);
    const canhBao = [];

    if (coKXD) {
        canhBao.push({
            type: 'critical',
            message: `TẠP KHÍ, ÂM DƯƠNG RỐI LOẠN (${thongKeAmDuong['KXĐ']} trụ KXĐ)`
        });
    }

    if (thongKeAmDuong['Dương'] > 0 && thongKeAmDuong['Âm'] === 0) {
        canhBao.push({ type: 'critical', message: 'CÔ DƯƠNG 6 TRỤ' });
    } else if (thongKeAmDuong['Âm'] > 0 && thongKeAmDuong['Dương'] === 0) {
        canhBao.push({ type: 'critical', message: 'CÔ ÂM 6 TRỤ' });
    }

    if (input.lucXungList && input.lucXungList.length > 0) {
        canhBao.push({
            type: 'critical',
            message: `CÓ TƯỚNG XUNG CHI: ${input.lucXungList.join(', ')}`
        });
    }

    let soAmTamTai = 0, soDuongTamTai = 0, soTruTamTaiHopLe = 0;
    TRUC_TAM_TAI.forEach(tenTru => {
        const tru = ketQuaCacTru[tenTru];
        if (tru && tru.thongTinDuocChon && tru.trangThai !== 'KXĐ') {
            if (tru.thongTinDuocChon.amDuong === 'Âm') soAmTamTai++;
            if (tru.thongTinDuocChon.amDuong === 'Dương') soDuongTamTai++;
            soTruTamTaiHopLe++;
        }
    });

    if (soTruTamTaiHopLe > 0) {
        if (soDuongTamTai > 0 && soAmTamTai === 0) {
            canhBao.push({ type: 'moderate', message: 'Trục Tuổi-Tọa-Ngày CÔ DƯƠNG' });
        } else if (soAmTamTai > 0 && soDuongTamTai === 0) {
            canhBao.push({ type: 'moderate', message: 'Trục Tuổi-Tọa-Ngày CÔ ÂM' });
        }
    }

    if (thongKeVaiTro['Phụ Mẫu'] === 0) {
        canhBao.push({ type: 'moderate', message: 'Thiếu Phụ Mẫu (Gốc rễ)' });
    }
    if (thongKeVaiTro['Tử Tức'] === 0) {
        canhBao.push({ type: 'moderate', message: 'Thiếu Tử Tức' });
    }

    let danhGia = '', ratingClass = '';
    const coCritical = canhBao.some(cb => cb.type === 'critical');
    if (coCritical) {
        danhGia = 'KHÔNG THỂ DÙNG';
        ratingClass = 'rating-bad';
    } else {
        const soModerate = canhBao.filter(cb => cb.type === 'moderate').length;
        if (soModerate === 0) {
            danhGia = 'TỐT';
            ratingClass = 'rating-good';
        } else if (soModerate <= 2) {
            danhGia = 'TRUNG BÌNH';
            ratingClass = 'rating-medium';
        } else {
            danhGia = 'YẾU';
            ratingClass = 'rating-bad';
        }
    }

    return {
        ketQuaCacTru,
        thongKeAmDuong,
        thongKeVaiTro,
        thongTinHuynhDe,
        cacCapThatTinh,
        canhBao,
        danhGia,
        ratingClass,
        diemThanhThe,
        tanSuatGiaDinhTuTuc
    };
}

// ---------- [v3.6] NGỮ CẢNH "MỖI TRỤ MỘT QUẺ, MỘT HỌ" TỪ LỜI GIẢI 6 TRỤ ----------
// Trả về { que: {tuoi, toa, ngay, thang, nam, gio}, ho: {...} } theo đúng quẻ và họ mà bộ giải huyết thống đã chọn.
// Bộ giao (giaocachcuc.js) dùng ngữ cảnh này để: (1) xét quan hệ quái vận/ngũ hành trên ĐÚNG quẻ đã chọn của mỗi trụ
// (Can Chi lặp lấy quẻ Phụ Mẫu, Tọa lấy quẻ theo độ số); (2) xét thân duyên theo HỌ ĐÃ PHÂN BỔ (quyết định của Thầy, 20/12/2026).
const KHOA_TRU_TEN = { tuoi: 'Trụ Tuổi', toa: 'Trụ Tọa', ngay: 'Trụ Ngày', thang: 'Trụ Tháng', nam: 'Trụ Năm', gio: 'Trụ Giờ' };
function nguCanhTuLoiGiai(sol) {
    const que = {}, ho = {};
    if (!sol) return { que, ho };
    Object.entries(KHOA_TRU_TEN).forEach(([k, t]) => {
        if (!(t in sol.queChinh)) return;
        que[k] = sol.queChinh[t] || null;
        const kq = sol.ketQua[t];
        ho[k] = kq && kq.thongTinDuocChon ? kq.thongTinDuocChon.giaDinh : null;
    });
    return { que, ho };
}
