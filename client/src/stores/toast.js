import { ref } from 'vue'
import { defineStore } from 'pinia'
export const useToastStore = defineStore('toast', () => {
  const visible = ref(false)
  const text = ref('')
  const type = ref('success')

  let timer = null

  function show(message, msgType = 'success') {
    text.value = message
    type.value = msgType
    visible.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      visible.value = false
    }, 2000)
  }
  return { visible, text, type, show }
})