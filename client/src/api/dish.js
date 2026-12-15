import request from './request'

//获取分类列表
export function getCategories() {
  return request.get('/categories')
}

//获取菜品列表
export function getDishList(params) {
  return request.get('/dishes', { params })
}

//获取菜品详情
export function getDishDetail(id) {
  return request.get(`/dishes/${id}`)
}

//添加菜品
export function postDish(data) {
  return request.post('/dishes', data)
}

//删除菜品
export function deleteDish(id) {
  return request.delete(`/dishes/${id}`)
}