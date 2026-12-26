// ==========================================
// MOBILE-UI.JS – Giao diện & Xử lý Mobile (3 Tabs)
// ==========================================

window.MOBILE_STATE = {
    rangeMonths: 3,
    selectedMonths: Array.from({ length: 12 }, (_, i) => i + 1),
    inputData: null,
    allDates: [],
    filteredDates: [],
    displayCount: 15,
    selectedDays: {},
    selectedHours: {},
    filterState: null,
    chonCanArr: [], 
    chonChiArr: [],
    tranhCanArr: [],
    tranhChiArr: [],
    chonCanNgayGioArr: [],
    chonChiNgayGioArr: [],
    tranhCanNgayGioArr: [],
    tranhChiNgayGioArr: []
};

const MOBILE_STATE = window.MOBILE_STATE;

window.setRange = function setRange() {};
window.setOptLevel = function setOptLevel() {};

// ==================== TABS (BOTTOM NAV) ====================
window.switchTab = function switchTab(tabId) {
    const btn = document.getElementById('nav-' + tabId);
    if (btn && btn.classList.contains('disabled')) return;

    document.querySelectorAll('.m-screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.m-nav-btn').forEach(b => b.classList.remove('active'));

    document.getElementById('screen-' + tabId).classList.add('active');
    if (btn) btn.classList.add('active');
    
    window.scrollTo({top: 0, behavior: 'smooth'});
};

// ==================== HỖ TRỢ HIỂN THỊ QUẺ HKĐQ ====================
const TRIGRAM_MAP = {
    'Thiên': '☰', 'Trạch': '☱', 'Hỏa': '☲', 'Lôi': '☳',
    'Phong': '☴', 'Thủy': '☵', 'Sơn': '☶', 'Địa': '☷',
    'Càn': '☰', 'Đoài': '☱', 'Ly': '☲', 'Chấn': '☳',
    'Tốn': '☴', 'Khảm': '☵', 'Cấn': '☶', 'Khôn': '☷'
};

function getGuaStackHTML(queName, h, v) {
    if (!queName || queName === 'N/A') return '<span class="tc-empty">-</span>';
    let top = '', bottom = '';
    if (queName.startsWith('Thuần ')) {
        const t = queName.replace('Thuần ', '');
        top = TRIGRAM_MAP[t] || ''; bottom = TRIGRAM_MAP[t] || '';
    } else {
        const parts = queName.split(' ');
        top = TRIGRAM_MAP[parts[0]] || ''; bottom = TRIGRAM_MAP[parts[1]] || '';
    }
    return `<div class="m-gua-symbol-wrapper"><div class="m-gua-symbol-stack"><div class="m-gua-trigram">${top}</div><div class="m-gua-trigram">${bottom}</div></div><div class="m-gua-hanh" title="Hành">${h}</div><div class="m-gua-van" title="Vận">${v}</div></div>`;
}

// [v3.6] queChon: quẻ thực dùng của trụ (Tọa theo độ số; Can Chi lặp lấy quẻ Phụ Mẫu) → chỉ vẽ quẻ đó.
function renderGuaVisual(canChi, hanhArr, vanArr, queChon) {
    let ques = (typeof huyenKhongQueMap !== 'undefined' && huyenKhongQueMap[canChi]) ? huyenKhongQueMap[canChi] : [];
    if (ques.length === 0) return '<span class="tc-empty">Không có Quẻ</span>';
    const motTrongHai = queChon && ques.length > 1 && ques.includes(queChon);
    if (motTrongHai) ques = [queChon];
    let html = `<div class="m-gua-container"${motTrongHai ? ` title="${canChi} có 2 quẻ; trụ này dùng ${queChon}"` : ''}>`;
    const chiTiet = (typeof chiTietQueCuaCanChi === 'function') ? chiTietQueCuaCanChi(canChi, motTrongHai ? queChon : undefined) : [];
    for (let i = 0; i < ques.length; i++) {
        const qName = ques[i];
        // [v3.3] ghép Hành/Vận theo đúng quẻ (xem chiTietQueCuaCanChi), không theo chỉ số
        const h = (chiTiet[i] && chiTiet[i].h) || hanhArr[i] || hanhArr[0] || '-';
        const v = (chiTiet[i] && chiTiet[i].v) || vanArr[i] || vanArr[0] || '-';
        html += `<div class="m-gua-block">${getGuaStackHTML(qName, h, v)}<div class="m-gua-name">${qName.replace('Thuần ', '')}</div></div>`;
    }
    html += '</div>';
    return html;
}

// ==================== TOAST ====================
window.showToast = function showToast(msg, duration = 2500) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => toast.classList.remove('show'), duration);
};

// ==================== ACCORDION / DROPDOWN ====================
window.toggleAccordion = function toggleAccordion(bodyId) {
    const accordions = ['acc-layer1', 'acc-layer2', 'acc-layer3'];
    const body = document.getElementById(bodyId);
    const chevron = document.getElementById(bodyId + '-chevron');
    if (!body || !chevron) return;
    const isHidden = body.style.display === 'none' || !body.style.display;
    accordions.forEach(id => {
        const b = document.getElementById(id), c = document.getElementById(id + '-chevron');
        if (b && c) { b.style.display = 'none'; c.textContent = '▶'; }
    });
    if (isHidden) { body.style.display = 'block'; chevron.textContent = '▼'; }
};

window.toggleGenericDropdown = function toggleGenericDropdown(bodyId, chevronId) {
    const body = document.getElementById(bodyId);
    const chevron = document.getElementById(chevronId);
    if (!body || !chevron) return;
    const isHidden = body.style.display === 'none';
    document.querySelectorAll('.m-dropdown-body').forEach(b => b.style.display = 'none');
    document.querySelectorAll('.m-dropdown-header .m-chevron').forEach(c => c.textContent = '▼');
    if (isHidden) { body.style.display = 'block'; chevron.textContent = '▲'; }
};

window.toggleSelectAllDropdown = function toggleSelectAllDropdown(containerId, btnEl) {
    const chips = document.querySelectorAll(`#${containerId} .m-pair-chip`);
    if (chips.length === 0) return;
    const allActive = Array.from(chips).every(c => c.classList.contains('active'));
    chips.forEach(c => {
        if (allActive) c.classList.remove('active'); else c.classList.add('active');
    });
    updateSelectAllBtn(containerId, btnEl);
    window.updateFilterBadge();
};

function updateSelectAllBtn(containerId, btnEl) {
    if (!btnEl) return;
    const chips = document.querySelectorAll(`#${containerId} .m-pair-chip`);
    const allActive = chips.length > 0 && Array.from(chips).every(c => c.classList.contains('active'));
    btnEl.textContent = allActive ? '❎ Bỏ chọn tất cả' : '✅ Chọn tất cả';
}

// ==================== CHỌN THÁNG ====================
const MOBILE_MONTH_NAMES = ['Tháng 1 (Giêng)', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11 (Một)', 'Tháng 12 (Chạp)'];

function buildMonthGrid() {
    const grid = document.getElementById('month-grid');
    if (!grid) return;
    const months = MOBILE_STATE.selectedMonths || [];
    const chonChis = MOBILE_STATE.chonChiArr || [];
    const tranhChis = MOBILE_STATE.tranhChiArr || [];

    grid.innerHTML = MOBILE_MONTH_NAMES.map((name, i) => {
        const m = i + 1; 
        const checked = months.includes(m);
        const chiOfMonth = tietKhiMonthChi[m - 1]; 
        let star = '';
        if (chonChis.includes(chiOfMonth)) {
            star = '<span class="m-chip-star" title="Nên chọn">🥇</span>';
        } else if (!tranhChis.includes(chiOfMonth)) {
            star = '<span class="m-chip-star" title="Bình thường">🥈</span>';
        }
        return `<label class="m-month-item ${checked ? 'month-checked' : ''}"><input type="checkbox" data-month="${m}" ${checked ? 'checked' : ''} onchange="toggleMonth(${m}, this)"><span>${star}${name}</span></label>`;
    }).join('');
    updateMonthAllBtn();
}

window.toggleMonth = function toggleMonth(m, el) {
    const set = new Set(MOBILE_STATE.selectedMonths || []);
    if (el.checked) set.add(m); else set.delete(m);
    MOBILE_STATE.selectedMonths = [...set].sort((a, b) => a - b);
    const item = el.closest('.m-month-item');
    if (item) item.classList.toggle('month-checked', el.checked);
    updateMonthAllBtn();
    window.updateFilterBadge();
};

window.toggleAllMonths = function toggleAllMonths() {
    if ((MOBILE_STATE.selectedMonths || []).length >= 12) {
        MOBILE_STATE.selectedMonths = [];
    } else {
        MOBILE_STATE.selectedMonths = Array.from({ length: 12 }, (_, i) => i + 1);
    }
    buildMonthGrid();
    window.updateFilterBadge();
};

function updateMonthAllBtn() {
    const btn = document.getElementById('btn-month-all');
    const textLabel = document.getElementById('month-dropdown-text');
    const count = (MOBILE_STATE.selectedMonths || []).length;
    if (btn) btn.textContent = count >= 12 ? '❎ Bỏ chọn tất cả' : '✅ Chọn tất cả';
    if (textLabel) textLabel.textContent = count === 12 ? 'Đã chọn 12 tháng' : `Đã chọn ${count} tháng`;
}

// ==================== HANDLE VIEW RESULT ====================
window.handleViewResult = async function handleViewResult() {
    const overlay = document.getElementById('loading-overlay');
    overlay.style.display = 'flex';
    await new Promise(r => setTimeout(r, 30));

    try {
        const birthYear = parseInt(document.getElementById('m-birth-year').value);
        // [v3.6] Tọa không bắt buộc: để trống thì không xét Tọa. Tuổi xem 2 không bắt buộc.
        const toaRaw = (document.getElementById('m-toa-do').value || '').trim();
        const toaDo = toaRaw === '' ? null : parseFloat(toaRaw);
        const b2El = document.getElementById('m-birth-year-2');
        const b2Raw = b2El ? (b2El.value || '').trim() : '';
        const birthYear2 = b2Raw === '' ? null : parseInt(b2Raw);
        const viewYear = parseInt(document.getElementById('m-view-year').value);
        const locationName = document.getElementById('m-location').value.trim();

        if (isNaN(birthYear) || isNaN(viewYear) || (toaRaw !== '' && isNaN(toaDo)) || (b2Raw !== '' && isNaN(birthYear2))) {
            window.showToast('⚠️ Vui lòng nhập đúng: Tuổi xem, Năm xem (Tọa và Tuổi xem 2 có thể bỏ trống)');
            overlay.style.display = 'none';
            return;
        }

        // [v3.7] Kiểm khoảng nhập (lịch và Tiết khí của app chính xác trong 1900–2100)
        const ngoaiNam = y => y < 1900 || y > 2100;
        if (ngoaiNam(birthYear) || ngoaiNam(viewYear) || (birthYear2 != null && ngoaiNam(birthYear2))) {
            window.showToast('⚠️ Tuổi xem và Năm xem (Âm lịch) phải trong khoảng 1900–2100');
            overlay.style.display = 'none';
            return;
        }
        if (toaDo != null && (toaDo < 0 || toaDo > 360)) {
            window.showToast('⚠️ Tọa xem phải từ 0° đến 360°');
            overlay.style.display = 'none';
            return;
        }

        const birthInfo = getYearCanChiInfo(birthYear);
        const birthInfo2 = birthYear2 != null ? getYearCanChiInfo(birthYear2) : null;
        const toaInfo = toaDo != null ? findDataByDegree(toaDo) : null;
        const coToa = !!toaInfo;
        const yearInfo = getYearCanChiInfo(viewYear);
        const satsInfo = calculateAllYearlySats(viewYear);

        if (toaDo != null && !toaInfo) {
            window.showToast('⚠️ Không tìm thấy dữ liệu cho độ số này');
            overlay.style.display = 'none';
            return;
        }

        const hanhTuoiArr = getHanhFromCanChi(birthInfo.canChi);
        const vanTuoiArr = getVanFromCanChi(birthInfo.canChi);
        // [v3.6] Tọa dùng đúng quẻ theo độ số
        const hanhToaArr = coToa ? getHanhFromCanChi(toaInfo.canChi, toaInfo.que) : [];
        const vanToaArr = coToa ? getVanFromCanChi(toaInfo.canChi, toaInfo.que) : [];
        const queCoDinh = coToa ? { 'Trụ Tọa': toaInfo.que } : {};
        const hanhNamArr = getHanhFromCanChi(yearInfo.canChi);
        const vanNamArr = getVanFromCanChi(yearInfo.canChi);

        MOBILE_STATE.selectedDays = {};
        MOBILE_STATE.selectedHours = {};
        MOBILE_STATE.filteredDates = [];
        MOBILE_STATE.displayCount = 15;

        MOBILE_STATE.inputData = {
            birthYear, toaDo, viewYear, locationName,
            birthInfo, toaInfo, yearInfo, satsInfo,
            hanhTuoiArr, vanTuoiArr, hanhToaArr, vanToaArr,
            hanhNamArr, vanNamArr,
            coToa, queCoDinh, birthYear2, birthInfo2
        };

        window.renderInputCards();
        renderTranhChonSummary(); 

        if (!MOBILE_STATE.filterUIInitialized) {
            createFilterUI();
            MOBILE_STATE.filterUIInitialized = true;
        } else {
            updateFilterUIWithData(); 
        }

        await generateAllDates();

        document.getElementById('input-results').style.display = 'block';
        document.getElementById('nav-filter').classList.remove('disabled');
        document.getElementById('nav-results').classList.remove('disabled');
        document.getElementById('results-container').innerHTML = '<div class="m-empty-state"><span style="font-size:48px;">🔍</span><p>Hãy qua màn hình Bộ Lọc và nhấn "ÁP DỤNG".</p></div>';
        document.getElementById('results-bar').style.display = 'none';
        document.getElementById('btn-load-more').style.display = 'none';
        document.getElementById('result-count-badge').style.display = 'none';
        window.updateSelectedCount();

        window.showToast('✅ Đã có thông tin!');
        overlay.style.display = 'none';

    } catch (err) {
        console.error(err);
        overlay.style.display = 'none';
        window.showToast('❌ Lỗi: ' + err.message);
    }
};

// ==================== RENDER INPUT CARDS ====================
window.renderInputCards = function renderInputCards() {
    const d = MOBILE_STATE.inputData;
    if (!d) return;
    const theTuoi = (info) => { const cc = info.canChi; return `<div class="m-info-row"><span class="m-info-label">Can Chi</span><span class="m-info-value">${cc}</span></div><div class="m-info-row"><span class="m-info-label">Lục Thập Hoa Giáp</span><span class="m-info-value">${LUC_THAP_NAP_AM_MAP[cc] || 'N/A'}</span></div><div class="m-info-row"><span class="m-info-label">Lạc Thư Hoa Giáp</span><span class="m-info-value">${LAC_THU_NAP_AM_MAP[cc] || 'N/A'}</span></div><div class="m-info-row m-info-row--col"><span class="m-info-label">Quẻ HKĐQ</span>${renderGuaVisual(cc, getHanhFromCanChi(cc), getVanFromCanChi(cc), queMacDinhCuaCanChi(cc))}</div>`; };
    let tuoiHtml = theTuoi(d.birthInfo);
    if (d.birthInfo2) tuoiHtml += `<div class="m-info-row" style="margin-top:8px;"><span class="m-info-label text-gold">TUỔI XEM 2</span><span class="m-info-value">${d.birthYear2}</span></div>` + theTuoi(d.birthInfo2) + renderCapTuoiHtml(d);
    document.getElementById('card-tuoi').innerHTML = tuoiHtml;

    const toaInfo = d.toaInfo;
    if (!d.coToa) {
        document.getElementById('card-toa').innerHTML = '<p class="text-muted">Không nhập Tọa nên không xét Tọa: Tam Tài chỉ còn Thiên (ngày giờ) và Nhân (tuổi); bỏ thần sát và bảng Tránh–Chọn theo Tọa.</p>';
    } else {
    const tc = toaInfo.canChi;
    // [SỬA] Một hàm chung computeYearPham() cho cả thẻ này lẫn cảnh báo theo từng ngày. Mọi quy tắc xét theo TỌA.
    const pham = computeYearPham(d.satsInfo, toaInfo);
    const phamNguHoang = pham.nguHoang, phamThaiTue = pham.thaiTue, phamTamSat = pham.tamSat, phamTuePha = pham.tuePha, phamBatSat = pham.batSat;
    let p = '';
    p += `<div class="m-info-row"><span class="m-info-label">Trục Ngũ Hoàng</span><span class="m-info-value">${phamNguHoang ? '<span class="m-status-tag m-status-tag--pham">❌ PHẠM</span>' : '<span class="m-status-tag m-status-tag--khong-pham">✅ OK</span>'}</span></div>`;
    p += `<div class="m-info-row"><span class="m-info-label">Thái Tuế</span><span class="m-info-value">${phamThaiTue ? '<span class="m-status-tag m-status-tag--pham">❌ PHẠM</span>' : '<span class="m-status-tag m-status-tag--khong-pham">✅ OK</span>'}</span></div>`;
    p += `<div class="m-info-row"><span class="m-info-label">Xung Thái Tuế</span><span class="m-info-value">${phamTuePha ? '<span class="m-status-tag m-status-tag--pham">❌ PHẠM</span>' : '<span class="m-status-tag m-status-tag--khong-pham">✅ OK</span>'}</span></div>`;
    p += `<div class="m-info-row"><span class="m-info-label">Tam Sát</span><span class="m-info-value">${phamTamSat ? '<span class="m-status-tag m-status-tag--pham">❌ PHẠM</span>' : '<span class="m-status-tag m-status-tag--khong-pham">✅ OK</span>'}</span></div>`;
    p += `<div class="m-info-row"><span class="m-info-label">Bát Sát</span><span class="m-info-value">${phamBatSat ? '<span class="m-status-tag m-status-tag--pham">❌ PHẠM</span>' : '<span class="m-status-tag m-status-tag--khong-pham">✅ OK</span>'}</span></div>`;
    document.getElementById('card-toa').innerHTML = `<div class="m-info-row"><span class="m-info-label">Độ số</span><span class="m-info-value">${d.toaDo}°</span></div><div class="m-info-row"><span class="m-info-label">Tọa sơn | Phương Tọa</span><span class="m-info-value">${toaInfo.son} | ${toaInfo.huong}</span></div><div class="m-info-row"><span class="m-info-label">Phương</span><span class="m-info-value">${toaInfo.phuong}</span></div><div class="m-info-row"><span class="m-info-label">Can Chi</span><span class="m-info-value">${tc}</span></div><div class="m-info-row m-info-row--col"><span class="m-info-label">Quẻ HKĐQ (theo độ số)</span>${renderGuaVisual(tc, d.hanhToaArr, d.vanToaArr, toaInfo.que)}</div>${p}`;
    }
    
    const s = d.satsInfo, ycc = d.yearInfo.canChi;
    document.getElementById('card-nam').innerHTML = `<div class="m-info-row"><span class="m-info-label">Năm</span><span class="m-info-value text-gold">${d.viewYear} – ${ycc}</span></div><div class="m-info-row"><span class="m-info-label">Lục Thập Hoa Giáp</span><span class="m-info-value">${LUC_THAP_NAP_AM_MAP[ycc] || 'N/A'}</span></div><div class="m-info-row"><span class="m-info-label">Lạc Thư Hoa Giáp</span><span class="m-info-value">${LAC_THU_NAP_AM_MAP[ycc] || 'N/A'}</span></div><div class="m-info-row m-info-row--col"><span class="m-info-label">Quẻ HKĐQ</span>${renderGuaVisual(ycc, d.hanhNamArr, d.vanNamArr)}</div><div class="m-info-row"><span class="m-info-label">Ngũ Hoàng</span><span class="m-info-value text-warning">${s.nguHoangNam} – ${(palaceToSonMap[s.nguHoangNam]||[]).join(', ')}</span></div><div class="m-info-row"><span class="m-info-label">Nhị Hắc</span><span class="m-info-value">${s.nhiHacNam} – ${(palaceToSonMap[s.nhiHacNam]||[]).join(', ')}</span></div><div class="m-info-row"><span class="m-info-label">Thái Tuế</span><span class="m-info-value">${s.thaiTue}</span></div><div class="m-info-row"><span class="m-info-label">Xung Thái Tuế</span><span class="m-info-value text-danger">${s.tuePha}</span></div><div class="m-info-row"><span class="m-info-label">Tam Sát</span><span class="m-info-value">${getDetailedTamSatInfo(s.yearChi)}</span></div><div class="m-info-row"><span class="m-info-label">Bát Sát</span><span class="m-info-value text-danger">${BAT_SAT_NAM_CHI_MAP[s.yearChi] || 'Không có'}</span></div>`;
    try {
        document.getElementById('card-nam').innerHTML += renderNamGiaoHtml(d);
        const tok = MOBILE_STATE._namGiaoTok = (MOBILE_STATE._namGiaoTok || 0) + 1;
        capNhatKetLuanNamGiao(d, tok);
    } catch (err) { console.error(err); }
    
    let html = '<div class="m-table-wrap"><table class="m-mini-table"><thead><tr><th>Tháng</th>';
    for (let i = 1; i <= 12; i++) html += `<th>${i}</th>`;
    html += '</tr></thead><tbody><tr><td style="font-weight:700;color:#ffc107;">5H</td>';
    for (let i = 1; i <= 12; i++) html += `<td class="highlight-5">${s.monthlyStars[i].nguHoang}<br><small>${(palaceToSonMap[s.monthlyStars[i].nguHoang]||[]).join(',')}</small></td>`;
    html += '</tr><tr><td style="font-weight:700;">2H</td>';
    for (let i = 1; i <= 12; i++) html += `<td class="highlight-2">${s.monthlyStars[i].nhiHac}<br><small>${(palaceToSonMap[s.monthlyStars[i].nhiHac]||[]).join(',')}</small></td>`;
    html += '</tr></tbody></table></div>';
    document.getElementById('card-nguhoang-thang').innerHTML = html;

    const tda = d.coToa ? THAI_DUONG_AM_DATA[toaInfo.son] : null;
    document.getElementById('card-thaiduongam').innerHTML = tda ? `<div class="m-info-row"><span class="m-info-label">TỌA SƠN</span><span class="m-info-value text-gold">${toaInfo.son}</span></div><div class="m-info-row"><span class="m-info-label">☀ Thái Dương đáo tọa</span><span class="m-info-value text-warning">${tda.tdDaoToa || '-'}</span></div><div class="m-info-row"><span class="m-info-label">☀ Thái Dương đáo hướng</span><span class="m-info-value text-warning">${tda.tdDaoHuong || '-'}</span></div><div class="m-info-row"><span class="m-info-label">☀ Thái Dương đáo Tam Hợp</span><span class="m-info-value">${(tda.tdDaoTamHop || '-').replace(/\n/g, '<br>')}</span></div><div class="m-info-row"><span class="m-info-label">🌙 Thái Âm đáo tọa</span><span class="m-info-value text-info">${tda.taDaoToa || '-'}</span></div><div class="m-info-row"><span class="m-info-label">🌙 Thái Âm đáo hướng</span><span class="m-info-value text-info">${tda.taDaoHuong || '-'}</span></div>` : `<p class="text-muted">${d.coToa ? 'Không có dữ liệu cho sơn này' : 'Không xét Tọa'}</p>`;
};

// [v3.6] Quẻ mặc định của một Can Chi khi đứng riêng (Can Chi lặp → quẻ Phụ Mẫu, đúng như bộ giải huyết thống chọn).
function queMacDinhCuaCanChi(cc) {
    const ques = layDanhSachQueMobile(cc);
    if (ques.length < 2) return ques[0] || undefined;
    return ques.find(q => timThongTinQue(q).some(tt => tt.vaiTroTongQuat === 'Phụ Mẫu')) || ques[0];
}
// [v3.7.5] Quan hệ Đại Quái giữa Tuổi xem và Tuổi xem 2: CHỈ GHI CHÚ, không lọc giờ, không đổi hạng, điểm hay thứ tự. Cùng cách xét với bot 1.27.0.
// Mỗi tuổi lấy quẻ cố định theo Can Chi nên quái vận, ngũ hành, Thất Tinh, phạm kỵ không đổi theo ngày. Thân duyên đổi theo ngày
// (họ do bộ giải phân bổ cho từng nhật khóa) nên chỉ nêu "ho": các họ mà nếu cả hai tuổi cùng được xếp vào thì có thân duyên.
// Nguồn: tài liệu Học Viện Phong Thủy Minh Việt, phạm kỵ (tr.88-100), thân duyên cứu xung (tr.110-111); "Tổng hợp Huyền Không Đại Quái V2".
function capTuoi(ccA, ccB) {
    const [a, b] = [ccA, ccB].map(cc => ({ canChi: cc, chi: cc.split(' ')[1] || '', que: queMacDinhCuaCanChi(cc) }));
    const xung = LUC_XUNG_MAP[a.chi] === b.chi;
    const hoCua = q => (HKDQ_DATABASE[q] || []).map(x => x.giaDinh), hoB = hoCua(b.que);
    const ho = hoCua(a.que).filter((f, i, l) => l.indexOf(f) === i && hoB.includes(f) && (!xung || _cuuXungTrongHo(a.que, b.que, f)));
    return { a, b, xung, ho, r: quanHeGiaoCanChi(ccA, ccB, { queA: a.que, queB: b.que, phanBo: true }) };
}
function capTuoiText(d) {
    if (!d || !d.birthInfo || !d.birthInfo2) return '';
    const c = capTuoi(d.birthInfo.canChi, d.birthInfo2.canChi), r = c.r;
    if (!r || !c.a.que || !c.b.que) return '';
    const ten = l => [...l].map(x => x === 'Điên Đảo Ai Tinh' ? 'Ai Tinh' : x).join(', '), p = [], them = [], ho = c.ho.map(h => 'họ ' + h).join(' hoặc ');
    let kq;
    if (r.qv.length) p.push('quái vận ' + ten(r.qv));
    if (r.nh.length) p.push('ngũ hành ' + ten(r.nh));
    if (r.thatTinh) p.push('Thất Tinh');
    if (r.phamKy.length) kq = `<b>kỵ</b>, hai chi ${c.a.chi} và ${c.b.chi} xung nhau nên quan hệ quái vận, ngũ hành không dùng được`;
    else if (p.length) kq = (r.cucAm && !r.nh.length && !r.thatTinh ? '<b>có giao nhưng không tốt</b>' : '<b>hợp</b>') + ', ' + p.join('; ');
    else if (c.a.que === c.b.que) kq = '<b>không kỵ</b>, hai tuổi cùng một quẻ';
    else kq = '<b>không hợp, không kỵ</b>' + (r.dongVan || r.dongHanh ? ', chỉ cùng ' + [r.dongVan ? 'vận' : '', r.dongHanh ? 'ngũ hành' : ''].filter(Boolean).join(' và ') : '') + (c.xung ? `, hai chi ${c.a.chi} và ${c.b.chi} xung nhau` : '');
    if (r.canhBao37) them.push('Hợp Thập ngũ hành ở đây là cặp 3–7, nên thận trọng');
    if (r.cucAm) them.push('Ai Tinh cặp 6-8 là cực âm, không tốt');
    if (ho) them.push(`Ngày nào hai tuổi cùng được xếp vào ${ho} thì ${r.phamKy.length ? 'thân duyên cứu được xung' : 'thêm thân duyên'}`);
    return `Tuổi ${d.birthYear} (${c.a.que}) với tuổi ${d.birthYear2} (${c.b.que}): ${kq}. ${them.map(x => x + '. ').join('')}Chỉ để tham khảo, không dùng để loại giờ.`;
}
function renderCapTuoiHtml(d) {
    const t = capTuoiText(d);
    return t ? `<div id="cap-tuoi-note" class="m-info-row m-info-row--col" style="margin-top:8px;"><span class="m-info-label text-gold">ĐẠI QUÁI GIỮA HAI TUỔI</span><span style="font-size:13px;line-height:1.6;font-weight:400;">${t}</span></div>` : '';
}
// [v3.6] Tọa có thể giao quẻ lưu niên không (xét riêng cặp Tọa–Năm, chưa có ngữ cảnh nhật khóa: thân duyên = chung một họ bất kỳ).
function toaGiaoLuuNien(d, namCanChi) {
    if (!d || !d.coToa) return true;
    const r = quanHeGiaoCanChi(d.toaInfo.canChi, namCanChi, { queA: d.toaInfo.que, queB: queMacDinhCuaCanChi(namCanChi) });
    return !!(r && (r.qv.length || r.nh.length || r.thanDuyen || r.thatTinh));
}
// [v3.7] ===== BÁO SỚM: Trụ Năm (theo Tiết khí) có giao Tuổi và Tọa không =====
// Trụ Năm xuất hiện trong năm âm lịch Y (thường 1, đôi khi 2 vì Tết và Lập xuân lệch nhau) và số ngày của từng Trụ.
const _CACHE_NAM_AM = {};
function truNamCuaNamAm(Y) {
    if (_CACHE_NAM_AM[Y]) return _CACHE_NAM_AM[Y];
    const j0 = getLunarNewYearJDN(Y), j1 = getLunarNewYearJDN(Y + 1), c = {};
    for (let j = j0; j < j1; j++) { const cc = getMonthYearPillarsAtLocalJD(j).namCanChi; c[cc] = (c[cc] || 0) + 1; }
    return (_CACHE_NAM_AM[Y] = c);
}
// Kiểm sơ bộ: hai Can Chi có thể giao (mọi quẻ, thân duyên = chung một họ bất kỳ). "Không giao" ở đây là chắc chắn; "giao" là điều kiện cần.
function giaoSoBo(ccA, quesA, ccB, quesB) {
    for (const qa of quesA) for (const qb of quesB) {
        const r = quanHeGiaoCanChi(ccA, ccB, { queA: qa, queB: qb });
        if (r && (r.qv.length || r.nh.length || r.thanDuyen || r.thatTinh || r.dongVan || r.dongHanh)) return true;
    }
    return false;
}
function kiemTraNamGiao(d, Y) {
    Y = Y || d.viewYear;
    const tuois = [d.birthInfo, d.birthInfo2].filter(Boolean).map(b => b.canChi);
    const res = { Y, truNam: [], tong: 0, dayChuan: 0, dayToa: 0, tuoiToa: true };
    if (d.coToa) res.tuoiToa = tuois.every(t => giaoSoBo(t, layDanhSachQueMobile(t), d.toaInfo.canChi, [d.toaInfo.que]));
    for (const [cc, ngay] of Object.entries(truNamCuaNamAm(Y))) {
        const qs = layDanhSachQueMobile(cc);
        const okTuoi = tuois.every(t => giaoSoBo(cc, qs, t, layDanhSachQueMobile(t)));
        const okToa = d.coToa ? giaoSoBo(cc, qs, d.toaInfo.canChi, [d.toaInfo.que]) : true;
        res.truNam.push({ cc, ngay, okTuoi, okToa });
        res.tong += ngay; if (okToa) res.dayToa += ngay; if (okToa && okTuoi) res.dayChuan += ngay;
    }
    return res;
}
// Đo thực tế bằng chính bộ lọc: số giờ cả năm âm lịch Y đạt điều kiện giao của mức Chuẩn
// (4 nhật khóa giao Tọa và Tuổi, không phá, không KXĐ/Hỗn tạp, không phạm kỵ, lưu niên giao Tọa). Chưa tính cách cục của Việc, hạng, bộ lọc khác.
// Dùng Việc tạm "chỉ đòi Tam Tài giao"; không đụng tới trạng thái chung (danh sách ngày, kết quả lọc đang hiển thị).
async function demGioGiaoChuan(d, Y) {
    const dY = { ...d, viewYear: Y, yearInfo: getYearCanChiInfo(Y), satsInfo: calculateAllYearlySats(Y) };
    const dates = taoDanhSachNgay(Y, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const fs = { tietKhi: [], can: [], chi: [], hanhPairs: {}, vanPairs: {}, chiPairs: {}, hanhPillar: {}, vanPillar: {}, hkdq: {}, giadinh: {},
        giao: { mode: 'theo-viec', khongPhamKy: false, tinhCaPhamKy: false }, mucChuan: 'chuan', hangMin: 'tat', sapXep: 'lich', loaiThanSat: false, loaiSatNamToa: false,
        viec: '', viecPresetObj: { nhom: '', ten: '(đo điều kiện giao)', cachCuc: [], giao: true, nguon: '' } };
    const r = await computeFilteredDates(dY, fs, dates);
    return r.reduce((n, x) => n + x.passingHours.length, 0);
}
const _nghi = ms => new Promise(r => setTimeout(r, ms));
function renderNamGiaoHtml(d) {
    const r = kiemTraNamGiao(d);
    // Kiểm sơ bộ chỉ dùng để báo điều CHẮC CHẮN không giao (mọi quẻ, thân duyên = chung một họ bất kỳ).
    let h = '';
    r.truNam.forEach(t => {
        const loi = [!t.okTuoi ? 'Tuổi' : '', d.coToa && !t.okToa ? 'Tọa' : ''].filter(Boolean);
        if (loi.length && t.ngay >= r.tong * 0.1) h += `<div class="m-info-row"><span class="m-info-label">Trụ Năm ${t.cc} (${t.ngay} ngày)</span><span class="m-info-value"><span class="m-status-tag m-status-tag--pham">❌ không giao ${loi.join(' và ')}</span></span></div>`;
    });
    if (d.coToa && !r.tuoiToa) {
        h += `<div class="m-giao-note">⚠ Tuổi và Tọa không giao nhau, nên Việc cần Tam Tài giao sẽ ra 0 giờ ở mọi mức. Hãy đổi Tọa, hoặc xem theo tuổi người khác trong nhà.</div>`;
    } else {
        h += '<div class="m-giao-note" id="nam-giao-ketluan">Đang đếm số giờ đạt mức Chuẩn trong cả năm…</div>';
    }
    return h;
}
// Điền kết luận đo thực tế vào thẻ Năm (chạy sau khi hiện thẻ để không làm đứng giao diện). Bỏ qua nếu người dùng đã nhập lại.
async function capNhatKetLuanNamGiao(d, tok) {
    const el = () => (MOBILE_STATE._namGiaoTok === tok) ? document.getElementById('nam-giao-ketluan') : null;
    if (!el()) return;
    await _nghi(60);
    try {
        const n = await demGioGiaoChuan(d, d.viewYear);
        if (!el()) return;
        const luuY = '<br><small>Chỉ xét điều kiện giao, chưa tính cách cục của Việc và các bộ lọc khác. Việc không cần Tam Tài giao (như Hội chợ) không bị ảnh hưởng.</small>';
        if (n >= 30) { el().innerHTML = `✅ Năm âm lịch ${d.viewYear}: có ${n} giờ đạt điều kiện giao của mức Chuẩn.` + luuY; return; }
        const r = kiemTraNamGiao(d);
        // [v3.7.1] Dùng đúng phép kiểm lưu niên của bộ lọc (như v3.6.5), không chỉ kiểm sơ bộ.
        const nguyen = (d.coToa && (r.dayToa === 0 || !toaGiaoLuuNien(d, d.yearInfo.canChi))) ? ` Tọa không giao quẻ lưu niên ${d.yearInfo.canChi} (sách 8.3), nên Việc cần Tam Tài giao ra 0 giờ ở cả mức Cơ bản.` : '';
        el().innerHTML = (n === 0 ? `⚠ Năm âm lịch ${d.viewYear}: mức Chuẩn sẽ ra 0 giờ.` : `⚠ Năm âm lịch ${d.viewYear}: mức Chuẩn chỉ có ${n} giờ.`) + nguyen + '<br><span class="nam-giao-tiendo">Đang dò các năm gần nhất…</span>' + luuY;
        // Dò các năm sau: bỏ qua năm chắc chắn không giao, đo thực tế các năm còn lại cho tới khi đủ 3 năm có giờ (tối đa 6 lần đo).
        const tim = []; let lanDo = 0;
        for (let Y = d.viewYear + 1; Y <= Math.min(d.viewYear + 15, 2100) && tim.length < 3 && lanDo < 6; Y++) {   // [v3.7.1] không dò quá 2100
            if (!el()) return;
            const k = kiemTraNamGiao(d, Y);
            if (!k.tuoiToa || k.dayChuan === 0) continue;
            { const e0 = el(); if (e0) { const ph = e0.querySelector && e0.querySelector('.nam-giao-tiendo'); if (ph) ph.textContent = `Đang dò năm ${Y}…`; } }
            await _nghi(30); lanDo++;
            const m = await demGioGiaoChuan(d, Y);
            if (m >= 30) tim.push(`${Y} (${m} giờ)`);
        }
        if (!el()) return;
        el().innerHTML = (n === 0 ? `⚠ Năm âm lịch ${d.viewYear}: mức Chuẩn sẽ ra 0 giờ.` : `⚠ Năm âm lịch ${d.viewYear}: mức Chuẩn chỉ có ${n} giờ.`) + nguyen
            + (tim.length ? `<br>Các năm âm lịch gần nhất đạt mức Chuẩn: <b>${tim.join(', ')}</b>.` : '<br>Trong 15 năm tới chưa có năm nào đạt từ 30 giờ ở mức Chuẩn.') + luuY;
    } catch (err) { console.error(err); const e = el(); if (e) e.textContent = ''; }
}
function fmtTcArr(arr) { return (!arr || arr.length === 0) ? '—' : arr.join(', '); }

function renderTranhChonSummary() {
    const d = MOBILE_STATE.inputData;
    const bodyEl = document.getElementById('tranchon-summary-body');
    if (!d || !bodyEl) return;
    const s = d.satsInfo, toaInfo = d.toaInfo || {}, birthInfo = d.birthInfo, coToa = !!d.coToa;
    // [v3.6] Không xét Tọa → bỏ các dòng theo Tọa (Bát Sát, Xung Tọa, Ngũ Hoàng tháng theo Tọa, Tự/Sinh/Tam Hợp, Bổ Long).
    const phuong = coToa ? toaInfo.phuong : '', huong = coToa ? toaInfo.huong : '', huongKey = coToa ? ((typeof huongToPalaceNameMap !== 'undefined' && huongToPalaceNameMap[huong]) || huong) : '';
    
    const tuePhaChi = s.tuePha ? s.tuePha.split(' - ')[1] || '' : '';
    const toaChi = coToa ? ((toaInfo.canChi || '').split(' ')[1] || '') : '', xungToaChi = LUC_XUNG_MAP[toaChi] || '';
    const birthChi = (birthInfo.canChi || '').split(' ')[1] || '', xungTuoiChi = LUC_XUNG_MAP[birthChi] || '';
    // [v3.6] Tuổi xem 2: thêm chi xung tuổi 2 vào dòng Xung Tuổi
    const birthChi2 = d.birthInfo2 ? ((d.birthInfo2.canChi || '').split(' ')[1] || '') : '', xungTuoiChi2 = LUC_XUNG_MAP[birthChi2] || '';
    const xungTuoiDs = [xungTuoiChi, xungTuoiChi2].filter((x, i, a) => x && a.indexOf(x) === i);
    const tamSatChi = getTamSatSonsForYear(s.yearChi).filter(x => DIA_CHI.includes(x));
    const batSatChi = coToa ? (BAT_SAT_HUONG_MAP[huongKey] || '') : '';
    
    const nguHoangThangChi = [];
    for (let m = 1; m <= 12 && coToa; m++) {
        if ([huongToPalaceNameMap[toaInfo.huong], palaceOpposites[huongToPalaceNameMap[toaInfo.huong]]].includes(s.monthlyStars[m].nguHoang)) {
            const mChi = tietKhiMonthChi[m - 1]; if (!nguHoangThangChi.includes(mChi)) nguHoangThangChi.push(mChi);
        }
    }
    const nguHoangNamChi = (palaceToSonMap[s.nguHoangNam] || []).filter(x => DIA_CHI.includes(x)).sort((a,b)=>(CHI_TO_INDEX[a]??99)-(CHI_TO_INDEX[b]??99));

    const tuHopMap = { 'ĐÔNG': { can: ['Giáp', 'Ất'], chi: ['Dần', 'Mão', 'Thìn'] }, 'TÂY': { can: ['Canh', 'Tân'], chi: ['Thân', 'Dậu', 'Tuất'] }, 'NAM': { can: ['Bính', 'Đinh'], chi: ['Tị', 'Ngọ', 'Mùi'] }, 'BẮC': { can: ['Nhâm', 'Quý'], chi: ['Hợi', 'Tý', 'Sửu'] } };
    const sinhHopMap = { 'ĐÔNG': { can: ['Nhâm', 'Quý'], chi: ['Hợi', 'Tý', 'Sửu'] }, 'TÂY': { can: ['Mậu', 'Kỷ'], chi: ['Thìn', 'Tuất', 'Sửu', 'Mùi'] }, 'NAM': { can: ['Giáp', 'Ất'], chi: ['Dần', 'Mão', 'Thìn'] }, 'BẮC': { can: ['Canh', 'Tân'], chi: ['Thân', 'Dậu', 'Tuất'] } };
    const tamHopMap = { 'ĐÔNG': ['Hợi', 'Mão', 'Mùi'], 'TÂY': ['Tị', 'Dậu', 'Sửu'], 'NAM': ['Dần', 'Ngọ', 'Tuất'], 'BẮC': ['Thân', 'Tý', 'Thìn'] };

    const tuHopData = tuHopMap[phuong] || { can: [], chi: [] };
    const sinhHopData = sinhHopMap[phuong] || { can: [], chi: [] };
    const tamHopData = tamHopMap[phuong] || [];
    const thblCan = (coToa && tamHopBoLongCanMap[huongKey]) || '', thblChiAn = (coToa && tamHopBoLongChiMap['Ấn Cục'][huongKey]) || [], thblChiTai = (coToa && tamHopBoLongChiMap['Tài Cục'][huongKey]) || [], thblChiVuong = (coToa && tamHopBoLongChiMap['Vượng Cục'][huongKey]) || [];

    const cell = (can, chi, chiRaw) => ({ can: can || [], chi: chi || [], chiRaw: chiRaw || null });
    const tranhRows = [
        { label: 'Ngũ Hoàng', nam: cell([], nguHoangNamChi), thang: cell([], nguHoangThangChi), ngay: cell([], []), gio: cell([], []) },
        { label: 'Xung Thái Tuế', nam: cell([], [tuePhaChi]), thang: cell([], [tuePhaChi]), ngay: cell([], []), gio: cell([], []) },
        { label: 'Tam Sát', nam: cell([], tamSatChi), thang: cell([], tamSatChi), ngay: cell([], tamSatChi), gio: cell([], tamSatChi) },
        { label: 'Bát Sát', nam: cell([], [batSatChi]), thang: cell([], [batSatChi]), ngay: cell([], [batSatChi]), gio: cell([], [batSatChi]) },
        { label: 'Xung Tọa', nam: cell([], [xungToaChi]), thang: cell([], [xungToaChi]), ngay: cell([], [xungToaChi]), gio: cell([], [xungToaChi]) },
        { label: d.birthInfo2 ? 'Xung Tuổi (cả 2 tuổi)' : 'Xung Tuổi', nam: cell([], xungTuoiDs), thang: cell([], xungTuoiDs), ngay: cell([], xungTuoiDs), gio: cell([], xungTuoiDs) },
    ].filter(r => coToa || (r.label !== 'Bát Sát' && r.label !== 'Xung Tọa'));
    const chonRows = [
        { label: 'Tự Hợp', nam: cell([], []), thang: cell([], tuHopData.chi), ngay: cell(tuHopData.can, tuHopData.chi), gio: cell(tuHopData.can, tuHopData.chi) },
        { label: 'Sinh Hợp', nam: cell([], []), thang: cell([], sinhHopData.chi), ngay: cell(sinhHopData.can, sinhHopData.chi), gio: cell(sinhHopData.can, sinhHopData.chi) },
        { label: 'Tam Hợp', nam: cell([], []), thang: cell([], tamHopData), ngay: cell([], tamHopData), gio: cell([], tamHopData) },
        { label: 'Ấn Cục', nam: cell([], []), thang: cell([], thblChiAn), ngay: cell(thblCan ? [thblCan] : [], thblChiAn), gio: cell(thblCan ? [thblCan] : [], thblChiAn) },
        { label: 'Tài Cục', nam: cell([], []), thang: cell([], thblChiTai), ngay: cell(thblCan ? [thblCan] : [], thblChiTai), gio: cell(thblCan ? [thblCan] : [], thblChiTai) },
        { label: 'Vượng Cục', nam: cell([], []), thang: cell([], thblChiVuong), ngay: cell(thblCan ? [thblCan] : [], thblChiVuong), gio: cell(thblCan ? [thblCan] : [], thblChiVuong) },
    ].filter(() => coToa);

    function collectColSets(rows, colName) {
        const canSet = new Set(), chiSet = new Set();
        rows.forEach(r => { (r[colName].can || []).forEach(c => c && canSet.add(c)); (r[colName].chi || []).forEach(c => c && chiSet.add(c)); });
        return { canSet, chiSet };
    }

    const cellHtml = (value, typeCls) => {
        if (!value || value.length === 0 || (value.length === 1 && value[0] === '')) return '<span class="tc-empty">—</span>';
        return `<span class="tc-value ${typeCls === 'tranh' ? 'tc-value--tranh' : 'tc-value--chon'}">${fmtTcArr(value)}</span>`;
    };

    let html = `<div class="m-tranchon-table-wrap"><table class="m-tranchon-table"><thead><tr><th class="col-type" rowspan="2">THẦN SÁT/ TAM HỢP</th><th colspan="2" class="col-year">NĂM</th><th colspan="2" class="col-month">THÁNG</th><th colspan="2" class="col-day">NGÀY</th><th colspan="2" class="col-hour">GIỜ</th></tr><tr><th>CAN</th><th>CHI</th><th>CAN</th><th>CHI</th><th>CAN</th><th>CHI</th><th>CAN</th><th>CHI</th></tr></thead><tbody>`;
    function renderCellPair(cc, type) { return `<td>${cellHtml(cc.can, type)}</td>${cc.chiRaw != null ? `<td class="tc-multi">${cc.chiRaw}</td>` : `<td>${cellHtml(cc.chi, type)}</td>`}`; }
    function renderSummaryRows(rows, type) {
        let out = '';
        rows.forEach(r => {
            out += `<tr class="${type === 'tranh' ? 'tc-tranh' : 'tc-chon'}"><td class="col-type" style="color:${type === 'tranh' ? 'var(--danger)' : 'var(--success)'};">${type === 'tranh' ? '🔴' : '🟢'} ${r.label}</td>`;
            ['nam', 'thang', 'ngay', 'gio'].forEach(col => { out += renderCellPair(r[col], type); });
            out += `</tr>`;
        }); return out;
    }
    html += renderSummaryRows(tranhRows, 'tranh') + renderSummaryRows(chonRows, 'chon');

    const cols = ['nam', 'thang', 'ngay', 'gio'], ketLuanTranh = {}, ketLuanChon = {};
    const allGlobalTranhCan = new Set(), allGlobalTranhChi = new Set(), allGlobalChonCanRaw = new Set(), allGlobalChonChiRaw = new Set();
    const tNgayGio = { canSet: new Set(), chiSet: new Set() }, cNgayGioRaw = { canSet: new Set(), chiSet: new Set() };

    const tranhTheoCot = {};
    cols.forEach(col => {
        const t = collectColSets(tranhRows, col), cRaw = collectColSets(chonRows, col);
        tranhTheoCot[col] = { can: new Set(t.canSet), chi: new Set(t.chiSet) };
        ketLuanTranh[col] = cell([...t.canSet], [...t.chiSet]);
        ketLuanChon[col] = cell([...cRaw.canSet].filter(x => !t.canSet.has(x)), [...cRaw.chiSet].filter(x => !t.chiSet.has(x)));
        t.canSet.forEach(v => allGlobalTranhCan.add(v)); t.chiSet.forEach(v => allGlobalTranhChi.add(v));
        cRaw.canSet.forEach(v => allGlobalChonCanRaw.add(v)); cRaw.chiSet.forEach(v => allGlobalChonChiRaw.add(v));
        if (['ngay', 'gio'].includes(col)) {
            t.canSet.forEach(v => tNgayGio.canSet.add(v)); t.chiSet.forEach(v => tNgayGio.chiSet.add(v));
            cRaw.canSet.forEach(v => cNgayGioRaw.canSet.add(v)); cRaw.chiSet.forEach(v => cNgayGioRaw.chiSet.add(v));
        }
    });

    MOBILE_STATE.tranhTheoCot = tranhTheoCot;
    MOBILE_STATE.tranhCanArr = [...allGlobalTranhCan]; MOBILE_STATE.tranhChiArr = [...allGlobalTranhChi];
    MOBILE_STATE.chonCanArr = [...allGlobalChonCanRaw].filter(x => !allGlobalTranhCan.has(x)); MOBILE_STATE.chonChiArr = [...allGlobalChonChiRaw].filter(x => !allGlobalTranhChi.has(x));
    MOBILE_STATE.tranhCanNgayGioArr = [...tNgayGio.canSet]; MOBILE_STATE.tranhChiNgayGioArr = [...tNgayGio.chiSet];
    MOBILE_STATE.chonCanNgayGioArr = [...cNgayGioRaw.canSet].filter(x => !tNgayGio.canSet.has(x)); MOBILE_STATE.chonChiNgayGioArr = [...cNgayGioRaw.chiSet].filter(x => !tNgayGio.chiSet.has(x));

    html += `<tr class="tc-summary-row tc-tranh"><td class="col-type" style="color:var(--danger);">🚫 NÊN TRÁNH</td>`;
    cols.forEach(col => { html += renderCellPair(ketLuanTranh[col], 'tranh'); });
    html += `</tr><tr class="tc-summary-row tc-chon"><td class="col-type" style="color:var(--success);">✅ NÊN CHỌN</td>`;
    cols.forEach(col => { html += renderCellPair(ketLuanChon[col], 'chon'); });
    html += `</tr></tbody></table></div>`;
    bodyEl.innerHTML = html;
    document.getElementById('tranchon-summary').style.display = 'block';
}

// ==================== CREATE FILTER UI ====================
function createFilterUI() {
    buildMonthGrid(); 
    createFilterCanChi(); 
    createFilterTietKhi(); 
    createFilterHanhVanPairs();
    createFilterHanhVanPillar();
    createFilterChiPairs();
    createFilterVaiTro();
    createFilterGiaDinh();
    createFilterThatTinh();
    createFilterHuynhDe();
    createFilterGiao();
}

// ==================== [v3.3] VIỆC CẦN XEM, TAM TÀI GIAO, PHẠM KỴ ====================
function createViecSelect() {
    const el = document.getElementById('m-event');
    if (!el || typeof VIEC_PRESETS === 'undefined') return;
    const groups = {};
    VIEC_PRESETS.forEach(p => { (groups[p.nhom] = groups[p.nhom] || []).push(p); });
    el.innerHTML = '<option value="">Không chọn (xem chung)</option>' + Object.entries(groups).map(([g, list]) =>
        `<optgroup label="${g}">${list.map(p => `<option value="${p.ten}">${p.ten}</option>`).join('')}</optgroup>`).join('');
}
// [v3.4] Chẩn đoán kết quả rỗng: thử bỏ lần lượt từng nhóm bộ lọc đang bật, báo nhóm nào làm rỗng.
const NHOM_LOC_CHAN_DOAN = [
    ['Tiết khí', fs => fs.tietKhi.length > 0, fs => ({ ...fs, tietKhi: [] })],
    ['Can', fs => fs.can.length > 0, fs => ({ ...fs, can: [] })],
    ['Chi', fs => fs.chi.length > 0, fs => ({ ...fs, chi: [] })],
    ['Hành/Vận theo trụ (2C)', fs => Object.keys(fs.hanhPillar).length + Object.keys(fs.vanPillar).length > 0, fs => ({ ...fs, hanhPillar: {}, vanPillar: {} })],
    ['Quan hệ Hành (2A)', fs => Object.keys(fs.hanhPairs).length > 0, fs => ({ ...fs, hanhPairs: {} })],
    ['Quan hệ Vận (2B)', fs => Object.keys(fs.vanPairs).length > 0, fs => ({ ...fs, vanPairs: {} })],
    ['Quan hệ Chi (2D)', fs => Object.keys(fs.chiPairs).length > 0, fs => ({ ...fs, chiPairs: {} })],
    ['Huyết thống (3A, 3C, 3D)', fs => hasHkdqFilters({ ...fs, giadinh: {} }), fs => ({ ...fs, hkdq: {} })],
    ['Gia đình cụ thể (3B)', fs => Object.keys(fs.giadinh || {}).length > 0, fs => ({ ...fs, giadinh: {} })],
    ['Mức chuẩn', fs => !!fs.viec && fs.mucChuan && fs.mucChuan !== 'co-ban' && (timViecPreset(fs.viec) || {}).giao, fs => ({ ...fs, mucChuan: 'co-ban' })],
    ['Việc cần xem', fs => !!fs.viec, fs => ({ ...fs, viec: '' })],
    ['Tam Tài giao / phạm kỵ', fs => fs.giao && ((!fs.viec && (fs.giao.mode === 'vua' || fs.giao.mode === 'chat')) || fs.giao.khongPhamKy), fs => ({ ...fs, giao: { ...fs.giao, mode: 'tat', khongPhamKy: false } })],
    ['Hạng giờ', fs => fs.hangMin && fs.hangMin !== 'tat', fs => ({ ...fs, hangMin: 'tat' })],
    ['Loại Can/Chi nên tránh', fs => !!fs.loaiThanSat, fs => ({ ...fs, loaiThanSat: false })],
    ['Loại giờ Tọa phạm sát năm', fs => !!fs.loaiSatNamToa, fs => ({ ...fs, loaiSatNamToa: false })]
];
let _chanDoanDangChay = false;
window.chanDoanRong = async function chanDoanRong() {
    if (_chanDoanDangChay) return;
    const d = MOBILE_STATE.inputData, fs0 = MOBILE_STATE.filterState;
    const box = document.getElementById('chan-doan-rong');
    if (!d || !fs0 || !box) return;
    _chanDoanDangChay = true;
    try {
        const dangBat = NHOM_LOC_CHAN_DOAN.filter(g => g[1](fs0));
        if (dangBat.length === 0) { box.textContent = ''; return; }
        box.textContent = 'Đang tìm nhóm bộ lọc làm kết quả rỗng…';
        const kq = [];
        for (const g of dangBat) {
            await new Promise(r => setTimeout(r, 0));
            const res = await computeFilteredDates(d, g[2](fs0));
            const gio = res.reduce((n, x) => n + x.passingHours.length, 0);
            if (gio > 0) kq.push({ ten: g[0], ngay: res.length, gio });
        }
        kq.sort((a, b) => b.gio - a.gio);
        box.innerHTML = kq.length
            ? '<p style="margin-top:10px;">Nếu bỏ riêng từng nhóm sau thì sẽ có kết quả:</p><ul style="text-align:left;margin:6px auto;display:inline-block;">' + kq.slice(0, 5).map(k => `<li><b>${k.ten}</b>: ${k.ngay} ngày, ${k.gio} giờ</li>`).join('') + '</ul>'
            : '<p style="margin-top:10px;">Bỏ riêng từng nhóm vẫn chưa có kết quả; hãy bỏ bớt cùng lúc nhiều nhóm.</p>';
    } catch (e) { console.error(e); box.textContent = ''; }
    finally { _chanDoanDangChay = false; }
};
// [v3.5] Cảnh báo "ít giờ vì Tuổi/Tọa ít giao" khi dùng mức Chuẩn/Nghiêm.
window.canhBaoIt = async function canhBaoIt(filtered, fs) {
    const box = document.getElementById('canh-bao-it');
    if (!box) return;
    box.innerHTML = '';
    try {
        const d = MOBILE_STATE.inputData;
        if (!d || !fs || !fs.viec || !fs.mucChuan || fs.mucChuan === 'co-ban') return;
        const pre = timViecPreset(fs.viec);
        if (!pre || !pre.giao) return;
        const n = filtered.reduce((a, x) => a + x.passingHours.length, 0);
        const cb = await computeFilteredDates(d, { ...fs, mucChuan: 'co-ban' });
        const nCb = cb.reduce((a, x) => a + x.passingHours.length, 0);
        if (!(n < 30 || (nCb > 0 && n < 0.1 * nCb))) return;
        let dTo = 0, dTu = 0, tot = 0;
        // [v3.6] Dùng số liệu giao đã tính sẵn cho từng giờ (cùng bộ máy với bộ lọc: mỗi trụ một quẻ, họ theo phân bổ).
        for (const day of cb) for (const h of day.passingHours) {
            tot++; if (h.soGiaoDia === 4) dTo++; if (h.soGiaoNhan === 4) dTu++;
        }
        if (!tot) return;
        const pTo = Math.round(100 * dTo / tot), pTu = Math.round(100 * dTu / tot);
        let nguyen;
        if (pTu < 30 && pTu <= pTo) nguyen = `Tuổi ${d.birthInfo.canChi} ít giao với nhật khóa: chỉ ${pTu}% số giờ có đủ 4 nhật khóa giao Tuổi (giao Tọa: ${pTo}%).`;
        else if (pTo < 30 && d.coToa) nguyen = `Tọa ${d.toaInfo.canChi} ít giao với nhật khóa: chỉ ${pTo}% số giờ có đủ 4 nhật khóa giao Tọa (giao Tuổi: ${pTu}%).`;
        else nguyen = `Các điều kiện của mức ${fs.mucChuan === 'nghiem' ? 'Nghiêm' : 'Chuẩn'} cộng lại khá chặt (giao Tuổi ${pTu}%, giao Tọa ${pTo}%).`;
        box.innerHTML = `⚠ Mức ${fs.mucChuan === 'nghiem' ? 'Nghiêm' : 'Chuẩn'} chỉ còn ${n} giờ (mức Cơ bản có ${nCb} giờ). ${nguyen} Có thể chuyển về mức Cơ bản, hoặc xem theo tuổi người khác trong nhà có quái mệnh giao với nhật khóa và Tọa (sách cho phép). <button class="m-btn m-btn--outline m-btn--sm" onclick="window.datMucChuanCoBan()">Chuyển sang mức Cơ bản</button>`;
    } catch (e) { console.error(e); }
};
window.datMucChuanCoBan = function datMucChuanCoBan() {
    const mc = document.getElementById('muc-chuan'); if (mc) mc.value = 'co-ban';
    window._userTriggeredApply = true;
    if (typeof window.applyAllFilters === 'function') window.applyAllFilters();
};
// [v3.6] Việc đòi Tam Tài giao mà Tuổi/Tọa/lưu niên không giao: bỏ chọn Việc và xem chung với Tam Tài giao tắt.
window.xemChungTatGiao = function xemChungTatGiao() {
    const ev = document.getElementById('m-event'); if (ev) { ev.value = ''; if (window.onViecChange) window.onViecChange(); }
    window.tatTamTaiGiao();
};
window.tatTamTaiGiao = function tatTamTaiGiao() {
    const gm = document.getElementById('giao-mode');
    if (gm) gm.value = 'tat';
    window._userTriggeredApply = true;
    window.updateFilterBadge();
    if (typeof window.applyAllFilters === 'function') window.applyAllFilters();
};
// [v3.7] Việc nào có cùng điều kiện (cách cục, vai trò, giao, ngắn hạn) thì kết quả lọc giống hệt nhau; ghi chú để người dùng khỏi tưởng là lỗi.
function ghiChuNhomViec(p) {
    if (!p) return '';
    const kh = x => (x.vaiTro || '') + '|' + !!x.giao + '|' + !!x.ngan;
    const cc = x => x.cachCuc.slice().sort().join(',');
    const khac = VIEC_PRESETS.filter(x => x !== p);
    const giong = khac.filter(x => kh(x) === kh(p) && cc(x) === cc(p)).map(x => x.ten);
    const gan = khac.filter(x => kh(x) === kh(p) && cc(x) !== cc(p) && x.cachCuc.length && p.cachCuc.length
        && (p.cachCuc.every(c => x.cachCuc.includes(c)) || x.cachCuc.every(c => p.cachCuc.includes(c)))).map(x => x.ten);
    let t = '';
    if (giong.length) t += `Cùng nhóm điều kiện với: ${giong.join(', ')}, nên kết quả lọc giống hệt nhau.`;
    if (gan.length) t += (t ? ' ' : '') + `Gần giống (cách cục rộng hơn hoặc hẹp hơn): ${gan.slice(0, 4).join(', ')}${gan.length > 4 ? ` và ${gan.length - 4} việc khác` : ''}.`;
    return t;
}
window.onViecChange = function onViecChange() {
    const el = document.getElementById('m-event'), hint = document.getElementById('m-event-hint');
    const p = el && el.value && typeof timViecPreset === 'function' ? timViecPreset(el.value) : null;
    const wrap = document.getElementById('muc-chuan-wrap'); if (wrap) wrap.style.display = (p && p.giao) ? '' : 'none';
    // [v3.6] Đã chọn Việc thì chỉ còn ô "Mức chuẩn"; ô "Tam Tài giao" chỉ dùng khi xem chung.
    const gw = document.getElementById('giao-mode-wrap'); if (gw) gw.style.display = p ? 'none' : '';
    const gn = document.getElementById('giao-mode-note-viec'); if (gn) gn.style.display = p ? '' : 'none';
    if (hint) hint.textContent = p ? `${p.ghiChu ? p.ghiChu + ' ' : ''}Theo sách: ${p.nguon}${p.giao ? ' · cần Tam Tài giao' : ''}${p.ngan ? ' · việc ngắn hạn (cho phép cô âm/dương)' : ''}` : '';
    { const nh = document.getElementById('m-event-nhom'); if (nh) nh.textContent = ghiChuNhomViec(p); }
    window.updateFilterBadge();
};
function createFilterGiao() {
    const c = document.getElementById('filter-giao');
    if (!c) return;
    c.innerHTML = `<div id="giao-mode-wrap"><select id="giao-mode" class="m-giao-select" onchange="window.updateFilterBadge()">
            <option value="theo-viec">Tam Tài giao: tắt khi xem chung (mặc định)</option>
            <option value="tat">Tam Tài giao: tắt</option>
            <option value="vua">Tam Tài giao: vừa (Ngày giao Tọa và Tuổi, Tuổi giao Tọa, ≥2 trụ giao với Ngày)</option>
            <option value="chat">Tam Tài giao: chặt (cả 4 trụ giao Tọa và Tuổi, cùng phương thức)</option>
        </select></div>
        <div class="m-giao-note" id="giao-mode-note-viec" style="display:none;">Đã chọn Việc nên Tam Tài giao do Việc quyết định; độ chặt chỉnh ở ô "Mức chuẩn" (tab Thông Tin).</div>
        <div class="m-filter-item"><input type="checkbox" id="giao-khongPhamKy" onchange="window.updateFilterBadge()"><label for="giao-khongPhamKy">Loại giờ có cặp phạm kỵ (chi xung, không thân duyên cứu)</label></div>
        <div class="m-filter-item"><input type="checkbox" id="giao-tinhCaPhamKy" onchange="window.updateFilterBadge()"><label for="giao-tinhCaPhamKy">Bộ lọc 2A/2B tính cả quan hệ bị phạm kỵ (xem thô)</label></div>
        <div class="m-filter-item"><input type="checkbox" id="loai-thansat" onchange="window.updateFilterBadge()"><label for="loai-thansat">Loại ngày/giờ có Can, Chi NÊN TRÁNH theo bảng Tránh–Chọn (theo Tọa)</label></div>
        <div class="m-filter-item"><input type="checkbox" id="loai-satNamToa" onchange="window.updateFilterBadge()"><label for="loai-satNamToa">Loại giờ khi Tọa phạm Thái Tuế, Tuế Phá, Tam Sát hoặc Ngũ Hoàng của năm (động thổ, tu tạo)</label></div>
        <select id="hang-min" class="m-giao-select" onchange="window.updateFilterBadge()">
            <option value="tat">Hạng giờ: hiện tất cả (A, B, C)</option>
            <option value="AB">Hạng giờ: chỉ A và B</option>
            <option value="A">Hạng giờ: chỉ A</option>
            <option value="A-con">Hạng giờ: chỉ A có hạng con tứ trụ (lý tưởng, tốt, được)</option>
        </select>
        <select id="sap-xep" class="m-giao-select">
            <option value="lich">Sắp xếp ngày: theo lịch</option>
            <option value="tot-nhat">Sắp xếp ngày: ngày tốt nhất lên trước</option>
        </select>
        <div class="m-giao-note"><b>Giao</b>: có 4 cách là quái vận, ngũ hành, thân duyên và Thất Tinh Đả Kiếp.<br><b>Phạm kỵ</b>: hai quẻ có địa chi xung nhau mà không được thân duyên cứu (khác họ, hoặc cùng họ nhưng cả hai là Tử Tức cùng Âm hay cùng Dương, sách tr.110–111). Quan hệ quái vận, ngũ hành giữa hai quẻ này không được tính.<br><b>Cặp 3–7</b>: Hợp Thập ngũ hành vẫn tính cặp 3–7 nhưng gắn nhãn ⚠3–7 (sách không dùng 7–3 cho ngũ hành).<br><b>Hạng</b>: A khi cả Giờ, Tháng, Năm giao Ngày, không phạm kỵ, không cô âm dương và Tam Tài giao mức vừa (Việc không cần giao như Hội chợ thì bỏ điều kiện giao và điều kiện hành), <b>và ngũ hành phải hợp</b> (xem Hành và vận). B khi có ít nhất 2 trụ giao Ngày, gồm cả giờ chỉ hợp về vận. C là còn lại.<br><b>Hành và vận</b> xét riêng, đếm riêng ở từng giờ. Nền là các cặp Tuổi–Tọa, Tuổi–Ngày, Tọa–Ngày; trụ là Giờ, Tháng, Năm với Ngày. Hành đạt khi hợp ở mọi cặp nền và ít nhất 2 trụ. Vận cũng đạt như vậy thì giờ A ghi <b>Lý tưởng</b> và xếp trước (sách tr.77 mục 4). Hành hợp: cùng hành, hợp thập, Hà Đồ, hợp ngũ, hợp thập ngũ, hoặc sinh nhập, khắc nhập. Bắt buộc hành là từ kinh nghiệm và kiến thức riêng của Thầy.<br><b>Bộ lọc 2A, 2B</b>: 2A lọc theo hành, 2B lọc theo vận, chọn ở đâu thì chỉ xét ở đó.<br><b>Hạng con tứ trụ</b> (sách tr.77 mục 2, xét Huyền Không Ngũ Hành của Giờ, Ngày, Tháng, Năm chia 2 cặp): Lý tưởng = 1 Hợp thập + 1 Hà Đồ; Tốt = 2 Hợp thập cùng loại (như 9-1-9-1); Được = 2 Hà Đồ đúng bộ 16 với 38, 49 với 16, 38 với 27. Ở đây Hợp thập không tính cặp 3–7.<br><b>Thứ tự</b>: cùng hạng thì giờ Lý tưởng (hành và vận đều hợp) xếp trước, rồi tới hạng con cao. "Ngày tốt nhất" xếp theo số giờ A, rồi hạng con của các giờ A, rồi số giờ B, rồi điểm.<br><b>Lấy quẻ</b>: mỗi trụ một quẻ (Tọa theo độ số; Can Chi có 2 quẻ lấy quẻ Phụ Mẫu). Thân duyên xét theo họ đã phân bổ của chính nhật khóa.<br><b>Lưu niên</b>: khi cần Tam Tài giao, Tọa phải giao quẻ lưu niên (sách 8.3). Nếu Tuổi và Tọa không giao nhau (ví dụ Canh Thìn với Giáp Tuất), bật Tam Tài giao sẽ loại mọi giờ; chọn "tắt" để xem tiếp.</div>`;
    // Ô đối lập loại trừ nhau
    [['hkdq-phaiCoThatTinh', 'hkdq-khongThatTinh'], ['hkdq-phaiCoHuynhDe', 'hkdq-khongHuynhDe']].forEach(([a, b]) => {
        const ea = document.getElementById(a), eb = document.getElementById(b);
        if (ea && eb) { ea.addEventListener('change', () => { if (ea.checked) eb.checked = false; window.updateFilterBadge(); }); eb.addEventListener('change', () => { if (eb.checked) ea.checked = false; window.updateFilterBadge(); }); }
    });
}
function renderCachCucHtml(giaoInfo, dg, preset, hang, coAD) {
    const parts = [];
    parts.push(`<span class="tc-hang tc-hang--${hang}">Hạng ${hang}</span>`);
    // [v3.8] Hành và vận xét riêng: hành đạt mới lên A, vận đạt thêm là lý tưởng.
    const xetHanh = _xetHanh(giaoInfo), hv = giaoInfo.hanhVan;
    if (xetHanh && hang === 'A' && hv.hanhDat && hv.vanDat) parts.push(`<span class="tc-hangcon tc-hangcon--3" title="Sách tr.77 mục 4: ngũ hành và quái vận đều hợp là lý tưởng">Lý tưởng: hành và vận đều hợp</span>`);
    // [v3.6.2] Hạng con theo kinh nghiệm sách (tr.77)
    const hc = giaoInfo && giaoInfo.cachCuc ? giaoInfo.cachCuc.hangCon : 0;
    if (hc) parts.push(`<span class="tc-hangcon tc-hangcon--${hc}" title="Kinh nghiệm sách tr.77, xét ngũ hành 4 trụ Giờ–Ngày–Tháng–Năm">${xetHanh ? 'Tứ trụ ' + HANG_CON_TEN[hc].toLowerCase() : HANG_CON_TEN[hc]}: ${HANG_CON_MO_TA[hc]}</span>`);
    if (hang !== 'A' && (!preset || preset.giao)) { const ly = lyDoChuaHangA(giaoInfo, coAD); if (ly.length) parts.push(`<span class="tc-b37" title="Điều kiện hạng A: cả 3 trụ Giờ, Tháng, Năm giao Ngày; không phạm kỵ; không cô âm dương; Tam Tài giao mức vừa${xetHanh ? '; hành hợp đủ các cặp Tuổi, Tọa, Ngày và ít nhất 2 trụ với Ngày' : ''}">Chưa lên A: ${ly.join('; ')}</span>`); }
    if (xetHanh) parts.push(`<span title="Nền: các cặp Tuổi, Tọa, Ngày với nhau. Trụ: Giờ, Tháng, Năm với Ngày. Hành và vận đếm riêng.">Hành: nền ${hv.soNen - hv.nenThieuHanh.length}/${hv.soNen}, trụ ${hv.truHanh}/3 · Vận: nền ${hv.soNen - hv.nenThieuVan.length}/${hv.soNen}, trụ ${hv.truVan}/3</span>`);
    if (dg.nhan.length) parts.push(`<span class="tc-cc-nhan">${dg.nhan.join(' · ')}</span>`);
    // [v3.6.4] Nhãn tham khảo: Phụ mẫu tam ban quái (ngoài sách) và Thoái thần (sách tr.112–113)
    const ccx = giaoInfo && giaoInfo.cachCuc ? giaoInfo.cachCuc : {};
    if (ccx.tamBan) parts.push(`<span class="tc-cc-nhan" title="Phụ mẫu tam ban quái: quái vận 4 trụ Giờ, Ngày, Tháng, Năm cùng nhóm ${ccx.tamBan}. Luật này không có trong sách Trạch Nhật Cao Cấp, chỉ để tham khảo, không tính vào hạng.">Tam ban quái ${ccx.tamBan} (tham khảo)</span>`);
    // [v3.6.5] Thầy chốt: chỉ hiện nhãn thoái thần khi nhật khóa chưa hợp cách (lúc sách luận hung).
    if (ccx.thoaiThan && ccx.thoaiThan.hung) {
        const t = ccx.thoaiThan, ds = [];
        if (t.sinhXuat.length) ds.push('Ngày sinh xuất ' + t.sinhXuat.join(', '));
        if (t.khacXuat.length) ds.push('Ngày khắc xuất ' + t.khacXuat.join(', '));
        parts.push(`<span class="tc-b37" title="Sách tr.112–113: nhật khóa không hợp cách mà Ngày sinh xuất hoặc khắc xuất thì là thoái thần, luận hung. Khóa đã hợp cách thì không hiện nhãn này.">⚠ Thoái thần: ${ds.join('; ')} (khóa chưa hợp cách)</span>`);
    }
    const tt = giaoInfo.tamTaiGiao.chat ? 'chặt ✓' : (giaoInfo.tamTaiGiao.vua ? 'vừa ✓' : 'chưa đạt');
    parts.push(`Tam Tài giao: ${tt}`);
    parts.push(`Tổ nhật khóa ${giaoInfo.toNhatKhoa}/3`);
    if (giaoInfo.phamKy.length) {
        const t = giaoInfo.phamKy.map(p => `${p.tru1}–${p.tru2}: ${p.queA} × ${p.queB}${p.cungHoCungAmDuong ? ' (cùng họ nhưng 2 Tử Tức cùng Âm/Dương)' : ''}`).join(' | ');
        parts.push(`<span class="tc-pk" title="Phạm kỵ: ${t}">⚠ phạm kỵ ×${giaoInfo.phamKy.length}</span>`);
    }
    if (giaoInfo.cucAm && giaoInfo.cucAm.length) parts.push(`<span class="tc-b37" title="Điên đảo Ai tinh 6-8: cực âm, không tốt (${giaoInfo.cucAm.join(', ')})">⚠ Cực âm 6-8</span>`);
    if (giaoInfo.canhBao37.length) parts.push(`<span class="tc-b37" title="Hợp Thập ngũ hành chỉ do cặp 3–7 tạo ra (sách không dùng 7–3 cho ngũ hành): ${giaoInfo.canhBao37.join(', ')}">⚠ 3–7</span>`);
    return parts.join('<br>');
}

function updateFilterUIWithData() { buildMonthGrid(); createFilterCanChi(); createFilterTietKhi(); }

function createFilterCanChi() {
    const canContainer = document.getElementById('filter-can'), chiContainer = document.getElementById('filter-chi');
    const chonCans = MOBILE_STATE.chonCanNgayGioArr || [], chonChis = MOBILE_STATE.chonChiNgayGioArr || [], tranhCans = MOBILE_STATE.tranhCanNgayGioArr || [], tranhChis = MOBILE_STATE.tranhChiNgayGioArr || [];

    if (canContainer) {
        canContainer.innerHTML = THIEN_CAN.map(c => {
            let star = '';
            if (chonCans.includes(c)) star = '<span class="m-chip-star" title="Nên chọn">🥇</span>';
            else if (!tranhCans.includes(c)) star = '<span class="m-chip-star" title="Bình thường">🥈</span>';
            return `<span class="m-chip" data-can="${c}" onclick="window.toggleChip(this)">${star}${c}</span>`;
        }).join('');
    }
    if (chiContainer) {
        chiContainer.innerHTML = DIA_CHI.map(c => {
            let star = '';
            if (chonChis.includes(c)) star = '<span class="m-chip-star" title="Nên chọn">🥇</span>';
            else if (!tranhChis.includes(c)) star = '<span class="m-chip-star" title="Bình thường">🥈</span>';
            return `<span class="m-chip" data-chi="${c}" onclick="window.toggleChip(this)">${star}${c}</span>`;
        }).join('');
    }
}

window.toggleAllCanChi = function toggleAllCanChi() {
    const chips = document.querySelectorAll('#filter-can .m-chip, #filter-chi .m-chip');
    if (chips.length === 0) return;
    const allActive = Array.from(chips).every(c => c.classList.contains('active'));
    chips.forEach(c => { if (allActive) c.classList.remove('active'); else c.classList.add('active'); });
    updateCanChiAllBtn(); window.updateFilterBadge();
};

function updateCanChiAllBtn() {
    const btn = document.getElementById('btn-canchi-all');
    if (!btn) return;
    const chips = document.querySelectorAll('#filter-can .m-chip, #filter-chi .m-chip');
    const allActive = chips.length > 0 && Array.from(chips).every(c => c.classList.contains('active'));
    btn.textContent = allActive ? '❎ Bỏ chọn tất cả' : '✅ Chọn tất cả';
    const activeCount = document.querySelectorAll('#filter-can .m-chip.active, #filter-chi .m-chip.active').length;
    const textEl = document.getElementById('canchi-dropdown-text');
    if (textEl) textEl.textContent = activeCount > 0 ? `Đã chọn ${activeCount} Can/Chi` : 'Lọc Can & Chi';
}

function createFilterTietKhi() {
    const container = document.getElementById('filter-tietkhi');
    const relevantSet = new Set();
    if (MOBILE_STATE.inputData) {
        const data = MOBILE_STATE.inputData.coToa ? THAI_DUONG_AM_DATA[MOBILE_STATE.inputData.toaInfo.son] : null;
        if (data) {
            [data.tdDaoToa, data.tdDaoHuong, data.taDaoToa, data.taDaoHuong].forEach(tk => { if (tk && TIET_KHI.includes(tk)) relevantSet.add(tk); });
            if (data.tdDaoTamHop) data.tdDaoTamHop.split('\n').forEach(line => { const tk = line.split(' đáo ')[0]; if (tk && TIET_KHI.includes(tk)) relevantSet.add(tk); });
        }
    }
    if (container) {
        container.innerHTML = TIET_KHI.map(tk => {
            const star = relevantSet.has(tk) ? '<span class="m-chip-star" title="Thái Dương/Thái Âm đáo tọa">🥇</span>' : '';
            return `<span class="m-chip" data-tietkhi="${tk}" onclick="window.toggleChip(this)">${star}${tk}</span>`;
        }).join('');
    }
    updateTietKhiAllBtn();
}

window.toggleAllTietKhi = function toggleAllTietKhi() {
    const chips = document.querySelectorAll('#filter-tietkhi .m-chip');
    const allActive = chips.length > 0 && Array.from(chips).every(c => c.classList.contains('active'));
    chips.forEach(c => { if (allActive) c.classList.remove('active'); else c.classList.add('active'); });
    updateTietKhiAllBtn(); window.updateFilterBadge();
};

function updateTietKhiAllBtn() {
    const btn = document.getElementById('btn-tietkhi-all');
    if (!btn) return;
    const chips = document.querySelectorAll('#filter-tietkhi .m-chip');
    const all = chips.length > 0 && Array.from(chips).every(c => c.classList.contains('active'));
    btn.textContent = all ? '❎ Bỏ chọn tất cả' : '✅ Chọn tất cả';
    const activeCount = document.querySelectorAll('#filter-tietkhi .m-chip.active').length;
    const textEl = document.getElementById('tietkhi-dropdown-text');
    if (textEl) textEl.textContent = activeCount > 0 ? `Đã chọn ${activeCount} Tiết khí` : 'Lọc Tiết Khí';
}

function createFilterHanhVanPairs() {
    const hanhContainer = document.getElementById('filter-hanh-pairs'), vanContainer = document.getElementById('filter-van-pairs');
    const orderedPairs = [ { key: 'tuoi-toa', label: '🥈 Tuổi ↔ Tọa' }, { key: 'tuoi-ngay', label: '🥇 Tuổi ↔ Ngày' }, { key: 'toa-ngay', label: '🥇 Tọa ↔ Ngày' }, { key: 'gio-ngay', label: '🥇 Giờ ↔ Ngày' }, { key: 'ngay-thang', label: '🥇 Ngày ↔ Tháng (Tiết khí)' }, { key: 'ngay-nam', label: '🥈 Ngày ↔ Năm' }, { key: 'thang-nam', label: '🥇 Tháng ↔ Năm (Tiết khí)' } ];
    const hanhRelations = ['Cùng Quái', 'Hợp Ngũ', 'Hợp Thập', 'Hợp Thập Ngũ', 'Hà Đồ', 'Sinh Nhập', 'Khắc Nhập'];
    const vanRelations = ['Cùng Quái', 'Hợp Ngũ', 'Hợp Thập', 'Hợp Thập Ngũ', 'Hà Đồ', 'Điên Đảo Ai Tinh'];
    function buildPairHTML(prefix, relations) {
        return orderedPairs.map(p => {
            const bodyId = `dropdown-${prefix}-${p.key}-body`, chevId = `dropdown-${prefix}-${p.key}-chev`;
            return `<div class="m-dropdown"><div class="m-dropdown-header" onclick="window.toggleGenericDropdown('${bodyId}', '${chevId}')"><span>${p.label}</span><span class="m-chevron" id="${chevId}">▼</span></div><div class="m-dropdown-body" id="${bodyId}" style="display:none;"><button type="button" class="m-select-all-btn" onclick="window.toggleSelectAllDropdown('${bodyId}', this)">✅ Chọn tất cả</button><div class="m-pair-chips">${relations.map(r => `<span class="m-pair-chip" data-pair="${prefix}-${p.key}" data-rel="${r}" onclick="window.togglePairChip(this); updateSelectAllBtn('${bodyId}', this.parentNode.previousElementSibling)">${r}</span>`).join('')}</div></div></div>`;
        }).join('');
    }
    const ghiChu2 = '<p class="m-giao-note">Không tính quan hệ giữa hai trụ phạm kỵ (chi xung, không thân duyên cứu). Muốn xem thô, bật ở mục 3E.</p>';
    // [v3.6.4] Ghi chú chiều Sinh/Khắc Nhập (Thầy chốt theo sách tr.60–61)
    const ghiChuNhap = '<p class="m-giao-note">Sinh Nhập, Khắc Nhập có chiều: trụ nhận là Tuổi, rồi Tọa, rồi Ngày (Giờ, Tháng, Năm sinh hoặc khắc nhập Ngày). Theo sách tr.60–61, Ngày khắc nhập Tọa, hay Ngày, Tọa khắc nhập Tuổi vẫn là tốt.</p>';
    if (hanhContainer) hanhContainer.innerHTML = ghiChu2 + ghiChuNhap + buildPairHTML('hanh', hanhRelations);
    if (vanContainer) vanContainer.innerHTML = ghiChu2 + buildPairHTML('van', vanRelations);
}

function createFilterHanhVanPillar() {
    const container = document.getElementById('filter-hanhvan-pillar');
    if (!container) return;
    const pillars = [ { id: 'tuoi', label: 'Trụ Tuổi' }, { id: 'toa', label: 'Trụ Tọa' }, { id: 'gio', label: 'Trụ Giờ' }, { id: 'ngay', label: 'Trụ Ngày' }, { id: 'thang', label: 'Trụ Tháng (Tiết khí)' }, { id: 'nam', label: 'Trụ Năm' } ];
    container.innerHTML = pillars.map(p => {
        const bodyId = `dropdown-pillar-${p.id}-body`, chevId = `dropdown-pillar-${p.id}-chev`;
        return `<div class="m-dropdown"><div class="m-dropdown-header" onclick="window.toggleGenericDropdown('${bodyId}', '${chevId}')"><span>${p.label}</span><span class="m-chevron" id="${chevId}">▼</span></div><div class="m-dropdown-body" id="${bodyId}" style="display:none;"><button type="button" class="m-select-all-btn" onclick="window.toggleSelectAllDropdown('${bodyId}', this)">✅ Chọn tất cả</button><div style="display:flex;gap:8px;flex-wrap:wrap;"><span style="font-size:0.7rem;color:var(--text-muted);width:100%;">Hành:</span>${[1,2,3,4,5,6,7,8,9].map(i => `<span class="m-pair-chip" data-hanh-pillar="${p.id}" data-hanh-val="${i}" onclick="window.togglePairChip(this); updateSelectAllBtn('${bodyId}', this.parentNode.previousElementSibling.previousElementSibling)">${i}</span>`).join('')}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;"><span style="font-size:0.7rem;color:var(--text-muted);width:100%;">Vận:</span>${[1,2,3,4,5,6,7,8,9].map(i => `<span class="m-pair-chip" data-van-pillar="${p.id}" data-van-val="${i}" onclick="window.togglePairChip(this); updateSelectAllBtn('${bodyId}', this.parentNode.previousElementSibling.previousElementSibling.previousElementSibling)">${i}</span>`).join('')}</div></div></div>`;
    }).join('');
}

function createFilterChiPairs() {
    const chiContainer = document.getElementById('filter-chi-pairs');
    if (!chiContainer) return;
    const orderedPairs = [ { key: 'tuoi-toa', label: '🥈 Tuổi ↔ Tọa' }, { key: 'tuoi-ngay', label: '🥇 Tuổi ↔ Ngày' }, { key: 'toa-ngay', label: '🥇 Tọa ↔ Ngày' }, { key: 'gio-ngay', label: '🥇 Giờ ↔ Ngày' }, { key: 'ngay-thang', label: '🥇 Ngày ↔ Tháng (Tiết khí)' }, { key: 'ngay-nam', label: '🥈 Ngày ↔ Năm' }, { key: 'thang-nam', label: '🥇 Tháng ↔ Năm (Tiết khí)' } ];
    chiContainer.innerHTML = orderedPairs.map(p => {
        const bodyId = `dropdown-chi-${p.key}-body`, chevId = `dropdown-chi-${p.key}-chev`;
        return `<div class="m-dropdown"><div class="m-dropdown-header" onclick="window.toggleGenericDropdown('${bodyId}', '${chevId}')"><span>${p.label}</span><span class="m-chevron" id="${chevId}">▼</span></div><div class="m-dropdown-body" id="${bodyId}" style="display:none;"><button type="button" class="m-select-all-btn" onclick="window.toggleSelectAllDropdown('${bodyId}', this)">✅ Chọn tất cả</button><div class="m-pair-chips">${['Không Xung', 'Tam Hợp', 'Nhị Hợp'].map(r => `<span class="m-pair-chip" data-pair="chi-${p.key}" data-rel="${r}" onclick="window.togglePairChip(this); updateSelectAllBtn('${bodyId}', this.parentNode.previousElementSibling)">${r}</span>`).join('')}</div></div></div>`;
    }).join('');
}

function createFilterVaiTro() {
    const container = document.getElementById('filter-vaitro');
    if (container) container.innerHTML = [ { id: 'hkdq-phaiCoPhuMau', label: 'Phải có Phụ Mẫu (≥1 trụ)' }, { id: 'hkdq-phaiCoTuTuc', label: 'Phải có Tử Tức (≥1 trụ)' }, { id: 'hkdq-khongKXD', label: 'Không trụ nào KXĐ / Hỗn tạp (tạp khí)' }, { id: 'hkdq-canBangAmDuong', label: 'Cân bằng Âm Dương (không Cô Âm/Dương)' }, { id: 'hkdq-canBangTamTai', label: 'Tam Tài (Tuổi-Tọa-Ngày) cân bằng' } ].map(item => `<div class="m-filter-item"><input type="checkbox" id="${item.id}" onchange="window.updateFilterBadge()"><label for="${item.id}">${item.label}</label></div>`).join('');
}

function createFilterGiaDinh() {
    const container = document.getElementById('filter-giadinh');
    if (!container) return;
    const families = [ { name: 'Càn - Khôn', roles: ['Cha', 'Mẹ', 'Nam tử', 'Nữ tử'] }, { name: 'Khảm - Ly', roles: ['Cha', 'Mẹ', 'Nam tử', 'Nữ tử'] }, { name: 'Chấn - Tốn', roles: ['Cha', 'Mẹ', 'Nam tử', 'Nữ tử'] }, { name: 'Cấn - Đoài', roles: ['Cha', 'Mẹ', 'Nam tử', 'Nữ tử'] }, { name: 'Bĩ - Thái', roles: ['Cha', 'Mẹ', 'Nam tử', 'Nữ tử'] }, { name: 'Ký Tế - Vị Tế', roles: ['Cha', 'Mẹ', 'Nam tử', 'Nữ tử'] }, { name: 'Hằng - Ích', roles: ['Cha', 'Mẹ', 'Nam tử', 'Nữ tử'] }, { name: 'Tổn - Hàm', roles: ['Cha', 'Mẹ', 'Nam tử', 'Nữ tử'] } ];
    container.innerHTML = families.map(f => `<div class="m-giadinh-row"><span class="m-giadinh-name">${f.name}</span><div class="m-giadinh-chips">${f.roles.map(r => `<span class="m-pair-chip" data-giadinh="${f.name}" data-role="${r}" onclick="window.togglePairChip(this)">${r}</span>`).join('')}</div></div>`).join('');
}

function createFilterThatTinh() {
    const container = document.getElementById('filter-thattinh');
    if (container) container.innerHTML = `<div class="m-filter-item"><input type="checkbox" id="hkdq-phaiCoThatTinh" onchange="window.updateFilterBadge()"><label for="hkdq-phaiCoThatTinh">Phải có Thất Tinh Đả Kiếp (≥1 cặp)</label></div><div class="m-filter-item"><input type="checkbox" id="hkdq-khongThatTinh" onchange="window.updateFilterBadge()"><label for="hkdq-khongThatTinh">Không có Thất Tinh Đả Kiếp</label></div>`;
}

function createFilterHuynhDe() {
    const container = document.getElementById('filter-huynhde');
    if (container) container.innerHTML = `<div class="m-filter-item"><input type="checkbox" id="hkdq-phaiCoHuynhDe" onchange="window.updateFilterBadge()"><label for="hkdq-phaiCoHuynhDe">Phải có Huynh Đệ (≥2 Tử Tức cùng gia đình)</label></div><div class="m-filter-item"><input type="checkbox" id="hkdq-khongHuynhDe" onchange="window.updateFilterBadge()"><label for="hkdq-khongHuynhDe">Không có Huynh Đệ</label></div>`;
}

// ==================== CHIP TOGGLE ====================
window.toggleChip = function toggleChip(chip) { chip.classList.toggle('active'); window.updateFilterBadge(); updateTietKhiAllBtn(); updateCanChiAllBtn(); };
window.togglePairChip = function togglePairChip(chip) { chip.classList.toggle('active'); window.updateFilterBadge(); };

// ==================== GET FILTER STATE ====================
function getFilterState() {
    const state = { tietKhi: [], can: [], chi: [], hanhPairs: {}, vanPairs: {}, chiPairs: {}, hanhPillar: {}, vanPillar: {}, hkdq: {}, giadinh: {} };
    document.querySelectorAll('#filter-tietkhi .m-chip.active').forEach(chip => state.tietKhi.push(chip.dataset.tietkhi));
    document.querySelectorAll('#filter-can .m-chip.active').forEach(chip => state.can.push(chip.dataset.can));
    document.querySelectorAll('#filter-chi .m-chip.active').forEach(chip => state.chi.push(chip.dataset.chi));

    ['hanh-pairs', 'van-pairs', 'chi-pairs'].forEach(group => {
        document.querySelectorAll(`#filter-${group} .m-pair-chip.active`).forEach(chip => {
            const prefix = group.split('-')[0] + '-';
            const pair = chip.dataset.pair.replace(prefix, '');
            if (!state[`${group.split('-')[0]}Pairs`][pair]) state[`${group.split('-')[0]}Pairs`][pair] = [];
            state[`${group.split('-')[0]}Pairs`][pair].push(chip.dataset.rel);
        });
    });
    
    document.querySelectorAll('.m-pair-chip.active[data-hanh-pillar]').forEach(chip => { const p = chip.dataset.hanhPillar; if (!state.hanhPillar[p]) state.hanhPillar[p] = []; state.hanhPillar[p].push(parseInt(chip.dataset.hanhVal)); });
    document.querySelectorAll('.m-pair-chip.active[data-van-pillar]').forEach(chip => { const p = chip.dataset.vanPillar; if (!state.vanPillar[p]) state.vanPillar[p] = []; state.vanPillar[p].push(parseInt(chip.dataset.vanVal)); });

    ['hkdq-phaiCoPhuMau', 'hkdq-phaiCoTuTuc', 'hkdq-khongKXD', 'hkdq-canBangAmDuong', 'hkdq-canBangTamTai', 'hkdq-phaiCoThatTinh', 'hkdq-khongThatTinh', 'hkdq-phaiCoHuynhDe', 'hkdq-khongHuynhDe'].forEach(id => { const el = document.getElementById(id); if (el) state.hkdq[id.replace('hkdq-', '')] = el.checked; });
    document.querySelectorAll('.m-pair-chip.active[data-giadinh]').forEach(chip => { const gd = chip.dataset.giadinh; if (!state.giadinh[gd]) state.giadinh[gd] = []; state.giadinh[gd].push(chip.dataset.role); });
    
    const gm = document.getElementById('giao-mode'), gp = document.getElementById('giao-khongPhamKy'), ev = document.getElementById('m-event');
    const gt = document.getElementById('giao-tinhCaPhamKy'), hm = document.getElementById('hang-min'), sx = document.getElementById('sap-xep'), ts = document.getElementById('loai-thansat');
    state.giao = { mode: (gm && gm.value) || 'theo-viec', khongPhamKy: !!(gp && gp.checked), tinhCaPhamKy: !!(gt && gt.checked) };
    const mc = document.getElementById('muc-chuan');
    state.mucChuan = (mc && mc.value) || 'chuan';
    state.hangMin = (hm && hm.value) || 'tat';
    state.sapXep = (sx && sx.value) || 'lich';
    state.loaiThanSat = !!(ts && ts.checked);
    const sn = document.getElementById('loai-satNamToa');
    state.loaiSatNamToa = !!(sn && sn.checked);
    state.viec = (ev && ev.value) || '';
    return state;
}

function countActiveFilters(state) {
    let count = state.tietKhi.length + state.can.length + state.chi.length;
    if (state.hanhPairs) count += Object.keys(state.hanhPairs).length;
    if (state.vanPairs) count += Object.keys(state.vanPairs).length;
    if (state.chiPairs) count += Object.keys(state.chiPairs).length;
    if (state.hanhPillar) count += Object.keys(state.hanhPillar).length;
    if (state.vanPillar) count += Object.keys(state.vanPillar).length;
    if (state.hkdq) count += Object.values(state.hkdq).filter(Boolean).length;
    if (state.giadinh) count += Object.keys(state.giadinh).length;
    if (state.giao) count += (!state.viec && (state.giao.mode === 'vua' || state.giao.mode === 'chat') ? 1 : 0) + (state.giao.khongPhamKy ? 1 : 0);
    if (state.hangMin && state.hangMin !== 'tat') count += 1;
    if (state.loaiThanSat) count += 1;
    if (state.loaiSatNamToa) count += 1;
    if (state.viec) count += 1;
    return count;
}

function updateLayerBadge(id, count) {
    const badge = document.getElementById(id);
    if (!badge) return;
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-flex' : 'none';
}

// [MỚI] Bật/tắt chấm trạng thái cho từng mục con trong tab Bộ Lọc — sáng (xanh) khi mục đó
// đang có tiêu chí lọc được áp dụng, tắt khi không có gì được chọn ở mục đó.
function setDot(id, on) {
    const dot = document.getElementById(id);
    if (dot) dot.classList.toggle('on', !!on);
}
function updateFilterDots(state) {
    const monthsSelected = (MOBILE_STATE.selectedMonths || []).length;
    setDot('dot-1a', monthsSelected > 0 && monthsSelected < 12);
    setDot('dot-1b', state.can.length > 0 || state.chi.length > 0);
    setDot('dot-1c', state.tietKhi.length > 0);
    setDot('dot-2a', Object.keys(state.hanhPairs || {}).length > 0);
    setDot('dot-2b', Object.keys(state.vanPairs || {}).length > 0);
    setDot('dot-2c', Object.keys(state.hanhPillar || {}).length > 0 || Object.keys(state.vanPillar || {}).length > 0);
    setDot('dot-2d', Object.keys(state.chiPairs || {}).length > 0);
    const h = state.hkdq || {};
    setDot('dot-3a', h.phaiCoPhuMau || h.phaiCoTuTuc || h.duPhuMauTuTuc || h.khongKXD || h.canBangAmDuong || h.canBangTamTai);
    setDot('dot-3b', Object.keys(state.giadinh || {}).length > 0);
    setDot('dot-3c', h.phaiCoThatTinh || h.khongThatTinh);
    setDot('dot-3e', h.phaiCoHuynhDe || h.khongHuynhDe);
    setDot('dot-3f', !!state.viec || (state.giao && (state.giao.mode === 'vua' || state.giao.mode === 'chat' || state.giao.khongPhamKy)) || (state.hangMin && state.hangMin !== 'tat') || !!state.loaiThanSat || !!state.loaiSatNamToa);
}

window.updateFilterBadge = function updateFilterBadge() {
    const state = getFilterState();
    const total = countActiveFilters(state);
    const badgeTotal = document.getElementById('filter-badge-total');
    if (badgeTotal) { badgeTotal.textContent = total; badgeTotal.style.display = total > 0 ? 'inline-flex' : 'none'; }
    updateLayerBadge('badge-layer1', state.tietKhi.length + state.can.length + state.chi.length);
    let l2 = 0;
    if (state.hanhPairs) l2 += Object.keys(state.hanhPairs).length;
    if (state.vanPairs) l2 += Object.keys(state.vanPairs).length;
    if (state.chiPairs) l2 += Object.keys(state.chiPairs).length;
    if (state.hanhPillar) l2 += Object.keys(state.hanhPillar).length;
    if (state.vanPillar) l2 += Object.keys(state.vanPillar).length;
    updateLayerBadge('badge-layer2', l2);
    let l3 = 0;
    if (state.hkdq) l3 += Object.values(state.hkdq).filter(Boolean).length;
    if (state.giadinh) l3 += Object.keys(state.giadinh).length;
    if (state.giao) l3 += (!state.viec && (state.giao.mode === 'vua' || state.giao.mode === 'chat') ? 1 : 0) + (state.giao.khongPhamKy ? 1 : 0);
    if (state.hangMin && state.hangMin !== 'tat') l3 += 1;
    if (state.loaiThanSat) l3 += 1;
    if (state.loaiSatNamToa) l3 += 1;
    if (state.viec) l3 += 1;
    updateLayerBadge('badge-layer3', l3);
    updateFilterDots(state);
};

// ==================== GENERATE ALL DATES ====================
// [v3.7] Danh sách ngày của một năm âm lịch (chỉ lấy ngày thuộc ĐÚNG năm âm lịch đó), không đụng tới trạng thái chung.
function taoDanhSachNgay(viewYear, months) {
    const startJDN = getLunarNewYearJDN(viewYear) - 15;
    const endJDN = getLunarNewYearJDN(viewYear + 1) - 1 + 15;
    const selected = new Set(months || []);
    const dates = [];
    for (let jdn = startJDN; jdn <= endJDN; jdn++) {
        const info = getDateInfo(jdn);
        // [SỬA] Chỉ lấy ngày thuộc ĐÚNG năm âm lịch đang xem. Bản cũ lấy cả ±15 ngày ngoài biên nên
        // chọn "tháng 12" sẽ lẫn cả tháng 12 của năm trước, chọn "tháng 1" lẫn cả tháng 1 năm sau.
        if (info.lunarYear === viewYear && selected.has(info.lunarMonth)) dates.push(info);
    }
    return dates;
}
async function generateAllDates() {
    const d = MOBILE_STATE.inputData;
    if (!d) return;
    MOBILE_STATE.allDates = taoDanhSachNgay(d.viewYear, MOBILE_STATE.selectedMonths || []);
}

// ==============================================
// HKĐQ HELPERS
// ==============================================
function layDanhSachQueMobile(canChi) { return (!canChi || canChi === 'N/A') ? [] : (typeof huyenKhongQueMap !== 'undefined' && huyenKhongQueMap[canChi]) || []; }
function hasHkdqFilters(state) {
    if (!state || (!state.hkdq && !state.giadinh)) return false;
    if (state.hkdq && Object.values(state.hkdq).some(Boolean)) return true;
    if (state.giadinh && Object.keys(state.giadinh).length > 0) return true;
    return false;
}

// ==============================================
// [MỚI] HỆ THỐNG A (DUY NHẤT) — Gán Gia Đình/Vai Trò
// ==============================================
// Trước đây bảng chi tiết dùng ttList[0] (dòng đầu tiên trong dữ liệu gốc, không có căn cứ
// gì) trong khi Tầng 3 (Bộ Lọc) lại dùng đúng logic Thầy Tiến (quanXetQueTheoNguCanh) — 2 nơi
// có thể ra kết quả khác nhau cho cùng 1 quẻ "lưỡng họ". Nay hợp nhất: TOÀN BỘ nơi hiển thị chỉ
// dùng đúng 1 hệ logic này (Phụ Mẫu ưu tiên tuyệt đối; Tử Tức chỉ nhận họ khi có bằng chứng
// huyết thống DUY NHẤT từ các trụ còn lại; ngược lại → KXĐ).
//
// Vì bảng hiển thị 5 trụ nền (Tuổi/Tọa/Ngày/Tháng/Năm) dùng CHUNG 1 cột cho mọi khung Giờ trong
// ngày (không lặp lại theo từng giờ), 5 trụ nền được giải với nhau TRƯỚC (không cần Giờ). Riêng
// Trụ Giờ — vì mỗi khung giờ có 1 cột riêng — được giải RIÊNG cho từng giờ, dùng chính 5 trụ nền
// đã giải làm bằng chứng huyết thống. Tầng 3 (Bộ Lọc) vẫn tiếp tục dùng bản phân tích đủ 6 trụ/giờ
// như cũ (phanTichNhatKhoaDayDu) — cùng thuật toán gốc, chỉ khác phạm vi bằng chứng của Giờ.
// tuoiCanChi (không bắt buộc, [v3.6]): Can Chi của Mệnh chủ khác (Tuổi xem 2). Không truyền = Tuổi xem chính.
function resolveTruNen(d, dayInfo, tuoiCanChi) {
    const canChiMap = { 'Trụ Tuổi': tuoiCanChi || d.birthInfo.canChi };
    if (d.coToa !== false && d.toaInfo) canChiMap['Trụ Tọa'] = d.toaInfo.canChi;   // [v3.6] Tọa không bắt buộc
    canChiMap['Trụ Ngày'] = dayInfo.dayCanChi; canChiMap['Trụ Tháng'] = dayInfo.thangCanChiTK; canChiMap['Trụ Năm'] = dayInfo.namCanChiTK;
    // [v3.6] Tọa dùng đúng quẻ theo độ số
    const queCoDinh = (d.toaInfo && d.toaInfo.que) ? { 'Trụ Tọa': d.toaInfo.que } : {};
    const tatCaQueTheoTru = {};
    Object.entries(canChiMap).forEach(([tenTru, cc]) => { tatCaQueTheoTru[tenTru] = queCoDinh[tenTru] ? [queCoDinh[tenTru]] : layDanhSachQueMobile(cc); });
    // [v3] 5 trụ nền chỉ là bước xem trước cho cột chung của ngày. Kết quả chính thức (lọc + cột Giờ) dùng giải 6 trụ.
    const sol = giaiSauTruToiUu(canChiMap, queCoDinh);
    return { canChiMap, queCoDinh, queChinh: sol.queChinh, tatCaQueTheoTru, ketQua: sol.ketQua, sol };
}
// [v3] Giải 6 trụ (5 trụ nền + Giờ) CÙNG LÚC: phân bổ họ tối ưu để các quẻ đều có gia đình, âm dương, phụ mẫu/tử tức.
function resolveTruGio(hourCanChiText, truNen) {
    const canChiMap6 = { ...truNen.canChiMap, 'Trụ Giờ': hourCanChiText };
    const sol6 = giaiSauTruToiUu(canChiMap6, truNen.queCoDinh);
    const ketQua = sol6.ketQua['Trụ Giờ'];
    // Trụ nền nào đổi họ so với cột chung (do có thêm Giờ làm bằng chứng/phân bổ lại)
    const doiHo = [];
    Object.keys(truNen.canChiMap).forEach(t => {
        const a = truNen.ketQua[t], b = sol6.ketQua[t];
        const fa = a && a.thongTinDuocChon ? a.thongTinDuocChon.giaDinh : (a ? a.trangThai : '');
        const fb = b && b.thongTinDuocChon ? b.thongTinDuocChon.giaDinh : (b ? b.trangThai : '');
        if (fa !== fb) doiHo.push({ tru: t, tu: fa, den: fb });
    });
    return { que: sol6.queChinh['Trụ Giờ'] || '', ketQua, sol6, doiHo };
}

// ==============================================
// [MỚI] GHI CHÚ THẤT TINH ĐẢ KIẾP & XUNG CHI GIỮA CÁC CẶP TRỤ
// ==============================================
const TEN_TRU_NGAN = { 'Trụ Tuổi': 'Tuổi', 'Trụ Tọa': 'Tọa', 'Trụ Ngày': 'Ngày', 'Trụ Tháng': 'Tháng', 'Trụ Năm': 'Năm', 'Trụ Giờ': 'Giờ' };
// Ghi chú giữa 5 trụ nền với nhau — tính 1 lần/ngày, dùng chung cho mọi cột Giờ.
function computeCanhBaoTruNen(truNen) {
    const tenTrus = Object.keys(truNen.queChinh);
    const tt = {}, xung = {};
    tenTrus.forEach(t => { tt[t] = []; xung[t] = []; });
    for (let i = 0; i < tenTrus.length; i++) {
        for (let j = i + 1; j < tenTrus.length; j++) {
            const t1 = tenTrus[i], t2 = tenTrus[j];
            const q1 = truNen.queChinh[t1], q2 = truNen.queChinh[t2];
            if (q1 && q2 && HKDQ_MAP_THAT_TINH[q1] && HKDQ_MAP_THAT_TINH[q1].includes(q2)) { tt[t1].push(t2); tt[t2].push(t1); }
            const c1 = (truNen.canChiMap[t1] || '').split(' ')[1], c2 = (truNen.canChiMap[t2] || '').split(' ')[1];
            if (c1 && c2 && LUC_XUNG_MAP[c1] === c2) { xung[t1].push(t2); xung[t2].push(t1); }
        }
    }
    return { tt, xung };
}
// Ghi chú riêng của 1 khung Giờ với từng trụ nền.
function computeCanhBaoGio(gioQue, gioChi, truNen) {
    const tt = [], xung = [];
    Object.keys(truNen.queChinh).forEach(tenTru => {
        const qNen = truNen.queChinh[tenTru];
        if (gioQue && qNen && HKDQ_MAP_THAT_TINH[gioQue] && HKDQ_MAP_THAT_TINH[gioQue].includes(qNen)) tt.push(TEN_TRU_NGAN[tenTru]);
        const cNen = (truNen.canChiMap[tenTru] || '').split(' ')[1];
        if (gioChi && cNen && LUC_XUNG_MAP[cNen] === gioChi) xung.push(TEN_TRU_NGAN[tenTru]);
    });
    return { tt, xung };
}
function renderCanhBaoNoteHtml(tt, xung, doiHo, co) {
    if ((!tt || tt.length === 0) && (!xung || xung.length === 0) && (!doiHo || doiHo.length === 0) && (!co || co.length === 0)) return '';
    const parts = [];
    if (tt && tt.length) parts.push(`<span class="tc-note tc-note--tt">⚡ TTĐK: ${tt.join(', ')}</span>`);
    if (xung && xung.length) parts.push(`<span class="tc-note tc-note--xung">⚔ Xung: ${xung.join(', ')}</span>`);
    if (co && co.length) parts.push(`<span class="tc-note tc-note--co">☯ ${co.join(', ')}</span>`);
    if (doiHo && doiHo.length) parts.push(`<span class="tc-note tc-note--doi" title="Khi xét cùng Giờ này, họ của trụ nền được phân bổ lại">↻ ${doiHo.slice(0, 2).map(x => TEN_TRU_NGAN[x.tru] + '→' + x.den).join(', ')}${doiHo.length > 2 ? ' +' + (doiHo.length - 2) : ''}</span>`);
    return `<div class="m-hkdq-note">${parts.join('')}</div>`;
}

// ==============================================
// [MỚI] THIÊN ẤT QUÝ NHÂN CHO TRỤ GIỜ
// ==============================================
// Tra theo Can Ngày + Tiết Khí hiện hành → xem Chi của khung Giờ có phải Quý Nhân không.
function getThienAtQuyNhan(dayCan, tietKhi, gioChi) {
    const bang = QUY_NHAN_DATA[dayCan] && QUY_NHAN_DATA[dayCan][tietKhi];
    return (bang && bang[gioChi]) || null; // "Dương QN" | "Âm QN" | null
}

function checkHkdqConditions(ketQua, state) {
    const h = state.hkdq || {}, gd = state.giadinh || {};
    if (h.phaiCoPhuMau && ketQua.thongKeVaiTro['Phụ Mẫu'] < 1) return false;
    if (h.phaiCoTuTuc && ketQua.thongKeVaiTro['Tử Tức'] < 1) return false;
    if (h.duPhuMauTuTuc && (ketQua.thongKeVaiTro['Phụ Mẫu'] < 1 || ketQua.thongKeVaiTro['Tử Tức'] < 1)) return false;
    if (h.khongKXD && ketQua.thongKeAmDuong['KXĐ'] > 0) return false;
    if (h.canBangAmDuong && ((ketQua.thongKeAmDuong['Dương'] > 0 && ketQua.thongKeAmDuong['Âm'] === 0) || (ketQua.thongKeAmDuong['Âm'] > 0 && ketQua.thongKeAmDuong['Dương'] === 0))) return false;
    if (h.canBangTamTai) {
        let soAmTT = 0, soDuongTT = 0;
        ['Trụ Tuổi', 'Trụ Tọa', 'Trụ Ngày'].forEach(tenTru => {
            const kq = ketQua.ketQuaCacTru[tenTru];
            if (kq && kq.thongTinDuocChon && kq.trangThai !== 'KXĐ') {
                if (kq.thongTinDuocChon.amDuong === 'Âm') soAmTT++;
                if (kq.thongTinDuocChon.amDuong === 'Dương') soDuongTT++;
            }
        });
        if ((soDuongTT > 0 && soAmTT === 0) || (soAmTT > 0 && soDuongTT === 0)) return false;
    }
    if (h.phaiCoThatTinh && ketQua.cacCapThatTinh.length === 0) return false;
    if (h.khongThatTinh && ketQua.cacCapThatTinh.length > 0) return false;
    if (h.phaiCoHuynhDe && ketQua.thongKeVaiTro['Huynh Đệ'] < 2) return false;
    if (h.khongHuynhDe && ketQua.thongKeVaiTro['Huynh Đệ'] > 0) return false;

    if (Object.keys(gd).length > 0) {
        const familyRolesFound = {};
        Object.values(ketQua.ketQuaCacTru).forEach(kq => {
            if (kq && kq.thongTinDuocChon && kq.trangThai !== 'KXĐ') {
                const fam = kq.thongTinDuocChon.giaDinh, vt = kq.thongTinDuocChon.vaiTroChiTiet;
                if (!familyRolesFound[fam]) familyRolesFound[fam] = new Set();
                if (vt.includes('Cha') || vt.includes('Mẹ')) familyRolesFound[fam].add(vt.includes('Cha') ? 'Cha' : 'Mẹ');
                // [v3.6.3] Ô 3B gửi "Nam tử"/"Nữ tử"; bản cũ chỉ ghi "Nam"/"Nữ" nên hai ô này luôn ra 0 giờ.
                else if (vt.includes('Nam')) { familyRolesFound[fam].add('Nam tử'); familyRolesFound[fam].add('Nam'); }
                else if (vt.includes('Nữ')) { familyRolesFound[fam].add('Nữ tử'); familyRolesFound[fam].add('Nữ'); }
            }
        });
        for (const [famKey, requiredRoles] of Object.entries(gd)) {
            const found = familyRolesFound[famKey];
            if (!found || !requiredRoles.some(r => found.has(r))) return false;
        }
    }
    return true;
}

// ==================== ĐIỂM TỔNG TƯƠNG TÁC GIỮA CÁC TRỤ ====================
// [MỚI] Tính điểm (Hành + Vận) giữa 2 trụ, dựa trên cùng logic đã dùng cho Tầng 2 (Bộ Lọc)
// và bộ Tối Ưu (optimizer.js): checkHanhRelations + checkDirectedRelations cho Hành,
// checkVanRelations cho Vận, lấy điểm cao nhất mỗi loại rồi cộng lại.
function computePairScoreHV(hanh1, van1, hanh2, van2) {
    let hanhRels = [], vanRels = [];
    if (hanh1 && hanh1.length && hanh2 && hanh2.length) {
        for (const h1 of hanh1) for (const h2 of hanh2) {
            hanhRels.push(...checkHanhRelations(h1, h2), ...checkDirectedRelations(h1, h2));
        }
    }
    if (van1 && van1.length && van2 && van2.length) {
        for (const v1 of van1) for (const v2 of van2) {
            vanRels.push(...checkVanRelations(v1, v2));
        }
    }
    return getBestScore(hanhRels) + getBestScore(vanRels);
}
// Cộng điểm của TẤT CẢ các cặp trụ trong danh sách (mỗi cặp chỉ tính 1 lần)
function computeTotalPillarScore(pillars) {
    let total = 0;
    for (let i = 0; i < pillars.length; i++) {
        for (let j = i + 1; j < pillars.length; j++) {
            total += computePairScoreHV(pillars[i].hanh, pillars[i].van, pillars[j].hanh, pillars[j].van);
        }
    }
    return total;
}

// ==================== KHUNG GIỜ CHÍNH XÁC THEO CHÍNH NGỌ ====================
// [MỚI] 12 giờ Chi mặc định lệch theo mốc Chính Ngọ = 12:00 (VD: Thìn 07:00-09:00).
// Nếu Chính Ngọ thực tế lệch khỏi 12:00 bao nhiêu phút, toàn bộ 12 khung giờ dịch đúng bấy nhiêu phút.
function getHourRangeLabel(nominalStartHour, chinhNgoStr) {
    let offsetMin = 0;
    if (chinhNgoStr && /^\d{2}:\d{2}$/.test(chinhNgoStr)) {
        const [hh, mm] = chinhNgoStr.split(':').map(Number);
        offsetMin = (hh * 60 + mm) - 12 * 60;
    }
    const fmt = (totalMin) => {
        const m = ((totalMin % 1440) + 1440) % 1440;
        return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    };
    const startTotal = nominalStartHour * 60 + offsetMin;
    // [SỬA] Theo quy ước đổi ngày lúc 23h, Giờ Tý của ngày D bắt đầu từ chiều tối hôm trước.
    if (nominalStartHour === 23) return `${fmt(startTotal)} hôm trước – ${fmt(startTotal + 120)}`;
    return `${fmt(startTotal)}-${fmt(startTotal + 120)}`;
}

// [MỚI] Ghi chú theo ngày: (1) ngày thuộc năm Tiết khác năm xem → thần sát của năm đó; (2) giao Tiết giữa ngày.
function buildDayNotesHtml(dayInfo) {
    const notes = [];
    const d = MOBILE_STATE.inputData;
    if (dayInfo.thanSatNamKhac) {
        const t = dayInfo.thanSatNamKhac;
        notes.push(`📅 Ngày thuộc năm Tiết <b>${t.canChi}</b> (khác năm xem ${d ? d.viewYear : ''}). Thần sát của năm này đối với Tọa: ${t.pham.length ? '<b class="text-danger">PHẠM ' + t.pham.join(', ') + '</b>' : 'không phạm'}.`);
    }
    const changes = dayInfo.tietKhiChanges || [];
    if (changes.length) {
        const ds = changes.map(c => `${c.name} lúc ${c.hm}`).join('; ');
        const gioDoi = (dayInfo.doiTietTrongNgay || []).map(x => x.chi);
        const monthChanged = changes.some(c => c.isTiet);
        notes.push(`🔀 Giao ${monthChanged ? 'Tiết' : 'Khí'} trong ngày: ${ds}.` + (gioDoi.length ? ` Các giờ có dấu ⚑ (${gioDoi.join(', ')}) đã sang Tháng/Năm mới.` : ''));
    }
    if (dayInfo._truNen && dayInfo._truNen.sol) {
        const coN = danhGiaCoAmDuong(dayInfo._truNen.sol.ketQua);
        const ds = [];
        if (coN.tamTai) ds.push(`${coN.tamTai} nhóm Tam Tài (Tuổi-Tọa-Ngày)`);
        if (coN.sauTru) ds.push(`${coN.sauTru} ở 5 trụ nền`);
        if (ds.length) notes.push(`☯ ${ds.join('; ')}. Khi thêm Trụ Giờ có thể đổi, xem ghi chú ☯ ở từng giờ.`);
    }
    if ((dayInfo.passingHours || []).some(h => h.nearTiet)) notes.push('⚠ Giờ giao Tiết sát ranh giới khung giờ (±2 phút): nên đối chiếu thêm lịch chính thức.');
    return notes.length ? `<div class="m-day-note">${notes.join('<br>')}</div>` : '';
}

// ==================== CHI RELATIONS HELPERS ====================
const LUC_HOP_MAP = { 'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần', 'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn', 'Tị': 'Thân', 'Thân': 'Tị', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ' };
function isLucHop(c1, c2) { return LUC_HOP_MAP[c1] === c2; }
function isTamHop(c1, c2) {
    const groups = [['Thân', 'Tý', 'Thìn'], ['Dần', 'Ngọ', 'Tuất'], ['Hợi', 'Mão', 'Mùi'], ['Tị', 'Dậu', 'Sửu']];
    if (c1 === c2) return false;   // [v3.6] cùng một Chi không phải Tam Hợp (bản cũ tính là có)
    for (const g of groups) { if (g.includes(c1) && g.includes(c2)) return true; }
    return false;
}

// Độ lệch (phút) của giờ Chính Ngọ so với 12:00
function getChinhNgoOffsetMin(chinhNgoStr) {
    if (chinhNgoStr && /^\d{2}:\d{2}$/.test(chinhNgoStr)) { const [hh, mm] = chinhNgoStr.split(':').map(Number); return (hh * 60 + mm) - 720; }
    return 0;
}
// Tọa có phạm các thần sát của một năm không (mọi quy tắc xét theo TỌA, theo xác nhận của người dùng)
function computeYearPham(satsInfo, toaInfo) {
    if (!toaInfo) return { nguHoang: false, thaiTue: false, tuePha: false, tamSat: false, batSat: false };   // [v3.6] không xét Tọa
    const huongPalaceName = huongToPalaceNameMap[toaInfo.huong];
    return {
        nguHoang: (huongPalaceName === satsInfo.nguHoangNam || huongPalaceName === palaceOpposites[satsInfo.nguHoangNam]),
        thaiTue: satsInfo.thaiTue.split(' - ').includes(toaInfo.son),
        tuePha: satsInfo.tuePha.split(' - ').includes(toaInfo.son),
        tamSat: getTamSatSonsForYear(satsInfo.yearChi).includes(toaInfo.son),
        batSat: (BAT_SAT_NAM_CHI_MAP[satsInfo.yearChi] === toaInfo.huong)
    };
}
function listPhamNames(p) {
    const out = [];
    if (p.nguHoang) out.push('Ngũ Hoàng'); if (p.thaiTue) out.push('Thái Tuế'); if (p.tuePha) out.push('Tuế Phá');
    if (p.tamSat) out.push('Tam Sát'); if (p.batSat) out.push('Bát Sát');
    return out;
}

// ==================== APPLY ALL FILTERS ====================
// [v3.6] Hành/Vận của một trụ theo đúng quẻ đã chọn (mỗi trụ một quẻ).
function hvTheoQue(canChi, que) { return { hanh: getHanhFromCanChi(canChi, que), van: getVanFromCanChi(canChi, que) }; }
const THU_TU_HANG = { A: 0, B: 1, C: 2, '': 3 };
// [v3.6.4] Thứ tự trụ "chủ" khi xét Sinh/Khắc Nhập (trụ đứng trước nhận): Tuổi > Tọa > Ngày > Tháng > Năm > Giờ.
const THU_TU_CHU_TRU = { tuoi: 0, toa: 1, ngay: 2, thang: 3, nam: 4, gio: 5 };
const _CACHE_SAT_NAM = {};
function satNamCuaToa(year, toaInfo) {
    if (!toaInfo) return [];
    if (!_CACHE_SAT_NAM[year]) _CACHE_SAT_NAM[year] = calculateAllYearlySats(year);
    const p = computeYearPham(_CACHE_SAT_NAM[year], toaInfo);
    const out = [];
    if (p.thaiTue) out.push('Thái Tuế'); if (p.tuePha) out.push('Tuế Phá'); if (p.tamSat) out.push('Tam Sát'); if (p.nguHoang) out.push('Ngũ Hoàng');
    return out;
}

// [v3.7] Lọc quan hệ tầng 2 (trụ, cặp Hành/Vận/Chi) cho một giờ: true = đạt. Tách từ computeFilteredDates, không đổi logic.
function quaLocQuanHe(filterState, dsMenhChu, thoPhamKy) {
    const mc0 = dsMenhChu[0];
    // Cặp/trụ có Tuổi thì xét cho MỌI Mệnh chủ (Tuổi xem 2 "xét tương tự"); trụ khác xét 1 lần. Cặp có Tọa mà không nhập Tọa thì bỏ qua.
    const mcCho = keys => keys.includes('tuoi') ? dsMenhChu : [mc0];
    const thieuTru = keys => keys.some(k => !mc0.ccMap[k]);
    for (const [pKey, requiredHanh] of Object.entries(filterState.hanhPillar)) {
        if (requiredHanh.length === 0 || thieuTru([pKey])) continue;
        if (!mcCho([pKey]).every(mc => hvTheoQue(mc.ccMap[pKey], mc.ctx.que[pKey]).hanh.some(hv => requiredHanh.includes(hv)))) { return false; }
    }

    for (const [pKey, requiredVan] of Object.entries(filterState.vanPillar)) {
        if (requiredVan.length === 0 || thieuTru([pKey])) continue;
        if (!mcCho([pKey]).every(mc => hvTheoQue(mc.ccMap[pKey], mc.ctx.que[pKey]).van.some(vv => requiredVan.includes(vv)))) { return false; }
    }

    for (const [pairKey, requiredRels] of Object.entries(filterState.hanhPairs)) {
        if (requiredRels.length === 0) continue;
        const [p1, p2] = pairKey.split('-');
        if (thieuTru([p1, p2])) continue;
        // [v3.4] Quan hệ đối xứng dùng bộ máy giao (loại quan hệ bị phạm kỵ); Sinh/Khắc Nhập có chiều nên giữ cách cũ.
        const symReq = requiredRels.filter(r => r !== 'Sinh Nhập' && r !== 'Khắc Nhập'), dirReq = requiredRels.filter(r => r === 'Sinh Nhập' || r === 'Khắc Nhập');
        const datCap = mc => {
            const hanh1 = thoPhamKy ? getHanhFromCanChi(mc.ccMap[p1]) : hvTheoQue(mc.ccMap[p1], mc.ctx.que[p1]).hanh;
            const hanh2 = thoPhamKy ? getHanhFromCanChi(mc.ccMap[p2]) : hvTheoQue(mc.ccMap[p2], mc.ctx.que[p2]).hanh;
            if (symReq.length) {
                if (thoPhamKy) {
                    for (const h1 of hanh1) for (const h2 of hanh2) { if (checkHanhRelations(h1, h2).some(r => symReq.includes(r))) return true; }
                } else {
                    const rg = mc.giaoInfo.quanHe[p1 + '|' + p2];
                    if (rg && symReq.some(r => r === 'Cùng Quái' ? rg.dongHanh : rg.nh.includes(r))) return true;
                }
            }
            // [v3.6.4] Sinh/Khắc Nhập có chiều: trụ "chủ" (nhận) là trụ đứng trước trong thứ tự Tuổi > Tọa > Ngày > Tháng > Năm > Giờ
            // (sách tr.60–61: ngày sinh/khắc nhập cho tọa, ngày sinh/khắc chủ; V2: quẻ ngày làm chủ với Giờ, Tháng, Năm).
            if (dirReq.length) {
                const [hDich, hNguon] = THU_TU_CHU_TRU[p1] <= THU_TU_CHU_TRU[p2] ? [hanh1, hanh2] : [hanh2, hanh1];
                for (const h1 of hDich) for (const h2 of hNguon) { if (checkDirectedRelations(h1, h2).some(r => dirReq.includes(r))) return true; }
            }
            return false;
        };
        if (!mcCho([p1, p2]).every(datCap)) { return false; }
    }

    for (const [pairKey, requiredRels] of Object.entries(filterState.vanPairs)) {
        if (requiredRels.length === 0) continue;
        const [p1, p2] = pairKey.split('-');
        if (thieuTru([p1, p2])) continue;
        const datCap = mc => {
            if (thoPhamKy) {
                const van1 = getVanFromCanChi(mc.ccMap[p1]), van2 = getVanFromCanChi(mc.ccMap[p2]);
                for (const v1 of van1) for (const v2 of van2) { if (checkVanRelations(v1, v2).some(r => requiredRels.includes(r))) return true; }
                return false;
            }
            const rg = mc.giaoInfo.quanHe[p1 + '|' + p2];
            return !!rg && requiredRels.some(r => r === 'Cùng Quái' ? rg.dongVan : rg.qv.includes(r));
        };
        if (!mcCho([p1, p2]).every(datCap)) { return false; }
    }

    for (const [pairKey, requiredRels] of Object.entries(filterState.chiPairs)) {
        if (requiredRels.length === 0) continue;
        const [p1, p2] = pairKey.split('-');
        if (thieuTru([p1, p2])) continue;
        const datCap = mc => {
            const chi1 = (mc.ccMap[p1] || '').split(' ')[1], chi2 = (mc.ccMap[p2] || '').split(' ')[1];
            if (!chi1 || !chi2) return false;
            for (const rel of requiredRels) {
                if (rel === 'Không Xung' && LUC_XUNG_MAP[chi1] !== chi2) return true;
                if (rel === 'Tam Hợp' && isTamHop(chi1, chi2)) return true;
                // [v3.6] Ô lọc ghi "Nhị Hợp" nhưng bản cũ so với "Lục Hợp" nên chọn Nhị Hợp không bao giờ đạt.
                if ((rel === 'Nhị Hợp' || rel === 'Lục Hợp') && isLucHop(chi1, chi2)) return true;
            }
            return false;
        };
        if (!mcCho([p1, p2]).every(datCap)) { return false; }
    }
    return true;
}

// [v3.7] Đánh giá giao / việc / mức chuẩn / hạng cho một giờ, mọi Mệnh chủ đều phải đạt. Trả về { hang, hangCon, lyTuong, hanhThieu } hoặc null nếu loại.
// Tách từ computeFilteredDates, không đổi logic. nc = { viecPreset, cheDoGiao, mucChuan, canGiao, giaoState, filterState }.
function danhGiaGioChoMenhChu(dsMenhChu, nc) {
    const { viecPreset, cheDoGiao, mucChuan, canGiao, giaoState, filterState } = nc;
    // [v3.3] Giao, phạm kỵ, cách cục, việc cần xem (Tháng/Năm theo đúng thời điểm của giờ này). [v3.6] Mọi Mệnh chủ đều phải đạt.
    let loai = false;
    dsMenhChu.forEach(mc => {
        if (loai) return;
        const gi = mc.giaoInfo;
        mc.coAD = danhGiaCoAmDuong(mc.sol.ketQua);
        mc.dg = danhGiaViecChoGio(viecPreset, gi, mc.sol.ketQua, mc.coAD, cheDoGiao);
        if (viecPreset && !mc.dg.dat) { loai = true; return; }
        if (viecPreset && viecPreset.giao && mucChuan !== 'co-ban' && kiemTraChuanSach(gi, mc.ccMap, mc.sol.ketQua, mucChuan).length) { loai = true; return; }
        if (!viecPreset && (cheDoGiao === 'vua' || cheDoGiao === 'chat') && !gi.tamTaiGiao[cheDoGiao]) { loai = true; return; }
        // [v3.6] Sách 8.3: cần Tam Tài giao thì Tọa phải giao quẻ lưu niên
        if (canGiao && !gi.luuNienGiaoToa) { loai = true; return; }
        if (giaoState.khongPhamKy && gi.phamKy.length) { loai = true; return; }
        mc.hang = viecPreset ? mc.dg.hang : hangChung(gi, mc.coAD);
        mc.chanHanh = viecPreset ? !!mc.dg.chanHanh : mc.hang !== 'A' && hangChung({ ...gi, hanhTruoc: false }, mc.coAD) === 'A';   // [v3.8] chỉ vì hành mà chưa lên A
    });
    if (loai) return null;
    // Hạng của giờ = hạng thấp nhất trong các Mệnh chủ
    const hang = dsMenhChu.map(mc => mc.hang).sort((x, y) => THU_TU_HANG[y] - THU_TU_HANG[x])[0];
    if (filterState.hangMin === 'A' && hang !== 'A') return null;
    if (filterState.hangMin === 'AB' && hang === 'C') return null;
    // [v3.6.2] Hạng con = mức thấp nhất trong các Mệnh chủ (thường như nhau vì chỉ xét 4 trụ nhật khóa)
    const hangCon = Math.min(...dsMenhChu.map(mc => (mc.giaoInfo.cachCuc && mc.giaoInfo.cachCuc.hangCon) || 0));
    if (filterState.hangMin === 'A-con' && (hang !== 'A' || !hangCon)) return null;
    // [v3.8] Lý tưởng: hạng A, hành và vận đều hợp với mọi Mệnh chủ. hanhThieu: giờ chỉ vì hành mà chưa lên A thì ghi các cặp chưa hợp.
    const lyTuong = hang === 'A' && dsMenhChu.every(mc => _xetHanh(mc.giaoInfo) && mc.giaoInfo.hanhVan.hanhDat && mc.giaoInfo.hanhVan.vanDat) ? 1 : 0;
    const vuongHanh = hang !== 'A' && dsMenhChu.every(mc => mc.hang === 'A' || mc.chanHanh);
    const hanhThieu = vuongHanh ? [...new Set(dsMenhChu.flatMap(mc => mc.chanHanh ? (mc.giaoInfo.hanhVan.nenThieuHanh.length ? mc.giaoInfo.hanhVan.nenThieuHanh : ['trụ']) : []))] : null;
    return { hang, hangCon, lyTuong, hanhThieu };
}

async function computeFilteredDates(d, filterState, datesOverride) {
            // [MỚI] Nạp/cache kinh độ địa điểm 1 lần duy nhất cho cả đợt lọc,
            // để mỗi ngày sau đó chỉ cần tính Giờ Chính Ngọ đồng bộ (getSolarNoonSync), không gọi lại API.
            // [v3.7] datesOverride: tính cho một danh sách ngày khác (đo thử năm khác) mà không đụng tới trạng thái chung.
            const ngayList = datesOverride || MOBILE_STATE.allDates;
            if (ngayList.length > 0) {
                await getSolarNoon(ngayList[0].jdn, d.locationName);
            }

            const filtered = [], needHkdqCheck = hasHkdqFilters(filterState);
            // [v3.3] Việc cần xem + Tam Tài giao + phạm kỵ
            const viecPreset = filterState.viecPresetObj || (filterState.viec ? timViecPreset(filterState.viec) : null);   // [v3.7] viecPresetObj: Việc tạm để đo thử
            const giaoState = filterState.giao || { mode: 'theo-viec', khongPhamKy: false };
            // [v3.6] Đã chọn Việc thì bỏ qua ô "Tam Tài giao" (mức giao do Việc + Mức chuẩn quyết định).
            const cheDoGiao = viecPreset ? 'theo-viec' : giaoState.mode;
            const toaInfo = d.coToa === false ? null : d.toaInfo, birthInfo = d.birthInfo;
            const coToa = !!toaInfo, coTuoi2 = !!d.birthInfo2;
            const thoPhamKy = !!giaoState.tinhCaPhamKy;
            const mucChuan = filterState.mucChuan || 'co-ban';
            // [v3.6] Có cần Tam Tài giao không (để áp điều kiện lưu niên giao Tọa, sách 8.3)
            const canGiao = viecPreset ? !!viecPreset.giao : (cheDoGiao === 'vua' || cheDoGiao === 'chat');
            const ngCanh = { viecPreset, cheDoGiao, mucChuan, canGiao, giaoState, filterState };

            let _demNgay = 0;   // [v3.7.1] đo năm khác (datesOverride) thì cứ 10 ngày nhường giao diện một lần, để màn hình không đứng
            for (const dateInfo of ngayList) {
                if (datesOverride && (++_demNgay % 10 === 0)) await new Promise(r => setTimeout(r, 0));
                const dayCan = dateInfo.dayCanChi.split(' ')[0], dayChi = dateInfo.dayCanChi.split(' ')[1];

                // [SỬA] Lọc Tiết Khí: ngày đạt nếu Tiết đang hiệu lực lúc trưa HOẶC có Tiết/Khí giao trong ngày.
                if (filterState.tietKhi.length > 0) {
                    const tkTrongNgay = [dateInfo.tietKhi, ...(dateInfo.tietKhiChanges || []).map(c => c.name)];
                    if (!tkTrongNgay.some(t => filterState.tietKhi.includes(t))) continue;
                }

                // [v3.4] Loại ngày có Can/Chi NÊN TRÁNH (cột Ngày của bảng Tránh–Chọn, theo Tọa)
                const tranhCot = filterState.loaiThanSat ? MOBILE_STATE.tranhTheoCot : null;
                if (tranhCot && tranhCot.ngay && (tranhCot.ngay.can.has(dayCan) || tranhCot.ngay.chi.has(dayChi))) continue;

                // [MỚI] Giờ Chính Ngọ của riêng ngày này (để dịch khung giờ) — tính trước vì quyết định thời điểm của từng khung.
                dateInfo.chinhNgo = getSolarNoonSync(dateInfo.jdn);
                const offsetMin = getChinhNgoOffsetMin(dateInfo.chinhNgo);

                // [SỬA] Trụ Tháng + Trụ Năm theo Tiết Khí tại THỜI ĐIỂM CHÍNH XÁC (không còn theo cả ngày).
                // Mốc ngày = 12h trưa. Từng khung Giờ lại tự tính theo thời điểm giữa khung.
                const noonPil = getMonthYearPillarsAtLocalJD(dateInfo.jdn);
                dateInfo.thangCanChiTK = noonPil.thangCanChi; dateInfo.namCanChiTK = noonPil.namCanChi;
                dateInfo.tietKhiMonth = noonPil.tietKhiMonth; dateInfo.tietKhiYear = noonPil.tietKhiYear;

                // [MỚI] Thần sát theo NĂM TIẾT KHÍ của chính ngày này (khác năm xem khi ngày nằm giữa Tết âm và Lập Xuân).
                dateInfo.thanSatNamKhac = null;
                if (noonPil.tietKhiYear !== d.viewYear && coToa) {
                    const sOther = calculateAllYearlySats(noonPil.tietKhiYear);
                    dateInfo.thanSatNamKhac = { year: noonPil.tietKhiYear, canChi: noonPil.namCanChi, pham: listPhamNames(computeYearPham(sOther, toaInfo)) };
                }

                // Bộ nhớ đệm theo biến thể (Tháng|Năm) trong ngày: ngày thường chỉ 1 biến thể, ngày giao Tiết có 2.
                const variantCache = {};
                const getVariant = (pil) => {
                    const key = pil.thangCanChi + '|' + pil.namCanChi;
                    if (variantCache[key]) return variantCache[key];
                    const dayLike = { ...dateInfo, thangCanChiTK: pil.thangCanChi, namCanChiTK: pil.namCanChi };
                    const truNen = resolveTruNen(d, dayLike);
                    const truNen2 = coTuoi2 ? resolveTruNen(d, dayLike, d.birthInfo2.canChi) : null;
                    // [v3.6] Điểm dùng đúng quẻ đã chọn của từng trụ nền (không lấy phần tử đầu của mảng Hành/Vận)
                    const pillar5Base = Object.keys(truNen.canChiMap).map(t => hvTheoQue(truNen.canChiMap[t], truNen.queChinh[t]));
                    return variantCache[key] = { key, pil, pillar5Base, pillarScore5: computeTotalPillarScore(pillar5Base), truNen, truNen2, canhBaoTruNen: computeCanhBaoTruNen(truNen), dayLike };
                };
                const dayVariant = getVariant(noonPil);
                dateInfo.pillarScore5 = dayVariant.pillarScore5;
                dateInfo._truNen = dayVariant.truNen;          // 5 trụ nền (Hệ thống A) dùng cho cột chung của ngày
                dateInfo._truNen2 = dayVariant.truNen2;        // [v3.6] 5 trụ nền với Tuổi xem 2
                dateInfo._canhBaoTruNen = dayVariant.canhBaoTruNen;
                dateInfo.doiTietTrongNgay = [];                 // ghi chú giao Tiết giữa ngày (điền ở vòng giờ)

                const passingHours = [];
                const hours = [ { chi: 'Tý', hour: 23 }, { chi: 'Sửu', hour: 1 }, { chi: 'Dần', hour: 3 }, { chi: 'Mão', hour: 5 }, { chi: 'Thìn', hour: 7 }, { chi: 'Tị', hour: 9 }, { chi: 'Ngọ', hour: 11 }, { chi: 'Mùi', hour: 13 }, { chi: 'Thân', hour: 15 }, { chi: 'Dậu', hour: 17 }, { chi: 'Tuất', hour: 19 }, { chi: 'Hợi', hour: 21 } ];

                for (const h of hours) {
                    const hourCanChiText = getHourCanChi(dayCan, h.hour);
                    const hourCan = hourCanChiText.split(' ')[0], hourChi = hourCanChiText.split(' ')[1];

                    // Thời điểm giữa khung giờ (đã dịch theo Chính Ngọ). Giờ Tý (23h) thuộc NGÀY SAU: tâm khung = 0h của ngày này.
                    let midMin = h.hour * 60 + 60 + offsetMin; if (h.hour === 23) midMin -= 1440;
                    const midJD = dateInfo.jdn - 0.5 + midMin / 1440;
                    const hourPil = getMonthYearPillarsAtLocalJD(midJD);
                    const variant = getVariant(hourPil);
                    const hourDayLike = variant.dayLike, truNen = variant.truNen;
                    const doiThang = variant.key !== dayVariant.key;
                    const nearTiet = (dateInfo.tietKhiChanges || []).some(c => Math.abs(c.jdLocal - midJD) * 1440 < 2);

                    // [v3.4] Tiết khí lọc ở mức GIỜ: giờ phải nằm trong Tiết/Khí được chọn tại đúng thời điểm của giờ.
                    if (filterState.tietKhi.length > 0 && !filterState.tietKhi.includes(hourPil.tietKhi)) continue;
                    if (tranhCot && tranhCot.gio && (tranhCot.gio.can.has(hourCan) || tranhCot.gio.chi.has(hourChi))) continue;
                    if (filterState.can.length > 0 && !filterState.can.includes(dayCan) && !filterState.can.includes(hourCan)) continue;
                    if (filterState.chi.length > 0 && !filterState.chi.includes(dayChi) && !filterState.chi.includes(hourChi)) continue;
                    // [v3.6] Tọa phạm Thái Tuế, Tuế Phá, Tam Sát, Ngũ Hoàng của năm Tiết khí của giờ này (động thổ, tu tạo)
                    const satNamGio = coToa ? satNamCuaToa(hourPil.tietKhiYear, toaInfo) : [];
                    if (filterState.loaiSatNamToa && satNamGio.length) continue;

                    // [v3.6] Giải 6 trụ TRƯỚC mọi bộ lọc quan hệ: mỗi trụ một quẻ, một họ; bộ giao, điểm và hiển thị dùng chung.
                    const ccNen = { tuoi: birthInfo.canChi, ngay: dateInfo.dayCanChi, thang: hourDayLike.thangCanChiTK, nam: hourDayLike.namCanChiTK, gio: hourCanChiText };
                    if (coToa) ccNen.toa = toaInfo.canChi;
                    const gioResolved = resolveTruGio(hourCanChiText, truNen);
                    const dsMenhChu = [{ ten: 'Tuổi', ccMap: ccNen, sol: gioResolved.sol6, ctx: nguCanhTuLoiGiai(gioResolved.sol6) }];
                    if (coTuoi2) {
                        const r2 = resolveTruGio(hourCanChiText, variant.truNen2);
                        dsMenhChu.push({ ten: 'Tuổi 2', ccMap: { ...ccNen, tuoi: d.birthInfo2.canChi }, sol: r2.sol6, ctx: nguCanhTuLoiGiai(r2.sol6), ketQuaGio: r2.ketQua });
                    }
                    dsMenhChu.forEach(mc => { mc.giaoInfo = phanTichGiaoNhatKhoa(mc.ccMap, mc.ctx); mc.giaoInfo.hanhTruoc = filterState.hanhTruoc; });
                    const mc0 = dsMenhChu[0];
                    // Cặp/trụ có Tuổi thì xét cho MỌI Mệnh chủ (Tuổi xem 2 "xét tương tự"); trụ khác xét 1 lần. Cặp có Tọa mà không nhập Tọa thì bỏ qua.
                    const mcCho = keys => keys.includes('tuoi') ? dsMenhChu : [mc0];
                    const thieuTru = keys => keys.some(k => !mc0.ccMap[k]);

                    if (!quaLocQuanHe(filterState, dsMenhChu, thoPhamKy)) continue;

                    // [v3.6] Điểm Giờ–Ngày theo đúng quẻ đã chọn (bản cũ lấy phần tử [0] của mảng Hành/Vận)
                    const hvNgay = hvTheoQue(dateInfo.dayCanChi, mc0.ctx.que.ngay), hvGio = hvTheoQue(hourCanChiText, mc0.ctx.que.gio);
                    const hanhNgayArr = hvNgay.hanh, vanNgayArr = hvNgay.van, hanhGioArr = hvGio.hanh, vanGioArr = hvGio.van;
                    let totalScore = 0, bestHanhRel = '', bestVanRel = '';
                    if (hanhGioArr.length > 0 && hanhNgayArr.length > 0) {
                        const rels = [...checkHanhRelations(hanhGioArr[0], hanhNgayArr[0]), ...checkDirectedRelations(hanhNgayArr[0], hanhGioArr[0])];   // [v3.6.4] Ngày làm chủ: Giờ sinh/khắc nhập Ngày
                        totalScore += getBestScore(rels); bestHanhRel = getBestRelName(rels);
                    }
                    if (vanGioArr.length > 0 && vanNgayArr.length > 0) {
                        const rels = checkVanRelations(vanGioArr[0], vanNgayArr[0]);
                        totalScore += getBestScore(rels); bestVanRel = getBestRelName(rels);
                    }

                    if (needHkdqCheck) {
                        // Bộ lọc Tầng 3 dùng đúng kết quả giải 6 trụ (cùng kết quả với bảng hiển thị). [v3.6] Áp cho mọi Mệnh chủ.
                        try {
                            if (!dsMenhChu.every(mc => checkHkdqConditions(tongHopGiaiSauTru(mc.sol), filterState))) continue;
                        } catch (e) { console.error(e); }
                    }

                    const gioDG = danhGiaGioChoMenhChu(dsMenhChu, ngCanh);
                    if (!gioDG) continue;
                    const { hang, hangCon, lyTuong, hanhThieu } = gioDG;
                    let cachCucHtml = renderCachCucHtml(mc0.giaoInfo, mc0.dg, viecPreset, mc0.hang, mc0.coAD);
                    if (coTuoi2) { const m2 = dsMenhChu[1]; cachCucHtml += `<div class="tc-tuoi2"><b>Tuổi 2 (${m2.ccMap.tuoi}):</b><br>${renderCachCucHtml(m2.giaoInfo, m2.dg, viecPreset, m2.hang, m2.coAD)}</div>`; }
                    if (satNamGio.length) cachCucHtml += `<br><span class="tc-pk" title="Tọa phạm sát của năm Tiết ${hourPil.namCanChi}: kiêng động thổ, tu tạo ở Tọa này">⚠ Tọa phạm ${satNamGio.join(', ')}</span>`;

                    // Điểm tổng 6 trụ = điểm 5 trụ + tương tác của Giờ với từng trụ nền (theo biến thể Tháng/Năm của giờ này).
                    let scoreGioWithOthers = 0;
                    variant.pillar5Base.forEach(p => { scoreGioWithOthers += computePairScoreHV(p.hanh, p.van, hanhGioArr, vanGioArr); });   // [v3.6.4] Giờ là trụ ngoài: các trụ khác làm chủ (nhận sinh/khắc nhập)
                    const pillarScore6 = variant.pillarScore5 + scoreGioWithOthers;
                    // Khung giờ chính xác, dịch theo Chính Ngọ (Giờ Tý ghi rõ "hôm trước").
                    const hourRange = getHourRangeLabel(h.hour, dateInfo.chinhNgo);
                    const canhBaoGio = computeCanhBaoGio(gioResolved.que, hourChi, truNen);
                    canhBaoGio.doiHo = gioResolved.doiHo;
                    { const coG = mc0.coAD; canhBaoGio.co = []; if (coG.tamTai) canhBaoGio.co.push(coG.tamTai + ' Tam Tài'); if (coG.sauTru) canhBaoGio.co.push(coG.sauTru + ' 6 trụ'); }
                    // Thiên Ất Quý Nhân: tra theo Can Ngày + Tiết Khí hiệu lực TẠI GIỜ NÀY.
                    const thienAt = getThienAtQuyNhan(dayCan, hourPil.tietKhi, hourChi);

                    if (doiThang) dateInfo.doiTietTrongNgay.push({ chi: h.chi, thang: hourPil.thangCanChi, nam: hourPil.namCanChi, tietKhi: hourPil.tietKhi });
                    passingHours.push({ chi: h.chi, hour: h.hour, hourCanChi: hourCanChiText, queGio: gioResolved.que, hanhGioArr, vanGioArr, totalScore, bestHanhRel, bestVanRel, pillarScore6, hourRange, ketQuaGio: gioResolved.ketQua, canhBaoGio, thienAt, tietKhiGio: hourPil.tietKhi, thangCanChiGio: hourPil.thangCanChi, namCanChiGio: hourPil.namCanChi, doiThang, nearTiet, hang, hangCon, lyTuong, hanhThieu, luat8: filterState.hanhTruoc !== false, cachCucHtml,
                        soGiaoDia: Math.min(...dsMenhChu.map(mc => mc.giaoInfo.soGiaoDia)), soGiaoNhan: Math.min(...dsMenhChu.map(mc => mc.giaoInfo.soGiaoNhan)), satNamToa: satNamGio });
                }

                passingHours.sort((a, b) => (THU_TU_HANG[a.hang] - THU_TU_HANG[b.hang]) || (b.lyTuong - a.lyTuong) || (b.hangCon - a.hangCon) || (b.totalScore - a.totalScore));
                if (passingHours.length > 0) {
                    filtered.push({ ...dateInfo, dayScore: Math.max(...passingHours.map(h => h.totalScore)), passingHours, soGioA: passingHours.filter(h => h.hang === 'A').length, diemHangConA: passingHours.filter(h => h.hang === 'A').reduce((n, h) => n + h.hangCon, 0), soGioB: passingHours.filter(h => h.hang === 'B').length });
                }
            }
            if (filterState.sapXep === 'tot-nhat') filtered.sort((a, b) => (b.soGioA - a.soGioA) || (b.diemHangConA - a.diemHangConA) || (b.soGioB - a.soGioB) || (b.dayScore - a.dayScore) || (a.jdn - b.jdn));

    return filtered;
}

window.applyAllFilters = function applyAllFilters() {
    if (!MOBILE_STATE.inputData) { window.showToast('⚠️ Vui lòng nhập thông tin và nhấn "XEM THÔNG TIN" trước'); return; }
    if (!window._userTriggeredApply) { window.updateFilterBadge(); return; }

    const overlay = document.getElementById('loading-overlay');
    overlay.style.display = 'flex';

    requestAnimationFrame(async () => {
        try {
            await generateAllDates();
            const d = MOBILE_STATE.inputData, filterState = getFilterState();
            MOBILE_STATE.filterState = filterState;

            const filtered = await computeFilteredDates(d, filterState);

            MOBILE_STATE.filteredDates = filtered;
            MOBILE_STATE.displayCount = 15;

            window.renderResults();
            window.updateFilterBadge();
            updateResultsStats(filtered);
            setTimeout(() => window.canhBaoIt && window.canhBaoIt(filtered, filterState), 0);
            overlay.style.display = 'none';

            const totalHours = filtered.reduce((sum, d) => sum + d.passingHours.length, 0);
            window.showToast(`✅ Đã lọc: ${filtered.length} ngày, ${totalHours} giờ`);

        } catch (err) {
            console.error(err); overlay.style.display = 'none'; window.showToast('❌ Lỗi khi lọc: ' + err.message);
        }
    });
};

function updateResultsStats(filtered) {
    document.getElementById('results-bar').style.display = 'flex';
    document.getElementById('stat-ngay').textContent = `${filtered.length} ngày`;
    document.getElementById('stat-gio').textContent = `${filtered.reduce((sum, d) => sum + d.passingHours.length, 0)} giờ`;
    document.getElementById('result-count-badge').textContent = filtered.length;
    document.getElementById('result-count-badge').style.display = 'inline-flex';
}

// ==================== BẢNG KẾT QUẢ ĐÃ CHỈNH SỬA ====================
window.renderResults = function renderResults() {
    const container = document.getElementById('results-container');
    const filtered = MOBILE_STATE.filteredDates;
    const displayCount = MOBILE_STATE.displayCount;
    const toShow = filtered.slice(0, displayCount);

    if (filtered.length === 0) {
        let lyDoGiao = '';
        try {
            const di = MOBILE_STATE.inputData, fs0 = MOBILE_STATE.filterState;
            const pre = fs0 && fs0.viec ? timViecPreset(fs0.viec) : null;
            const gm = pre ? 'theo-viec' : (fs0 && fs0.giao ? fs0.giao.mode : 'theo-viec');
            const canGiao = pre ? !!pre.giao : (gm === 'vua' || gm === 'chat');
            if (di && di.coToa && canGiao) {
                const ly = [];
                // [v3.6] Xét riêng cặp Tuổi–Tọa (đúng quẻ Tọa theo độ số) cho từng Mệnh chủ
                [di.birthInfo, di.birthInfo2].filter(Boolean).forEach(bi => {
                    const r = quanHeGiaoCanChi(bi.canChi, di.toaInfo.canChi, { queA: queMacDinhCuaCanChi(bi.canChi), queB: di.toaInfo.que });
                    const coGiao = r && (r.qv.length || r.nh.length || r.thanDuyen || r.thatTinh);
                    if (!coGiao) ly.push(`Tuổi ${bi.canChi} và Tọa ${di.toaInfo.canChi} (${di.toaInfo.que}) không giao nhau, nên không giờ nào đạt Tam Tài giao.`);
                });
                { const kn = kiemTraNamGiao(di); if (!toaGiaoLuuNien(di, di.yearInfo.canChi)) ly.push(`Tọa ${di.toaInfo.canChi} không giao quẻ lưu niên ${di.yearInfo.canChi}: theo sách (mục 8.3) năm này không có nhật khóa cho Tọa này.`); else if (kn.dayToa === 0) ly.push(`Tọa ${di.toaInfo.canChi} không giao quẻ lưu niên (Trụ Năm ${kn.truNam.map(t => t.cc).join(', ')}): theo sách (mục 8.3) năm này không có nhật khóa cho Tọa này.`); }
                if (ly.length) lyDoGiao = ly.map(x => `<p style="margin-top:10px;">${x}</p>`).join('') + (pre
                    ? `<button class="m-btn m-btn--accent m-btn--sm" onclick="window.xemChungTatGiao()">Bỏ chọn Việc, xem chung (tắt Tam Tài giao)</button>`
                    : `<button class="m-btn m-btn--accent m-btn--sm" onclick="window.tatTamTaiGiao()">Tắt Tam Tài giao và lọc lại</button>`);
            }
        } catch (e) {}
        container.innerHTML = '<div class="m-empty-state"><span style="font-size:48px;">🔍</span><p>Không tìm thấy ngày nào phù hợp với bộ lọc</p>' + lyDoGiao + '<div id="chan-doan-rong"></div></div>';
        setTimeout(() => window.chanDoanRong && window.chanDoanRong(), 0);
        document.getElementById('btn-load-more').style.display = 'none';
        return;
    }

    let html = '';
    toShow.forEach((dayInfo, idx) => { html += window.renderDayCard(dayInfo, idx); });
    container.innerHTML = html;

    document.getElementById('btn-load-more').style.display = displayCount < filtered.length ? 'flex' : 'none';
    window.updateSelectedCount();
};

// [v3.6] queChon: quẻ thực dùng của trụ (Tọa theo độ số; Can Chi lặp lấy quẻ Phụ Mẫu) → chỉ vẽ quẻ đó.
function renderSinglePillarCell(canChi, ketQuaTru, canhBao, queChon) {
    const hanhArr = getHanhFromCanChi(canChi, queChon);
    const vanArr = getVanFromCanChi(canChi, queChon);
    const ques = layDanhSachQueMobile(canChi);

    let guaHtml = renderGuaVisual(canChi, hanhArr, vanArr, queChon);

    let relationsHtml = '';
    if (ques.length === 0) {
        relationsHtml = '<div class="m-hkdq-relations">-<br>-</div>';
    } else if (!ketQuaTru || !ketQuaTru.thongTinDuocChon) {
        // [v3] Hỗn tạp = đụng nhiều họ, không phân bổ được; KXĐ = không có bằng chứng huyết thống nào.
        const honTap = ketQuaTru && ketQuaTru.trangThai === 'Hỗn tạp';
        const lyDo = ketQuaTru && ketQuaTru.lyDoKXDLabel;
        const hoLienQuan = honTap && ketQuaTru.bangChungGiaDinh && ketQuaTru.bangChungGiaDinh.length ? ` · ${ketQuaTru.bangChungGiaDinh.join(' / ')}` : '';
        relationsHtml = `<div class="m-hkdq-relations">- <span class="tc-kxd">${honTap ? 'Hỗn tạp' : 'KXĐ'}${lyDo && !honTap ? ` (${lyDo})` : ''}</span><br>${honTap ? `<span class="tc-alloc">${hoLienQuan.replace(/^ · /, '')}</span>` : '-'}</div>`;
    } else {
        const tt = ketQuaTru.thongTinDuocChon;
        const alloc = ketQuaTru.phanBo === 'phan_bo' && ketQuaTru.cacLuaChon && ketQuaTru.cacLuaChon.length > 1
            ? ` <span class="tc-alloc" title="Phân bổ tối ưu. Các cách khác cùng tối ưu: ${ketQuaTru.cacLuaChon.map(x => x.giaDinh + ' ' + x.vaiTroChiTiet).join(' | ')}">⇄</span>` : '';
        relationsHtml = `<div class="m-hkdq-relations">- ${tt.vaiTroChiTiet || '-'}${alloc}<br>- ${tt.giaDinh || '-'}</div>`;
    }
    if (canhBao) relationsHtml += renderCanhBaoNoteHtml(canhBao.tt, canhBao.xung, canhBao.doiHo, canhBao.co);

    return { canChi, guaHtml, relationsHtml };
}

window.renderDayCard = function renderDayCard(dayInfo, idx) {
    const jdn = dayInfo.jdn;
    const isSelected = MOBILE_STATE.selectedDays[jdn];
    const solarDate = `${String(dayInfo.solarDay).padStart(2, '0')}/${String(dayInfo.solarMonth).padStart(2, '0')}/${dayInfo.solarYear}`;
    const lunarDate = `${dayInfo.lunarDay}/${dayInfo.lunarMonth}${dayInfo.lunarLeap ? ' (N)' : ''}/${dayInfo.lunarYear}`;
    const dayOfWeek = NGAY_TRONG_TUAN[(jdn + 1) % 7];
    const d = MOBILE_STATE.inputData;
    
    const truNen = dayInfo._truNen, canhBaoTruNen = dayInfo._canhBaoTruNen;
    const cols = [];
    // [v3.6] Cột Tọa chỉ khi có nhập Tọa; thêm cột Tuổi 2 khi có nhập. Mỗi cột vẽ đúng quẻ bộ giải đã dùng.
    const cotNen = (title, tenTru, canChi, tn) => {
        const t = tn || truNen;
        const cb = (!tn && canhBaoTruNen && canhBaoTruNen.tt[tenTru]) ? { tt: canhBaoTruNen.tt[tenTru].map(x => TEN_TRU_NGAN[x]), xung: canhBaoTruNen.xung[tenTru].map(x => TEN_TRU_NGAN[x]) } : null;
        return { title, ...renderSinglePillarCell(canChi, t && t.ketQua[tenTru], cb, t && t.queChinh[tenTru]) };
    };
    cols.push(cotNen('TUỔI', 'Trụ Tuổi', d.birthInfo.canChi));
    if (d.birthInfo2 && dayInfo._truNen2) cols.push(cotNen('TUỔI 2', 'Trụ Tuổi', d.birthInfo2.canChi, dayInfo._truNen2));
    if (d.coToa) cols.push(cotNen('TỌA', 'Trụ Tọa', d.toaInfo.canChi));
    cols.push(cotNen('NGÀY', 'Trụ Ngày', dayInfo.dayCanChi));
    cols.push(cotNen('THÁNG', 'Trụ Tháng', dayInfo.thangCanChiTK));
    cols.push(cotNen('NĂM', 'Trụ Năm', dayInfo.namCanChiTK));

    dayInfo.passingHours.forEach((h, index) => {
        const hourKey = `${jdn}_${h.chi}`;
        const isHourSelected = MOBILE_STATE.selectedHours[hourKey];
        const qnLabel = h.thienAt ? (h.thienAt.indexOf('Dương') === 0 ? 'DQN' : 'AQN') : '';
        const qnHtml = qnLabel ? `<span class="m-hour-qn" title="Thiên Ất Quý Nhân (${h.thienAt})">★${qnLabel}</span>` : '';
        const titleHtml = `<div class="m-hour-title" onclick="window.toggleHourSelect(event, '${hourKey}', '${h.chi}', this)">
                <span class="m-hour-name">GIỜ ${h.chi.toUpperCase()} ${h.hang ? `<span class="tc-hang tc-hang--${h.hang}">${h.hang}</span>` : ''}${h.lyTuong ? '<span class="tc-hangcon tc-hangcon--3">Lý tưởng</span>' : ''}${h.hangCon ? `<span class="tc-hangcon tc-hangcon--${h.hangCon}">Tứ trụ ${HANG_CON_TEN[h.hangCon].toLowerCase()}</span>` : ''}${qnHtml}${h.doiThang ? '<span class="m-hour-doi" title="Giờ này đã sang Tiết mới: Tháng ' + h.thangCanChiGio + ', Năm ' + h.namCanChiGio + '">⚑</span>' : ''}</span>
                <span class="m-hour-range">${h.hourRange || ''}</span>
                <span class="m-hour-score">🔆 ${h.pillarScore6}</span>
                <span class="m-hour-check" id="chk-hr-${hourKey}">${isHourSelected ? '✅' : '☐'}</span>
            </div>`;
        cols.push({ title: titleHtml, extra: h.cachCucHtml || '', ...renderSinglePillarCell(h.hourCanChi, h.ketQuaGio, h.canhBaoGio, h.queGio) });
    });

    return `
        <div class="m-day-card ${isSelected ? 'selected' : ''}" id="day-card-${jdn}">
            <div class="m-day-header" onclick="window.toggleDayExpand(${jdn})">
                <div class="m-day-header-top">
                    <div class="m-day-select" onclick="window.toggleDaySelect(event, ${jdn}, this)">
                        <div class="m-checkbox ${isSelected ? 'checked' : ''}"></div>
                    </div>
                    <div class="m-day-title">
                        <span class="m-solar-date">${solarDate}</span>
                        <span class="m-day-dow">(${dayOfWeek})</span>
                    </div>
                    <div class="m-lunar-badge">Âm Lịch: ${lunarDate}</div>
                </div>
                <div class="m-day-header-bot">
                    <span><strong>Ngày:</strong> ${dayInfo.dayCanChi} (Tháng âm ${dayInfo.monthCanChi})</span>
                    <span><strong>Tiết:</strong> ${dayInfo.tietKhi} (Tháng Tiết: ${dayInfo.tietKhiMonth || 'N/A'} · ${dayInfo.thangCanChiTK})</span>
                    <span><strong>Chính Ngọ:</strong> ${dayInfo.chinhNgo || 'N/A'}</span>
                    <span class="m-day-score"><strong>🔆 </strong> ${dayInfo.pillarScore5 ?? 0}</span>
                </div>
                ${buildDayNotesHtml(dayInfo)}
            </div>
            
            <div class="m-day-body" id="day-body-${jdn}">
                <div class="m-hkdq-table-wrap">
                    <table class="m-hkdq-table">
                        <thead>
                            <tr>${cols.map(c => `<th>${c.title}</th>`).join('')}</tr>
                            <tr class="row-canchi">${cols.map(c => `<td>${c.canChi}</td>`).join('')}</tr>
                        </thead>
                        <tbody>
                            <tr class="row-gua">${cols.map(c => `<td>${c.guaHtml}</td>`).join('')}</tr>
                            <tr class="row-relations">${cols.map(c => `<td>${c.relationsHtml}</td>`).join('')}</tr>
                            <tr class="row-cachcuc">${cols.map(c => `<td>${c.extra || ''}</td>`).join('')}</tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>`;
};

window.toggleDayExpand = function toggleDayExpand(jdn) {
    const body = document.getElementById('day-body-' + jdn);
    if (!body) return;
    body.classList.toggle('open');
};

window.toggleDaySelect = function toggleDaySelect(event, jdn, el) {
    if(event) event.stopPropagation();
    if (MOBILE_STATE.selectedDays[jdn]) {
        delete MOBILE_STATE.selectedDays[jdn];
        Object.keys(MOBILE_STATE.selectedHours).forEach(k => {
            if (k.startsWith(jdn + '_')) delete MOBILE_STATE.selectedHours[k];
        });
    } else {
        MOBILE_STATE.selectedDays[jdn] = true;
        const dayInfo = MOBILE_STATE.filteredDates.find(d => d.jdn === jdn);
        if (dayInfo) {
            dayInfo.passingHours.forEach(h => {
                MOBILE_STATE.selectedHours[jdn + '_' + h.chi] = true;
            });
        }
    }
    window.updateDayCardUI(jdn);
    window.updateSelectedCount();
};

window.toggleHourSelect = function toggleHourSelect(event, hourKey, chi, el) {
    if(event) event.stopPropagation();
    const isSelected = MOBILE_STATE.selectedHours[hourKey];
    if (isSelected) {
        delete MOBILE_STATE.selectedHours[hourKey];
    } else {
        MOBILE_STATE.selectedHours[hourKey] = true;
    }
    const chk = document.getElementById(`chk-hr-${hourKey}`);
    if(chk) chk.textContent = MOBILE_STATE.selectedHours[hourKey] ? '✅' : '☐';
    window.updateSelectedCount();
};

window.updateDayCardUI = function updateDayCardUI(jdn) {
    const idx = MOBILE_STATE.filteredDates.findIndex(d => d.jdn === jdn);
    if (idx >= 0 && idx < MOBILE_STATE.displayCount) {
        const dayInfo = MOBILE_STATE.filteredDates[idx];
        const cardEl = document.getElementById('day-card-' + jdn);
        if (cardEl && dayInfo) {
            const isOpen = cardEl.querySelector('.m-day-body').classList.contains('open');
            cardEl.outerHTML = window.renderDayCard(dayInfo, idx);
            if(isOpen) {
                document.getElementById('day-body-' + jdn).classList.add('open');
            }
        }
    }
};

window.updateSelectedCount = function updateSelectedCount() {
    // [SỬA] Trước đây đếm số GIỜ đã chọn — nay chỉ đếm số NGÀY đã chọn theo yêu cầu.
    const totalSelectedDays = Object.keys(MOBILE_STATE.selectedDays).length;
    const el = document.getElementById('selected-count');
    if (el) el.textContent = totalSelectedDays;
};

window.loadMoreResults = function loadMoreResults() {
    MOBILE_STATE.displayCount += 15;
    window.renderResults();
};

// ==================== DETAIL MODAL ====================
window.showDetailModal = function showDetailModal(jdn, chi) {
    const dayInfo = MOBILE_STATE.filteredDates.find(d => d.jdn === jdn);
    if (!dayInfo) return;
    const hourData = dayInfo.passingHours.find(h => h.chi === chi);
    if (!hourData) return;
    const content = document.getElementById('detail-modal-content');
    content.innerHTML = `<div class="m-detail-block"><div class="m-detail-block-title">⏰ CHI TIẾT GIỜ</div><p>Bạn đã chọn Giờ ${chi}. Bảng ngang đã hiển thị đầy đủ Quẻ HKĐQ.</p></div>`;
    document.getElementById('detail-modal-title').textContent = `Giờ ${chi} - ${dayInfo.dayCanChi}`;
    document.getElementById('detail-modal').style.display = 'flex';
};
window.closeDetailModal = function closeDetailModal() { document.getElementById('detail-modal').style.display = 'none'; };

// ==================== SELECTED LIST ====================
window.showSelectedList = function showSelectedList() {
    const sheet = document.getElementById('selected-sheet'), content = document.getElementById('selected-list-content');
    const selectedDays = Object.keys(MOBILE_STATE.selectedDays).map(Number), selectedHours = Object.keys(MOBILE_STATE.selectedHours);
    if (selectedHours.length === 0) { content.innerHTML = '<p class="m-empty-text">Chưa có ngày/giờ nào được chọn</p>'; } 
    else {
        let html = '';
        selectedDays.forEach(jdn => {
            const dayInfo = MOBILE_STATE.filteredDates.find(d => d.jdn === jdn) || MOBILE_STATE.allDates.find(d => d.jdn === jdn);
            if (!dayInfo) return;
            const solarDate = `${String(dayInfo.solarDay).padStart(2, '0')}/${String(dayInfo.solarMonth).padStart(2, '0')}/${dayInfo.solarYear}`;
            const hoursForDay = selectedHours.filter(k => k.startsWith(jdn + '_')).map(k => k.split('_')[1]);
            html += `<div class="m-selected-item"><div class="m-selected-item-info"><b>${solarDate}</b> – ${dayInfo.dayCanChi}<br><small class="text-gold">Giờ: ${hoursForDay.join(', ') || 'Tất cả'}</small></div><span class="m-selected-item-remove" onclick="window.deselectDay(${jdn})">🗑️</span></div>`;
        });
        content.innerHTML = html;
    }
    sheet.style.display = 'flex';
};

window.hideSelectedList = function hideSelectedList() { document.getElementById('selected-sheet').style.display = 'none'; };
window.deselectDay = function deselectDay(jdn) {
    delete MOBILE_STATE.selectedDays[jdn];
    Object.keys(MOBILE_STATE.selectedHours).forEach(k => { if (k.startsWith(jdn + '_')) delete MOBILE_STATE.selectedHours[k]; });
    window.updateSelectedCount(); window.showSelectedList(); window.updateDayCardUI(jdn);
};

// ==================== CLEAR ALL FILTERS ====================
window.clearAllFilters = function clearAllFilters() {
    document.querySelectorAll('.m-filter-item input[type="checkbox"]').forEach(cb => cb.checked = false);
    document.querySelectorAll('.m-chip.active').forEach(chip => chip.classList.remove('active'));
    document.querySelectorAll('.m-pair-chip.active').forEach(chip => chip.classList.remove('active'));
    { const gm = document.getElementById('giao-mode'); if (gm) gm.value = 'theo-viec'; const hm = document.getElementById('hang-min'); if (hm) hm.value = 'tat'; const mc0 = document.getElementById('muc-chuan'); if (mc0) mc0.value = 'chuan'; const sx = document.getElementById('sap-xep'); if (sx) sx.value = 'lich'; const ev = document.getElementById('m-event'); if (ev) { ev.value = ''; if (window.onViecChange) window.onViecChange(); } }

    MOBILE_STATE.selectedMonths = Array.from({ length: 12 }, (_, i) => i + 1);
    buildMonthGrid();
    document.querySelectorAll('.m-select-all-btn').forEach(btn => btn.textContent = '✅ Chọn tất cả');

    MOBILE_STATE.filteredDates = [];
    MOBILE_STATE.displayCount = 15;
    MOBILE_STATE.filterState = null;
    
    document.getElementById('results-container').innerHTML = '<div class="m-empty-state"><span style="font-size:48px;">🔍</span><p>Hãy qua màn hình Bộ Lọc và nhấn "ÁP DỤNG" để chọn ngày.</p></div>';
    document.getElementById('results-bar').style.display = 'none';
    document.getElementById('btn-load-more').style.display = 'none';
    document.getElementById('result-count-badge').style.display = 'none';
    window.updateFilterBadge();
    window.showToast('🗑️ Đã xóa tất cả bộ lọc');
};

// ==================== PRINT ====================
// [MỚI] Bảng chi tiết cho 1 ngày trong bản IN — giống hệt cấu trúc bảng ở tab Kết Quả (Can Chi +
// Quẻ HKĐQ của Tuổi/Tọa/Ngày/Tháng/Năm + các Giờ), NHƯNG: (1) chỉ đưa vào những Giờ đã được chọn
// (bỏ Giờ chưa chọn), (2) không có dòng Gia Đình/Vai Trò/Ghi chú theo yêu cầu.
function buildPrintDayTable(dayInfo) {
    const jdn = dayInfo.jdn;
    const d = MOBILE_STATE.inputData;
    const truNen = dayInfo._truNen;
    const cols = [];
    const cotNen = (title, tenTru, canChi, tn) => { const t = tn || truNen; return { title, ...renderSinglePillarCell(canChi, t && t.ketQua[tenTru], null, t && t.queChinh[tenTru]) }; };
    cols.push(cotNen('TUỔI', 'Trụ Tuổi', d.birthInfo.canChi));
    if (d.birthInfo2 && dayInfo._truNen2) cols.push(cotNen('TUỔI 2', 'Trụ Tuổi', d.birthInfo2.canChi, dayInfo._truNen2));
    if (d.coToa) cols.push(cotNen('TỌA', 'Trụ Tọa', d.toaInfo.canChi));
    cols.push(cotNen('NGÀY', 'Trụ Ngày', dayInfo.dayCanChi));
    cols.push(cotNen('THÁNG', 'Trụ Tháng', dayInfo.thangCanChiTK));
    cols.push(cotNen('NĂM', 'Trụ Năm', dayInfo.namCanChiTK));

    (dayInfo.passingHours || []).forEach(h => {
        if (!MOBILE_STATE.selectedHours[`${jdn}_${h.chi}`]) return; // chỉ Giờ đã chọn
        const qnLabel = h.thienAt ? (h.thienAt.indexOf('Dương') === 0 ? 'DQN' : 'AQN') : '';
        const qnHtml = qnLabel ? `<span class="m-hour-qn">★${qnLabel}</span>` : '';
        const titleHtml = `<div class="m-hour-title">
                <span class="m-hour-name">GIỜ ${h.chi.toUpperCase()} ${qnHtml}</span>
                <span class="m-hour-range">${h.hourRange || ''}</span>
                ${h.doiThang ? `<span class="m-hour-range">⚑ Tháng ${h.thangCanChiGio} · Năm ${h.namCanChiGio}</span>` : ''}
                <span class="m-hour-score">🔆 ${h.pillarScore6}</span>
            </div>`;
        cols.push({ title: titleHtml, ...renderSinglePillarCell(h.hourCanChi, h.ketQuaGio, null, h.queGio) });
    });

    const solarDate = `${String(dayInfo.solarDay).padStart(2, '0')}/${String(dayInfo.solarMonth).padStart(2, '0')}/${dayInfo.solarYear}`;
    const lunarDate = `${dayInfo.lunarDay}/${dayInfo.lunarMonth}${dayInfo.lunarLeap ? ' (N)' : ''}/${dayInfo.lunarYear}`;
    const dayOfWeek = NGAY_TRONG_TUAN[(jdn + 1) % 7];

    return `
        <div class="m-print-day">
            <div class="m-print-day-head">
                <span class="m-print-day-date">${solarDate} (${dayOfWeek}) · Âm Lịch: ${lunarDate}</span>
                <span class="m-print-day-meta">${dayInfo.dayCanChi} · Tiết: ${dayInfo.tietKhi} · Chính Ngọ: ${dayInfo.chinhNgo || 'N/A'}</span>
            </div>
            ${buildDayNotesHtml(dayInfo)}
            <div class="m-hkdq-table-wrap">
                <table class="m-hkdq-table">
                    <thead>
                        <tr>${cols.map(c => `<th>${c.title}</th>`).join('')}</tr>
                        <tr class="row-canchi">${cols.map(c => `<td>${c.canChi}</td>`).join('')}</tr>
                    </thead>
                    <tbody>
                        <tr class="row-gua">${cols.map(c => `<td>${c.guaHtml}</td>`).join('')}</tr>
                    </tbody>
                </table>
            </div>
        </div>`;
}

window.printSelected = function printSelected() {
    const selectedDays = Object.keys(MOBILE_STATE.selectedDays).map(Number), selectedHours = Object.keys(MOBILE_STATE.selectedHours);
    if (selectedHours.length === 0) { window.showToast('⚠️ Chưa chọn ngày/giờ nào để in'); return; }

    // [SỬA] #print-selected-content trước đây không tồn tại trong trang → dòng dưới ném lỗi và
    // window.print() không bao giờ chạy tới (nút "In" coi như không hoạt động). Đã bổ sung div
    // này trong index.html. Nội dung in gồm: (1) ghi chú cho khách [GHICHUCHOKHACH.js], (2) danh
    // sách ngày giờ đã chọn [khối này — bảng chi tiết đầy đủ như tab Kết Quả, chỉ Giờ đã chọn,
    // không có dòng Gia Đình/Vai Trò/Ghi chú], (3) ấn triện + chữ ký [tĩnh, có sẵn trong index.html].
    const printContent = document.getElementById('print-selected-content');
    if (!printContent) { window.showToast('⚠️ Thiếu khối in — vui lòng tải lại trang'); return; }

    let html = '<h3>Danh Sách Ngày Giờ Đã Chọn</h3>';
    selectedDays.sort((a, b) => a - b).forEach(jdn => {
        const dayInfo = MOBILE_STATE.filteredDates.find(d => d.jdn === jdn) || MOBILE_STATE.allDates.find(d => d.jdn === jdn);
        if (!dayInfo || !dayInfo.passingHours) return;
        const hasSelectedHour = dayInfo.passingHours.some(h => MOBILE_STATE.selectedHours[jdn + '_' + h.chi]);
        if (!hasSelectedHour) return;
        html += buildPrintDayTable(dayInfo);
    });
    printContent.innerHTML = html;
    if (typeof window.renderPrintNoteKhach === 'function') window.renderPrintNoteKhach();   // dựng lại ghi chú theo lần xem hiện tại

    // [SỬA] Trước đây có đoạn JS đo độ rộng chữ "TIEN.TQN" rồi gán width/height cho ấn triện qua
    // inline style. Vấn đề: (1) nếu đo sai lúc chạy (do timing/ngữ cảnh hiển thị) sẽ ghi đè NHẦM
    // lên đúng kích thước 96px đã đặt cứng trong CSS — vì inline style luôn thắng CSS thường; (2)
    // nếu người dùng in bằng cách khác (share/print trực tiếp của trình duyệt, không qua nút này)
    // thì đoạn JS này không chạy, ảnh lại to theo kích thước gốc. Nay bỏ hẳn — để CSS (mobile-style.css,
    // .m-print-seal: 96x96px, khớp đúng độ rộng "TIEN.TQN" cỡ 20px đậm) là nơi DUY NHẤT quyết định
    // kích thước, luôn nhất quán bất kể in bằng cách nào.
    window.print();
};

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
    const nowYear = new Date().getFullYear();
    const viewYearInput = document.getElementById('m-view-year');
    if (viewYearInput && !viewYearInput.value) viewYearInput.value = nowYear;

    createViecSelect();
    createFilterUI();
    ['m-birth-year', 'm-birth-year-2', 'm-toa-do', 'm-view-year', 'm-event', 'm-location'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('keyup', (e) => { if (e.key === 'Enter') window.handleViewResult(); });
    });
    document.querySelector('.m-modal-overlay')?.addEventListener('click', window.closeDetailModal);
    document.querySelector('.m-sheet-overlay')?.addEventListener('click', window.hideSelectedList);
    window.updateFilterBadge();
});