<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getMenus, deleteOrder } from '@/api/order'
import { useToastStore } from '@/stores/toast'
import SvgIcon from '@/components/SvgIcon.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import CalendarPicker from '@/components/CalendarPicker.vue'

const router = useRouter()
const toastStore = useToastStore()

const date = ref(toDateStr(new Date()))
const orders = ref([])
const shoppingList = ref([])
const loading = ref(true)

const drawerFull = ref(false)
const checkedNames = ref([])
const pendingCancel = ref(null)
const cancelling = ref(false)
const calendarOpen = ref(false)
function onPickDate(iso) {
  if (iso > todayStr.value) {
    toastStore.show('还不能查看未来的菜单')
    return
  }
  date.value = iso
  calendarOpen.value = false
  loadMenu()
}

function shiftDay(offset) {
  const d = new Date(date.value)
  d.setDate(d.getDate() + offset)
  const next = toDateStr(d)
  if (next > todayStr.value) {
    toastStore.show('还不能查看未来的菜单')
    return
  }
  date.value = next
  loadMenu()
}

function toDateStr(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function toggleCheck(name) {
  if (checkedNames.value.includes(name)) {
    checkedNames.value = checkedNames.value.filter((n) => n !== name)
  } else {
    checkedNames.value.push(name)
  }
}

const todayStr = computed(() => toDateStr(new Date()))
const isToday = computed(() => date.value === todayStr.value)
const dateLabel = computed(() => {
  const [, m, d] = date.value.split('-')
  return (isToday.value ? '今天 ' : '') + `${Number(m)}月${Number(d)}日`
})
async function loadMenu() {
  loading.value = true
  try {
    const data = await getMenus(date.value)
    orders.value = data.orders
    shoppingList.value = data.shoppingList
  } catch (err) {
    toastStore.show(err.message || '菜单加载失败', 'error')
  } finally {
    loading.value = false
  }
}

//重复确认
function askCancel(order, m) {
  pendingCancel.value = { orderId: m.orderId, memberName: m.memberName, dishName: order.dishName }
}

//确认后实行
async function confirmCancel() {
  const target = pendingCancel.value
  if (!target || cancelling.value) return
  cancelling.value = true
  try {
    await deleteOrder(target.orderId)
    toastStore.show('已取消')
    pendingCancel.value = null
    await loadMenu()
  } catch (err) {
    toastStore.show(err.message, 'error')
  } finally {
    cancelling.value = false
  }
}

onMounted(loadMenu)
</script>

<template>
  <div class="menu">
    <header class="date-bar">
      <button class="date-btn back-home" aria-label="返回首页" @click="router.push('/')">
        <SvgIcon name="fanhui_34582145" />
      </button>
      <button class="date-btn" aria-label="前一天" @click="shiftDay(-1)">
        <SvgIcon name="xiangzuo_1_34631589" />
      </button>
      <div class="date-picker">
        <button class="date-text" @click="calendarOpen = true">{{ dateLabel }}</button>
        <SvgIcon name="xiangxia_1_34631581" />
      </div>
      <button class="date-btn" aria-label="后一天" @click="shiftDay(1)">
        <SvgIcon name="xiangyou_1_34631579" />
      </button>
    </header>

    <div class="menu-grid">
      <div class="orders-col">
        <p v-if="loading" class="tip">加载中...</p>

        <div v-else-if="orders.length === 0" class="empty">
          <p class="empty-text">今天还没人点菜</p>
          <button class="empty-btn" @click="router.push('/')">去挑一道菜</button>
        </div>

        <ul v-else class="order-list">
          <li v-for="(order, index) in orders" :key="order.dishId" class="order-item" :style="{ animationDelay: `${index * 0.05}s` }">
            <span class="order-cover">{{ order.dishName.slice(0, 1) }}</span>
            <div class="order-info">
              <h2 class="order-name">{{ order.dishName }}</h2>
              <p class="order-members">{{ order.members.map((m) => m.memberName).join('、') }}点的</p>
            </div>
            <button v-for="m in order.members" :key="m.orderId" class="cancel-btn" :aria-label="`取消${m.memberName}的点菜`" @click="askCancel(order, m)">
              {{ m.memberName }} ×
            </button>
          </li>
        </ul>
      </div>

      <div class="drawer" :class="{ open: drawerFull }">
        <button class="drawer-handle" @click="drawerFull = !drawerFull">
          <span class="drawer-title">买菜清单</span>
          <SvgIcon :name="drawerFull ? 'xiangxia_1_34631581' : 'xiangshang_1_34631595'" />
        </button>
        <p v-if="shoppingList.length === 0" class="shopping-empty">今天的清单是空的</p>
        <ul class="shopping-list">
          <li v-for="item in shoppingList" :key="item.name" class="shopping-item" @click="toggleCheck(item.name)">
            <span class="checkbox" :class="{ checked: checkedNames.includes(item.name) }">
              <svg viewBox="0 0 24 24" class="check-svg"><path class="check-path" d="M5 13l4 4L19 7" /></svg>
            </span>
            <span class="shopping-name">{{ item.name }}</span>
            <span class="shopping-amount">{{ item.amount }}</span>
          </li>
        </ul>
      </div>
      <CalendarPicker :visible="calendarOpen" :selected-date="date" @select="onPickDate" @close="calendarOpen = false" />
    </div>
    <ConfirmDialog :visible="!!pendingCancel" title="取消点菜" :message="`确定取消${pendingCancel?.memberName} 点的【${pendingCancel?.dishName}】吗?`" @confirm="confirmCancel" @cancel="pendingCancel = null" />
  </div>
</template>

<style lang="less" scoped>
.menu {
  padding-bottom: 40vh;

  @media (min-width: @bp-md) {
    max-width: 1224px;
    margin: 0 auto;
    padding: 24px 32px 48px;
  }
}

//PC 端
.menu-grid {
  @media (min-width: @bp-md) {
    .orders-col {
      grid-area: orders;
    }
    .drawer {
      grid-area: shopping;
    }
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    grid-template-areas: 'orders shopping';
    gap: 24px;
  }
}

.date-bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px;

  @media (min-width: @bp-md) {
    justify-content: center;
    gap: 24px;
    padding: 8px 0 24px;
  }
}

.date-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: #fff;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (min-width: @bp-md) {
    width: 36px;
    height: 36px;

    &:hover {
      background: @gray-5;
    }
  }
}

.back-home {
  display: none;
  position: absolute;
  left: 0;

  @media (min-width: @bp-md) {
    display: flex;
  }
}

.date-text {
  font-size: 17px;
  border: none;
  background: none;
  cursor: pointer;

  @media (min-width: @bp-md) {
    font-size: 20px;
  }
}

//点击日期调动系统日期
.date-picker {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 10px;
  cursor: pointer;

  .svg-icon {
    width: 16px;
    height: 16px;
    color: @gray-7;
  }

  &:hover {
    background: #fff;
  }

  &:has(input:focus-visible) {
    outline: 2px solid @primary-color;
  }

  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
}

.tip,
.empty-text {
  text-align: center;
  color: @gray-7;
  padding: 24px 0;
}

.empty-btn {
  display: block;
  margin: 0 auto;
  padding: 10px 28px;
  border: none;
  border-radius: 999px;
  background: @primary-color;
  color: #fff;
  font-size: 14px;
}

.order-list {
  @media (min-width: @bp-md) {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
}

.order-item {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border-radius: 12px;
  margin: 10px 12px;
  padding: 12px;
  box-shadow: @shadow-card;
  animation: card-in 0.3s @ease-out both;

  @media (min-width: @bp-md) {
    margin: 0;
    padding: 16px;
  }
}

.order-cover {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: #ffe8d9;
  color: @primary-color;
  font-size: 22px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (min-width: @bp-md) {
    width: 56px;
    height: 56px;
    font-size: 24px;
  }
}

.order-info {
  flex: 1;
}

.order-name {
  font-size: 16px;
  margin: 0;

  @media (min-width: @bp-md) {
    font-size: 17px;
  }
}

.order-members {
  font-size: 12px;
  color: @gray-7;
  margin: 4px 0 0;
}

.cancel-btn {
  border: none;
  background: #f5f5f5;
  color: @gray-8;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  margin-left: 4px;
  flex-shrink: 0;
  max-width: 96px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drawer {
  position: fixed;
  bottom: 56px;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  height: 40vh;
  background: #fff;
  border-radius: 16px 16px 0 0;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  z-index: 5;
  transition: height 0.25s @ease-out;

  &.open {
    height: 80vh;
  }

  @media (min-width: @bp-md) {
    position: static;
    left: auto;
    bottom: auto;
    transform: none;
    width: auto;
    max-width: none;
    height: auto;
    border-radius: 16px;
    box-shadow: @shadow-card;
    transition: none;

    &.open {
      height: auto;
    }
  }
}

.drawer-handle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border: none;
  background: none;
  font-size: 15px;

  @media (min-width: @bp-md) {
    cursor: default;
    padding: 16px 20px 0;
    font-size: 16px;
    font-weight: 600;

    .svg-icon {
      display: none;
    }
  }
}

.shopping-empty {
  padding: 8px 20px 12px;
  font-size: 13px;
  color: @gray-7;
}

.shopping-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px 16px;

  @media (min-width: @bp-md) {
    overflow-y: visible;
    padding: 8px 20px 16px;
  }
}

.shopping-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
}

.shopping-name {
  flex: 1;
  font-size: 14px;
}

.shopping-amount {
  font-size: 13px;
  color: @gray-7;
}

.checkbox {
  width: 20px;
  height: 20px;
  border: 1.5px solid #ddd;
  border-radius: 6px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background @duration-fast, border-color @duration-fast;

  &.checked {
    background: @primary-color;
    border-color: @primary-color;

    .check-path {
      stroke-dashoffset: 0;
    }
  }
}

.check-svg {
  width: 14px;
  height: 14px;
}

.check-path {
  fill: none;
  stroke: #fff;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 24;
  stroke-dashoffset: 24;
  transition: stroke-dashoffset 0.2s @ease-out;
}
</style>