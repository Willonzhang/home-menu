import axios from 'axios'
const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
})
// 响应拦截器
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminDeviceToken')
  if (token) {
    config.headers['X-Admin-Token'] = token
  }
  return config
})
request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code !== 0) {
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res.data
  },
  (error) => {
    const data = error.response?.data
    const message = data?.message || (error.response ? '服务器开小差了' : '网络异常，请稍后重试')
    return Promise.reject(new Error(message))
  },
)
export default request