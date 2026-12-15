<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { getCategories, getDishList } from '@/api/dish'
import { getMenus } from '@/api/order'
import SvgIcon from '@/components/SvgIcon.vue'
import DishCard from '@/components/DishCard.vue'
import DishCardSkeleton from '@/components/DishCardSkeleton.vue'
import AdminDrawer from '@/components/AdminDrawer.vue'
const route = useRoute()
const categories = ref([])
const activeCategoryId = ref(0)
const keyword = ref('')
const dishes = ref([])
const loading = ref(false)
const menuOpen = ref(false)
const todayCount = ref(0)
//转换日期
function toDateStr(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
let searchTimer = null
let requestSeq = 0
async function loadDishes() {
  const seq = ++requestSeq
  if (dishes.value.length === 0) {
    loading.value = true
  }
  try {
    const res = await getDishList({
      categoryId: activeCategoryId.value || undefined,
      keyword: keyword.value || undefined,
    })
    if (seq !== requestSeq) return
    dishes.value = res.list
  } catch (err) {
    console.error('获取菜品列表失败：', err)
    dishes.value = []
  } finally {
    loading.value = false
  }
}
function onSearchInput() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(loadDishes, 300)
}
//当前分类名称
const activeCategoryName = computed(() => 
  categories.value.find((c) => c.id === activeCategoryId.value)?.name || '全部'
)
function switchCategory(id) {
  if (activeCategoryId.value === id) return
  activeCategoryId.value = id
  loadDishes()
}
//今日已选菜品
async function loadTodayCount() {
  try {
    const data = await getMenus(toDateStr(new Date()))
    todayCount.value = data.orders.length
  } catch (err) {
    console.error('获取今日菜单失败：', err)
  }
}

watch(() => route.query.keyword, (value) => {
  keyword.value = String(value || '')
  loadDishes()
})
onMounted(async () => {
  keyword.value = String(route.query.keyword || '')
  loadTodayCount()
  const cats = await getCategories()
  categories.value = [{ id: 0, name: '全部' }, ...cats]
  await loadDishes()
})
</script>

<template>
  <div class="home">
    <header class="header">
      <div class="header-top">
        <button class="menu-btn" :class="{ open: menuOpen }" aria-label="菜单" @click="menuOpen = !menuOpen">
          <span class="line line-1" />
          <span class="line line-2" />
          <span class="line line-3" />
        </button>
        <h1 class="title">今天吃什么</h1>
      </div>
      <input v-model="keyword" class="search" type="search" placeholder="想吃什么？搜一下" @input="onSearchInput">
    </header>
    <section class="hero">
      <div>
        <h1 class="hero-title">把今天，过得有滋有味</h1>
        <p class="hero-sub">拒绝选择困难，剩下的交给买菜清单</p>
      </div>
      <RouterLink to="/menu" class="today-pill">
        <SvgIcon name="gouwuche_35995900" />
        今日已选 {{ todayCount }} 道菜
      </RouterLink>
    </section>
    <nav class="category-bar">
      <button v-for="cat in categories" :key="cat.id" class="category-item" :class="{ active: cat.id === activeCategoryId }" @click="switchCategory(cat.id)">{{ cat.name }}</button>
    </nav>
    <div class="list-info">
      <span>{{ activeCategoryName }} · {{ dishes.length }} 道</span>
    </div>
    <div v-if="loading" class="dish-grid">
      <DishCardSkeleton v-for="n in 6" :key="n" />
    </div>
    <template v-else>
      <div class="dish-grid">
        <DishCard v-for="(dish, index) in dishes" :key="dish.id" :dish="dish" :style="{ animationDelay: `${index * 0.05}s` }" />
      </div>
      <p v-if="dishes.length === 0" class="tip">没找到想吃的，换个关键词试试～</p>
    </template>
    <footer class="footer">
      <span>好好吃饭，就是日常的小确幸。</span>
      <span>今天吃什么 / 家的味道，每天都不重样</span>
    </footer>
    <AdminDrawer :visible="menuOpen" @close="menuOpen = false" />
  </div>
</template>
<style lang="less" scoped>
  .home {
    @media (min-width: @bp-md) {
      max-width: 1224px;
      margin: 0 auto;
    }
  }

  .header {
    padding: 16px 12px 8px;
    background: #f5f5f5;

    @media (min-width: @bp-md) {
      display: none;
    }
  }

  .header-top {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 10px;
  }

  .title {
    font-size: 20px;
  }

  .menu-btn {
    width: 36px;
    height: 36px;
    border: none;
    background: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    flex-shrink: 0;
    cursor: pointer;

    .line {
      width: 20px;
      height: 2px;
      background: #333;
      border-radius: 1px;
      transition: transform @duration-fast @ease-out, opacity @duration-fast @ease-out;
    }

    &.open .line-1 {
      transform: translateY(7px) rotate(45deg);
    }

    &.open .line-2 {
      opacity: 0;
    }

    &.open .line-3 {
      transform: translateY(-7px) rotate(-45deg);
    }
  }

  .search {
    width: 100%;
    height: 36px;
    padding: 0 14px;
    border: none;
    border-radius: 18px;
    background: #f0f0f0;
    outline: none;
    font-size: 14px;
  }

  .hero {
    display: none;
    @media (min-width: @bp-md) {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      padding: 40px 32px 25px;
    }
  }

  .hero-title {
    font-size: 24px;
    line-height: 36px;
    font-weight: 700;
    color: @gray-9;
  }

  .hero-sub {
    margin-top: 8px;
    font-size: 14px;
    line-height: 21px;
    color: @gray-8;
  }

  .today-pill {
    width: 180px;
    height: 56px;
    padding: 0 30px 0 16px;
    display: inline-flex;
    align-items: center;
    gap: 12px;
    border-radius: 12px;
    background: #fff;
    color: @gray-9;
    font-size: 14px;
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;

    .svg-icon {
      width: 20px;
      height: 20px;
      color: @gray-8;
    }

    &:hover {
      background: #fff3ec;
    }
  }

  .category-bar {
    position: sticky;
    top: 0;
    display: flex;
    gap: 8px;
    padding: 10px 12px;
    background: #f5f5f5;
    overflow: auto;
    @media (min-width: @bp-md) {
      top: 64px;
      z-index: 1;
      gap: 12px;
      padding: 10px 32px 28px;
    }
  }

  .category-item {
    flex-shrink: 0;
    padding: 6px 14px;
    border: none;
    border-radius: 16px;
    background: #fff;
    color: #666;
    font-size: 13px;
    cursor: pointer;
    @media (min-width: @bp-md) {
      line-height: 20px;
      padding: 6px 20px;
      box-shadow: inset 0 0 0 1px #e8e8e8;
    }
  }

  //选中效果
  .category-item.active {
    background: #ff6b35;
    color: #fff;

    @media (min-width: @bp-md) {
      background: #fff3ec;
      color: @primary-color;
      box-shadow: inset 0 0 0 1px @primary-color;
    }
  }

  .list-info {
    display: none;

    @media (min-width: @bp-md) {
      display: flex;
      justify-content: space-between;
      padding: 0 32px 12px;
      color: @gray-9;
      font-size: 15px;
      font-weight: 600;
    }
  }

  .dish-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    padding: 2px 12px;

    @media (min-width: @bp-md) {
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      padding: 0 32px;
    }

    @media (min-width: @bp-lg) {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  .tip {
    text-align: center;
    color: #999;
    font-size: 13px;
    padding: 32px 0;
  }

  .footer {
    display: none;

    @media (min-width: @bp-md) {
      display: flex;
      justify-content: space-between;
      padding: 35px 32px 23px;
      color: @gray-7;
      font-size: 12px;
      line-height: 18px;
    }
  }

</style>