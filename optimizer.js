// ==========================================
// OPTIMIZER.JS - Bảng điểm trọng số cho quan hệ Hành / Vận
// ==========================================
// [v3.7] Các hàm tối ưu 4 trụ / 6 trụ cũ không còn được gọi nên đã xóa; bộ giải 6 trụ hiện nằm ở huyenkhong.js.

// ---------- BẢNG ĐIỂM TRỌNG SỐ ----------
const SCORE_MAP = {
    "Hợp Thập": 10, "Hợp Ngũ": 8, "Hợp Thập Ngũ": 8,
    "Cùng Quái": 8, "Hà Đồ": 6, "Điên Đảo Ai Tinh": 6,
    "Sinh Nhập": 5, "Khắc Nhập": 3
};

function getBestScore(rels) {
    return rels.length > 0 ? Math.max(...rels.map(r => SCORE_MAP[r] || 0)) : 0;
}

function getBestRelName(rels) {
    return rels.length > 0 ? rels.reduce((a, b) => (SCORE_MAP[a] || 0) > (SCORE_MAP[b] || 0) ? a : b) : '';
}







