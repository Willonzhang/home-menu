import request from './request'

//成员列表
export function getMembers() {
  return request.get('/members')
}

//点菜
export function postOrder(data) {
  return request.post('/orders', data)
}

//取消点菜
export function deleteOrder(id) {
  return request.delete(`/orders/${id}`)
}

//查某天菜单
export function getMenus(date) {
  return request.get('/menus', { params: { date } })
}

//创建自定义身份
export function createMember(name) {
  return request.post('/members', { name })
}

//按IP识别历史身份
export function recognizeMember() {
  return request.get('/members/recognize')
}

//查已点菜的日期
export function getMarkedDates(month) {
  return request.get('/menus/marked-dates', { params: { month } })
}