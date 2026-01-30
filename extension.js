/**
 * Social Media Stats Visualizer for Roam Research
 * v7.0.0 - Linear.app inspired minimal design
 */
(() => {
    'use strict';

    const ID = 'rr-social-stats';
    const STYLE_ID = `${ID}-style`;
    const STORE_KEY = `${ID}-data-v1`;

    // Linear.app color palette
    const COLORS = {
        bg: '#ffffff',
        bgHover: '#f9fafb',
        bgMuted: '#f3f4f6',
        border: '#e5e7eb',
        borderFocus: '#6366f1',
        text: '#111827',
        textSecondary: '#6b7280',
        textMuted: '#9ca3af',
        primary: '#6366f1',
        primaryHover: '#4f46e5',
        danger: '#ef4444',
        gradient1: '#6366f1',
        gradient2: '#8b5cf6'
    };

    // Single gradient color for all progress bars
    const BAR_GRADIENT = 'linear-gradient(90deg, #6366f1, #8b5cf6)';

    let state = { platforms: [], lastUpdated: null };

    function load() {
        try {
            const stored = localStorage.getItem(STORE_KEY);
            if (stored) state = { ...state, ...JSON.parse(stored) };
        } catch (e) { }
    }

    function save() {
        state.lastUpdated = new Date().toISOString();
        try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { }
    }

    function formatLastUpdated(iso) {
        if (!iso) return 'Never';
        const d = new Date(iso), now = new Date(), diff = now - d;
        const mins = Math.floor(diff / 60000), hrs = Math.floor(diff / 3600000), days = Math.floor(diff / 86400000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        if (hrs < 24) return `${hrs}h ago`;
        if (days < 7) return `${days}d ago`;
        return d.toLocaleDateString();
    }

    function formatNumber(n) {
        if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
        if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
        return n.toString();
    }

    function getTotal() {
        return state.platforms.reduce((s, p) => s + (p.followers || 0), 0);
    }

    function injectStyles() {
        if (document.getElementById(STYLE_ID)) return;
        document.head.insertAdjacentHTML('beforeend', `<style id="${STYLE_ID}">
.${ID}-overlay{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.5);backdrop-filter:blur(4px)}
.${ID}-modal{width:580px;max-width:94vw;max-height:88vh;background:${COLORS.bg};border-radius:16px;box-shadow:0 24px 80px rgba(0,0,0,.2);display:flex;flex-direction:column;overflow:hidden;font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif}
.${ID}-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid ${COLORS.border}}
.${ID}-header h2{margin:0;font-size:16px;font-weight:600;color:${COLORS.text};letter-spacing:-.3px}
.${ID}-close{width:32px;height:32px;border:none;background:none;border-radius:8px;color:${COLORS.textMuted};cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:20px;transition:all .15s}
.${ID}-close:hover{background:${COLORS.bgMuted};color:${COLORS.text}}
.${ID}-stats{background:linear-gradient(135deg,${COLORS.gradient1},${COLORS.gradient2});padding:28px 24px;color:#fff;text-align:center}
.${ID}-stats-label{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;opacity:.85;margin-bottom:8px}
.${ID}-stats-value{font-size:42px;font-weight:700;letter-spacing:-2px;line-height:1}
.${ID}-stats-sub{font-size:13px;opacity:.8;margin-top:8px}
.${ID}-stats-time{font-size:11px;opacity:.65;margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,.2)}
.${ID}-body{flex:1;overflow-y:auto;padding:20px 24px}
.${ID}-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.${ID}-item{display:flex;align-items:center;gap:10px;padding:14px 16px;background:${COLORS.bgMuted};border-radius:10px;transition:background .15s;cursor:pointer}
.${ID}-item:hover{background:${COLORS.border}}
.${ID}-item-info{flex:1;min-width:0}
.${ID}-item-name{font-size:13px;font-weight:500;color:${COLORS.text};margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${ID}-item-bar{height:5px;background:${COLORS.border};border-radius:3px;overflow:hidden}
.${ID}-item-fill{height:100%;border-radius:3px;transition:width .3s;background:linear-gradient(90deg,#6366f1,#8b5cf6)}
.${ID}-item-count{font-size:13px;font-weight:600;color:${COLORS.text};min-width:45px;text-align:right;flex-shrink:0}
.${ID}-item-del{width:24px;height:24px;border:none;background:none;border-radius:6px;color:${COLORS.textMuted};cursor:pointer;display:flex;align-items:center;justify-content:center;opacity:0;transition:all .15s}
.${ID}-item:hover .${ID}-item-del{opacity:1}
.${ID}-item-del:hover{background:rgba(239,68,68,.1);color:${COLORS.danger}}
.${ID}-add{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:14px;margin-top:16px;border:1.5px dashed ${COLORS.border};border-radius:10px;background:none;color:${COLORS.textSecondary};font-size:14px;font-weight:500;cursor:pointer;transition:all .15s}
.${ID}-add:hover{border-color:${COLORS.primary};color:${COLORS.primary};background:rgba(99,102,241,.04)}
.${ID}-empty{text-align:center;padding:48px 24px;color:${COLORS.textMuted}}
.${ID}-empty-icon{font-size:48px;margin-bottom:16px;opacity:.4}
.${ID}-empty-text{font-size:14px;line-height:1.6}
.${ID}-form{margin-top:16px;padding:16px;background:${COLORS.bgMuted};border-radius:10px}
.${ID}-form-row{display:flex;gap:12px;margin-bottom:12px}
.${ID}-form-row:last-child{margin-bottom:0}
.${ID}-form-field{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.${ID}-form-label{font-size:11px;font-weight:600;color:${COLORS.textSecondary};text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px}
.${ID}-form-input{width:100%;height:44px;padding:0 14px;border:1.5px solid ${COLORS.border};border-radius:8px;font-size:14px;font-family:inherit;background:${COLORS.bg};color:${COLORS.text};outline:none;transition:border-color .15s,box-shadow .15s;box-sizing:border-box}
.${ID}-form-input:focus{border-color:${COLORS.borderFocus};box-shadow:0 0 0 3px rgba(99,102,241,.12)}
.${ID}-form-input::placeholder{color:${COLORS.textMuted}}
.${ID}-form-btn{flex:1;height:44px;border:none;border-radius:8px;font-size:14px;font-weight:500;font-family:inherit;cursor:pointer;transition:all .15s}
.${ID}-form-btn-primary{background:${COLORS.primary};color:#fff}
.${ID}-form-btn-primary:hover{background:${COLORS.primaryHover}}
.${ID}-form-btn-secondary{background:${COLORS.bg};color:${COLORS.textSecondary};border:1.5px solid ${COLORS.border}}
.${ID}-form-btn-secondary:hover{background:${COLORS.bgMuted}}
.${ID}-hide{display:none!important}
</style>`);
    }

    function createTopbarBtn() {
        if (document.getElementById(`${ID}-topbar`)) return;
        const btn = document.createElement('span');
        btn.id = `${ID}-topbar`;
        btn.className = 'bp3-button bp3-minimal bp3-small bp3-icon-chart';
        btn.title = 'Social Media Stats';
        btn.onclick = openModal;
        (document.querySelector('.rm-topbar .rm-topbar__controls') || document.querySelector('.rm-topbar'))?.appendChild(btn);
    }

    function renderList() {
        if (!state.platforms.length) {
            return `<div class="${ID}-empty"><div class="${ID}-empty-icon">📊</div><div class="${ID}-empty-text">No platforms yet<br>Add your first platform below</div></div>`;
        }
        const sorted = [...state.platforms].sort((a, b) => (b.followers || 0) - (a.followers || 0));
        const max = sorted[0]?.followers || 1;
        return `<div class="${ID}-grid">${sorted.map(p => {
            const pct = Math.max(8, ((p.followers || 0) / max) * 100);
            const i = state.platforms.findIndex(x => x.name === p.name);
            return `<div class="${ID}-item" data-i="${i}">
                <div class="${ID}-item-info">
                    <div class="${ID}-item-name">${p.name}</div>
                    <div class="${ID}-item-bar"><div class="${ID}-item-fill" style="width:${pct}%"></div></div>
                </div>
                <div class="${ID}-item-count">${formatNumber(p.followers || 0)}</div>
                <button class="${ID}-item-del" data-del="${i}">×</button>
            </div>`;
        }).join('')}</div>`;
    }

    function openModal() {
        document.querySelector(`.${ID}-overlay`)?.remove();
        const total = getTotal(), count = state.platforms.length;
        const el = document.createElement('div');
        el.className = `${ID}-overlay`;
        el.innerHTML = `
            <div class="${ID}-modal">
                <div class="${ID}-header"><h2>Social Media Stats</h2><button class="${ID}-close" data-close>×</button></div>
                <div class="${ID}-stats">
                    <div class="${ID}-stats-label">Total Followers</div>
                    <div class="${ID}-stats-value">${formatNumber(total)}</div>
                    <div class="${ID}-stats-sub">${count} platform${count !== 1 ? 's' : ''} · ${total.toLocaleString()} total</div>
                    <div class="${ID}-stats-time">Updated ${formatLastUpdated(state.lastUpdated)}</div>
                </div>
                <div class="${ID}-body">
                    ${renderList()}
                    <button class="${ID}-add" id="${ID}-add-btn">+ Add Platform</button>
                    <div id="${ID}-form-area"></div>
                </div>
            </div>`;
        document.body.appendChild(el);

        el.onclick = e => {
            if (e.target === el) el.remove();
            if (e.target.closest('[data-close]')) el.remove();
            const del = e.target.closest('[data-del]');
            if (del) { e.stopPropagation(); state.platforms.splice(+del.dataset.del, 1); save(); refresh(); }
            if (e.target.closest(`#${ID}-add-btn`)) showForm();
            const item = e.target.closest(`.${ID}-item`);
            if (item && !e.target.closest('[data-del]')) showForm(+item.dataset.i);
        };
    }

    function showForm(editIndex) {
        const addBtn = document.getElementById(`${ID}-add-btn`);
        const area = document.getElementById(`${ID}-form-area`);
        if (!addBtn || !area) return;

        addBtn.classList.add(`${ID}-hide`);

        const isEdit = typeof editIndex === 'number';
        const p = isEdit ? state.platforms[editIndex] : { name: '', followers: 0 };

        area.innerHTML = `
            <div class="${ID}-form">
                <div class="${ID}-form-row">
                    <div class="${ID}-form-field">
                        <label class="${ID}-form-label">Platform Name</label>
                        <input type="text" class="${ID}-form-input" id="${ID}-f-name" value="${p.name}" placeholder="e.g. Twitter">
                    </div>
                    <div class="${ID}-form-field">
                        <label class="${ID}-form-label">Followers</label>
                        <input type="number" class="${ID}-form-input" id="${ID}-f-count" value="${p.followers || ''}" placeholder="e.g. 10000" min="0">
                    </div>
                </div>
                <div class="${ID}-form-row">
                    <button class="${ID}-form-btn ${ID}-form-btn-primary" id="${ID}-f-save">${isEdit ? 'Save' : 'Add'}</button>
                    <button class="${ID}-form-btn ${ID}-form-btn-secondary" id="${ID}-f-cancel">Cancel</button>
                </div>
            </div>`;

        const nameEl = document.getElementById(`${ID}-f-name`);
        const countEl = document.getElementById(`${ID}-f-count`);
        (isEdit ? countEl : nameEl).focus();
        if (isEdit) countEl.select();

        document.getElementById(`${ID}-f-save`).onclick = () => {
            const name = nameEl.value.trim();
            const count = parseInt(countEl.value, 10) || 0;
            if (!name) return;
            if (isEdit) state.platforms[editIndex] = { name, followers: count };
            else state.platforms.push({ name, followers: count });
            save(); refresh();
        };

        document.getElementById(`${ID}-f-cancel`).onclick = () => {
            area.innerHTML = '';
            addBtn.classList.remove(`${ID}-hide`);
        };

        area.onkeydown = e => {
            if (e.key === 'Enter') document.getElementById(`${ID}-f-save`)?.click();
            if (e.key === 'Escape') document.getElementById(`${ID}-f-cancel`)?.click();
        };
    }

    function refresh() {
        document.querySelector(`.${ID}-overlay`)?.remove();
        openModal();
    }

    function init() {
        injectStyles();
        load();
        createTopbarBtn();
    }

    function destroy() {
        document.getElementById(`${ID}-topbar`)?.remove();
        document.getElementById(STYLE_ID)?.remove();
        document.querySelector(`.${ID}-overlay`)?.remove();
    }

    if (window.__socialStats) window.__socialStats.destroy();
    if (window.roamAlphaAPI) init();
    else setTimeout(function check() { window.roamAlphaAPI ? init() : setTimeout(check, 300); }, 300);
    window.__socialStats = { destroy, openModal };
})();
