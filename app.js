import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';

// Supabase Project Configuration (Office Canteen Queue)
const SUPABASE_URL = 'https://xvesmryrbvfmxlupszyp.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_F0xmOLb0gufQ5p6VeSBzGQ_FK0WHtMk';
const ADMIN_PIN = '1234';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  realtime: { params: { eventsPerSecond: 10 } }
});

// LocalStorage Keys
const LS_CUSTOMER_NAME = 'canteenq_customer_name';
const LS_DEPARTMENT = 'canteenq_department';
const LS_MY_ORDERS = 'canteenq_my_orders';

// App State
const state = {
  mode: 'order',
  selectedCategory: 'ทั้งหมด',
  ingredients: [],
  cookingStyles: [],
  menuItems: [],
  orders: [],
  cart: [],
  builder: {
    ingredientId: null,
    styleId: null,
    qty: 1
  },
  activeItemModal: null,
  modalQty: 1,
  soundEnabled: true,
  adminUnlocked: false,
  myOrderIds: loadMyOrderIds()
};

// DOM References
const els = {
  liveStatus: document.getElementById('live-status'),
  liveStatusText: document.getElementById('live-status-text'),
  modeButtons: document.querySelectorAll('.mode-btn'),
  kitchenBadge: document.getElementById('kitchen-badge'),
  views: {
    order: document.getElementById('view-order'),
    kitchen: document.getElementById('view-kitchen'),
    admin: document.getElementById('view-admin')
  },

  // Order view
  bannerReady: document.getElementById('banner-ready-queues'),
  bannerCooking: document.getElementById('banner-cooking-queues'),
  bannerWaitingCount: document.getElementById('banner-waiting-count'),
  myOrdersSection: document.getElementById('my-orders-section'),
  myOrdersList: document.getElementById('my-orders-list'),
  builderIngredients: document.getElementById('builder-ingredients'),
  builderStyles: document.getElementById('builder-styles'),
  builderNote: document.getElementById('builder-note'),
  builderPreviewName: document.getElementById('builder-preview-name'),
  builderQty: document.getElementById('builder-qty'),
  btnBQtyMinus: document.getElementById('btn-b-qty-minus'),
  btnBQtyPlus: document.getElementById('btn-b-qty-plus'),
  btnBuilderAdd: document.getElementById('btn-builder-add'),
  categoryTabs: document.getElementById('category-tabs'),
  menuGrid: document.getElementById('menu-grid'),
  cartBar: document.getElementById('cart-bar'),
  btnOpenCart: document.getElementById('btn-open-cart'),
  cartCountBadge: document.getElementById('cart-count-badge'),
  cartTotalLabel: document.getElementById('cart-total-label'),

  // Item Modal
  modalItem: document.getElementById('modal-item'),
  modalItemName: document.getElementById('modal-item-name'),
  modalItemBasePrice: document.getElementById('modal-item-base-price'),
  foodOptionsGroup: document.getElementById('food-options-group'),
  modalItemNote: document.getElementById('modal-item-note'),
  modalItemQty: document.getElementById('modal-item-qty'),
  btnQtyMinus: document.getElementById('btn-qty-minus'),
  btnQtyPlus: document.getElementById('btn-qty-plus'),
  btnAddToCart: document.getElementById('btn-add-to-cart'),
  btnCloseItemModal: document.getElementById('btn-close-item-modal'),

  // Cart Modal
  modalCart: document.getElementById('modal-cart'),
  btnCloseCartModal: document.getElementById('btn-close-cart-modal'),
  cartItemsList: document.getElementById('cart-items-list'),
  inputCustomerName: document.getElementById('input-customer-name'),
  inputDepartment: document.getElementById('input-department'),
  inputOrderNote: document.getElementById('input-order-note'),
  checkoutTotalVal: document.getElementById('checkout-total-val'),
  btnSubmitOrder: document.getElementById('btn-submit-order'),

  // KDS view
  kdsCountWaiting: document.getElementById('kds-count-waiting'),
  kdsCountCooking: document.getElementById('kds-count-cooking'),
  kdsCountReady: document.getElementById('kds-count-ready'),
  colCountWaiting: document.getElementById('col-count-waiting'),
  colCountCooking: document.getElementById('col-count-cooking'),
  colCountReady: document.getElementById('col-count-ready'),
  kdsListWaiting: document.getElementById('kds-list-waiting'),
  kdsListCooking: document.getElementById('kds-list-cooking'),
  kdsListReady: document.getElementById('kds-list-ready'),
  batchSummaryCard: document.getElementById('batch-summary-card'),
  batchChips: document.getElementById('batch-chips'),
  btnSoundToggle: document.getElementById('btn-sound-toggle'),
  soundToggleText: document.getElementById('sound-toggle-text'),
  btnKdsRefresh: document.getElementById('btn-kds-refresh'),

  // Admin view
  adminPinGate: document.getElementById('admin-pin-gate'),
  adminContent: document.getElementById('admin-content'),
  inputAdminPin: document.getElementById('input-admin-pin'),
  btnAdminUnlock: document.getElementById('btn-admin-unlock'),
  kpiTotalOrders: document.getElementById('kpi-total-orders'),
  kpiCompletedOrders: document.getElementById('kpi-completed-orders'),
  kpiRevenue: document.getElementById('kpi-revenue'),
  kpiLastQueue: document.getElementById('kpi-last-queue'),
  btnCopyOrderLink: document.getElementById('btn-copy-order-link'),
  btnCopyKitchenLink: document.getElementById('btn-copy-kitchen-link'),
  btnResetQueue: document.getElementById('btn-reset-queue'),
  formAddIngredient: document.getElementById('form-add-ingredient'),
  newIngName: document.getElementById('new-ing-name'),
  newIngPrice: document.getElementById('new-ing-price'),
  adminIngredientsList: document.getElementById('admin-ingredients-list'),
  formAddStyle: document.getElementById('form-add-style'),
  newStyleName: document.getElementById('new-style-name'),
  newStyleExtra: document.getElementById('new-style-extra'),
  adminStylesList: document.getElementById('admin-styles-list'),
  formAddMenu: document.getElementById('form-add-menu'),
  newMenuName: document.getElementById('new-menu-name'),
  newMenuCategory: document.getElementById('new-menu-category'),
  newMenuPrice: document.getElementById('new-menu-price'),
  newMenuDesc: document.getElementById('new-menu-desc'),
  adminMenuList: document.getElementById('admin-menu-list'),

  toast: document.getElementById('toast')
};

// Helpers
function getBangkokDateString() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function formatQueue(num) {
  return `#${String(num || 0).padStart(3, '0')}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function minutesSince(isoStr) {
  const diffMs = Date.now() - new Date(isoStr).getTime();
  return Math.max(0, Math.floor(diffMs / 60000));
}

function loadMyOrderIds() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_MY_ORDERS) || '{}');
    if (raw.date === getBangkokDateString() && Array.isArray(raw.ids)) {
      return raw.ids;
    }
  } catch {}
  return [];
}

function saveMyOrderId(id) {
  if (!state.myOrderIds.includes(id)) {
    state.myOrderIds.unshift(id);
    localStorage.setItem(
      LS_MY_ORDERS,
      JSON.stringify({ date: getBangkokDateString(), ids: state.myOrderIds.slice(0, 20) })
    );
  }
}

let toastTimer = null;
function showToast(msg, ms = 2600) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), ms);
}

// Gentle Web Audio Chime (for kitchen new order / customer ready pickup)
function playChime(type = 'kitchen') {
  if (!state.soundEnabled && type === 'kitchen') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = type === 'ready' ? [587.33, 880, 1174.66] : [659.25, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  } catch {}
}

// Mode Switching
function setMode(mode) {
  if (!els.views[mode]) mode = 'order';
  state.mode = mode;

  els.modeButtons.forEach((btn) => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  Object.entries(els.views).forEach(([key, sec]) => {
    sec.classList.toggle('active', key === mode);
  });

  updateCartBar();

  const url = new URL(window.location.href);
  url.searchParams.set('mode', mode);
  window.history.replaceState({}, '', url);
}

els.modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

// Data Fetching
async function fetchBuilderOptions() {
  const [ingRes, styleRes] = await Promise.all([
    supabase.from('ingredients').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
    supabase.from('cooking_styles').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true })
  ]);

  if (!ingRes.error) {
    state.ingredients = ingRes.data || [];
    // Keep selection valid
    const curIng = state.ingredients.find((i) => i.id === state.builder.ingredientId && i.is_available);
    if (!curIng) {
      const firstAvail = state.ingredients.find((i) => i.is_available);
      state.builder.ingredientId = firstAvail ? firstAvail.id : null;
    }
  }

  if (!styleRes.error) {
    state.cookingStyles = styleRes.data || [];
    const curStyle = state.cookingStyles.find((s) => s.id === state.builder.styleId && s.is_available);
    if (!curStyle) {
      const firstAvail = state.cookingStyles.find((s) => s.is_available);
      state.builder.styleId = firstAvail ? firstAvail.id : null;
    }
  }

  renderBuilder();
  renderAdminBuilderLists();
}

async function fetchMenuItems() {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching menu:', error);
    showToast('โหลดรายการอาหารไม่สำเร็จ');
    return;
  }
  state.menuItems = data || [];
  renderCategories();
  renderMenuGrid();
  renderAdminMenuList();
}

async function fetchTodayOrders() {
  const today = getBangkokDateString();
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('queue_date', today)
    .order('queue_number', { ascending: true });

  if (error) {
    console.error('Error fetching orders:', error);
    showToast('โหลดข้อมูลคิวไม่สำเร็จ');
    return;
  }
  state.orders = data || [];
  renderAllOrderViews();
}

// Render: Categories & Menu Grid (Order Mode)
function renderCategories() {
  const categories = ['ทั้งหมด', ...new Set(state.menuItems.map((m) => m.category))];
  if (!categories.includes(state.selectedCategory)) {
    state.selectedCategory = 'ทั้งหมด';
  }

  els.categoryTabs.innerHTML = categories
    .map(
      (cat) => `
      <button type="button" class="cat-pill ${cat === state.selectedCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">
        ${escapeHtml(cat)}
      </button>`
    )
    .join('');

  els.categoryTabs.querySelectorAll('.cat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCategory = btn.dataset.cat;
      renderCategories();
      renderMenuGrid();
    });
  });
}

function renderMenuGrid() {
  const filtered =
    state.selectedCategory === 'ทั้งหมด'
      ? state.menuItems
      : state.menuItems.filter((m) => m.category === state.selectedCategory);

  if (filtered.length === 0) {
    els.menuGrid.innerHTML = `<div class="empty-placeholder">ยังไม่มีรายการอาหารในหมวดนี้</div>`;
    return;
  }

  els.menuGrid.innerHTML = filtered
    .map(
      (item) => `
      <article class="menu-card ${item.is_available ? '' : 'sold-out'}">
        <div>
          <div class="menu-cat-tag">${escapeHtml(item.category)}</div>
          <h3>${escapeHtml(item.name)}</h3>
          <p class="menu-desc">${escapeHtml(item.description || '')}</p>
        </div>
        <div class="menu-card-footer">
          <span class="menu-price">฿${item.price}</span>
          ${
            item.is_available
              ? `<button type="button" class="add-btn" data-id="${item.id}">+ เพิ่ม</button>`
              : `<span class="sold-out-tag">หมดชั่วคราว</span>`
          }
        </div>
      </article>`
    )
    .join('');

  els.menuGrid.querySelectorAll('.add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.menuItems.find((m) => m.id === btn.dataset.id);
      if (item) openItemModal(item);
    });
  });
}

// Item Customize Modal
function openItemModal(item) {
  state.activeItemModal = item;
  state.modalQty = 1;
  els.modalItemName.textContent = item.name;
  els.modalItemBasePrice.textContent = `ราคาเริ่มต้น ฿${item.price}`;
  els.modalItemNote.value = '';
  els.modalItemQty.textContent = '1';

  const isDrink = item.category === 'เครื่องดื่ม' || item.category === 'ของทานเล่น';
  els.foodOptionsGroup.classList.toggle('hidden', isDrink);

  // Reset radios
  document.querySelector('input[name="item-size"][value="ธรรมดา"]').checked = true;
  document.querySelector('input[name="item-addon"][value=""]').checked = true;

  updateItemModalButton();
  els.modalItem.classList.remove('hidden');
}

function getModalSelection() {
  const item = state.activeItemModal;
  if (!item) return null;
  const isDrink = item.category === 'เครื่องดื่ม' || item.category === 'ของทานเล่น';
  const sizeInput = document.querySelector('input[name="item-size"]:checked');
  const addonInput = document.querySelector('input[name="item-addon"]:checked');

  const sizeLabel = isDrink ? '' : sizeInput?.value || 'ธรรมดา';
  const sizePrice = isDrink ? 0 : Number(sizeInput?.dataset.price || 0);
  const addonLabel = isDrink ? '' : addonInput?.value || '';
  const addonPrice = isDrink ? 0 : Number(addonInput?.dataset.price || 0);

  const unitPrice = item.price + sizePrice + addonPrice;
  const optionParts = [];
  if (sizeLabel && sizeLabel !== 'ธรรมดา') optionParts.push(sizeLabel);
  if (addonLabel) optionParts.push(`+${addonLabel}`);

  return {
    menu_id: item.id,
    name: item.name,
    qty: state.modalQty,
    unit_price: unitPrice,
    addon_label: optionParts.join(' '),
    note: els.modalItemNote.value.trim()
  };
}

function updateItemModalButton() {
  const sel = getModalSelection();
  if (!sel) return;
  els.btnAddToCart.textContent = `เพิ่มลงตะกร้า • ฿${sel.unit_price * sel.qty}`;
}

els.modalItem.querySelectorAll('input[type="radio"]').forEach((r) => {
  r.addEventListener('change', updateItemModalButton);
});

els.modalItem.querySelectorAll('.note-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const val = els.modalItemNote.value.trim();
    const tag = chip.dataset.note;
    els.modalItemNote.value = val ? `${val}, ${tag}` : tag;
  });
});

els.btnQtyMinus.addEventListener('click', () => {
  if (state.modalQty > 1) {
    state.modalQty--;
    els.modalItemQty.textContent = String(state.modalQty);
    updateItemModalButton();
  }
});

els.btnQtyPlus.addEventListener('click', () => {
  if (state.modalQty < 20) {
    state.modalQty++;
    els.modalItemQty.textContent = String(state.modalQty);
    updateItemModalButton();
  }
});

els.btnCloseItemModal.addEventListener('click', () => els.modalItem.classList.add('hidden'));
els.modalItem.addEventListener('click', (e) => {
  if (e.target === els.modalItem) els.modalItem.classList.add('hidden');
});

els.btnAddToCart.addEventListener('click', () => {
  const sel = getModalSelection();
  if (!sel) return;
  state.cart.push(sel);
  els.modalItem.classList.add('hidden');
  updateCartBar();
  showToast(`เพิ่ม "${sel.name}" ลงตะกร้าแล้ว`, 1800);
});

// Cart Bar & Checkout Modal
function updateCartBar() {
  const totalQty = state.cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = state.cart.reduce((sum, i) => sum + i.unit_price * i.qty, 0);
  els.cartCountBadge.textContent = String(totalQty);
  els.cartTotalLabel.textContent = `฿${totalPrice}`;
  els.cartBar.classList.toggle('hidden', state.mode !== 'order' || totalQty === 0);
}

function renderCartModal() {
  if (state.cart.length === 0) {
    els.modalCart.classList.add('hidden');
    return;
  }

  els.cartItemsList.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="cart-item-row">
        <div class="cart-item-details">
          <strong>${item.qty}× ${escapeHtml(item.name)} ${item.addon_label ? `(${escapeHtml(item.addon_label)})` : ''}</strong>
          ${item.note ? `<div class="cart-item-meta">หมายเหตุ: ${escapeHtml(item.note)}</div>` : ''}
        </div>
        <div class="cart-item-right">
          <strong>฿${item.unit_price * item.qty}</strong>
          <button type="button" class="remove-cart-btn" data-idx="${idx}" aria-label="ลบ">✕</button>
        </div>
      </div>`
    )
    .join('');

  els.cartItemsList.querySelectorAll('.remove-cart-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cart.splice(Number(btn.dataset.idx), 1);
      updateCartBar();
      renderCartModal();
    });
  });

  const totalPrice = state.cart.reduce((sum, i) => sum + i.unit_price * i.qty, 0);
  els.checkoutTotalVal.textContent = `฿${totalPrice}`;

  // Pre-fill remembered name & dept
  if (!els.inputCustomerName.value) {
    els.inputCustomerName.value = localStorage.getItem(LS_CUSTOMER_NAME) || '';
  }
  if (!els.inputDepartment.value) {
    els.inputDepartment.value = localStorage.getItem(LS_DEPARTMENT) || '';
  }
}

els.btnOpenCart.addEventListener('click', () => {
  renderCartModal();
  els.modalCart.classList.remove('hidden');
});

els.btnCloseCartModal.addEventListener('click', () => els.modalCart.classList.add('hidden'));
els.modalCart.addEventListener('click', (e) => {
  if (e.target === els.modalCart) els.modalCart.classList.add('hidden');
});

els.btnSubmitOrder.addEventListener('click', async () => {
  const customerName = els.inputCustomerName.value.trim();
  const department = els.inputDepartment.value.trim();
  const orderNote = els.inputOrderNote.value.trim();

  if (!customerName) {
    showToast('กรุณากรอกชื่อเล่น / ชื่อผู้สั่ง');
    els.inputCustomerName.focus();
    return;
  }
  if (state.cart.length === 0) return;

  localStorage.setItem(LS_CUSTOMER_NAME, customerName);
  localStorage.setItem(LS_DEPARTMENT, department);

  const totalPrice = state.cart.reduce((sum, i) => sum + i.unit_price * i.qty, 0);

  els.btnSubmitOrder.disabled = true;
  els.btnSubmitOrder.textContent = 'กำลังส่งออเดอร์เข้าครัว...';

  try {
    const { data, error } = await supabase
      .from('orders')
      .insert({
        queue_date: getBangkokDateString(),
        customer_name: customerName,
        department,
        items: state.cart,
        total_price: totalPrice,
        order_note: orderNote,
        status: 'waiting'
      })
      .select()
      .single();

    if (error) throw error;

    saveMyOrderId(data.id);
    // Merge into local orders immediately if realtime hasn't delivered it yet
    if (!state.orders.some((o) => o.id === data.id)) {
      state.orders.push(data);
    }

    state.cart = [];
    els.inputOrderNote.value = '';
    els.modalCart.classList.add('hidden');
    updateCartBar();
    renderAllOrderViews();
    showToast(`สั่งอาหารสำเร็จ! คุณได้คิว ${formatQueue(data.queue_number)}`, 3600);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    console.error('Submit order error:', err);
    showToast('ส่งออเดอร์ไม่สำเร็จ กรุณาลองใหม่');
  } finally {
    els.btnSubmitOrder.disabled = false;
    els.btnSubmitOrder.textContent = 'ยืนยันสั่งอาหารและรับบัตรคิว';
  }
});

// ==================== RENDER ALL ORDER VIEWS ====================
function renderAllOrderViews() {
  const waiting = state.orders.filter((o) => o.status === 'waiting');
  const cooking = state.orders.filter((o) => o.status === 'cooking');
  const ready = state.orders.filter((o) => o.status === 'ready');

  // Top Banner (Order Mode)
  els.bannerReady.textContent = ready.length
    ? ready.map((o) => formatQueue(o.queue_number)).join(', ')
    : '—';
  els.bannerCooking.textContent = cooking.length
    ? cooking.map((o) => formatQueue(o.queue_number)).join(', ')
    : '—';
  els.bannerWaitingCount.textContent = `${waiting.length} คิว`;

  // Kitchen Nav Badge
  const activeKitchenCount = waiting.length + cooking.length;
  els.kitchenBadge.textContent = String(activeKitchenCount);
  els.kitchenBadge.classList.toggle('hidden', activeKitchenCount === 0);

  renderMyOrders(waiting, cooking);
  renderKitchenBoard(waiting, cooking, ready);
  renderAdminKPIs();
}

function statusLabelThai(status) {
  switch (status) {
    case 'waiting': return 'รอคิว';
    case 'cooking': return 'กำลังทำ';
    case 'ready': return 'เสร็จแล้ว! มารับอาหารได้เลย';
    case 'completed': return 'รับอาหารแล้ว';
    case 'cancelled': return 'ยกเลิกแล้ว';
    default: return status;
  }
}

function renderMyOrders(waiting, cooking) {
  const myOrders = state.orders
    .filter((o) => state.myOrderIds.includes(o.id))
    .sort((a, b) => b.queue_number - a.queue_number);

  if (myOrders.length === 0) {
    els.myOrdersSection.classList.add('hidden');
    return;
  }

  els.myOrdersSection.classList.remove('hidden');
  els.myOrdersList.innerHTML = myOrders
    .map((order) => {
      let aheadText = '';
      if (order.status === 'waiting') {
        const aheadCount =
          cooking.length +
          waiting.filter((w) => w.queue_number < order.queue_number).length;
        aheadText = aheadCount === 0 ? 'คิวถัดไปของคุณแล้ว!' : `มีคิวก่อนหน้า ${aheadCount} คิว`;
      } else if (order.status === 'cooking') {
        aheadText = 'ครัวกำลังปรุงอาหารของคุณอยู่ครับ';
      } else if (order.status === 'ready') {
        aheadText = 'กรุณามารับอาหารที่เคาน์เตอร์ได้เลยครับ';
      }

      const itemsSummary = (order.items || [])
        .map(
          (i) =>
            `${i.qty}× ${escapeHtml(i.name)}${i.addon_label ? ` (${escapeHtml(i.addon_label)})` : ''}`
        )
        .join(' • ');

      return `
        <div class="ticket-card status-${order.status}">
          <div class="ticket-top">
            <span class="ticket-queue-num">${formatQueue(order.queue_number)}</span>
            <span class="status-badge ${order.status}">${statusLabelThai(order.status)}</span>
          </div>
          <div class="ticket-meta">
            คุณ${escapeHtml(order.customer_name)}${order.department ? ` (${escapeHtml(order.department)})` : ''}
            ${aheadText ? ` • <strong>${aheadText}</strong>` : ''}
          </div>
          <div class="ticket-items">${itemsSummary} — <strong>฿${order.total_price}</strong></div>
        </div>`;
    })
    .join('');
}

// ==================== KITCHEN DISPLAY (KDS) ====================
function renderKitchenBoard(waiting, cooking, ready) {
  els.kdsCountWaiting.textContent = String(waiting.length);
  els.kdsCountCooking.textContent = String(cooking.length);
  els.kdsCountReady.textContent = String(ready.length);
  els.colCountWaiting.textContent = String(waiting.length);
  els.colCountCooking.textContent = String(cooking.length);
  els.colCountReady.textContent = String(ready.length);

  // Batch Summary for waiting + cooking
  const batchMap = new Map();
  [...waiting, ...cooking].forEach((order) => {
    (order.items || []).forEach((item) => {
      const key = item.addon_label ? `${item.name} (${item.addon_label})` : item.name;
      batchMap.set(key, (batchMap.get(key) || 0) + (item.qty || 1));
    });
  });

  if (batchMap.size === 0) {
    els.batchSummaryCard.classList.add('hidden');
  } else {
    els.batchSummaryCard.classList.remove('hidden');
    els.batchChips.innerHTML = [...batchMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(
        ([label, count]) =>
          `<span class="batch-chip">${escapeHtml(label)} <strong>×${count}</strong></span>`
      )
      .join('');
  }

  const renderCard = (order) => {
    const mins = minutesSince(order.created_at);
    const timerClass = mins >= 15 ? 'urgent' : mins >= 10 ? 'warn' : '';
    const itemsHtml = (order.items || [])
      .map(
        (i) => `
        <li class="kds-item-row">
          <span class="kds-item-qty">${i.qty}×</span>
          <span>${escapeHtml(i.name)} ${i.addon_label ? `<strong>(${escapeHtml(i.addon_label)})</strong>` : ''}</span>
          ${i.note ? `<div><span class="kds-note-tag">โน้ต: ${escapeHtml(i.note)}</span></div>` : ''}
        </li>`
      )
      .join('');

    let actionsHtml = '';
    if (order.status === 'waiting') {
      actionsHtml = `
        <button class="kds-action-btn start" data-id="${order.id}" data-next="cooking" type="button">เริ่มทำ</button>
        <button class="kds-action-btn ghost" data-id="${order.id}" data-next="cancelled" type="button">ยกเลิก</button>`;
    } else if (order.status === 'cooking') {
      actionsHtml = `
        <button class="kds-action-btn ready" data-id="${order.id}" data-next="ready" type="button">เสร็จแล้ว (เรียกรับ)</button>
        <button class="kds-action-btn ghost" data-id="${order.id}" data-next="waiting" type="button">ย้อนกลับ</button>`;
    } else if (order.status === 'ready') {
      actionsHtml = `
        <button class="kds-action-btn complete" data-id="${order.id}" data-next="completed" type="button">รับอาหารแล้ว (ปิดคิว)</button>
        <button class="kds-action-btn ghost" data-id="${order.id}" data-next="cooking" type="button">ย้อนกลับ</button>`;
    }

    return `
      <article class="kds-card">
        <div class="kds-card-head">
          <div>
            <div class="kds-queue-badge">${formatQueue(order.queue_number)}</div>
            <div class="kds-customer">คุณ${escapeHtml(order.customer_name)}</div>
            ${order.department ? `<div class="kds-dept">${escapeHtml(order.department)}</div>` : ''}
          </div>
          <span class="wait-timer ${timerClass}">รอ ${mins} นาที</span>
        </div>
        <ul class="kds-items">${itemsHtml}</ul>
        ${order.order_note ? `<div class="kds-order-note">หมายเหตุรวม: ${escapeHtml(order.order_note)}</div>` : ''}
        <div class="kds-card-actions">${actionsHtml}</div>
      </article>`;
  };

  els.kdsListWaiting.innerHTML = waiting.length
    ? waiting.map(renderCard).join('')
    : '<div class="empty-placeholder">ไม่มีออเดอร์รอคิว</div>';
  els.kdsListCooking.innerHTML = cooking.length
    ? cooking.map(renderCard).join('')
    : '<div class="empty-placeholder">ยังไม่มีออเดอร์ที่กำลังทำ</div>';
  els.kdsListReady.innerHTML = ready.length
    ? ready.map(renderCard).join('')
    : '<div class="empty-placeholder">ไม่มีออเดอร์รอรับ</div>';

  // Bind status update buttons
  document.querySelectorAll('.kds-action-btn').forEach((btn) => {
    btn.addEventListener('click', () => updateOrderStatus(btn.dataset.id, btn.dataset.next));
  });
}

async function updateOrderStatus(orderId, nextStatus) {
  if (nextStatus === 'cancelled' && !confirm('ยืนยันยกเลิกออเดอร์นี้?')) return;

  const { error } = await supabase
    .from('orders')
    .update({ status: nextStatus })
    .eq('id', orderId);

  if (error) {
    console.error('Status update error:', error);
    showToast('อัปเดตสถานะไม่สำเร็จ');
    return;
  }

  // Optimistic local update
  const found = state.orders.find((o) => o.id === orderId);
  if (found) {
    found.status = nextStatus;
    renderAllOrderViews();
  }
}

els.btnSoundToggle.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  els.btnSoundToggle.classList.toggle('active', state.soundEnabled);
  els.soundToggleText.textContent = `เสียงแจ้งเตือน: ${state.soundEnabled ? 'เปิด' : 'ปิด'}`;
  if (state.soundEnabled) playChime('kitchen');
});

els.btnKdsRefresh.addEventListener('click', () => {
  fetchTodayOrders();
  showToast('รีเฟรชข้อมูลคิวล่าสุดแล้ว', 1500);
});

// ==================== 3-STEP CUSTOM ORDER BUILDER ====================
function buildDishTitle(styleName, ingName) {
  if (!styleName || !ingName) return '';
  if (styleName.startsWith('ข้าว')) return `${styleName}${ingName}`;
  return `ข้าว${styleName}${ingName}`;
}

function renderBuilder() {
  if (state.ingredients.length === 0) {
    els.builderIngredients.innerHTML = '<div class="empty-placeholder">ยังไม่มีวัตถุดิบ</div>';
  } else {
    els.builderIngredients.innerHTML = state.ingredients
      .map((ing) => {
        const selected = ing.id === state.builder.ingredientId && ing.is_available;
        return `
          <button type="button" class="pick-chip ${selected ? 'selected' : ''}" data-ing-id="${ing.id}" ${ing.is_available ? '' : 'disabled'}>
            <span class="pick-chip-name">${escapeHtml(ing.name)}</span>
            ${
              ing.is_available
                ? `<span class="pick-chip-price">฿${ing.price}</span>`
                : `<span class="pick-chip-soldout">หมด</span>`
            }
          </button>`;
      })
      .join('');

    els.builderIngredients.querySelectorAll('.pick-chip:not(:disabled)').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.builder.ingredientId = btn.dataset.ingId;
        renderBuilder();
      });
    });
  }

  if (state.cookingStyles.length === 0) {
    els.builderStyles.innerHTML = '<div class="empty-placeholder">ยังไม่มีประเภทการปรุง</div>';
  } else {
    els.builderStyles.innerHTML = state.cookingStyles
      .map((st) => {
        const selected = st.id === state.builder.styleId && st.is_available;
        return `
          <button type="button" class="pick-chip ${selected ? 'selected' : ''}" data-style-id="${st.id}" ${st.is_available ? '' : 'disabled'}>
            <span class="pick-chip-name">${escapeHtml(st.name)}</span>
            ${
              !st.is_available
                ? `<span class="pick-chip-soldout">งดชั่วคราว</span>`
                : st.extra_price > 0
                  ? `<span class="pick-chip-price">+฿${st.extra_price}</span>`
                  : ''
            }
          </button>`;
      })
      .join('');

    els.builderStyles.querySelectorAll('.pick-chip:not(:disabled)').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.builder.styleId = btn.dataset.styleId;
        renderBuilder();
      });
    });
  }

  updateBuilderSummary();
}

function getBuilderSelection() {
  const ing = state.ingredients.find((i) => i.id === state.builder.ingredientId && i.is_available);
  const st = state.cookingStyles.find((s) => s.id === state.builder.styleId && s.is_available);
  if (!ing || !st) return null;

  const sizeEl = document.querySelector('input[name="b-size"]:checked');
  const eggEl = document.querySelector('input[name="b-egg"]:checked');
  const sizeVal = sizeEl?.value || 'ธรรมดา';
  const sizePrice = Number(sizeEl?.dataset.price || 0);
  const eggVal = eggEl?.value || '';
  const eggPrice = Number(eggEl?.dataset.price || 0);

  const unitPrice = ing.price + (st.extra_price || 0) + sizePrice + eggPrice;
  const addons = [];
  if (sizeVal !== 'ธรรมดา') addons.push(sizeVal);
  if (eggVal) addons.push(`+${eggVal}`);

  return {
    menu_id: `custom:${st.id}:${ing.id}`,
    name: buildDishTitle(st.name, ing.name),
    qty: state.builder.qty,
    unit_price: unitPrice,
    addon_label: addons.join(' '),
    note: els.builderNote.value.trim()
  };
}

function updateBuilderSummary() {
  const sel = getBuilderSelection();
  els.builderQty.textContent = String(state.builder.qty);
  if (!sel) {
    els.builderPreviewName.textContent = 'กรุณาเลือกวัตถุดิบและประเภทการปรุง';
    els.btnBuilderAdd.disabled = true;
    els.btnBuilderAdd.textContent = '+ เพิ่มลงตะกร้า';
    return;
  }
  const addonStr = sel.addon_label ? ` (${sel.addon_label})` : '';
  const total = sel.unit_price * sel.qty;
  els.builderPreviewName.textContent = `${sel.name}${addonStr}`;
  els.btnBuilderAdd.disabled = false;
  els.btnBuilderAdd.textContent = `+ เพิ่มลงตะกร้า • ฿${total}`;
}

document.querySelectorAll('input[name="b-size"], input[name="b-egg"]').forEach((r) => {
  r.addEventListener('change', updateBuilderSummary);
});

document.querySelectorAll('.b-note-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const cur = els.builderNote.value.trim();
    const tag = chip.dataset.note;
    els.builderNote.value = cur ? `${cur}, ${tag}` : tag;
  });
});

els.btnBQtyMinus.addEventListener('click', () => {
  if (state.builder.qty > 1) {
    state.builder.qty--;
    updateBuilderSummary();
  }
});

els.btnBQtyPlus.addEventListener('click', () => {
  if (state.builder.qty < 20) {
    state.builder.qty++;
    updateBuilderSummary();
  }
});

els.btnBuilderAdd.addEventListener('click', () => {
  const sel = getBuilderSelection();
  if (!sel) return;
  state.cart.push(sel);
  // Reset note & qty for next dish, keep size/egg reset to default
  state.builder.qty = 1;
  els.builderNote.value = '';
  document.querySelector('input[name="b-size"][value="ธรรมดา"]').checked = true;
  document.querySelector('input[name="b-egg"][value=""]').checked = true;
  updateBuilderSummary();
  updateCartBar();
  showToast(`เพิ่ม "${sel.name}" ลงตะกร้าแล้ว`, 1800);
});

// ==================== ADMIN PANEL ====================
els.btnAdminUnlock.addEventListener('click', () => {
  if (els.inputAdminPin.value.trim() === ADMIN_PIN) {
    state.adminUnlocked = true;
    els.adminPinGate.classList.add('hidden');
    els.adminContent.classList.remove('hidden');
    renderAdminKPIs();
    renderAdminBuilderLists();
    renderAdminMenuList();
  } else {
    showToast('รหัส PIN ไม่ถูกต้อง');
  }
});

els.inputAdminPin.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') els.btnAdminUnlock.click();
});

function renderAdminKPIs() {
  if (!state.adminUnlocked) return;
  const nonCancelled = state.orders.filter((o) => o.status !== 'cancelled');
  const completed = state.orders.filter((o) => o.status === 'completed');
  const revenue = nonCancelled.reduce((s, o) => s + (o.total_price || 0), 0);
  const lastQueue = state.orders.reduce((m, o) => Math.max(m, o.queue_number || 0), 0);

  els.kpiTotalOrders.textContent = String(nonCancelled.length);
  els.kpiCompletedOrders.textContent = String(completed.length);
  els.kpiRevenue.textContent = `฿${revenue.toLocaleString('th-TH')}`;
  els.kpiLastQueue.textContent = formatQueue(lastQueue);
}

function renderAdminBuilderLists() {
  if (!state.adminUnlocked) return;

  // Ingredients List (inline price edit + availability toggle + delete)
  els.adminIngredientsList.innerHTML = state.ingredients
    .map(
      (ing) => `
      <div class="admin-menu-row">
        <div class="admin-menu-info">
          <strong>${escapeHtml(ing.name)}</strong>
          <span>ราคาตามวัตถุดิบ</span>
        </div>
        <div class="admin-menu-controls">
          <input type="number" min="0" step="1" class="inline-price-input" value="${ing.price}" data-price-input="${ing.id}" aria-label="ราคา ${escapeHtml(ing.name)}" />
          <button type="button" class="save-price-btn" data-save-ing="${ing.id}">บันทึกราคา</button>
          <button type="button" class="toggle-avail-btn ${ing.is_available ? '' : 'off'}" data-toggle-ing="${ing.id}" data-avail="${ing.is_available}">
            ${ing.is_available ? 'เปิดขาย' : 'หมด'}
          </button>
          <button type="button" class="del-menu-btn" data-del-ing="${ing.id}">ลบ</button>
        </div>
      </div>`
    )
    .join('');

  els.adminIngredientsList.querySelectorAll('[data-save-ing]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.saveIng;
      const input = els.adminIngredientsList.querySelector(`[data-price-input="${id}"]`);
      const price = Number(input?.value);
      if (Number.isNaN(price) || price < 0) return;
      const { error } = await supabase.from('ingredients').update({ price }).eq('id', id);
      if (error) showToast('อัปเดตราคาไม่สำเร็จ');
      else showToast(`อัปเดตราคาเป็น ฿${price} แล้ว`, 1600);
    });
  });

  els.adminIngredientsList.querySelectorAll('[data-toggle-ing]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextVal = btn.dataset.avail !== 'true';
      const { error } = await supabase
        .from('ingredients')
        .update({ is_available: nextVal })
        .eq('id', btn.dataset.toggleIng);
      if (error) showToast('อัปเดตสถานะไม่สำเร็จ');
      else showToast(nextVal ? 'เปิดขายวัตถุดิบแล้ว' : 'ตั้งเป็นของหมดแล้ว', 1600);
    });
  });

  els.adminIngredientsList.querySelectorAll('[data-del-ing]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('ยืนยันลบวัตถุดิบนี้?')) return;
      const { error } = await supabase.from('ingredients').delete().eq('id', btn.dataset.delIng);
      if (error) showToast('ลบวัตถุดิบไม่สำเร็จ');
      else showToast('ลบวัตถุดิบแล้ว', 1600);
    });
  });

  // Cooking Styles List
  els.adminStylesList.innerHTML = state.cookingStyles
    .map(
      (st) => `
      <div class="admin-menu-row">
        <div class="admin-menu-info">
          <strong>${escapeHtml(st.name)}</strong>
          <span>${st.extra_price > 0 ? `บวกเพิ่ม +฿${st.extra_price}` : 'ราคาตามวัตถุดิบ'}</span>
        </div>
        <div class="admin-menu-controls">
          <button type="button" class="toggle-avail-btn ${st.is_available ? '' : 'off'}" data-toggle-style="${st.id}" data-avail="${st.is_available}">
            ${st.is_available ? 'เปิดรับทำ' : 'งดชั่วคราว'}
          </button>
          <button type="button" class="del-menu-btn" data-del-style="${st.id}">ลบ</button>
        </div>
      </div>`
    )
    .join('');

  els.adminStylesList.querySelectorAll('[data-toggle-style]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextVal = btn.dataset.avail !== 'true';
      const { error } = await supabase
        .from('cooking_styles')
        .update({ is_available: nextVal })
        .eq('id', btn.dataset.toggleStyle);
      if (error) showToast('อัปเดตสถานะไม่สำเร็จ');
      else showToast(nextVal ? 'เปิดรับทำแล้ว' : 'ตั้งเป็นงดชั่วคราวแล้ว', 1600);
    });
  });

  els.adminStylesList.querySelectorAll('[data-del-style]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('ยืนยันลบประเภทการปรุงนี้?')) return;
      const { error } = await supabase.from('cooking_styles').delete().eq('id', btn.dataset.delStyle);
      if (error) showToast('ลบประเภทการปรุงไม่สำเร็จ');
      else showToast('ลบประเภทการปรุงแล้ว', 1600);
    });
  });
}

els.formAddIngredient.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = els.newIngName.value.trim();
  const price = Number(els.newIngPrice.value);
  if (!name || Number.isNaN(price) || price < 0) return;

  const { error } = await supabase.from('ingredients').insert({
    name,
    price,
    is_available: true,
    sort_order: state.ingredients.length + 1
  });
  if (error) showToast('เพิ่มวัตถุดิบไม่สำเร็จ');
  else {
    els.formAddIngredient.reset();
    showToast(`เพิ่มวัตถุดิบ "${name}" (฿${price}) แล้ว`);
    fetchBuilderOptions();
  }
});

els.formAddStyle.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = els.newStyleName.value.trim();
  const extraPrice = Number(els.newStyleExtra.value || 0);
  if (!name || Number.isNaN(extraPrice) || extraPrice < 0) return;

  const { error } = await supabase.from('cooking_styles').insert({
    name,
    extra_price: extraPrice,
    is_available: true,
    sort_order: state.cookingStyles.length + 1
  });
  if (error) showToast('เพิ่มประเภทการปรุงไม่สำเร็จ');
  else {
    els.formAddStyle.reset();
    els.newStyleExtra.value = '0';
    showToast(`เพิ่ม "${name}" แล้ว`);
    fetchBuilderOptions();
  }
});

function renderAdminMenuList() {
  if (!state.adminUnlocked) return;
  if (state.menuItems.length === 0) {
    els.adminMenuList.innerHTML = '<div class="empty-placeholder">ยังไม่มีเมนู</div>';
    return;
  }

  els.adminMenuList.innerHTML = state.menuItems
    .map(
      (item) => `
      <div class="admin-menu-row">
        <div class="admin-menu-info">
          <strong>${escapeHtml(item.name)} — ฿${item.price}</strong>
          <span>${escapeHtml(item.category)}${item.description ? ` • ${escapeHtml(item.description)}` : ''}</span>
        </div>
        <div class="admin-menu-controls">
          <button type="button" class="toggle-avail-btn ${item.is_available ? '' : 'off'}" data-id="${item.id}" data-avail="${item.is_available}">
            ${item.is_available ? 'เปิดขาย' : 'หมดชั่วคราว'}
          </button>
          <button type="button" class="del-menu-btn" data-id="${item.id}">ลบ</button>
        </div>
      </div>`
    )
    .join('');

  els.adminMenuList.querySelectorAll('.toggle-avail-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextVal = btn.dataset.avail !== 'true';
      const { error } = await supabase
        .from('menu_items')
        .update({ is_available: nextVal })
        .eq('id', btn.dataset.id);
      if (error) showToast('อัปเดตสถานะเมนูไม่สำเร็จ');
      else showToast(nextVal ? 'เปิดขายเมนูแล้ว' : 'ตั้งเป็นหมดชั่วคราวแล้ว', 1600);
    });
  });

  els.adminMenuList.querySelectorAll('.del-menu-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('ยืนยันลบเมนูนี้ออกจากรายการ?')) return;
      const { error } = await supabase.from('menu_items').delete().eq('id', btn.dataset.id);
      if (error) showToast('ลบเมนูไม่สำเร็จ');
      else showToast('ลบเมนูเรียบร้อยแล้ว', 1600);
    });
  });
}

els.formAddMenu.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = els.newMenuName.value.trim();
  const category = els.newMenuCategory.value;
  const price = Number(els.newMenuPrice.value);
  const description = els.newMenuDesc.value.trim();

  if (!name || Number.isNaN(price) || price < 0) return;

  const { error } = await supabase.from('menu_items').insert({
    name,
    category,
    price,
    description,
    is_available: true,
    sort_order: state.menuItems.length + 1
  });

  if (error) {
    console.error(error);
    showToast('เพิ่มเมนูไม่สำเร็จ');
    return;
  }

  els.formAddMenu.reset();
  showToast(`เพิ่มเมนู "${name}" แล้ว`);
  fetchMenuItems();
});

els.btnResetQueue.addEventListener('click', async () => {
  if (!confirm('ยืนยันรีเซ็ตตัวนับคิววันนี้เป็น 0? (ออเดอร์ถัดไปจะเริ่มที่ #001)')) return;
  const today = getBangkokDateString();
  const { error } = await supabase
    .from('queue_counters')
    .upsert({ queue_date: today, last_number: 0, updated_at: new Date().toISOString() });

  if (error) {
    console.error(error);
    showToast('รีเซ็ตเลขคิวไม่สำเร็จ');
  } else {
    showToast('รีเซ็ตเลขคิวเรียบร้อย (ออเดอร์ถัดไปคือ #001)');
  }
});

async function copyShareUrl(mode) {
  const url = new URL(window.location.href);
  url.searchParams.set('mode', mode);
  try {
    await navigator.clipboard.writeText(url.toString());
    showToast(`คัดลอกลิงก์โหมด ${mode === 'kitchen' ? 'หน้าจอครัว' : 'สั่งอาหาร'} แล้ว`);
  } catch {
    showToast(url.toString(), 4000);
  }
}

els.btnCopyOrderLink.addEventListener('click', () => copyShareUrl('order'));
els.btnCopyKitchenLink.addEventListener('click', () => copyShareUrl('kitchen'));

// ==================== SUPABASE REALTIME ====================
function setupRealtime() {
  const today = getBangkokDateString();

  supabase
    .channel('canteenq-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'orders' },
      (payload) => {
        const rec = payload.new || payload.old;
        if (!rec || (rec.queue_date && rec.queue_date !== today)) return;

        if (payload.eventType === 'INSERT') {
          if (!state.orders.some((o) => o.id === payload.new.id)) {
            state.orders.push(payload.new);
          }
          if (state.mode === 'kitchen') {
            playChime('kitchen');
            showToast(`ออเดอร์ใหม่ ${formatQueue(payload.new.queue_number)} — คุณ${payload.new.customer_name}`, 3200);
          }
        } else if (payload.eventType === 'UPDATE') {
          const idx = state.orders.findIndex((o) => o.id === payload.new.id);
          const prevStatus = idx >= 0 ? state.orders[idx].status : null;
          if (idx >= 0) state.orders[idx] = payload.new;
          else state.orders.push(payload.new);

          // Notify employee when their order becomes ready!
          if (
            payload.new.status === 'ready' &&
            prevStatus !== 'ready' &&
            state.myOrderIds.includes(payload.new.id)
          ) {
            playChime('ready');
            showToast(`คิว ${formatQueue(payload.new.queue_number)} เสร็จแล้ว! มารับอาหารได้เลย`, 5000);
          }
        } else if (payload.eventType === 'DELETE') {
          state.orders = state.orders.filter((o) => o.id !== payload.old.id);
        }

        state.orders.sort((a, b) => a.queue_number - b.queue_number);
        renderAllOrderViews();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'menu_items' },
      () => {
        fetchMenuItems();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'ingredients' },
      () => {
        fetchBuilderOptions();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'cooking_styles' },
      () => {
        fetchBuilderOptions();
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        els.liveStatus.classList.remove('connecting');
        els.liveStatusText.textContent = 'เชื่อมต่อสด';
      } else {
        els.liveStatus.classList.add('connecting');
        els.liveStatusText.textContent = 'กำลังเชื่อมต่อ...';
      }
    });
}

// Keep waiting timers fresh every 30s in Kitchen mode
setInterval(() => {
  if (state.mode === 'kitchen') renderAllOrderViews();
}, 30000);

// Initialize App
async function init() {
  const params = new URLSearchParams(window.location.search);
  const initialMode = params.get('mode') || 'order';
  setMode(initialMode);

  await Promise.all([fetchBuilderOptions(), fetchMenuItems(), fetchTodayOrders()]);
  setupRealtime();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
