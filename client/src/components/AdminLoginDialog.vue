<script setup>
import { ref, watch } from 'vue'
import { useAdminStore } from '@/stores/admin'

const adminStore = useAdminStore()
const form = ref({ username: '', password: '' })
const loading = ref(false)
const errMsg = ref('')

watch(() => adminStore.dialogVisible, (open) => {
  if (open) {
    form.value = { username: '', password: '' }
    errMsg.value = ''
  }
})

async function handleSubmit() {
  if (loading.value) return
  loading.value = true
  errMsg.value = ''
  try {
    await adminStore.login(form.value)
  } catch (err) {
    errMsg.value = err.message || '登录失败'
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <Transition name="fade">
    <div v-if="adminStore.dialogVisible" class="login-dialog" @click.self="adminStore.dialogVisible = false">
      <div class="panel">
        <h2 class="title">管理员登录</h2>
        <input v-model="form.username" class="input" type="text" placeholder="用户名" maxlength="32">
        <input v-model="form.password" class="input" type="password" placeholder="密码" maxlength="64" @keyup.enter="handleSubmit">
        <p v-if="errMsg" class="error">{{ errMsg }}</p>
        <div class="actions">
          <button class="btn ghost" @click="adminStore.dialogVisible = false">取消</button>
          <button class="btn primary" :disabled="loading" @click="handleSubmit">
            {{ loading ? '登录中...' : '登录' }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
<style lang="less" scoped>
.login-dialog {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.5);
}

.panel {
  width: 100%;
  max-width: 320px;
  background: #fff;
  border-radius: 16px;
  padding: 24px 20px 20px;
}

.title {
  font-size: 16px;
  font-weight: 600;
  color: @gray-9;
  text-align: center;
  margin: 0 0 16px;
}

.input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: #fafafa;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
  margin-bottom: 12px;

  &:focus {
    border-color: @primary-color;
    background: #fff;
  }
}

.error {
  font-size: 12px;
  color: #e5484d;
  margin: 0 0 8px;
}

.actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.btn {
  flex: 1;
  height: 40px;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
}

.ghost {
  background: @gray-5;
  color: @gray-8;
}

.primary {
  background: @primary-color;
  color: #fff;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    background: #f2571f;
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