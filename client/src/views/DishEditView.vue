<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCategories, postDish } from '@/api/dish'
import { useToastStore } from '@/stores/toast'
import { useAdminStore } from '@/stores/admin'
import { useMemberStore } from '@/stores/member'
import SvgIcon from '@/components/SvgIcon.vue'

const router = useRouter()
const toastStore = useToastStore()
const memberStore = useMemberStore()
const adminStore = useAdminStore()

const form = ref({
  name: '',
  categoryId: null,
  description: '',
  tips: '',
  difficulty: 1,
  cookTime: null,
})
const categories = ref([])
const ingredients = ref([{ name: '', amount: '' }])
const steps = ref([{ content: '' }])
const saving = ref(false)

function addIngredient() {
  ingredients.value.push({ name: '', amount: '' })
}

function removeIngredient(index) {
  ingredients.value.splice(index, 1)
}

function addStep() {
  steps.value.push({ content: '' })
}

function removeStep(index) {
  steps.value.splice(index, 1)
}

function autoGrow(e) {
  const el = e.target
  el.style.height = 'auto'
  el.style.height = el.scrollHeight + 'px'
}

onMounted(async () => {
  try {
    categories.value = await getCategories()
    if (categories.value.length > 0) {
      form.value.categoryId = categories.value[0].id
    }
  } catch {
    toastStore.show('分类加载失败', 'error')
  }
})

async function handleSave() {
  if (!form.value.name.trim()) {
    toastStore.show('菜名必填', 'error')
    return
  }
  if (!memberStore.currentMember) {
    toastStore.show('请先设置身份', 'error')
    return
  }
  const validIngredients = ingredients.value.filter((i) => i.name.trim() !== '')
  const validSteps = steps.value.filter((s) => s.content.trim() !== '')
  if (!form.value.cookTime || form.value.cookTime < 1) {
    toastStore.show('请填写烹饪时长（分钟）', 'error')
    return
  }
  if (form.value.difficulty < 1 || form.value.difficulty > 5) {
    toastStore.show('难度需在1-5之间', 'error')
    return
  }
  if (validIngredients.length === 0) {
    toastStore.show('至少填写一种食材', 'error')
    return
  }
  if (validSteps.length === 0) {
    toastStore.show('至少写一步做法', 'error')
    return
  }

  saving.value = true
  try {
    await postDish({
      ...form.value,
      name: form.value.name.trim(),
      ingredients: validIngredients,
      steps: validSteps,
      memberId: memberStore.currentMember.id,
    })
    toastStore.show('上新成功')
    router.push('/')
  } catch (err) {
    if (err.message === '请先登录管理员') {
      adminStore.openDialog()
    } else {
      toastStore.show(err.message, 'error')
    }
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <div class="edit">
    <header class="edit-header">
      <button class="back-btn" aria-label="返回" @click="router.back()">
        <SvgIcon name="fanhui1_34631557" />
      </button>
      <h1 class="edit-title">添加新菜</h1>
    </header>

    <section class="card">
      <div class="field">
        <label class="label">菜名 <p style="color: red; font-size: 12px; float: left;">*</p></label>
        <input v-model="form.name" class="input" type="text" placeholder="请输入菜名" maxlength="20">
      </div>
      <div class="field">
        <label class="label">分类 <p style="color: red; font-size: 12px; float: left;">*</p></label>
        <select v-model="form.categoryId" class="input">
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
      </div>
      <div class="field-row">
        <div class="field half">
          <label class="label">难度（1-5）</label>
          <input v-model.number="form.difficulty" class="input" type="number" min="1" max="5">
        </div>
        <div class="field half">
          <label class="label">时长（分钟）</label>
          <input v-model.number="form.cookTime" class="input" type="number" min="1" placeholder="请输入时长">
        </div>
      </div>
      <div class="field">
        <label class="label">一句话简介</label>
        <input v-model="form.description" class="input" type="text" placeholder="这道菜的招牌卖点" maxlength="50">
      </div>
      <div class="field">
        <label class="label">小贴士</label>
        <input v-model="form.tips" class="input" type="text" placeholder="选填，如：土豆丝泡水才脆" maxlength="50">
      </div>
    </section>

    <section class="card">
      <label class="label">食材</label>
      <div v-for="(item, index) in ingredients" :key="index" class="ingredient-row">
        <input v-model="item.name" class="input grow" type="text" placeholder="食材名">
        <input v-model="item.amount" class="input narrow" type="text" placeholder="用量">
        <button v-if="ingredients.length > 1" class="row-del" :aria-label="`删除食材${index + 1}`" @click="removeIngredient(index)">×</button>
      </div>
      <button class="add-btn" @click="addIngredient">+ 添加食材</button>
    </section>

    <section class="card">
      <label class="label">做法步骤</label>
      <div v-for="(step, index) in steps" :key="index" class="step-block">
        <div class="step-head">
          <span class="step-no">{{ index + 1 }}</span>
          <button v-if="steps.length > 1" class="row-del" :aria-label="`删除步骤${index + 1}`" @click="removeStep(index)">×</button>
        </div>
        <textarea v-model="step.content" class="input textarea" rows="2" placeholder="这一步做什么" maxlength="200" @input="autoGrow" />
      </div>
      <button class="add-btn" @click="addStep">+ 添加步骤</button>
    </section>

    <div class="save-bar">
      <button class="save-btn" :disabled="saving" @click="handleSave">
        {{ saving ? '保存中...' : '上新这道菜' }}
      </button>
    </div>
  </div>
</template>
<style lang="less" scoped>
.edit {
  padding-bottom: 88px;

  @media (min-width: @bp-md) {
    max-width: 784px;
    margin: 0 auto;
    padding: 24px 32px 48px;
  }
}

.edit-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 12px 8px;

  @media (min-width: @bp-md) {
    padding: 4px 0 16px;
  }
}

.back-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: #fff;
  color: @gray-8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.edit-title {
  font-size: 18px;

  @media (min-width: @bp-md) {
    font-size: 22px;
  }
}

.card {
  background: #fff;
  border-radius: 12px;
  margin: 10px 12px;
  padding: 14px;
  box-shadow: @shadow-card;

  @media (min-width: @bp-md) {
    margin: 0 0 16px;
    padding: 24px;
  }
}

.field {
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
}

.field-row {
  display: flex;
  gap: 10px;
}

.half {
  flex: 1;
}

.label {
  display: block;
  font-size: 13px;
  color: @gray-8;
  margin-bottom: 6px;

  @media (min-width: @bp-md) {
    font-size: 14px;
  }
}

.input {
  width: 100%;
  height: 38px;
  padding: 0 12px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: #fafafa;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;

  &:focus {
    border-color: @primary-color;
    background: #fff;
  }

  @media (min-width: @bp-md) {
    height: 40px;
  }
}

.textarea {
  height: auto;
  padding: 10px 12px;
  line-height: 1.5;
  resize: none;
}

.ingredient-row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}

.grow {
  flex: 1;
}

.narrow {
  width: 90px;
  flex-shrink: 0;
}

.row-del {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  border: none;
  border-radius: 50%;
  background: #f5f5f5;
  color: @gray-8;
  font-size: 15px;
  cursor: pointer;
}

.add-btn {
  width: 100%;
  height: 38px;
  border: 1px dashed #ddd;
  border-radius: 10px;
  background: none;
  color: @gray-8;
  font-size: 13px;
  cursor: pointer;

  @media (min-width: @bp-md) {
    height: 40px;

    &:hover {
      color: @primary-color;
      border-color: @primary-color;
    }
  }
}

.step-block {
  margin-bottom: 10px;
}

.step-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.step-no {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: @primary-color;
  color: #fff;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.save-bar {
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
    margin-top: 8px;
    padding: 0;
    background: none;
    box-shadow: none;
  }
}

.save-btn {
  width: 100%;
  height: 44px;
  border: none;
  border-radius: 22px;
  background: @primary-color;
  color: #fff;
  font-size: 16px;
  cursor: pointer;

  @media (min-width: @bp-md) {
    height: 48px;
    border-radius: 24px;

    &:hover {
      background: #f2571f;
    }
  }
}
</style>