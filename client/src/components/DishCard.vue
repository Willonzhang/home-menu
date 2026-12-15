<script setup>
import SvgIcon from '@/components/SvgIcon.vue'
  defineProps({
    dish: {
      type: Object,
      required: true
    },
  })
</script>
<template>
  <RouterLink :to="`/dish/${dish.id}`" class="dish-card">
    <div class="cover">
      <img v-if="dish.cover" :src="dish.cover" :alt="dish.name">
      <span v-else class="cover-placeholder">{{ dish.name.slice(0, 1) }}</span>
    </div>
    <div class="info">
      <h3 class="name">{{ dish.name }}</h3>
      <p class="desc">{{ dish.description }}</p>
      <div class="meta">
        <span class="stars"><SvgIcon name="wujiaoxing_1_34631592" />{{ dish.difficulty }}</span>
        <span>{{ dish.cookTime ? dish.cookTime + ' 分钟' : '' }}</span>
      </div>
    </div>
  </RouterLink>
</template>
<style lang="less" scoped>
  .dish-card {
    display: block;
    background: #fff;
    border-radius: 12px;
    overflow: hidden;
    text-decoration: none;
    color: #333;
    animation: card-in 0.3s @ease-out both;
    box-shadow: @shadow-card;

    @media (min-width: @bp-md) {
      animation-fill-mode: backwards;

      &:hover {
        transform: translateY(-4px);
      }
    }
  }

  .cover {
    aspect-ratio: 4 / 3;
    background: #ffe8d9;
    display: flex;
    align-items: center;
    justify-content: center;
  }


  .cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .cover-placeholder {
    font-size: 40px;
    font-weight: 700;
    color: #ff6b35;
  }

  .info {
    padding: 8px 10px 10px;
  }

  .name {
    margin: 0;
    font-size: 15px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .desc {
    margin: 4px 0 6px;
    font-size: 12px;
    color: #999;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .meta {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #666;
  }

  .stars {
    color: #ff9800;
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
</style>