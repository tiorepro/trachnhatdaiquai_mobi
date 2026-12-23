// ==========================================
// GHICHUCHOKHACH.JS - Ghi chú in cho khách
// ==========================================
// [SỬA] Bản cũ ghi cứng địa điểm "TP. Hồ Chí Minh" và còn dòng "3...." bỏ dở.
// Nay nội dung lấy từ chính lần xem hiện tại (địa điểm, tuổi, tọa, việc) và được dựng lại ngay trước khi in.
function escapeHtmlNote(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

window.renderPrintNoteKhach = function renderPrintNoteKhach() {
    const el = document.getElementById("print-note-khach");
    if (!el) return;
    const st = (window.MOBILE_STATE && window.MOBILE_STATE.inputData) || null;
    const evInput = document.getElementById('m-event');
    const viec = evInput ? evInput.value.trim() : '';
    const diaDiem = st && st.locationName ? st.locationName.trim() : '';

    const thongTin = [];
    if (st) {
        thongTin.push(`Tuổi xem: ${escapeHtmlNote(st.birthYear)} (${escapeHtmlNote(st.birthInfo.canChi)})`);
        // [v3.6] Tuổi xem 2 và Tọa đều không bắt buộc
        if (st.birthInfo2) thongTin.push(`Tuổi xem 2: ${escapeHtmlNote(st.birthYear2)} (${escapeHtmlNote(st.birthInfo2.canChi)})`);
        if (st.toaInfo) thongTin.push(`Tọa: ${escapeHtmlNote(st.toaDo)}° (${escapeHtmlNote(st.toaInfo.son)}, ${escapeHtmlNote(st.toaInfo.huong)})`);
        thongTin.push(`Năm xem: ${escapeHtmlNote(st.viewYear)}`);
    }
    if (viec) thongTin.push(`Việc: ${escapeHtmlNote(viec)}`);
    if (diaDiem) thongTin.push(`Địa điểm: ${escapeHtmlNote(diaDiem)}`);

    // [v3.7.2] Viết lại lời giới thiệu và lưu ý cho gọn, rõ (nội dung giữ nguyên ý).
    const dong2 = diaDiem
        ? `Giờ đã tính theo địa điểm "${escapeHtmlNote(diaDiem)}"; nếu đổi nơi khởi sự, xin báo lại để chỉnh giờ.`
        : `Giờ chưa hiệu chỉnh theo địa phương vì chưa có địa điểm; xin báo lại nơi khởi sự để chỉnh giờ.`;

    el.innerHTML = `
        <h2>ĐẮC THIÊN KHÍ - VẠN SỰ AN</h2>
        ${thongTin.length ? `<p><b>${thongTin.join(' · ')}</b></p>` : ''}
        <p>Những ngày giờ dưới đây được chọn riêng cho quý gia chủ theo phép Trạch nhật Huyền Không Đại Quái, cân nhắc sự giao hòa của Thiên (ngày giờ), Địa (vị trí khởi sự) và Nhân (tuổi), để công việc được cát tường, hanh thông.</p>
        <p>Xin khởi sự đúng trong khung giờ đã ghi để mọi việc thuận lợi, viên mãn.</p>

        <p><b>Lưu ý</b></p>
            <p>1. Ngày giờ chỉ dùng cho đúng tuổi, đúng vị trí khởi sự và đúng việc đã ghi; tuổi khác hoặc việc khác xin không dùng.</p>
            <p>2. Giờ tốt tính theo mặt trời, nên khung giờ thực tế thay đổi theo nơi chốn và mùa trong năm. ${dong2}</p>
            <p>3. Với các việc như xuất hành, cúng lễ, có thể xuất phát hoặc quay mặt về hướng Tài thần hay Hỷ thần để thêm phần tốt.</p>
        <p>Trân trọng.</p>
        `;
};

document.addEventListener("DOMContentLoaded", function() { window.renderPrintNoteKhach(); });
