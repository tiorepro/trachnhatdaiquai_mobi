// ==========================================
// MOBILE-MAIN.JS – Khởi tạo & Điều phối Mobile
// ==========================================
// File cuối cùng được load.
// Điều phối toàn bộ ứng dụng mobile.

// ==================== GLOBAL INIT ====================
(function () {
    'use strict';

    // ---------- ĐẶT NĂM MẶC ĐỊNH ----------
    const viewYearInput = document.getElementById('m-view-year');
    if (viewYearInput && !viewYearInput.value) {
        viewYearInput.value = new Date().getFullYear();
    }

    // ---------- INFINITE SCROLL ----------
    let scrollObserver = null;

    function setupInfiniteScroll() {
        if (scrollObserver) {
            scrollObserver.disconnect();
            scrollObserver = null;
        }

        const sentinel = document.getElementById('btn-load-more');
        if (!sentinel) return;

        scrollObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const btn = document.getElementById('btn-load-more');
                        if (btn && btn.style.display !== 'none') {
                            loadMoreResults();
                        }
                    }
                });
            },
            { root: null, rootMargin: '200px', threshold: 0.1 }
        );

        scrollObserver.observe(sentinel);
    }

    // Gọi setup sau mỗi lần render results
    const originalRenderResults = window.renderResults;
    if (typeof originalRenderResults === 'function') {
        window.renderResults = function () {
            originalRenderResults.apply(this, arguments);
            setTimeout(setupInfiniteScroll, 150);
        };
    }

    // ---------- DEBOUNCE FILTER AUTO-APPLY ----------
    // [FIXED] Tăng delay để inline onclick kịp hoàn thành
    let filterDebounceTimer = null;
    const FILTER_DEBOUNCE_MS = 1500;

    function debouncedApplyFilters() {
    if (filterDebounceTimer) clearTimeout(filterDebounceTimer);
    filterDebounceTimer = setTimeout(() => {
        if (MOBILE_STATE && MOBILE_STATE.inputData && typeof applyAllFilters === 'function') {
            window._userTriggeredApply = false;
            applyAllFilters();
        }
    }, FILTER_DEBOUNCE_MS);
}


    function attachFilterDebounce() {
        // Checkbox trigger debounce
        document.querySelectorAll('#screen-filter input[type="checkbox"]').forEach((cb) => {
            // Remove old listener trước để tránh duplicate khi re-init
            cb.removeEventListener('change', debouncedApplyFilters);
            cb.addEventListener('change', debouncedApplyFilters);
        });

        // Chips trigger debounce sau khi toggle hoàn tất
        document.querySelectorAll('#screen-filter .m-chip, #screen-filter .m-pair-chip').forEach((chip) => {
            chip.removeEventListener('click', onChipDebounce);
            chip.addEventListener('click', onChipDebounce);
        });
    }

    // [FIXED] Tách riêng handler cho chip để dùng 100ms delay, đảm bảo classList đã toggle xong
    function onChipDebounce() {
        setTimeout(debouncedApplyFilters, 100);
    }

    // ---------- KEYBOARD SHORTCUTS ----------
    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                if (typeof applyAllFilters === 'function' && MOBILE_STATE.inputData) {
                    window._userTriggeredApply = true;   // [SỬA] thiếu cờ này nên Ctrl+Enter chỉ báo "đã áp dụng" mà không lọc gì
                    applyAllFilters();
                    setTimeout(() => { window._userTriggeredApply = false; }, 500);
                    showToast('⚡ Đã áp dụng bộ lọc (Ctrl+Enter)');
                }
            }

            if (e.key === 'Escape') {
                const modal = document.getElementById('detail-modal');
                const sheet = document.getElementById('selected-sheet');
                if (modal && modal.style.display === 'flex') closeDetailModal();
                if (sheet && sheet.style.display === 'flex') hideSelectedList();
            }
        });
    }

    // ---------- TOUCH / SWIPE HANDLING (Modal) ----------
    function setupModalSwipe() {
        const modalBody = document.querySelector('.m-modal-body');
        if (!modalBody) return;

        let touchStartY = 0;
        let touchCurrentY = 0;
        let isDragging = false;

        modalBody.addEventListener('touchstart', (e) => {
            if (modalBody.scrollTop <= 0) {
                touchStartY = e.touches[0].clientY;
                isDragging = true;
            }
        }, { passive: true });

        modalBody.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            touchCurrentY = e.touches[0].clientY;
            const diff = touchCurrentY - touchStartY;
            if (diff > 0) {
                modalBody.style.transform = `translateY(${diff}px)`;
                modalBody.style.transition = 'none';
            }
        }, { passive: true });

        modalBody.addEventListener('touchend', () => {
            if (!isDragging) return;
            isDragging = false;
            const diff = touchCurrentY - touchStartY;
            modalBody.style.transition = 'transform 0.3s ease';
            if (diff > 100) closeDetailModal();
            modalBody.style.transform = '';
        });
    }

    // ---------- AUTO-SAVE SELECTED TO LOCALSTORAGE ----------
    // [FIXED] Clear localStorage khi inputData thay đổi
    function setupAutoSave() {
        const saveInterval = setInterval(() => {
            if (MOBILE_STATE && MOBILE_STATE.selectedHours) {
                const data = {
                    selectedDays: MOBILE_STATE.selectedDays,
                    selectedHours: MOBILE_STATE.selectedHours,
                    inputHash: MOBILE_STATE.inputData
                        ? `${MOBILE_STATE.inputData.birthYear}_${MOBILE_STATE.inputData.toaDo}_${MOBILE_STATE.inputData.viewYear}`
                        : '',
                    timestamp: Date.now(),
                };
                try {
                    localStorage.setItem('xemngay_mobile_selected', JSON.stringify(data));
                } catch (e) {
                    // localStorage full
                }
            }
        }, 3000);

        // Restore khi load — chỉ nếu inputData khớp
        try {
            const saved = localStorage.getItem('xemngay_mobile_selected');
            if (saved) {
                const data = JSON.parse(saved);
                if (Date.now() - data.timestamp < 86400000) {
                    MOBILE_STATE.selectedDays = data.selectedDays || {};
                    MOBILE_STATE.selectedHours = data.selectedHours || {};
                    // [FIXED] Lưu hash để check sau này
                    MOBILE_STATE._savedInputHash = data.inputHash || '';
                }
            }
        } catch (e) {
            // Ignore
        }
    }

    // [FIXED] Override handleViewResult để clear localStorage khi input thay đổi
    if (typeof window.handleViewResult === 'function') {
        const originalHandleViewResult = window.handleViewResult;
        window.handleViewResult = async function () {
            // Clear saved selections khi input thay đổi
            try { localStorage.removeItem('xemngay_mobile_selected'); } catch (e) {}
            MOBILE_STATE._savedInputHash = '';
            return originalHandleViewResult.apply(this, arguments);
        };
    }

    // ---------- HANDLE ORIENTATION CHANGE ----------
    function setupOrientationHandler() {
        let orientationDebounce;
        window.addEventListener('orientationchange', () => {
            clearTimeout(orientationDebounce);
            orientationDebounce = setTimeout(() => {
                setupInfiniteScroll();
                // Re-attach filter listeners (phòng trường hợp re-render)
                attachFilterDebounce();
            }, 500);
        });

        // Cũng listen resize cho desktop debug
        window.addEventListener('resize', () => {
            clearTimeout(orientationDebounce);
            orientationDebounce = setTimeout(setupInfiniteScroll, 300);
        });
    }

    // ---------- PREVENT DOUBLE TAP ZOOM ----------
    function setupTouchOptimization() {
        // [FIXED] Chỉ ngăn pinch-zoom, không ngăn scroll
        document.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        }, { passive: false });

        // Double tap prevention — chỉ trên interactive elements
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300 && e.target.closest('button, .m-chip, .m-pair-chip, .m-hour-cell, .m-filter-item')) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
    }

    // ---------- HANDLE BACK BUTTON (Android) ----------
    function setupBackButton() {
        // [FIXED] Chỉ push state nếu chưa có state nào
        if (!window.history.state || !window.history.state._xemngay) {
            history.pushState({ _xemngay: true }, '', window.location.href);
        }

        window.addEventListener('popstate', (e) => {
            const modal = document.getElementById('detail-modal');
            const sheet = document.getElementById('selected-sheet');

            if (sheet && sheet.style.display === 'flex') {
                hideSelectedList();
                e.preventDefault();
                history.pushState({ _xemngay: true }, '', window.location.href);
            } else if (modal && modal.style.display === 'flex') {
                closeDetailModal();
                e.preventDefault();
                history.pushState({ _xemngay: true }, '', window.location.href);
            }
        });
    }

    // ---------- VISIBILITY CHANGE (App resume) ----------
    function setupVisibilityHandler() {
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                if (typeof updateSelectedCount === 'function') updateSelectedCount();
                if (typeof updateFilterBadge === 'function') updateFilterBadge();
            }
        });
    }

    // ---------- PRINT BEFORE/AFTER HOOKS ----------
    function setupPrintHooks() {
        window.addEventListener('beforeprint', () => {
            document.querySelectorAll('.m-day-body').forEach((body) => {
                body.classList.add('open');
            });
            document.querySelectorAll('.m-day-chevron').forEach((chevron) => {
                chevron.classList.add('open');
            });
        });

        window.addEventListener('afterprint', () => {
            document.querySelectorAll('.m-day-body.open').forEach((body) => {
                const jdnMatch = body.id.match(/day-body-(\d+)/);
                if (jdnMatch) {
                    const isSelected = MOBILE_STATE.selectedDays[parseInt(jdnMatch[1])];
                    if (!isSelected) body.classList.remove('open');
                }
            });
            document.querySelectorAll('.m-day-chevron.open').forEach((chevron) => {
                chevron.classList.remove('open');
            });
        });
    }

    // ---------- INIT SEQUENCE ----------
    async function initApp() {
        try {
            // 1. Create filter UI
            if (typeof createFilterUI === 'function') {
                createFilterUI();
                MOBILE_STATE.filterUIInitialized = true;
            }

            // 2. Update initial badge
            if (typeof updateFilterBadge === 'function') updateFilterBadge();

            // 3. Setup interactions
            setupInfiniteScroll();
            setupKeyboardShortcuts();
            setupModalSwipe();
            setupAutoSave();
            setupOrientationHandler();
            setupTouchOptimization();
            setupBackButton();
            setupVisibilityHandler();
            setupPrintHooks();
            attachFilterDebounce();

            // 4. Focus first input
            setTimeout(() => {
                const firstInput = document.getElementById('m-birth-year');
                if (firstInput) firstInput.focus();
            }, 400);

            console.log('✅ Trạch Nhật Đại Quái - TIEN.TQN v3.7.5 - Sẵn sàng!');
            console.log('   🍒 Phiên bản Cherry Mobile');
            console.log('   📱 Tối ưu cho điện thoại');
            console.log('   👤 By TIEN.TQN');

        } catch (error) {
            console.error('❌ Lỗi khởi tạo:', error);
            if (typeof showToast === 'function') {
                showToast('Lỗi khởi tạo ứng dụng. Vui lòng tải lại trang.');
            }
        }
    }

    // ---------- DOM READY ----------
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }

    // ---------- EXPORT GLOBAL HELPERS ----------
    window.MOBILE_STATE = MOBILE_STATE;
    if (typeof toggleAccordion === 'function') window.toggleAccordion = toggleAccordion;
    if (typeof setRange === 'function') window.setRange = setRange;
    if (typeof setOptLevel === 'function') window.setOptLevel = setOptLevel;
    if (typeof handleViewResult === 'function') window.handleViewResult = handleViewResult;
    if (typeof toggleChip === 'function') window.toggleChip = toggleChip;
    if (typeof togglePairChip === 'function') window.togglePairChip = togglePairChip;
    if (typeof updateFilterBadge === 'function') window.updateFilterBadge = updateFilterBadge;
    if (typeof applyAllFilters === 'function') window.applyAllFilters = applyAllFilters;
    if (typeof clearAllFilters === 'function') window.clearAllFilters = clearAllFilters;
    if (typeof toggleDayExpand === 'function') window.toggleDayExpand = toggleDayExpand;
    if (typeof toggleDaySelect === 'function') window.toggleDaySelect = toggleDaySelect;
    if (typeof toggleHourSelect === 'function') window.toggleHourSelect = toggleHourSelect;
    if (typeof loadMoreResults === 'function') window.loadMoreResults = loadMoreResults;
    if (typeof showDetailModal === 'function') window.showDetailModal = showDetailModal;
    if (typeof closeDetailModal === 'function') window.closeDetailModal = closeDetailModal;
    if (typeof showSelectedList === 'function') window.showSelectedList = showSelectedList;
    if (typeof hideSelectedList === 'function') window.hideSelectedList = hideSelectedList;
    if (typeof deselectDay === 'function') window.deselectDay = deselectDay;
    if (typeof printSelected === 'function') window.printSelected = printSelected;
    if (typeof updateSelectedCount === 'function') window.updateSelectedCount = updateSelectedCount;
    if (typeof showToast === 'function') window.showToast = showToast;
    if (typeof renderInputCards === 'function') window.renderInputCards = renderInputCards;
    if (typeof getFilterState === 'function') window.getFilterState = getFilterState;
    if (typeof countActiveFilters === 'function') window.countActiveFilters = countActiveFilters;
    if (typeof renderResults === 'function') window.renderResults = renderResults;
    if (typeof renderDayCard === 'function') window.renderDayCard = renderDayCard;
    if (typeof updateDayCardUI === 'function') window.updateDayCardUI = updateDayCardUI;

})();
