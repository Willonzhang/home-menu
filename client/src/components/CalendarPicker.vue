<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { getMarkedDates } from '@/api/order'

const props = defineProps({
  visible: Boolean,
  selectedDate: { type: String, default: '' },
})
const emit = defineEmits(['close', 'select'])

//状态
const MONTH_CN = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
const WEEK_CN = ['日', '一', '二', '三', '四', '五', '六']

const viewYear = ref(0)
const viewMonth = ref(0)
const markedDates = ref(new Set())
const monthPanelOpen = ref(false)
let clockTimer = null

function pad(n) {
  return String(n).padStart(2, '0')
}
function toISO(y, m, d) {
  return `${y}-${pad(m)}-${pad(d)}`
}

//打开/关闭
watch(() => props.visible, (open) => {
  if (open) {
    const [y, m] = (props.selectedDate || toISO(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate())).split('-').map(Number)
    viewYear.value = y
    viewMonth.value = m - 1
    renderClock()
    clockTimer = setInterval(renderClock, 1000)
  } else {
    clearInterval(clockTimer)
    monthPanelOpen.value = false
  }
})
onBeforeUnmount(() => clearInterval(clockTimer))

//红点
watch([viewYear, viewMonth], async ([y, m]) => {
  if (!props.visible || !y) return
  try {
    const dates = await getMarkedDates(`${y}-${pad(m + 1)}`)
    markedDates.value = new Set(dates)
  } catch {
    markedDates.value = new Set()
  }
}, { immediate: true })

//日历网格
const cells = computed(() => {
  if (!viewYear.value && viewYear.value !== 0) return []
  const now = new Date()
  const todayISO = toISO(now.getFullYear(), now.getMonth() + 1, now.getDate())
  const firstDay = new Date(viewYear.value, viewMonth.value, 1).getDay()
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
  const list = []
  for (let i = 0; i < firstDay; i++) {
    list.push({ blank: true, key: `b${i}` })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = toISO(viewYear.value, viewMonth.value + 1, d)
    list.push({
      blank: false,
      key: iso,
      iso,
      day: d,
      isToday: iso === todayISO,
      isSelected: iso === props.selectedDate,
      marked: markedDates.value.has(iso),
    })
  }
  while (list.length % 7 !==0) {
    list.push({ blank: true, key: `t${list.length}` })
  }
  return list
})

//交互
function shiftYear(offset) {
  viewYear.value += offset
}
function pick(cell) {
  if (cell.blank) return
  emit('select', cell.iso)
}

//点击今天
function pickToday() {
  const t = new Date()
  viewYear.value = t.getFullYear()
  viewMonth.value = t.getMonth()
  emit('select', toISO(t.getFullYear(), t.getMonth() + 1, t.getDate()))
}

//底层时钟
function renderClock() {
  const t = new Date()
  clockText.value = `${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`
  dateText.value = `${t.getFullYear()}年${t.getMonth() + 1}月${t.getDate()}日 星期${WEEK_CN[t.getDay()]}`
}
const clockText = ref('00:00:00')
const dateText = ref('')
</script>
<template>
  <Transition name="fade">
    <div v-if="visible" class="calendar-dialog" @click.self="emit('close')">
      <div class="calendar-card">
        <header class="cal-header">
          <button class="month-name" @click="monthPanelOpen = !monthPanelOpen">{{ MONTH_CN[viewMonth] }}</button>
          <div class="year-switch">
            <button class="year-btn" aria-label="上一年" @click="shiftYear(-1)">‹</button>
            <span class="year-text">{{ viewYear }}</span>
            <button class="year-btn" aria-label="下一年" @click="shiftYear(1)">›</button>
          </div>
        </header>

        <!-- 星期行 -->
         <div class="week-row">
          <span v-for="w in WEEK_CN" :key="w">{{ w }}</span>
         </div>

         <!-- 日期网格 -->
         <div class="day-grid fade-in" :key="`${viewYear}-${viewMonth}`">
          <button v-for="cell in cells" :key="cell.key" class="day-cell" :class="{ blank: cell.blank, today: cell.isToday, selected: cell.isSelected }" :disabled="cell.blank" :title="cell.marked ? '该日已点菜' : undefined" @click="pick(cell)">
            {{ cell.day }}
            <span v-if="cell.marked" class="dot" />
          </button>
         </div>

         <!-- 底层信息栏 -->
          <footer class="cal-footer">
            <button class="today-label" @click="pickToday">今天</button>
            <span class="divider" />
            <div class="datetime">
              <p class="clock">{{ clockText }}</p>
              <p class="full-date">{{ dateText }}</p>
            </div>
          </footer>

          <!-- 月份选择面板 -->
           <div class="month-panel" :class="{ open: monthPanelOpen }">
            <button v-for="(name, index) in MONTH_CN" :key="name" class="month-item" :class="{ current: index === viewMonth }" @click="viewMonth = index; monthPanelOpen = false">
              {{ name }}
            </button>
           </div>
      </div>
    </div>
  </Transition>
</template>
<style lang="less" scoped>
@cal-primary: @primary-color;

.calendar-dialog {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.5);
}

.calendar-card {
  position: relative;
  width: 100%;
  max-width: 400px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(60, 50, 150, 0.25);
  padding: 24px;
}

.cal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: @cal-primary;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 16px;
  color: #fff;
}

.month-name {
  border: none;
  background: none;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
}

.year-switch {
  display: flex;
  align-items: center;
  gap: 8px;
}

.year-btn {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
  font-size: 14px;
  cursor: pointer;

  &:hover {
    background: rgba(255, 255, 255, 0.4);
  }
}

.year-text {
  font-size: 14px;
}

//星期行
.week-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
  margin-bottom: 8px;

  span {
    text-align: center;
    font-size: 12px;
    color: @gray-7;
  }
}

//日期网格
.day-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}

.fade-in {
  animation: gridIn 0.25s ease;
}

@keyframes gridIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.day-cell {
  position: relative;
  height: 44px;
  border: none;
  border-radius: 12px;
  background: none;
  font-size: 14px;
  color: @gray-9;
  cursor: pointer;

  @media (max-width: 374px) {
    height: 38px;
    font-size: 13px;
  }

  &:hover:not(:disabled):not(.today) {
    background: #fde7ef;
  }

  &.blank {
    pointer-events: none;
  }

  &.today {
    background: @cal-primary;
    color: #fff;

    &:hover {
      background: darken(@cal-primary, 6%);
    }
  }

  &.selected {
    box-shadow: inset 0 0 0 1.5px @cal-primary;
    color: @cal-primary;
  }

  &.today.selected {
    color: #fff;
    box-shadow: none;
  }
}

.dot {
  position: absolute;
  top: 3px;
  right: 4px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ff4d4f;
  pointer-events: none;

  .today & {
    background: #fff;
  }
}

.cal-footer {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid @gray-3;
}

.today-label {
  height: 32px;
  padding: 0 14px;
  border: none;
  border-radius: 16px;
  background: #fff3ec;
  color: @cal-primary;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background @duration-fast @ease-out, color @duration-fast @ease-out;

  &:hover {
    background: @cal-primary;
    color: #fff;
  }
}

.divider {
  width: 1px;
  height: 32px;
  background: @gray-3;
}

.clock {
  font-size: 24px;
  font-weight: 600;
  color: @cal-primary;
  font-variant-numeric: tabular-nums;
}

.full-date {
  font-size: 12px;
  color: @gray-7;
  margin-top: 2px;
}

.month-panel {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  align-items: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: 16px;
  z-index: 5;
  opacity: 0;
  visibility: hidden;
  transform: scale(0.96);
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
}

.month-panel.open {
  opacity: 1;
  visibility: visible;
  transform: scale(1);
}

.month-item {
  height: 44px;
  border: none;
  border-radius: 12px;
  background: none;
  font-size: 14px;
  color: @gray-9;
  cursor: pointer;

  &:hover {
    background: rgba(124, 111, 232, 0.12);
  }

  &.current {
    background: @cal-primary;
    color: #fff;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity @duration-base @ease-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>