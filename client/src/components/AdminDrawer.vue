<script setup>
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'

defineProps({
  visible: Boolean,
})

const emit = defineEmits(['close'])
const router = useRouter()
const adminStore = useAdminStore()

function go(path) {
  emit('close')
  router.push(path)
}

function login() {
  emit('close')
  adminStore.openDialog()
}

async function logout() {
  emit('close')
  await adminStore.logout()
}
</script>
<template>
  <div class="admin-drawer">
    <Transition name="fade">
      <div v-if="visible" class="mask" @click="emit('close')" />
    </Transition>
    <Transition name="slide">
      <aside v-if="visible" class="panel">
        <p class="panel-title">管理</p>
        <button class="menu-item" @click="go('/dish/new')">
          <span>添加新菜</span>
          <span class="arrow">›</span>
        </button>
        <!-- 管理项 -->
         <button v-if="adminStore.username" class="menu-item" @click="logout">
          <span>退出登录({{ adminStore.username }})</span>
          <span class="arrow"></span>
         </button>
         <button v-else class="menu-item" @click="login">
          <span>管理员登录</span>
          <span class="arrow"></span>
         </button>
      </aside>
    </Transition>
  </div>
</template>
<style lang="less" scoped>
.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 20;
}

.panel {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  width: 70%;
  max-width: 280px;
  background: #fff;
  z-index: 21;
  padding: 24px 0 16px;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.08);

  @media (min-width: @bp-md) {
    top: 50%;
    bottom: auto;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 360px;
    border-radius: 16px;
    padding: 20px 0;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  }
}

.panel-title {
  font-size: 13px;
  color: @gray-7;
  padding: 0 20px 12px;
}

.menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border: none;
  background: none;
  font-size: 15px;
  color: @gray-9;
  text-align: left;
  cursor: pointer;

  &.active {
    background: #f7f7f7;
  }

  @media (min-width: @bp-md) {
    &:hover {
      background: #f7f7f7;
    }
  }
}

.arrow {
  color: @gray-7;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity @duration-base;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform @duration-base @ease-out;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
}

//pc端
@media (min-width: @bp-md) {
  .slide-enter-active,
  .slide-leave-active {
    transition: transform @duration-base @ease-out, opacity @duration-base @ease-out;
  }

  .slide-enter-from,
  .slide-leave-to {
    transform: translate(-50%, -50%) scale(0.96);
    opacity: 0;
  }
}
</style>