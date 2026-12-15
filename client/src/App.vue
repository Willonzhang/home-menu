<script setup>
import { useRoute } from 'vue-router'
import Lottie from 'lottie-web'
import { ref, onMounted } from 'vue'
import loadingData from '@/assets/loading.json'
import { useMemberStore } from '@/stores/member'
import MemberPicker from '@/components/MemberPicker.vue'
import Toast from '@/components/Toast.vue'
import AppHeader from '@/components/AppHeader.vue'
import AdminLoginDialog from '@/components/AdminLoginDialog.vue'
import { useAdminStore } from '@/stores/admin'

const route = useRoute()
const memberStore = useMemberStore()
const appLoading = ref(true)
const container = ref(null)
const adminStore = useAdminStore()

onMounted(() => {
  memberStore.initMember()
  adminStore.init()
  Lottie.loadAnimation({
    container: container.value,
    renderer: 'svg',
    loop: true,
    autoplay: true,
    animationData: loadingData,
  })
  const hide = () => { appLoading.value = false }
  if (document.readyState === 'complete') {
    setTimeout(hide, 500)
  } else {
    window.addEventListener('load', () => setTimeout(hide, 500))
  }
  setTimeout(hide, 2500)
})
</script>

<template>
  <div class="app">
    <Transition name="fade">
      <div v-if="appLoading" class="app-loading">
        <div ref="container" class="app-loading-box" />
      </div>
    </Transition>
    <AppHeader />
    <main class="page" :class="{ 'no-tabbar': route.name === 'dishDetail' || route.name === 'dishNew' }">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <Component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <nav v-if="route.name !== 'dishDetail' && route.name !== 'dishNew'" class="tabbar">
      <RouterLink to="/" class="tab" :class="{ active: route.name === 'home' }">点菜</RouterLink>
      <RouterLink to="/menu" class="tab" :class="{ active: route.name === 'menu' }">菜单</RouterLink>
    </nav>
    <Toast />
    <AdminLoginDialog />
    <MemberPicker v-if="memberStore.modalStep" />
  </div>
</template>

<style lang="less" scoped>
.app {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  @media (min-width: @bp-md) {
    max-width: none;
  }
}

.app-loading {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
}

.app-loading-box {
  width: 64px;
  height: 64px;
}

.fade-leave-active {
  transition: opacity @duration-base ease;
}

.fade-leave-to {
  opacity: 0;
}

.page {
  flex: 1;
  padding-bottom: 56px;

  @media (min-width: @bp-md) {
    padding-bottom: 0;
  }

  &-enter {
    &-from {
      opacity: 0;
    }
    &-active {
      transition: opacity @duration-base ease;
    }
  }
  &-leave {
    &-active {
      transition: opacity @duration-fast ease;
    }
    &-to {
      opacity: 0;
    }
  }
}

.tabbar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  height: 56px;
  display: flex;
  background: #fff;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.04);

  @media (min-width: @bp-md) {
    display: none;
  }
}

.tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #999;
}

.tab.active {
  color: #ff6b35;
  font-weight: 600;
}

.no-tabbar {
  padding-bottom: 0;
}
</style>