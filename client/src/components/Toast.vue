<script setup>
  import { useToastStore } from '@/stores/toast'

  const toastStore = useToastStore()
</script>
<template>
  <Transition name="toast">
    <div v-if="toastStore.visible" class="toast" :class="toastStore.type">
      {{ toastStore.text }}
    </div>
  </Transition>
</template>
<style lang="less" scoped>
.toast {
  position: fixed;
  //顶部滑入动画
  top: calc(env(safe-area-inset-top) + 16px);
  left: 50%;
  transform: translateX(-50%);
  max-width: 80%;
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 14px;
  color: #fff;
  z-index: 99;
  box-shadow: @shadow-card;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &.success {
    background: rgba(255, 107, 53, 0.92);
  }

  &.error {
    background: rgba(233, 70, 60, 0.92);
  }

  //滑入滑出动画
  &-enter {
    &-from {
      opacity: 0;
      transform: translateX(-50%) translateY(-16px);
    }
    &-active {
      transition: all @duration-base ease;
    }
  }
  &-leave {
    &-active {
      transition: all @duration-fast ease;
    }
    &-to {
      opacity: 0;
      transform: translateX(-50%) translateY(-16px);
    }
  }
}
</style>