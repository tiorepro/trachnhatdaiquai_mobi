// ==========================================
// CALENDAR.JS - Lịch pháp thiên văn
// ==========================================
// Chuyển đổi Dương lịch ↔ Âm lịch, tính JDN,
// Tiết khí, Can Chi ngày/giờ/tháng/năm.

// ---------- TIỆN ÍCH ----------
function INT(d) { return Math.floor(d); }

// ---------- JULIAN DAY NUMBER ----------
function getJulianDayNumber(dd, mm, yy) {
    const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) {
        jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    }
    return jd;
}

// JDN → Gregorian
function jdnToGregorian(jdn) {
    let j = jdn + 32044, g = INT(j / 146097), dg = j % 146097;
    let c = INT((INT(dg / 36524) + 1) * 3 / 4), dc = dg - c * 36524;
    let b = INT(dc / 1461), db = dc % 1461;
    let a = INT((INT(db / 365) + 1) * 3 / 4), da = db - a * 365;
    let y = g * 400 + c * 100 + b * 4 + a;
    let m = INT((da * 5 + 308) / 153) - 2;
    let d = da - INT((m + 4) * 153 / 5) + 122;
    let year = y - 4800 + INT((m + 2) / 12);
    let month = (m + 2) % 12 + 1;
    let day = d + 1;
    return { year, month, day };
}

// ---------- SÓC (NEW MOON) ----------
function getNewMoonDay(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = Math.PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3
            + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M)
           - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr)
           - 0.0004 * Math.sin(dr * 3 * Mpr) + 0.0104 * Math.sin(dr * 2 * F)
           - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr))
           + 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M))
           - 0.0006 * Math.sin(dr * (2 * F + Mpr)) + 0.0010 * Math.sin(dr * (2 * F - Mpr))
           + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    let deltat = (T < -11)
        ? (0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3)
        : (-0.000278 + 0.000265 * T + 0.000262 * T2);
    return INT(Jd1 + C1 - deltat + 0.5 + TIME_ZONE / 24);
}

// ---------- KINH ĐỘ MẶT TRỜI ----------
function getSunLongitude(jdn) {
    const T = (jdn - 2451545.5 - TIME_ZONE / 24) / 36525, T2 = T * T, dr = Math.PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    const DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M)
             + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M)
             + 0.000290 * Math.sin(dr * 3 * M);
    let L = L0 + DL;
    while (L < 0) L += 360;
    while (L >= 360) L -= 360;
    return L;
}


// =====================================================================
// THIÊN VĂN CHÍNH XÁC: KINH ĐỘ BIỂU KIẾN CỦA MẶT TRỜI (VSOP87 rút gọn)
// =====================================================================
// [MỚI] Thay cho công thức cũ (sai số tới ~15 phút, và chỉ tính tại 0h mỗi ngày).
// Dùng để xác định THỜI ĐIỂM giao Tiết/Khí chính xác (sai số < 1 phút so với
// các mốc xuân phân, hạ chí, thu phân, đông chí 2024-2026 đã đối chiếu).
// Kinh độ hiệu chỉnh: nhiễu động hành tinh + quang sai + chương động + ΔT.
const VSOP_L0=[[175347046,0,0],[3341656,4.6692568,6283.07585],[34894,4.6261,12566.1517],[3497,2.7441,5753.3849],[3418,2.8289,3.5231],[3136,3.6277,77713.7715],[2676,4.4181,7860.4194],[2343,6.1352,3930.2097],[1324,0.7425,11506.7698],[1273,2.0371,529.691],[1199,1.1096,1577.3435],[990,5.233,5884.927],[902,2.045,26.298],[857,3.508,398.149],[780,1.179,5223.694],[753,2.533,5507.553],[505,4.583,18849.228],[492,4.205,775.523],[357,2.92,0.067],[317,5.849,11790.629],[284,1.899,796.298],[271,0.315,10977.079],[243,0.345,5486.778],[206,4.806,2544.314],[205,1.869,5573.143],[202,2.458,6069.777],[156,0.833,213.299],[132,3.411,2942.463],[126,1.083,20.775],[115,0.645,0.98],[103,0.636,4694.003],[102,0.976,15720.839],[102,4.267,7.114],[99,6.21,2146.17],[98,0.68,155.42],[86,5.98,161000.69],[85,1.3,6275.96],[85,3.67,71430.7],[80,1.81,17260.15],[79,3.04,12036.46],[75,1.76,5088.63],[74,3.5,3154.69],[74,4.68,801.82],[70,0.83,9437.76],[62,3.98,8827.39],[61,1.82,7084.9],[57,2.78,6286.6],[56,4.39,14143.5],[56,3.47,6279.55],[52,0.19,12139.55],[52,1.33,1748.02],[51,0.28,5856.48],[49,0.49,1194.45],[41,5.37,8429.24],[41,2.4,19651.05],[39,6.17,10447.39],[37,6.04,10213.29],[37,2.57,1059.38],[36,1.71,2352.87],[36,1.78,6812.77],[33,0.59,17789.85],[30,0.44,83996.85],[30,2.74,1349.87],[25,3.16,4690.48]];
const VSOP_L1=[[628331966747,0,0],[206059,2.678235,6283.07585],[4303,2.6351,12566.1517],[425,1.59,3.523],[119,5.796,26.298],[109,2.966,1577.344],[93,2.59,18849.23],[72,1.14,529.69],[68,1.87,398.15],[67,4.41,5507.55],[59,2.89,5223.69],[56,2.17,155.42],[45,0.4,796.3],[36,0.47,775.52],[29,2.65,7.11],[21,5.34,0.98],[19,1.85,5486.78],[19,4.97,213.3],[17,2.99,6275.96],[16,0.03,2544.31],[16,1.43,2146.17],[15,1.21,10977.08],[12,2.83,1748.02],[12,3.26,5088.63],[12,5.27,1194.45],[12,2.08,4694],[11,0.77,553.57],[10,1.3,6286.6],[10,4.24,1349.87],[9,2.7,242.73],[9,5.64,951.72],[8,5.3,2352.87],[6,2.65,9437.76],[6,4.67,4690.48]];
const VSOP_L2=[[52919,0,0],[8720,1.0721,6283.0758],[309,0.867,12566.152],[27,0.05,3.52],[16,5.19,26.3],[16,3.68,155.42],[10,0.76,18849.23],[9,2.06,77713.77],[7,0.83,775.52],[5,4.66,1577.34],[4,1.03,7.11],[4,3.44,5573.14],[3,5.14,796.3],[3,6.05,5507.55],[3,1.19,242.73],[3,6.12,529.69],[3,0.31,398.15],[3,2.28,553.57],[2,4.38,5223.69],[2,3.75,0.98]];
const VSOP_L3=[[289,5.844,6283.076],[35,0,0],[17,5.49,12566.15],[3,5.2,155.42],[1,4.72,3.52],[1,5.3,18849.23],[1,5.97,242.73]];
const VSOP_L4=[[114,3.142,0],[8,4.13,6283.08],[1,3.84,12566.15]];
const VSOP_L5=[[1,3.14,0]];
const vsopSum=(a,t)=>a.reduce((s,[A,B,C])=>s+A*Math.cos(B+C*t),0);

function vsopSumAll(tau) {
    return (vsopSum(VSOP_L0, tau) + vsopSum(VSOP_L1, tau) * tau + vsopSum(VSOP_L2, tau) * tau * tau
          + vsopSum(VSOP_L3, tau) * Math.pow(tau, 3) + vsopSum(VSOP_L4, tau) * Math.pow(tau, 4)
          + vsopSum(VSOP_L5, tau) * Math.pow(tau, 5)) / 1e8;
}

// ΔT = TT - UT (giây), đa thức Espenak & Meeus
function getDeltaT(year) {
    let t;
    if (year < 1900) { t = (year - 1820) / 100; return -20 + 32 * t * t; }
    if (year < 1920) { t = year - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t ** 3 - 0.000197 * t ** 4; }
    if (year < 1941) { t = year - 1920; return 21.20 + 0.84493 * t - 0.076100 * t * t + 0.0020936 * t ** 3; }
    if (year < 1961) { t = year - 1950; return 29.07 + 0.407 * t - t * t / 233 + t ** 3 / 2547; }
    if (year < 1986) { t = year - 1975; return 45.45 + 1.067 * t - t * t / 260 - t ** 3 / 718; }
    if (year < 2005) { t = year - 2000; return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5; }
    if (year < 2050) { t = year - 2000; return 62.92 + 0.32217 * t + 0.005589 * t * t; }
    if (year <= 2150) { return -20 + 32 * ((year - 1820) / 100) ** 2 - 0.5628 * (2150 - year); }
    t = (year - 1820) / 100; return -20 + 32 * t * t;
}

// Kinh độ biểu kiến của Mặt Trời (độ) tại JD theo giờ UT
function getSunApparentLongitudeJD(jdUT) {
    const dr = Math.PI / 180;
    const jde = jdUT + getDeltaT(2000 + (jdUT - 2451545) / 365.25) / 86400;
    const tau = (jde - 2451545) / 365250, T = tau * 10;
    let lam = vsopSumAll(tau) / dr + 180;
    lam += -0.09033 / 3600;                                   // chuyển về hệ FK5
    const om = 125.04452 - 1934.136261 * T;
    const Ls = 280.4665 + 36000.7698 * T, Lm = 218.3165 + 481267.8813 * T;
    const dpsi = (-17.20 * Math.sin(om * dr) - 1.32 * Math.sin(2 * Ls * dr)
                 - 0.23 * Math.sin(2 * Lm * dr) + 0.21 * Math.sin(2 * om * dr)) / 3600;
    lam += dpsi - 20.4898 / 3600;                              // chương động + quang sai
    return ((lam % 360) + 360) % 360;
}

// "JD địa phương": JD UT + 7h. Ngày JDN n trải từ n-0.5 (0h) đến n+0.5 (24h); n là 12h trưa.
function localJDToUT(jdLocal) { return jdLocal - TIME_ZONE / 24; }
function localJDToJDN(jdLocal) { return INT(jdLocal + 0.5); }
function formatLocalHM(jdLocal) {
    const mins = Math.round((jdLocal + 0.5 - INT(jdLocal + 0.5)) * 1440) % 1440;
    return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
}

// Tìm thời điểm (JD địa phương) Mặt Trời tới kinh độ target quanh jdGuess (±8 ngày)
function findSunLongitudeLocalJD(targetDeg, jdLocalGuess) {
    let lo = jdLocalGuess - 8, hi = jdLocalGuess + 8;
    const f = (jl) => ((getSunApparentLongitudeJD(localJDToUT(jl)) - targetDeg + 540) % 360) - 180;
    for (let i = 0; i < 50; i++) {
        const mid = (lo + hi) / 2;
        if (f(mid) < 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
}

// 24 Tiết Khí của một năm dương lịch, thời điểm chính xác (JD địa phương).
// TIET_KHI[i] ứng với kinh độ 15°*i (i chẵn = Khí, i lẻ = Tiết).
const tietKhiInstantCache = {};
function getTietKhiInstants(year) {
    if (tietKhiInstantCache[year]) return tietKhiInstantCache[year];
    const base = getJulianDayNumber(20, 3, year);
    const list = [];
    for (let i = 0; i < 24; i++) {
        const off = (i < 19 ? i : i - 24) * 15.2184;
        const jl = findSunLongitudeLocalJD(15 * i, base + off);
        list.push({ idx: i, name: TIET_KHI[i], lon: 15 * i, isTiet: (i % 2 === 1), jdLocal: jl });
    }
    list.sort((a, b) => a.jdLocal - b.jdLocal);
    return tietKhiInstantCache[year] = list;
}

// Tiết Khí đang hiệu lực tại một thời điểm (JD địa phương)
function getTietKhiAtLocalJD(jdLocal) {
    const lon = getSunApparentLongitudeJD(localJDToUT(jdLocal));
    const idx = INT(lon / 15) % 24;
    return { idx, name: TIET_KHI[idx] };
}

// Các lần giao Tiết/Khí rơi trong một ngày (JDN địa phương)
function getTietKhiChangesInDay(jdn) {
    const y = jdnToGregorian(jdn).year;
    return getTietKhiInstants(y).filter(t => localJDToJDN(t.jdLocal) === jdn)
        .map(t => ({ ...t, hm: formatLocalHM(t.jdLocal) }));
}

// Thời điểm Lập Xuân (JD địa phương) của năm dương lịch
function getLapXuanLocalJD(year) {
    return getTietKhiInstants(year).find(t => t.name === 'Lập xuân').jdLocal;
}

// Trụ Tháng + Trụ Năm theo Tiết Khí, tại đúng một thời điểm.
// Năm đổi tại Lập Xuân, tháng đổi tại mỗi Tiết (không theo mùng 1 âm lịch).
function getMonthYearPillarsAtLocalJD(jdLocal) {
    const jdn = localJDToJDN(jdLocal);
    const solarYear = jdnToGregorian(jdn).year;
    const term = getTietKhiAtLocalJD(jdLocal);
    const tietKhiYear = jdLocal < getLapXuanLocalJD(solarYear) ? solarYear - 1 : solarYear;
    const monthNum = parseInt(TIET_KHI_MONTH_MAP[term.name]);
    const canNamIdx = (tietKhiYear + 6) % 10;
    const canThangDau = [2, 4, 6, 8, 0][canNamIdx % 5];
    const canThang = THIEN_CAN[(canThangDau + monthNum - 1) % 10];
    return {
        tietKhi: term.name, tietKhiIdx: term.idx, tietKhiMonth: monthNum, tietKhiYear,
        thangCanChi: canThang + ' ' + tietKhiMonthChi[monthNum - 1],
        namCanChi: THIEN_CAN[canNamIdx] + ' ' + DIA_CHI[(tietKhiYear + 8) % 12]
    };
}

// ---------- TIẾT KHÍ (ngày) ----------
// [SỬA] Tiết Khí hiệu lực lúc 12h trưa của ngày (bản cũ lấy lúc 0h nên ngày giao Tiết bị trễ 1 ngày).
// Để biết chính xác giờ giao Tiết trong ngày, dùng getTietKhiChangesInDay().
function getTietKhi(jdn) {
    return getTietKhiAtLocalJD(jdn).name;
}

// ---------- THÁNG 11 ÂM LỊCH ----------
function getLunarMonth11(yy) {
    let nm = getNewMoonDay(INT((getJulianDayNumber(31, 12, yy) - 2415021) / 29.530588853));
    const sunLong = INT(getSunLongitude(nm) / 30);
    if (sunLong >= 9) {
        nm = getNewMoonDay(INT((getJulianDayNumber(31, 12, yy) - 2415021) / 29.530588853) - 1);
    }
    return nm;
}

// ---------- THÁNG NHUẬN ----------
function getLeapMonthOffset(a11) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0, i = 1, arc;
    do {
        last = INT(getSunLongitude(getNewMoonDay(k + i)) / 30);
        i++;
        arc = INT(getSunLongitude(getNewMoonDay(k + i)) / 30);
    } while (arc !== last && i < 14);
    return i - 1;
}

// ---------- DƯƠNG → ÂM ----------
function convertSolarToLunar(solarDay, solarMonth, solarYear, hour) {
    let jdToUse = getJulianDayNumber(solarDay, solarMonth, solarYear);
    if (hour >= 23) jdToUse += 1;
    const k = INT((jdToUse - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1);
    if (monthStart > jdToUse) monthStart = getNewMoonDay(k);

    let a11 = getLunarMonth11(solarYear), b11 = a11, lunarYear, lunarMonth;
    if (a11 >= monthStart) {
        lunarYear = solarYear;
        a11 = getLunarMonth11(solarYear - 1);
    } else {
        lunarYear = solarYear + 1;
        b11 = getLunarMonth11(solarYear + 1);
    }
    const lunarDay = jdToUse - monthStart + 1;
    const diff = INT((monthStart - a11) / 29);
    let lunarLeap = 0;
    lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
        const leapMonthDiff = getLeapMonthOffset(a11);
        if (diff >= leapMonthDiff) {
            lunarMonth = diff + 10;
            if (diff === leapMonthDiff) lunarLeap = 1;
        }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    return [lunarYear, lunarMonth, lunarDay, lunarLeap];
}

// ---------- THÔNG TIN NGÀY (TỔNG HỢP) ----------
function getDateInfo(jdn) {
    const { year, month, day } = jdnToGregorian(jdn);
    const [lunarYear, lunarMonth, lunarDay, lunarLeap] = convertSolarToLunar(day, month, year, 12);
    const tietKhi = getTietKhi(jdn);
    const tietKhiChanges = getTietKhiChangesInDay(jdn);
    const canNgay = (jdn + 9) % 10;
    const chiNgay = (jdn + 1) % 12;
    return {
        jdn,
        solarDay: day, solarMonth: month, solarYear: year,
        lunarDay, lunarMonth, lunarYear, lunarLeap,
        dayCanChi: THIEN_CAN[canNgay] + " " + DIA_CHI[chiNgay],
        monthCanChi: THIEN_CAN[(lunarYear * 12 + lunarMonth + 3) % 10] + " " + DIA_CHI[(lunarMonth + 1) % 12],
        yearCanChi: THIEN_CAN[(lunarYear + 6) % 10] + " " + DIA_CHI[(lunarYear + 8) % 12],
        tietKhi, tietKhiChanges
    };
}

// ---------- CAN CHI GIỜ ----------
function getHourCanChi(dayCan, hour) {
    const canNgayIndex = THIEN_CAN.indexOf(dayCan);
    const canGioTyDauIndex = (canNgayIndex % 5) * 2;
    const chiGioIndex = CHI_TO_INDEX[HOUR_TO_CHI[hour]];
    const canGioIndex = (canGioTyDauIndex + chiGioIndex) % 10;
    return THIEN_CAN[canGioIndex] + " " + DIA_CHI[chiGioIndex];
}

// ---------- MÙNG 1 TẾT ÂM LỊCH ----------
// [SỬA] Bản cũ luôn lấy sóc thứ k+2 sau tháng 11, sai khi tháng 11/12 âm là tháng nhuận (VD Tết 2034).
// Nay duyệt các sóc kế tiếp và chọn sóc đầu tiên rơi vào tháng 1 không nhuận.
function getLunarNewYearJDN(lunarYear) {
    const a11 = getLunarMonth11(lunarYear - 1);
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    for (let j = 1; j <= 4; j++) {
        const nm = getNewMoonDay(k + j);
        const g = jdnToGregorian(nm);
        const [ly, lm, ld, leap] = convertSolarToLunar(g.day, g.month, g.year, 12);
        if (lm === 1 && !leap && ld === 1) return nm;
    }
    return getNewMoonDay(k + 2);
}

// ---------- EQUATION OF TIME ----------
function calculateEquationOfTime(jdn) {
    const n = jdn - 2451545.0;
    const L = (280.46061837 + 0.98564736629 * n) % 360;
    const g = (357.52911 + 0.98560028 * n) % 360;
    const g_rad = g * Math.PI / 180;
    const lambda = L + 1.914602 * Math.sin(g_rad) + 0.019993 * Math.sin(2 * g_rad) + 0.000289 * Math.sin(3 * g_rad);
    const obliq = (23.439291 - 0.00000036 * n) * Math.PI / 180;
    const alpha = Math.atan2(Math.cos(obliq) * Math.sin(lambda * Math.PI / 180), Math.cos(lambda * Math.PI / 180));
    let eot_minutes = 4 * ((L * Math.PI / 180 - alpha) * 180 / Math.PI);
    if (eot_minutes > 20) eot_minutes -= 1440;
    if (eot_minutes < -20) eot_minutes += 1440;
    return eot_minutes;
}

// ---------- LẬP XUÂN ----------
// [SỬA] Trả về NGÀY (JDN địa phương) chứa thời điểm Lập Xuân chính xác (2026 -> 4/2, 2030 -> 4/2).
function getLapXuanJDN(year) {
    return localJDToJDN(getLapXuanLocalJD(year));
}

// ---------- CHÍNH NGỌ (SOLAR NOON) ----------
// [SỬA] Tra kinh độ OFFLINE theo bảng 63 tỉnh/thành (trung tâm tỉnh lỵ) trước, chỉ gọi mạng khi không tìm thấy.
// Có thể gõ thẳng kinh độ: "kinh độ 106.7", "lon 106.7" hoặc cặp "10.77, 106.70".
const VN_LONGITUDE_TABLE = [
    ['Hà Nội|Ha Noi|Hanoi', 105.85], ['Hải Phòng|Hai Phong', 106.68], ['Quảng Ninh|Hạ Long|Ha Long|Cẩm Phả', 107.08],
    ['Hải Dương', 106.31], ['Hưng Yên', 106.06], ['Bắc Ninh', 106.08], ['Vĩnh Phúc|Vĩnh Yên', 105.60],
    ['Phú Thọ|Việt Trì', 105.40], ['Thái Nguyên', 105.84], ['Bắc Giang', 106.19], ['Lạng Sơn', 106.76],
    ['Cao Bằng', 106.25], ['Bắc Kạn|Bắc Cạn', 105.84], ['Tuyên Quang', 105.22], ['Hà Giang', 104.98],
    ['Yên Bái', 104.87], ['Lào Cai|Sa Pa|Sapa', 103.97], ['Lai Châu', 103.46], ['Điện Biên', 103.02],
    ['Sơn La', 103.91], ['Hòa Bình', 105.34], ['Hà Nam|Phủ Lý', 105.92], ['Nam Định', 106.16],
    ['Thái Bình', 106.34], ['Ninh Bình', 105.97], ['Thanh Hóa', 105.78], ['Nghệ An|Vinh', 105.69],
    ['Hà Tĩnh', 105.90], ['Quảng Bình|Đồng Hới', 106.60], ['Quảng Trị|Đông Hà', 107.10],
    ['Thừa Thiên Huế|Huế', 107.59], ['Đà Nẵng', 108.21], ['Quảng Nam|Tam Kỳ|Hội An', 108.48],
    ['Quảng Ngãi', 108.80], ['Bình Định|Quy Nhơn', 109.22], ['Phú Yên|Tuy Hòa', 109.30],
    ['Khánh Hòa|Nha Trang', 109.19], ['Ninh Thuận|Phan Rang', 108.99], ['Bình Thuận|Phan Thiết', 108.10],
    ['Kon Tum', 108.00], ['Gia Lai|Pleiku', 108.00], ['Đắk Lắk|Đăk Lăk|Buôn Ma Thuột', 108.04],
    ['Đắk Nông|Đăk Nông|Gia Nghĩa', 107.69], ['Lâm Đồng|Đà Lạt', 108.44], ['Bình Phước|Đồng Xoài', 106.90],
    ['Tây Ninh', 106.10], ['Bình Dương|Thủ Dầu Một', 106.65], ['Đồng Nai|Biên Hòa', 106.82],
    ['Bà Rịa|Vũng Tàu', 107.08], ['Hồ Chí Minh|Sài Gòn|Saigon|HCM|TPHCM', 106.70], ['Long An|Tân An', 106.41],
    ['Tiền Giang|Mỹ Tho', 106.36], ['Bến Tre', 106.38], ['Trà Vinh', 106.34], ['Vĩnh Long', 105.97],
    ['Đồng Tháp|Cao Lãnh', 105.63], ['An Giang|Long Xuyên', 105.44], ['Kiên Giang|Rạch Giá|Phú Quốc', 105.08],
    ['Cần Thơ', 105.79], ['Hậu Giang|Vị Thanh', 105.47], ['Sóc Trăng', 105.97], ['Bạc Liêu', 105.72], ['Cà Mau', 105.15]
];
function normalizeVNText(str) {
    return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
        .toLowerCase().replace(/[^a-z0-9., -]/g, ' ').replace(/\s+/g, ' ').trim();
}
function lookupLongitudeOffline(locationName) {
    const raw = String(locationName || '');
    // Gõ trực tiếp kinh độ / cặp vĩ độ,kinh độ
    let m = raw.match(/(?:kinh\s*do|kinh độ|lon|lng|longitude)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)/i);
    if (m) return parseFloat(m[1].replace(',', '.'));
    m = raw.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (m) return parseFloat(m[2]);
    const norm = ' ' + normalizeVNText(raw).replace(/\b(tp|thanh pho|tinh|thi xa|huyen|quan)\b\.?/g, ' ').replace(/\s+/g, ' ') + ' ';
    let best = null, bestLen = 0;
    for (const [names, lon] of VN_LONGITUDE_TABLE) {
        for (const nm of names.split('|')) {
            const key = normalizeVNText(nm);
            if (key.length > bestLen && norm.includes(' ' + key + ' ')) { best = lon; bestLen = key.length; }
        }
    }
    return best;
}

let longitudeCache = null;
let lastLocationName = '';
let lastLongitudeSource = '';   // 'offline' | 'online' | ''
let lastGeocodeFailAt = 0;

async function getSolarNoon(jdn, locationName) {
    if (!locationName) return "N/A";
    if (locationName !== lastLocationName) {
        longitudeCache = null;
        lastLocationName = locationName;
        lastLongitudeSource = '';
        lastGeocodeFailAt = 0;
    }
    if (longitudeCache === null || longitudeCache === 'error') {
        const offline = lookupLongitudeOffline(locationName);
        if (offline !== null && !isNaN(offline)) {
            longitudeCache = offline; lastLongitudeSource = 'offline';
        } else if (longitudeCache === 'error' && Date.now() - lastGeocodeFailAt < 30000) {
            return "N/A (Không tra được vị trí)";   // [SỬA] lỗi chỉ nhớ 30 giây, không nhớ vĩnh viễn như bản cũ
        } else {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);
            try {
                if (typeof fetch === 'undefined') throw new Error('no fetch');
                const geoResponse = await fetch(
                    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationName)}&format=json&limit=1`,
                    { signal: controller.signal }
                );
                const geoData = await geoResponse.json();
                if (!geoData || geoData.length === 0) throw new Error('not found');
                longitudeCache = parseFloat(geoData[0].lon); lastLongitudeSource = 'online';
            } catch (error) {
                longitudeCache = 'error'; lastGeocodeFailAt = Date.now();
                return "N/A (Không tra được vị trí)";
            } finally {
                clearTimeout(timeoutId);
            }
        }
    }
    return getSolarNoonSync(jdn);
}

// ---------- CHÍNH NGỌ (ĐỒNG BỘ - dùng kinh độ đã nạp sẵn) ----------
function getSolarNoonSync(jdn) {
    if (longitudeCache === null) return "N/A";
    if (longitudeCache === 'error') return "N/A (Lỗi)";
    const eotMinutes = calculateEquationOfTime(jdn);
    const solarNoonDecimalHours = 12 - (longitudeCache / 15) - (eotMinutes / 60) + TIME_ZONE;
    let total = Math.round(solarNoonDecimalHours * 60);
    const hours = Math.floor(total / 60), minutes = total % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// ---------- CAN CHI NĂM ----------
function getYearCanChiInfo(year) {
    if (!year || isNaN(year)) return { canChi: 'N/A', lacThuNapAm: 'N/A', lucThapNapAm: 'N/A' };
    const canChi = THIEN_CAN[(year + 6) % 10] + " " + DIA_CHI[(year + 8) % 12];
    return {
        canChi,
        lacThuNapAm: LAC_THU_NAP_AM_MAP[canChi] || "N/A",
        lucThapNapAm: LUC_THAP_NAP_AM_MAP[canChi] || "N/A"
    };
}

