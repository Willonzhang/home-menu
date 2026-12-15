<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import SvgIcon from '@/components/SvgIcon.vue'
const router = useRouter()
const keyword = ref('')
const adminStore = useAdminStore()
function onSearch() {
  router.push({
    path: '/',
    query: keyword.value ? { keyword: keyword.value } : {}
  })
}
</script>
<template>
  <header class="app-header">
    <div class="header-inner">
      <RouterLink to="/" class="brand">
        <span class="logo">吃</span>
        <span class="name">今天吃什么</span>
      </RouterLink>
      <div class="search">
        <SvgIcon name="sousuo_34582173" />
        <input v-model="keyword" type="search" placeholder="搜索菜名、食材..." @keyup.enter="onSearch">
      </div>
      <nav class="actions">
        <RouterLink to="/menu" class="menu-link">今日菜单</RouterLink>
        <button v-if="adminStore.username" class="menu-link" @click="adminStore.logout()">{{ adminStore.username }}</button>
        <button v-else class="menu-link" @click="adminStore.openDialog()">管理员登录</button>
        <RouterLink to="/dish/new" class="add-btn">+ 添加新菜</RouterLink>
      </nav>
    </div>
  </header>
</template>
<style lang="less" scoped>
.app-header {
  display: none;
  position: sticky;
  top: 0;
  z-index: 10;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;

  @media (min-width: @bp-md) {
    display: block;
  }
}

.header-inner {
  max-width: 1224px;
  height: 64px;
  margin: 0 auto;
  padding: 0 32px;
  display: flex;
  align-items: center;
  gap: 24px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: @gray-9;

  .logo {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: @primary-color;
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .name {
    font-size: 17px;
    font-weight: 700;
  }
}

.search {
  width: 320px;
  height: 40px;
  border-radius: 20px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  color: @gray-7;

  input {
    flex: 1;
    border: none;
    background: none;
    outline: none;
    font-size: 14px;
    color: @gray-9;
  }
}

.actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 20px;
}

.menu-link {
  text-decoration: none;
  color: @gray-8;
  font-size: 14px;
  border: none;
  background: none;
  padding: 0;
  font-family: inherit;
  cursor: pointer;

  &:hover {
    color: @primary-color;
  }
}

.add-btn {
  height: 36px;
  padding: 0 18px;
  border-radius: 18px;
  background: @primary-color;
  color: #fff;
  font-size: 14px;
  text-decoration: none;
  display: flex;
  align-items: center;

  &:hover {
    background: #f2571f;
  }
}
</style>