// ==========================================
// GIAOCACHCUC.JS - Giao, phạm kỵ, Tam Tài giao, cách cục, "Việc cần xem"
// ==========================================
// Nguồn quy tắc: "Tổng hợp Huyền Không Đại Quái V2" (tài liệu của Thầy Tiến, tổng hợp từ sách).
//
// Khái niệm:
//   - "Giao" giữa 2 quẻ có 4 phương thức: Quái vận giao, Ngũ hành giao, Thân duyên giao, Thất Tinh Đả Kiếp.
//   - PHẠM KỴ: 2 quẻ có địa chi tương xung và KHÔNG được thân duyên "cứu" thì các quan hệ quái vận /
//     ngũ hành giữa chúng không dùng được (sách tr.89). Thân duyên cứu xung (sách tr.110–111): cùng họ, và nếu
//     cả hai là Tử Tức thì phải 1 quẻ Âm 1 quẻ Dương; Phụ Mẫu với Tử Tức, Phụ Mẫu với Phụ Mẫu thì không cần.
//     [v3.6.1] Đã đối chiếu từng cặp với bảng kỵ tr.88–100: quy tắc tái tạo đủ các cặp xung trong bảng;
//     4 cặp trước đây đánh dấu "ngoài bảng sách" thật ra có ở tr.100 nên bỏ dấu.
//   - Cùng quái / đồng vận / đồng HKNH chỉ luận là giao khi "thuần thanh" (4 quẻ nhật khóa cùng vận/HKNH).
//   - TAM TÀI GIAO: Thiên (nhật khóa: Ngày, Tháng, Năm, Giờ) – Địa (Tọa) – Nhân (Tuổi).
//   - Hợp Thập HKNH giữ cả cặp 3–7 (sách không dùng 7–3 cho ngũ hành) kèm cảnh báo.
// ==========================================

// [v3.6.1] Thân duyên có "cứu" được 2 quẻ xung nhau trong họ f không (sách tr.110–111).
function _cuuXungTrongHo(queA, queB, f) {
    const db = (typeof HKDQ_DATABASE !== 'undefined') ? HKDQ_DATABASE : {};
    const ra = (db[queA] || []).find(r => r.giaDinh === f), rb = (db[queB] || []).find(r => r.giaDinh === f);
    if (!ra || !rb) return false;
    if (ra.vaiTroTongQuat === 'Phụ Mẫu' || rb.vaiTroTongQuat === 'Phụ Mẫu') return true;
    return ra.amDuong !== rb.amDuong;
}

const NHOM_HOP_THAP = ['Hợp Thập', 'Hợp Ngũ', 'Hợp Thập Ngũ'];
const TRU_KEY_TEN = { tuoi: 'Trụ Tuổi', toa: 'Trụ Tọa', ngay: 'Trụ Ngày', thang: 'Trụ Tháng', nam: 'Trụ Năm', gio: 'Trụ Giờ' };
const TRU_KEY_NGAN = { tuoi: 'Tuổi', toa: 'Tọa', ngay: 'Ngày', thang: 'Tháng', nam: 'Năm', gio: 'Giờ' };
const TRU_NHAT_KHOA = ['ngay', 'thang', 'nam', 'gio'];

// ---------- QUAN HỆ GIAO GIỮA 2 CAN CHI (có nhớ đệm) ----------
// opts (không bắt buộc, [v3.6]):
//   queA, queB : quẻ đã chọn của từng trụ → chỉ xét đúng quẻ đó (mỗi trụ một quẻ).
//   phanBo     : true → "cùng họ / thân duyên" xét theo HỌ ĐÃ PHÂN BỔ hoA, hoB (null = KXĐ/Hỗn tạp, không có họ).
// Không truyền opts: cách cũ (mọi quẻ của Can Chi, thân duyên = có chung một họ bất kỳ) — chỉ dùng cho chế độ "xem thô"
// và cho các kiểm tra sơ bộ không có ngữ cảnh nhật khóa (ví dụ Tuổi–Tọa có thể giao được hay không).
const _CACHE_GIAO = new Map();
function _queThongTin(canChi, queChon) {
    return chiTietQueCuaCanChi(canChi, queChon).map(x => {
        const rows = (typeof HKDQ_DATABASE !== 'undefined' && HKDQ_DATABASE[x.que]) || [];
        return { ...x, chi: (canChi.split(' ')[1] || ''), giaDinh: [...new Set(rows.map(r => r.giaDinh))] };
    });
}

function quanHeGiaoCanChi(ccA, ccB, opts) {
    if (!ccA || !ccB) return null;
    const o = opts || {};
    const pb = !!o.phanBo;
    const ka = ccA + '@' + (o.queA || '') + (pb ? '#' + (o.hoA || '-') : '');
    const kb = ccB + '@' + (o.queB || '') + (pb ? '#' + (o.hoB || '-') : '');
    const key = (pb ? 'P|' : 'G|') + (ka < kb ? ka + '|' + kb : kb + '|' + ka);
    if (_CACHE_GIAO.has(key)) return _CACHE_GIAO.get(key);
    const A = _queThongTin(ccA, o.queA), B = _queThongTin(ccB, o.queB);
    const qv = new Set(), nh = new Set();
    let dongVan = false, dongHanh = false, thanDuyen = false, thatTinh = false;
    let hopThapThuong = false, hopThap37 = false, ai68 = false, aiKhac = false;
    const pk = [];
    let coHopLe = false;
    const cungHoPhanBo = pb && !!o.hoA && !!o.hoB && o.hoA === o.hoB;
    for (const a of A) for (const b of B) {
        const relV = checkVanRelations(a.v, b.v), relH = checkHanhRelations(a.h, b.h);
        const xung = LUC_XUNG_MAP[a.chi] === b.chi;
        const hoChung = pb ? (cungHoPhanBo ? [o.hoA] : []) : a.giaDinh.filter(f => b.giaDinh.includes(f));
        // Cùng họ nhưng xung: chỉ được tính thân duyên khi họ đó "cứu" được xung (tr.110–111).
        const share = xung ? hoChung.some(f => _cuuXungTrongHo(a.que, b.que, f)) : hoChung.length > 0;
        const tt = !!(HKDQ_MAP_THAT_TINH[a.que] && HKDQ_MAP_THAT_TINH[a.que].includes(b.que));
        if ((relV.length || relH.length) && xung && !share) {
            pk.push({ queA: a.que, queB: b.que, cungHoCungAmDuong: hoChung.length > 0 });
            if (!tt) continue;
        } else {
            relV.forEach(r => {
                if (r === 'Cùng Quái') dongVan = true; else qv.add(r);
                if (r === 'Điên Đảo Ai Tinh') { if ((a.v === 6 && b.v === 8) || (a.v === 8 && b.v === 6)) ai68 = true; else aiKhac = true; }
            });
            relH.forEach(r => {
                if (r === 'Cùng Quái') dongHanh = true; else nh.add(r);
                if (r === 'Hợp Thập') { if ((a.h === 3 && b.h === 7) || (a.h === 7 && b.h === 3)) hopThap37 = true; else hopThapThuong = true; }
            });
            if (relV.length || relH.length) coHopLe = true;
        }
        if (share) { thanDuyen = true; coHopLe = true; }
        if (tt) { thatTinh = true; coHopLe = true; }
    }
    const res = {
        qv: [...qv], nh: [...nh], dongVan, dongHanh, thanDuyen, thatTinh,
        phamKy: coHopLe ? [] : pk,
        canhBao37: hopThap37 && !hopThapThuong,
        cucAm: ai68 && !aiKhac
    };
    if (_CACHE_GIAO.size > 20000) _CACHE_GIAO.clear();
    _CACHE_GIAO.set(key, res);
    return res;
}

// Các phương thức giao còn hiệu lực của 1 cặp (đồng vận/đồng HKNH chỉ tính khi thuần thanh).
function _phuongThucGiao(rel, thuanThanh) {
    const s = [];
    if (!rel) return s;
    if (rel.qv.length || (rel.dongVan && thuanThanh.van)) s.push('Quái vận');
    if (rel.nh.length || (rel.dongHanh && thuanThanh.hanh)) s.push('Ngũ hành');
    if (rel.thanDuyen) s.push('Nhất gia (thân duyên)');
    if (rel.thatTinh) s.push('Thất Tinh');
    return s;
}

// Thuần thanh: cả 4 quẻ nhật khóa cùng một vận (hoặc cùng một HKNH).
function _thuanThanh(canChiMap, ctx) {
    const qc = (ctx && ctx.que) || {};
    const tap = (k, f) => { const cc = canChiMap[k]; return new Set(chiTietQueCuaCanChi(cc, qc[k]).map(x => x[f])); };
    const chung = f => { let s = null; TRU_NHAT_KHOA.forEach(k => { const t = tap(k, f); s = s ? new Set([...s].filter(x => t.has(x))) : t; }); return !!(s && s.size); };
    return { van: chung('v'), hanh: chung('h') };
}

// [v3.6] Loại quan hệ (theo nhóm cách cục) của một cặp — dùng cho điều kiện "hai tổ tương đồng".
function _loaiQuanHe(rel, thuan) {
    const s = new Set();
    if (!rel) return s;
    const all = rel.qv.concat(rel.nh);
    if (all.some(r => NHOM_HOP_THAP.includes(r))) s.add('Hợp thập');
    if (all.includes('Hà Đồ')) s.add('Hà Đồ');
    if (rel.qv.includes('Điên Đảo Ai Tinh')) s.add('Ai Tinh');
    if ((rel.dongVan && thuan.van) || (rel.dongHanh && thuan.hanh)) s.add('Đồng quái');
    if (rel.thanDuyen) s.add('Nhất gia (thân duyên)');
    if (rel.thatTinh) s.add('Thất Tinh');
    return s;
}

// [v3.6.2] Hạng con theo kinh nghiệm sách (tr.77): 3 = Lý tưởng, 2 = Tốt, 1 = Được, 0 = không có.
const HANG_CON_TEN = { 3: 'Lý tưởng', 2: 'Tốt', 1: 'Được', 0: '' };
const HANG_CON_MO_TA = { 3: '1 Hợp thập + 1 Hà Đồ', 2: '2 Hợp thập', 1: '2 Hà Đồ' };
const _HA_DO_BO_DUOC = new Set(['16|38', '16|49', '27|38']);
function _hangConTuTru(canChiMap, qc, rel) {
    if (!TRU_NHAT_KHOA.every(k => canChiMap[k])) return 0;
    const hs = k => chiTietQueCuaCanChi(canChiMap[k], qc[k]).map(x => x.h);
    const loai = (a, b) => {
        const r = rel(a, b);
        if (!r) return null;
        if (r.nh.includes('Hợp Thập') && !r.canhBao37) {
            for (const x of hs(a)) for (const y of hs(b)) if (x + y === 10 && x !== 3 && x !== 7) return { t: 'HT', so: '' + Math.min(x, y) + Math.max(x, y) };
        }
        if (r.nh.includes('Hà Đồ')) {
            for (const x of hs(a)) for (const y of hs(b)) if (Math.abs(x - y) === 5) return { t: 'HD', so: '' + Math.min(x, y) + Math.max(x, y) };
        }
        return null;
    };
    let best = 0;
    for (const [[a, b], [c, d]] of [[['gio', 'ngay'], ['thang', 'nam']], [['gio', 'thang'], ['ngay', 'nam']], [['gio', 'nam'], ['ngay', 'thang']]]) {
        const p = loai(a, b), q = loai(c, d);
        if (!p || !q) continue;
        let v = 0;
        if (p.t !== q.t) v = 3;
        else if (p.t === 'HT') v = p.so === q.so ? 2 : 0;   // tr.52: không trộn hai loại cặp tổng 10 (như 6473, 3791)
        else if (_HA_DO_BO_DUOC.has([p.so, q.so].sort().join('|'))) v = 1;
        if (v > best) best = v;
    }
    return best;
}

// [v3.6.4] Số HKNH / quái vận của đúng quẻ đã chọn; null khi trụ còn nhiều khả năng (chưa chọn quẻ).
function _soCuaTru(canChiMap, qc, k, f) {
    if (!canChiMap[k]) return null;
    const ds = chiTietQueCuaCanChi(canChiMap[k], qc[k]);
    const set = new Set(ds.map(x => x[f]));
    return set.size === 1 ? [...set][0] : null;
}
// Thoái thần: Ngày (chủ) sinh xuất hoặc khắc xuất trụ ngoài. checkDirectedRelations(đích, nguồn): "Sinh Nhập" = nguồn sinh đích.
function _thoaiThanTuTru(canChiMap, qc, hopCach) {
    const hNgay = _soCuaTru(canChiMap, qc, 'ngay', 'h');
    if (!hNgay) return null;
    const sinhXuat = [], khacXuat = [];
    ['gio', 'thang', 'nam'].forEach(k => {
        const h = _soCuaTru(canChiMap, qc, k, 'h');
        if (!h) return;
        const r = checkDirectedRelations(h, hNgay);
        if (r.includes('Sinh Nhập')) sinhXuat.push(TRU_KEY_NGAN[k]);
        if (r.includes('Khắc Nhập')) khacXuat.push(TRU_KEY_NGAN[k]);
    });
    if (!sinhXuat.length && !khacXuat.length) return null;
    return { sinhXuat, khacXuat, hung: !hopCach };
}
const TAM_BAN_TEN = { 1: '1-4-7', 2: '2-5-8', 0: '3-6-9' };
function _tamBanTuTru(canChiMap, qc) {
    const vs = TRU_NHAT_KHOA.map(k => _soCuaTru(canChiMap, qc, k, 'v'));
    if (vs.some(v => !v)) return null;
    if (new Set(vs.map(v => v % 3)).size !== 1 || new Set(vs).size === 1) return null;
    return TAM_BAN_TEN[vs[0] % 3];
}

// ---------- [v3.8] HÀNH VÀ VẬN XÉT RIÊNG ----------
// Luật của Thầy (26/12/2026, từ kinh nghiệm và kiến thức riêng của Thầy): giờ hạng A phải tốt về HÀNH; vận tốt thêm thì là lý tưởng; chỉ tốt về vận thì không lên A.
//   Cặp nền: Tuổi–Tọa, Tuổi–Ngày, Tọa–Ngày đều hợp hành (không nhập Tọa thì chỉ Tuổi–Ngày). Trụ: ít nhất 2 trong 3 trụ Giờ, Tháng, Năm hợp hành với Ngày.
//   Việc không đòi giao với Tuổi, Tọa (Hội chợ, đấu giá, việc ngắn ngày) được miễn điều kiện hành.
//   Hợp hành: cùng hành, hợp thập, Hà Đồ, hợp ngũ, hợp thập ngũ, hoặc sinh nhập, khắc nhập theo trụ nhận Tuổi > Tọa > Ngày > Tháng > Năm > Giờ. Cặp 3–7 vẫn nhận kèm cảnh báo.
//   Hợp vận: cùng vận, hợp ngũ, hợp thập, hợp thập ngũ, Hà Đồ, Ai Tinh (trừ cặp 6-8 cực âm). Hai trụ xung chi mà không có thân duyên cứu thì không tính cả hành lẫn vận.
// Sách (Minh Việt): các cách hợp hành với Tọa và gia chủ tr.60–61; vận không bắt buộc tr.56; "Lý tưởng: Ngũ hành + Quái Vận đều hợp. Tốt: Ngũ hành hợp + Quái vận không hợp" tr.77 mục 4.
// Hợp ngũ, hợp thập ngũ cho hành: theo tr.99–100, 109; tr.75 lại ghi chỉ dùng cho vận.
const CAP_NEN_HANH = [['tuoi', 'toa'], ['tuoi', 'ngay'], ['toa', 'ngay']], TRU_HANH_NGAY = ['gio', 'thang', 'nam'];   // trong mỗi cặp nền, trụ nhận đứng trước
function _hanhVanRieng(canChiMap, qc, rel) {
    const xet = (nhan, kia) => {
        const r = rel(nhan, kia);
        if (!r) return null;
        const xung = LUC_XUNG_MAP[canChiMap[nhan].split(' ')[1]] === canChiMap[kia].split(' ')[1];
        if (xung && !r.thanDuyen) return { hanh: false, van: false };
        const hs = k => chiTietQueCuaCanChi(canChiMap[k], qc[k]).map(x => x.h);
        const hanh = r.nh.length > 0 || r.dongHanh || hs(nhan).some(a => hs(kia).some(b => checkDirectedRelations(a, b).length > 0));
        return { hanh, van: r.dongVan || r.qv.some(x => !(x === 'Điên Đảo Ai Tinh' && r.cucAm)) };
    };
    const nen = CAP_NEN_HANH.map(([a, b]) => ({ ten: TRU_KEY_NGAN[a] + '–' + TRU_KEY_NGAN[b], kq: xet(a, b) })).filter(x => x.kq);
    const tru = TRU_HANH_NGAY.map(k => ({ ten: TRU_KEY_NGAN[k], kq: xet('ngay', k) })).filter(x => x.kq);
    const o = { soNen: nen.length, soTru: tru.length };
    [['hanh', 'Hanh'], ['van', 'Van']].forEach(([f, T]) => {
        o['nenThieu' + T] = nen.filter(x => !x.kq[f]).map(x => x.ten);
        o['tru' + T] = tru.filter(x => x.kq[f]).length;
        o[f + 'Dat'] = !o['nenThieu' + T].length && o['tru' + T] >= 2;
    });
    return o;
}
// Luật xét hành trước có đang dùng cho giờ này không (bot tắt khi in lại đơn cũ).
function _xetHanh(giaoInfo) { return !!giaoInfo.hanhVan && giaoInfo.hanhTruoc !== false; }
function lyDoHanhChuaHop(giaoInfo) {
    const v = giaoInfo.hanhVan, r = [];
    if (!_xetHanh(giaoInfo) || v.hanhDat) return r;
    if (v.nenThieuHanh.length) r.push('hành chưa hợp ở ' + v.nenThieuHanh.join(', '));
    if (v.truHanh < 2) r.push(`mới ${v.truHanh}/3 trụ Giờ-Tháng-Năm hợp hành với Ngày`);
    if (v.vanDat) r.push('chỉ hợp về vận');
    return r;
}

// ---------- PHÂN TÍCH GIAO & CÁCH CỤC CỦA 1 NHẬT KHÓA ----------
// canChiMap: { tuoi, toa, ngay, thang, nam, gio } → Can Chi (chuỗi). toa có thể bỏ trống (không xét Tọa).
// ctx (khuyến nghị, [v3.6]): nguCanhTuLoiGiai(lời giải 6 trụ) → mỗi trụ một quẻ, thân duyên theo họ đã phân bổ.
function phanTichGiaoNhatKhoa(canChiMap, ctx) {
    const coToa = !!canChiMap.toa;
    const keys = ['tuoi', 'toa', 'ngay', 'thang', 'nam', 'gio'].filter(k => canChiMap[k]);
    const thuan = _thuanThanh(canChiMap, ctx);
    const qc = (ctx && ctx.que) || {}, ho = (ctx && ctx.ho) || {};
    const quanHe = {};
    const rel = (a, b) => {
        if (!canChiMap[a] || !canChiMap[b]) return null;
        const k = a + '|' + b;
        if (k in quanHe) return quanHe[k];
        const r = ctx ? quanHeGiaoCanChi(canChiMap[a], canChiMap[b], { queA: qc[a], queB: qc[b], phanBo: true, hoA: ho[a], hoB: ho[b] })
                      : quanHeGiaoCanChi(canChiMap[a], canChiMap[b]);
        quanHe[k] = r; quanHe[b + '|' + a] = r;
        return r;
    };
    const pt = (a, b) => _phuongThucGiao(rel(a, b), thuan);
    const giao = (a, b) => pt(a, b).length > 0;

    // Phạm kỵ và cảnh báo 3–7 trên mọi cặp trong 6 trụ
    const phamKy = [], canhBao37 = [], cucAm = [];
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
        const r = rel(keys[i], keys[j]);
        if (!r) continue;
        r.phamKy.forEach(p => phamKy.push({ tru1: TRU_KEY_NGAN[keys[i]], tru2: TRU_KEY_NGAN[keys[j]], ...p }));
        if (r.canhBao37) canhBao37.push(TRU_KEY_NGAN[keys[i]] + '–' + TRU_KEY_NGAN[keys[j]]);
        if (r.cucAm) cucAm.push(TRU_KEY_NGAN[keys[i]] + '–' + TRU_KEY_NGAN[keys[j]]);
    }

    // Tổ nhật khóa: số trụ (Giờ, Tháng, Năm) giao với Ngày
    const toNhatKhoa = ['gio', 'thang', 'nam'].filter(k => giao('ngay', k)).length;
    // Địa (Tọa) và Nhân (Tuổi). Không xét Tọa thì mọi điều kiện về Tọa coi như đạt.
    const nhanDia = coToa ? giao('tuoi', 'toa') : true;
    const giaoDia = coToa ? TRU_NHAT_KHOA.filter(k => giao(k, 'toa')) : TRU_NHAT_KHOA.slice();
    const giaoNhan = TRU_NHAT_KHOA.filter(k => giao(k, 'tuoi'));
    const ngayDia = coToa ? giao('ngay', 'toa') : true, ngayNhan = giao('ngay', 'tuoi');
    // [v3.6] Sách 8.3: Tọa phải giao quẻ lưu niên (Trụ Năm), nếu không thì cả năm không có nhật khóa.
    const luuNienGiaoToa = coToa ? giao('nam', 'toa') : true;
    // "Phương thức giao nhật khóa–mệnh chủ phải tương đồng với nhật khóa–sơn gia"
    const tuongDong = !coToa || TRU_NHAT_KHOA.every(k => {
        const a = pt(k, 'toa'), b = pt(k, 'tuoi');
        return a.some(x => b.includes(x));
    });
    // [v3.6] Hai tổ Ngày-Tháng-Năm và Giờ-Ngày-Tháng có cách cục tương đồng = có chung ít nhất một LOẠI quan hệ
    // (quyết định của Thầy: "cùng loại quan hệ"). Không tính cặp chung Ngày–Tháng (cặp này thuộc cả hai tổ).
    const loaiTo = cap => { const s = new Set(); cap.forEach(([a, b]) => _loaiQuanHe(rel(a, b), thuan).forEach(x => s.add(x))); return s; };
    const loaiTo1 = loaiTo([['ngay', 'nam'], ['thang', 'nam']]), loaiTo2 = loaiTo([['gio', 'ngay'], ['gio', 'thang']]);
    const loaiChungHaiTo = [...loaiTo1].filter(x => loaiTo2.has(x));
    const tuongDongHaiTo = loaiChungHaiTo.length > 0;
    const tamTaiGiao = {
        vua: nhanDia && ngayDia && ngayNhan && toNhatKhoa >= 2,
        chat: nhanDia && giaoDia.length === 4 && giaoNhan.length === 4 && tuongDong && toNhatKhoa === 3
    };

    // Cách cục: xét các cặp có Ngày làm chủ thể (Ngày với Tuổi, Tọa, Tháng, Năm, Giờ) — Thầy chốt tính cả Tuổi và Tọa.
    const capNgay = ['tuoi', 'toa', 'thang', 'nam', 'gio'].map(k => ({ k, r: rel('ngay', k) })).filter(x => x.r);
    const co = f => capNgay.some(x => f(x.r));
    const hopThapNH = x => x.nh.some(r => NHOM_HOP_THAP.includes(r)), hopThapQV = x => x.qv.some(r => NHOM_HOP_THAP.includes(r));
    const cachCuc = {
        hopThap: co(x => hopThapNH(x) || hopThapQV(x)),
        haDo: co(x => x.nh.includes('Hà Đồ') || x.qv.includes('Hà Đồ')),
        dongQuai: co(x => (x.dongVan && thuan.van) || (x.dongHanh && thuan.hanh)) || (thuan.van && thuan.hanh),
        dongVuong: co(x => x.dongVan && x.dongHanh && thuan.van && thuan.hanh),
        thanDuyen: co(x => x.thanDuyen),
        thatTinh: co(x => x.thatTinh),
        aiTinh: co(x => x.qv.includes('Điên Đảo Ai Tinh')),
        aiTinhCucAm: co(x => x.cucAm)
    };
    cachCuc.soHopThap = capNgay.filter(x => hopThapNH(x.r) || hopThapQV(x.r)).length;
    cachCuc.soHaDo = capNgay.filter(x => x.r.nh.includes('Hà Đồ') || x.r.qv.includes('Hà Đồ')).length;
    // [v3.6.2] Hạng con theo "Kinh nghiệm gợi ý" của sách (tr.77, mục 2), xét HKNH của tứ trụ Giờ–Ngày–Tháng–Năm
    // chia thành 2 cặp: Lý tưởng = 1 Hợp thập + 1 Hà Đồ; Tốt = 2 Hợp thập (cùng một loại cặp, sách tr.52 không cho trộn);
    // Được = 2 Hà Đồ đúng các bộ 16&38, 49&16, 38&27. Hợp thập không dùng cặp 3–7 (tr.53); cặp phạm kỵ không tính.
    cachCuc.hangCon = _hangConTuTru(canChiMap, qc, rel);
    // [v3.6.4] Thoái thần (sách tr.112–113): quẻ ngày làm chủ; Ngày sinh xuất / khắc xuất Giờ, Tháng, Năm (ngũ hành HKNH).
    // Chỉ là nhãn: sách chỉ luận hung khi nhật khóa không hợp cách (không trụ nào giao Ngày, không thuần thanh).
    cachCuc.thoaiThan = _thoaiThanTuTru(canChiMap, qc, toNhatKhoa > 0 || thuan.van || thuan.hanh);
    // [v3.6.4] Phụ mẫu tam ban quái (ngoài sách, chỉ tham khảo): quái vận 4 trụ cùng nhóm 1-4-7, 2-5-8 hoặc 3-6-9, không cùng một vận.
    cachCuc.tamBan = _tamBanTuTru(canChiMap, qc);
    // Hợp thập CHỈ do cặp 3–7 của ngũ hành tạo ra → cảnh báo
    cachCuc.hopThapChi37 = cachCuc.hopThap && capNgay.filter(x => hopThapNH(x.r) || hopThapQV(x.r)).every(x => x.r.canhBao37 && !hopThapQV(x.r));

    return { coToa, thuanThanh: thuan, toNhatKhoa, nhanDia, ngayDia, ngayNhan, soGiaoDia: giaoDia.length, soGiaoNhan: giaoNhan.length, tuongDong, tuongDongHaiTo, loaiChungHaiTo, luuNienGiaoToa, tamTaiGiao, cachCuc, phamKy, canhBao37, cucAm, quanHe, hanhVan: _hanhVanRieng(canChiMap, qc, rel) };
}

// ---------- BỘ "VIỆC CẦN XEM" (theo tài liệu tổng hợp, Phần 4) ----------
// cachCuc: cần ÍT NHẤT MỘT cách cục trong danh sách (rỗng = không ràng buộc cách cục).
// vaiTro: điều kiện Phụ Mẫu/Tử Tức (xem kiemTraVaiTroViec). ngan: việc ngắn hạn (cho phép cô âm/dương).
// giao: việc có điều kiện "Tam Tài giao" bắt buộc.
const VIEC_PRESETS = [
    { nhom: 'Ổn định, lâu dài', ten: 'Chữa bệnh', cachCuc: ['hopThap'], giao: true, nguon: 'Hợp thập: chữa bệnh, ổn định lâu dài' },
    { nhom: 'Ổn định, lâu dài', ten: 'Phẫu thuật', cachCuc: ['hopThap'], giao: true, nguon: 'Hợp thập: phẫu thuật' },
    { nhom: 'Ổn định, lâu dài', ten: 'Nhập trạch (nhà mới)', cachCuc: ['hopThap'], giao: true, nguon: 'Hợp thập: nhập trạch, hài hòa' },
    { nhom: 'Ổn định, lâu dài', ten: 'Đổi / thay cửa', cachCuc: ['hopThap', 'thanDuyen'], giao: true, nguon: 'Hợp thập; ngày thân duyên dễ có con, kết hôn' },
    { nhom: 'Ổn định, lâu dài', ten: 'Chuyển / dời giường, bếp', cachCuc: ['hopThap', 'haDo'], giao: true, nguon: 'Sách ghi cả Hợp thập (chuyển giường, bếp) và Hà Đồ (dời giường, bếp)' },
    { nhom: 'Ổn định, lâu dài', ten: 'Mộ phần / an táng', cachCuc: ['hopThap'], giao: true, nguon: 'Hợp thập: mộ phần' },
    { nhom: 'Sinh sôi, kết hợp', ten: 'Cầu tự / thụ thai', cachCuc: ['haDo'], vaiTro: 'sinhCon', giao: true, nguon: 'Hà Đồ: cầu tự, thụ thai; nhân đinh dùng Tử Tức, Tam Tài có Phụ Mẫu' },
    { nhom: 'Sinh sôi, kết hợp', ten: 'Sinh con / nhân đinh', cachCuc: ['thanDuyen', 'haDo'], vaiTro: 'sinhCon', giao: true, nguon: 'Tử Tức làm chủ, Tam Tài có Phụ Mẫu, thân duyên' },
    { nhom: 'Sinh sôi, kết hợp', ten: 'Cưới hỏi / cầu hôn', cachCuc: ['haDo'], vaiTro: 'honNhan', giao: true, nguon: 'Hà Đồ: kết hôn; Tam Tài có cả quẻ Âm và Dương' },
    { nhom: 'Sinh sôi, kết hợp', ten: 'Khai trương', cachCuc: ['haDo'], giao: true, nguon: 'Hà Đồ: khai trương' },
    { nhom: 'Sinh sôi, kết hợp', ten: 'Hùn vốn / hợp tác làm ăn', cachCuc: ['haDo'], giao: true, nguon: 'Hà Đồ: kết hợp làm ăn, hùn vốn' },
    { nhom: 'Sinh sôi, kết hợp', ten: 'Kích hoạt thủy pháp (thác nước, máy bơm)', cachCuc: ['haDo'], giao: true, nguon: 'Hà Đồ: kích hoạt thủy pháp' },
    { nhom: 'Tài, danh', ten: 'Tài vận (tiền bạc)', cachCuc: [], vaiTro: 'taiVan', giao: true, nguon: 'Tử Tức gặp Phụ Mẫu của nó hoặc Huynh Đệ' },
    { nhom: 'Tài, danh', ten: 'Sự nghiệp, sang quý, danh tiếng', cachCuc: [], vaiTro: 'sangQuy', giao: true, nguon: 'Phụ Mẫu gặp Tử Tức' },
    { nhom: 'Tài, danh', ten: 'Vừa giàu vừa sang', cachCuc: [], vaiTro: 'giauSang', giao: true, nguon: 'Có cả Phụ Mẫu và Tử Tức' },
    { nhom: 'Tài, danh', ten: 'Kích hoạt tài lộc nhanh', cachCuc: ['thatTinh'], ngan: true, giao: true, nguon: 'Thất Tinh Đả Kiếp: tài lộc, kết quả nhanh' },
    { nhom: 'Tình cảm, giải quyết việc lớn', ten: 'Việc lớn về tình cảm / giải quyết vấn đề', cachCuc: ['thanDuyen'], giao: true, nguon: 'Nhất gia cốt nhục (cùng họ theo phân bổ huyết thống của nhật khóa)' },
    { nhom: 'Nhanh, ngắn hạn', ten: 'Hội chợ, triển lãm, bán đấu giá', cachCuc: ['dongQuai'], ngan: true, giao: false, ghiChu: 'Sự kiện mở trong thời gian ngắn (gian hàng hội chợ, triển lãm, phiên đấu giá) cần bán hoặc quảng bá nhanh, không cần bền lâu.', nguon: 'Đồng quái / đồng vận: kết quả nhanh nhưng ngắn' }
];

function timViecPreset(ten) { return VIEC_PRESETS.find(p => p.ten === ten) || null; }

// Điều kiện Phụ Mẫu / Tử Tức của việc, tính trên kết quả giải 6 trụ (ketQua: { 'Trụ Ngày': {trangThai, thongTinDuocChon}, ... }).
function kiemTraVaiTroViec(loai, ketQua, coAD) {
    const vt = k => { const kq = ketQua[TRU_KEY_TEN[k]]; return kq && kq.thongTinDuocChon ? { vt: kq.trangThai, gd: kq.thongTinDuocChon.giaDinh } : { vt: null, gd: null }; };
    const all = Object.keys(TRU_KEY_TEN).map(k => ({ k, ...vt(k) }));
    const chu = all.filter(x => x.k === 'ngay' || x.k === 'gio');
    const cungHo = (p, loaiQ) => all.some(q => q.k !== p.k && q.gd && q.gd === p.gd && loaiQ.includes(q.vt));
    switch (loai) {
        case 'sinhCon': return chu.some(x => x.vt === 'Tử Tức') && ['tuoi', 'toa', 'ngay'].some(k => vt(k).vt === 'Phụ Mẫu');
        case 'honNhan': return !coAD.tamTai && ['tuoi', 'toa', 'ngay'].filter(k => ketQua[TRU_KEY_TEN[k]]).every(k => vt(k).vt);
        case 'taiVan': return chu.some(x => x.vt === 'Tử Tức' && cungHo(x, ['Phụ Mẫu', 'Tử Tức']));
        case 'sangQuy': return chu.some(x => x.vt === 'Phụ Mẫu' && cungHo(x, ['Tử Tức']));
        case 'giauSang': return all.some(x => x.vt === 'Phụ Mẫu') && all.some(x => x.vt === 'Tử Tức');
        default: return true;
    }
}

// Đánh giá một khung Giờ theo việc. Trả về { dat, lyDo, hang, nhan }.
//   giaoInfo: phanTichGiaoNhatKhoa; ketQua: kết quả giải 6 trụ; coAD: danhGiaCoAmDuong
//   cheDoGiao: 'theo-viec' | 'tat' | 'vua' | 'chat'
// Hạng chung (khi không chọn Việc): cùng thang với hạng theo việc dài hạn.
function hangChung(giaoInfo, coAD) {
    if (giaoInfo.toNhatKhoa === 3 && !giaoInfo.phamKy.length && !(coAD && coAD.sauTru) && giaoInfo.tamTaiGiao.vua) return !_xetHanh(giaoInfo) || giaoInfo.hanhVan.hanhDat ? 'A' : 'B';   // [v3.8] hành phải đạt mới lên A
    if (giaoInfo.toNhatKhoa >= 2) return 'B';
    return 'C';
}
// Lý do giờ chưa lên hạng A (để hiển thị)
function lyDoChuaHangA(giaoInfo, coAD) {
    const r = [];
    if (giaoInfo.toNhatKhoa < 3) r.push(`mới ${giaoInfo.toNhatKhoa}/3 trụ Giờ-Tháng-Năm giao Ngày`);
    if (giaoInfo.phamKy.length) r.push('có cặp phạm kỵ');
    if (coAD && coAD.sauTru) r.push(coAD.sauTru + ' 6 trụ');
    if (!giaoInfo.tamTaiGiao.vua) r.push('chưa đủ Tam Tài giao');
    return r.concat(lyDoHanhChuaHop(giaoInfo));
}

// Kiểm tra "mức chuẩn sách" cho một giờ. Trả về danh sách lý do KHÔNG đạt (rỗng = đạt).
// muc: 'co-ban' | 'chuan' | 'nghiem'
function kiemTraChuanSach(giaoInfo, canChiMap, ketQua, muc) {
    const ly = [];
    if (!muc || muc === 'co-ban') return ly;
    if (giaoInfo.coToa !== false && giaoInfo.soGiaoDia < 4) ly.push('nhật khóa chưa giao đủ Tọa');
    if (giaoInfo.soGiaoNhan < 4) ly.push('nhật khóa chưa giao đủ Tuổi');
    // Phá ngày, phá giờ: hai trụ xung nhau mà không thân duyên cứu ([v3.6] theo họ đã phân bổ; [v3.6.1] 2 Tử Tức phải 1 Âm 1 Dương, sách tr.110–111)
    const chi = k => (canChiMap[k] || '').split(' ')[1];
    for (const [x, y] of [['ngay', 'nam'], ['ngay', 'thang'], ['gio', 'nam'], ['gio', 'thang'], ['gio', 'ngay']]) {
        if (chi(x) && LUC_XUNG_MAP[chi(x)] === chi(y)) {
            const r = (giaoInfo.quanHe && giaoInfo.quanHe[x + '|' + y]) || quanHeGiaoCanChi(canChiMap[x], canChiMap[y]);
            if (!(r && r.thanDuyen)) { ly.push(`phá ${TRU_KEY_NGAN[x]}–${TRU_KEY_NGAN[y]} (xung, không thân duyên cứu)`); break; }
        }
    }
    for (const k of ['Trụ Tuổi', 'Trụ Tọa', 'Trụ Ngày']) {
        const t = ketQua && ketQua[k] && ketQua[k].trangThai;
        if (t === 'KXĐ' || t === 'Hỗn tạp') { ly.push(`${k} ${t}`); break; }
    }
    if (giaoInfo.phamKy.length) ly.push('có cặp phạm kỵ');
    if (muc === 'nghiem' && !giaoInfo.tuongDong) ly.push('phương thức giao Tọa và Tuổi chưa tương đồng');
    // [v3.6] Mức Nghiêm: hai tổ Ngày-Tháng-Năm và Giờ-Ngày-Tháng phải có chung ít nhất một loại quan hệ.
    if (muc === 'nghiem' && giaoInfo.tuongDongHaiTo === false) ly.push('hai tổ Ngày-Tháng-Năm và Giờ-Ngày-Tháng chưa tương đồng');
    return ly;
}

function danhGiaViecChoGio(preset, giaoInfo, ketQua, coAD, cheDoGiao) {
    const nhan = [];
    const cc = giaoInfo.cachCuc;
    if (cc.hopThap) nhan.push('Hợp thập' + (cc.hopThapChi37 ? ' ⚠3–7' : ''));
    if (cc.haDo) nhan.push('Hà Đồ');
    if (cc.dongVuong) nhan.push('Đồng vượng'); else if (cc.dongQuai) nhan.push('Đồng quái');
    if (cc.thanDuyen) nhan.push('Nhất gia (thân duyên)');
    if (cc.thatTinh) nhan.push('Thất Tinh');
    if (cc.aiTinh) nhan.push('Ai Tinh' + (cc.aiTinhCucAm ? ' ⚠Cực âm (6-8, không tốt)' : ''));
    const res = { dat: true, lyDo: [], hang: 'C', nhan };
    if (!preset) return res;

    // [v3.6] Đã chọn Việc thì mức giao do chính Việc quyết định (ô "Tam Tài giao" chỉ dùng khi xem chung);
    // độ chặt thêm do ô "Mức chuẩn" quyết định. Tham số cheDoGiao chỉ còn để tương thích.
    let che = cheDoGiao || 'theo-viec';
    if (che === 'theo-viec' || che === 'tat' || !preset.giao) che = preset.giao ? 'vua' : 'tat';
    if (che !== 'tat' && !giaoInfo.tamTaiGiao[che]) res.lyDo.push('Tam Tài giao chưa đạt');
    if (preset.cachCuc.length && !preset.cachCuc.some(c => cc[c])) res.lyDo.push('Thiếu cách cục ' + preset.cachCuc.join('/'));
    if (preset.vaiTro && !kiemTraVaiTroViec(preset.vaiTro, ketQua, coAD)) res.lyDo.push('Chưa đủ Phụ Mẫu/Tử Tức cho việc này');
    if (!preset.ngan && coAD.tamTai) res.lyDo.push(coAD.tamTai + ' Tam Tài');
    if (giaoInfo.phamKy.length) res.canhBaoPhamKy = giaoInfo.phamKy.length;
    res.dat = res.lyDo.length === 0;
    if (res.dat) {
        // [v3.6] Việc không đòi Tam Tài giao (Hội chợ…) vẫn lên được hạng A: đủ 3 trụ giao Ngày, không phạm kỵ,
        // đúng cách cục của việc (đã kiểm ở trên). Bản cũ đòi che ≠ 'tắt' nên việc này không bao giờ có hạng A.
        const hangA = giaoInfo.toNhatKhoa === 3 && !giaoInfo.phamKy.length && (preset.ngan || !coAD.sauTru) && (!preset.giao || giaoInfo.tamTaiGiao[che]);
        // [v3.8] Đủ các điều kiện cũ nhưng hành chưa đạt thì xuống B. Việc không đòi giao (Hội chợ) được miễn.
        res.chanHanh = hangA && preset.giao && _xetHanh(giaoInfo) && !giaoInfo.hanhVan.hanhDat;
        res.hang = hangA ? (res.chanHanh ? 'B' : 'A') : (giaoInfo.toNhatKhoa >= 2 ? 'B' : 'C');
    }
    return res;
}
