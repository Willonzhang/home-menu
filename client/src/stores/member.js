import { ref } from 'vue'
import { defineStore } from 'pinia'
import { createMember, recognizeMember } from '@/api/order'

const MEMBER_KEY = 'home-menu-member'
const AUTO_USE_KEY = 'home-menu-member-auto'
const SESSION_CONFIRMED_KEY = 'home-menu-member-confirmed'

//安全读取本地缓存身份
function readSavedMember() {
  try {
    return JSON.parse(localStorage.getItem(MEMBER_KEY) || 'null')
  } catch {
    return null
  }
}

export const useMemberStore = defineStore('member', () => {
  const initialMember = readSavedMember()
  const isSessionConfirmed = sessionStorage.getItem(SESSION_CONFIRMED_KEY) === '1'
  const isAutoUse = localStorage.getItem(AUTO_USE_KEY) === '1'

  const currentMember = ref(initialMember && (isSessionConfirmed || isAutoUse) ? initialMember : null)
  const recognizedMember = ref(null)
  const modalStep = ref('')

  //初始化身份识别
  async function initMember() {
    const saved = readSavedMember()
    const confirmed = sessionStorage.getItem(SESSION_CONFIRMED_KEY) === '1'
    const autoUse = localStorage.getItem(AUTO_USE_KEY) === '1'

    if (saved && (confirmed || autoUse)) {
      currentMember.value = saved
      sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1')
      modalStep.value = ''
      return
    }

    if (saved) {
      recognizedMember.value = saved
      modalStep.value = 'confirm'
      return
    }

    try {
      const found = await recognizeMember()
      if (found) {
        recognizedMember.value = found
        modalStep.value = 'confirm'
        return
      }
    } catch (err) {
      console.error('自动识别身份失败: ', err)
    }

    modalStep.value = 'input'
  }

  //确认使用识别到的历史身份
  function confirmRecognized(alwaysUse) {
    if (!recognizedMember.value) return
    currentMember.value = recognizedMember.value
    localStorage.setItem(MEMBER_KEY, JSON.stringify(recognizedMember.value))
    if (alwaysUse) {
      localStorage.setItem(AUTO_USE_KEY, '1')
    } else {
      localStorage.removeItem(AUTO_USE_KEY)
    }
    sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1')
    modalStep.value = ''
  }

  //拒绝历史身份切换到自定义身份
  function rejectRecognized() {
    modalStep.value = 'input'
  }

  //提交自定义身份
  async function submitName(name) {
    const member = await createMember(name)
    currentMember.value = member
    localStorage.setItem(MEMBER_KEY, JSON.stringify(member))
    localStorage.removeItem(AUTO_USE_KEY)
    sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1')
    modalStep.value = ''
  }

  return {
    currentMember,
    recognizedMember,
    modalStep,
    initMember,
    confirmRecognized,
    rejectRecognized,
    submitName,
  }
})