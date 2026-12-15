<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMemberStore } from '@/stores/member'
import { getMembers } from '@/api/order'

const route = useRoute()
const router = useRouter()
const memberStore = useMemberStore()

const name = ref('')
const errorMsg = ref('')
const submitting = ref(false)
const alwaysUse = ref(false)
const memberList = ref([])
const dupMember = ref(null)

//获取历史身份列表
onMounted(async () => {
  try {
    memberList.value = await getMembers()
  } catch (err) {
    console.error('拉取身份名单失败：', err)
  }
})

//确认使用历史身份
function handleConfirm() {
  memberStore.confirmRecognized(alwaysUse.value)
  if (route.path !== '/') {
    router.push('/')
  }
}

//切回输入栏重新输入
function handleReject() {
  errorMsg.value = ''
  memberStore.rejectRecognized()
}

//提交自定义身份
async function handleSubmit() {
  if (submitting.value) return
  const trimmed = name.value.trim()
  if (!trimmed) {
    errorMsg.value = '请输入名称'
    return
  }
  if (trimmed.length > 16) {
    errorMsg.value = '名称限16字'
    return
  }
  if (!/^(?=.*[\u4e00-\u9fffA-Za-z0-9])[\u4e00-\u9fffA-Za-z0-9_-]+$/.test(trimmed)) {
    errorMsg.value = '名称只能包含汉字、英文、数字、-和_'
    return
  }
  //检查是否已存在相同名称的用户
  const hit = memberList.value.find((m) => m.name === trimmed)
  if (hit) {
    dupMember.value = hit
    return
  }
  submitting.value = true
  errorMsg.value = ''
  try {
    await memberStore.submitName(trimmed)
  } catch (err) {
    errorMsg.value = err.message || '保存失败,请重试'
  } finally {
    submitting.value = false
  }
}
//确认已有身份
async function confirmDup() {
  if (submitting.value) return
  submitting.value = true
  errorMsg.value = ''
  try {
    await memberStore.submitName(dupMember.value.name)
  } catch (err) {
    dupMember.value = null
    errorMsg.value = err.message || '保存失败，请重试'
  } finally {
    submitting.value = false
  }
}

//取消确认
function cancelDup() {
  dupMember.value = null
}
</script>
<template>
  <div class="member-picker">
    <div v-if="memberStore.modalStep === 'confirm'" class="panel">
      <h2 class="title">检测到你已有名称</h2>
      <p class="desc">
        是否以[<strong class="highlight">{{ memberStore.recognizedMember?.name }}</strong>]进行点菜?
      </p>
      <label class="remember">
        <input v-model="alwaysUse" type="checkbox">
        <span>后续一直使用该身份,不再提示</span>
      </label>
      <div class="actions">
        <button class="btn btn-secondary" @click="handleReject">不是</button>
        <button class="btn btn-primary" @click="handleConfirm">是</button>
      </div>
    </div>
    <!-- 重名二次确认 -->
     <div v-else-if="dupMember" class="panel">
      <h2 class="title">身份已存在</h2>
      <p class="desc">
        是否以[<strong class="highlight">{{ dupMember.name }}</strong>]进行点菜?
      </p>
      <div class="actions">
        <button class="btn btn-secondary" @click="cancelDup">取消</button>
        <button class="btn btn-primary" :disabled="submitting" @click="confirmDup">
          {{ submitting ? '进入中...' : '确认' }}
        </button>
      </div>
     </div>

    <div v-else class="panel">
      <h2 class="title">你是谁?</h2>
      <input v-model="name" class="name-input" type="text" maxlength="16" placeholder="请输入名称" @input="errorMsg = ''" @keyup.enter="handleSubmit">
      <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>
      <button class="btn btn-primary full" :disabled="submitting" @click="handleSubmit">
        {{ submitting ? '进入中...' : '开始点菜' }}
      </button>
      <p class="ip-note">为方便下次自动识别身份，会记住本次使用的网络地址（IP）</p>
    </div>
  </div>
</template>
<style lang="less" scoped>
.member-picker {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.5);
}

.panel {
  width: 100%;
  max-width: 380px;
  background: #fff;
  border-radius: 16px;
  padding: 24px 20px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  animation: modal-in 0.2s @ease-out;
}

.title {
  font-size: 18px;
  font-weight: 600;
  color: @gray-9;
  text-align: center;
  margin-bottom: 12px;
}

.desc {
  font-size: 14px;
  line-height: 22px;
  color: @gray-8;
  text-align: center;
  margin-bottom: 16px;
}

.highlight {
  color: @gray-9;
  font-weight: 600;
}

.remember {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: @gray-8;
  margin-bottom: 20px;
  cursor: pointer;

  input {
    width: 15px;
    height: 15px;
    accent-color: @primary-color;
    cursor: pointer;
  }
}

.name-input {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: #fafafa;
  font-size: 15px;
  color: @gray-9;
  outline: none;
  margin-bottom: 12px;

  &:focus {
    border-color: @primary-color;
    background: #fff;
  }
}

.error-msg {
  font-size: 12px;
  color: #e9463c;
  margin: -4px 0 12px;
}

.actions {
  display: flex;
  gap: 12px;
}

.btn {
  flex: 1;
  height: 42px;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;

  &.full {
    width: 100%;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.btn-primary {
  background: @primary-color;
  color: #fff;

  &:hover {
    background: #f2571f;
  }
}

.btn-secondary {
  background: @gray-5;
  color: @gray-8;

  &:hover {
    background: #ebebeb;
  }
}

@keyframes modal-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.ip-note {
  margin-top: 12px;
  font-size: 12px;
  color: @gray-7;
  text-align: center;
}
</style>