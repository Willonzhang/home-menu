import request from './request'

//管理员登录
export function adminLogin(data) {
  return request.post('/admin/login', data)
}

//退出登录
export function adminLogout() {
  return request.post('/admin/logout')
}

//查询当前登录状态
export function getAdminMe() {
  return request.get('/admin/me')
}
