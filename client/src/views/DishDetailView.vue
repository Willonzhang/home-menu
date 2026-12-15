<script setup>
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { getDishDetail, deleteDish } from '@/api/dish'
  import { postOrder } from '@/api/order'
  import { useMemberStore } from '@/stores/member'
  import { useToastStore } from '@/stores/toast'
  import ConfirmDialog from '@/components/ConfirmDialog.vue'
  import { useAdminStore } from '@/stores/admin'
  import SvgIcon from '@/components/SvgIcon.vue'
  const route = useRoute()
  const router = useRouter()
  const dish = ref(null)
  const loading = ref(true)
  const memberStore = useMemberStore()
  const ordering = ref(false)
  const ordered = ref(false)
  const toastStore = useToastStore()
  const burst = ref(false)
  const adminStore = useAdminStore()
  const deleteConfirmOpen = ref(false)
  const deleting = ref(false)
  onMounted(async () => {
    try {
      dish.value = await getDishDetail(route.params.id)
    } catch (err) {
      toastStore.show(err.message || '加载失败', 'error')
    } finally {
      loading.value = false
    }
  })
  async function handleOrder() {
    if (ordered.value || ordering.value) return
    ordering.value = true
    try {
      await postOrder({
        dishId: dish.value.id,
        memberId: memberStore.currentMember.id,
      })
      ordered.value = true
      burst.value = true
      setTimeout(() => {
        burst.value = false
      }, 700)
      toastStore.show('已加入今日菜单')
    } catch (err) {
      if (err.message.includes('已经点过')) {
        ordered.value = true
        toastStore.show(err.message, 'error')
      } else {
        toastStore.show(err.message, 'error')
      }
    } finally {
      ordering.value = false
    }
  }
  async function handleDelete() {
    if (deleting.value) return
    deleting.value = true
    try {
      await deleteDish(dish.value.id)
      deleteConfirmOpen.value = false
      toastStore.show('已删除')
      router.replace('/')
    } catch (err) {
      deleteConfirmOpen.value = false
      if (err.message === '请先登录管理员') {
        adminStore.openDialog()
      } else {
        toastStore.show(err.message, 'error')
      }
    } finally {
      deleting.value = false
    }
  }
</script>

<template>
  <div class="detail">
    <div v-if="loading" class="detail-skeleton">
      <div class="sk hero-sk" />
      <div class="card">
        <div class="sk line w-40 big" />
        <div class="sk line w-90" />
        <div class="sk line w-30" />
      </div>
      <div class="card">
        <div class="sk line w-25 big" />
        <div class="sk line w-100" />
        <div class="sk line w-100" />
        <div class="sk line w-70" />
      </div>
    </div>
    <p v-else-if="!dish" class="tip">菜品不存在</p>
    <template v-else>
      <div class="detail-grid">
        <!-- 封面 -->
        <div class="hero">
          <img v-if="dish.cover" :src="dish.cover" :alt="dish.name">
          <span v-else class="hero-placeholder">{{ dish.name.slice(0, 1) }}</span>
          <button class="back" aria-label="返回" @click="router.back()">
            <SvgIcon name="fanhui_34582145" />
          </button>
        </div>
        <!-- 信息卡 -->
        <section class="card info-card">
          <h1 class="name">{{ dish.name }}</h1>
          <p class="desc">{{ dish.description }}</p>
          <div class="tags">
            <span class="tag tag-primary">难度：<SvgIcon name="wujiaoxing_1_34631592" />{{ dish.difficulty }}</span>
            <span v-if="dish.cookTime" class="tag">{{ dish.cookTime }}分钟</span>
          </div>
          <!-- 点菜操作栏：移动端固定吸底，PC 端随信息卡排版 -->
          <div class="action-bar">
            <button class="order-btn" :disabled="ordering || ordered" @click="handleOrder">
              {{ ordered ? '✓ 已加入今日菜单' : ordering ? '点菜中...' : '加入今日菜单' }}
              <span v-if="burst" class="burst">
                <i v-for="n in 8" :key="n"></i>
              </span>
            </button>
          </div>
          <button v-if="adminStore.username" class="delete-btn" @click="deleteConfirmOpen = true">删除这道菜</button>
        </section>
        <!-- 食材卡 -->
        <section class="card ingredient-card">
          <h2 class="section-title">食材</h2>
          <p v-if="dish.ingredients.length === 0" class="empty-note">暂无食材</p>
          <ul class="ingredient-list">
            <li v-for="(item, index) in dish.ingredients" :key="item.name" class="ingredient-item" :style="{ animationDelay: `${index * 0.05}s` }">
              <span>{{ item.name }}</span>
              <span class="amount">{{ item.amount }}</span>
            </li>
          </ul>
        </section>
        <!-- 做法时间线 -->
        <section class="card steps-card">
          <h2 class="section-title">做法</h2>
          <ol class="step-list">
            <li v-for="(step, index) in dish.steps" :key="step.stepOrder" class="step-item" :style="{ animationDelay: `${index * 0.05}s` }">
              <span class="step-no">{{ step.stepOrder }}</span>
              <div class="step-body">
                <p class="step-content">{{ step.content }}</p>
                <img v-if="step.image" :src="step.image" class="step-image" :alt="`步骤${step.stepOrder}`">
              </div>
            </li>
          </ol>
        </section>
        <!-- 小贴士 -->
        <section v-if="dish.tips" class="card tip-card">
          <h2 class="section-title"><span class="tip-icon"><SvgIcon name="dengpao_35995814" /></span> 小贴士</h2>
          <p class="tip-text">{{ dish.tips }}</p>
        </section>
      </div>
    </template>
    <ConfirmDialog :visible="deleteConfirmOpen" title="删除菜品" :message="`确定删除[${dish?.name}]吗?删除后首页不再显示这道菜；已点的菜单记录会保留。`" confirm-text="删除" @confirm="handleDelete" @cancel="deleteConfirmOpen = false" />
  </div>
</template>

<style lang="less" scoped>
  .detail {
    padding-bottom: 88px;

    @media (min-width: @bp-md) {
      max-width: 1224px;
      margin: 0 auto;
      padding: 24px 32px 48px;
    }
  }

  // PC 端
  .detail-grid {
    @media (min-width: @bp-md) {
      display: grid;
      grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
      grid-template-areas:
        'hero info'
        'hero ingredients'
        'steps steps'
        'tips tips';
      gap: 24px;
    }
  }

  .detail-skeleton {
    .hero-sk {
      height: 280px;
      border-radius: 0;

      @media (min-width: @bp-md) {
        height: 440px;
        border-radius: 16px;
      }
    }

    .line {
      height: 14px;
      margin-bottom: 12px;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .big {
      height: 20px;
    }

    .w-25 { width: 25%; }
    .w-30 { width: 30%; }
    .w-40 { width: 40%; }
    .w-70 { width: 70%; }
    .w-90 { width: 90%; }
    .w-100 { width: 100%; }
  }

  .tip {
    text-align: center;
    color: #999;
    padding: 40px 0;
  }

  .hero {
    position: relative;
    height: 280px;
    background: #ffe8d9;
    display: flex;
    align-items: center;
    justify-content: center;

    @media (min-width: @bp-md) {
      grid-area: hero;
      height: auto;
      min-height: 440px;
      border-radius: 16px;
      overflow: hidden;
    }
  }

  .hero img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .hero-placeholder {
    font-size: 72px;
    font-weight: 700;
    color: #ff6b35;
  }

  .back {
    position: absolute;
    top: 12px;
    left: 12px;
    width: 32px;
    height: 32px;
    border: none;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.85);
    color: #333;
    font-size: 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .card {
    background: #fff;
    border-radius: 12px;
    margin: 12px;
    padding: 14px;
    box-shadow: @shadow-card;

    @media (min-width: @bp-md) {
      margin: 0;
      padding: 24px;
    }
  }

  @media (min-width: @bp-md) {
    .info-card { 
      grid-area: info; 
    }
    .ingredient-card { 
      grid-area: ingredients; 
    }
    .steps-card { 
      grid-area: steps; 
    }
    .tip-card { 
      grid-area: tips; 
    }
  }

  .name {
    font-size: 22px;

    @media (min-width: @bp-md) {
      font-size: 28px;
    }
  }

  .desc {
    color: #999;
    font-size: 13px;
    margin: 6px 0 10px;

    @media (min-width: @bp-md) {
      font-size: 14px;
      line-height: 1.6;
      margin: 8px 0 14px;
    }
  }

  .tags {
    display: flex;
    gap: 8px;
  }

  .tag {
    font-size: 12px;
    padding: 3px 10px;
    border-radius: 999px;
    background: #f5f5f5;
    color: #666;

    @media (min-width: @bp-md) {
      font-size: 13px;
      padding: 5px 14px;
    }
  }

  .tag-primary {
    background: #fff3ec;
    color: #ff6b35;
  }

  .section-title {
    font-size: 16px;
    margin-bottom: 12px;

    @media (min-width: @bp-md) {
      font-size: 18px;
      margin-bottom: 16px;
    }
  }

  .empty-note {
    padding: 8px 20px 12px;
    font-size: 13px;
    color: @gray-7;
  }

  .ingredient-item {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    border-bottom: 1px solid #f5f5f5;
    font-size: 14px;
    &:last-child {
      border-bottom: none;
    }
  }

  .amount {
    color: #999;
  }

  .step-item {
    position: relative;
    display: flex;
    gap: 12px;
    padding-bottom: 20px;
    &:last-child {
      padding-bottom: 0;
    }
    &:not(:last-child)::before {
      content: '';
      position: absolute;
      left: 11px;
      top: 26px;
      bottom: 2px;
      border-left: 1px dashed #ffb88f;
    }
  }

  .ingredient-item,
  .step-item {
    animation: card-in 0.3s @ease-out both;
  }

  .step-no {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #ff6b35;
    color: #fff;
    font-size: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .step-body {
    flex: 1;
  }

  .step-content {
    font-size: 14px;
    line-height: 1.6;
  }

  .step-image {
    margin-top: 8px;
    width: 100%;
    border-radius: 8px;
    aspect-ratio: 4/3;
    object-fit: cover;

    @media (min-width: @bp-md) {
      max-width: 480px;
    }
  }

  .tip-card {
    background: #fff3ec;
  }

  .tip-icon {
    color: #ffb800;
  }

  .tip-text {
    font-size: 13px;
    color: #8a6d5b;
    line-height: 1.6;
  }

  .action-bar {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 480px;
    padding: 10px 12px;
    background: #fff;
    box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.04);

    @media (min-width: @bp-md) {
      position: static;
      width: auto;
      max-width: none;
      transform: none;
      margin-top: 24px;
      padding: 0;
      background: none;
      box-shadow: none;
    }
  }

  .order-btn {
    width: 100%;
    height: 44px;
    border: none;
    border-radius: 22px;
    background: #ff6b35;
    color: #fff;
    font-size: 16px;
    cursor: pointer;
    position: relative;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (min-width: @bp-md) {
      height: 48px;
      border-radius: 24px;

      &:hover {
        background: #f2571f;
      }
    }
  }

  .burst {
    position: absolute;
    left: 50%;
    top: 50%;
    pointer-events: none;

    i {
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #ff9800;
      animation: burst-out 0.6s @ease-out forwards;

      &:nth-child(1) { --angle: 0deg; }
      &:nth-child(2) { --angle: 45deg; }
      &:nth-child(3) { --angle: 90deg; }
      &:nth-child(4) { --angle: 135deg; }
      &:nth-child(5) { --angle: 180deg; }
      &:nth-child(6) { --angle: 225deg; }
      &:nth-child(7) { --angle: 270deg; }
      &:nth-child(8) { --angle: 315deg; }
    }
  }

  .delete-btn {
    display: block;
    margin: 12px auto 0;
    padding: 4px 12px;
    border: none;
    border-radius: 12px;
    background: none;
    color: @gray-7;
    font-size: 12px;
    cursor: pointer;

    &:hover {
      color: #e5484d;
      background: @gray-5;
    }
  }

  @keyframes burst-out {
    to {
      transform: rotate(var(--angle)) translateX(36px) scale(0.3);
      opacity: 0;
    }
  }
</style>