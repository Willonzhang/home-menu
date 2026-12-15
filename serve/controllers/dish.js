import { findAllDishes } from '../db/dish.js'
import { findCategories, findDishDetail, createDish, unpublishDish } from '../db/dish.js'
export async function getDishList(req, res) {
  try {
    const list = await findAllDishes(req.query)
    res.json({ 
      code: 0,
      data: { list, total: list.length },
      message: 'ok',
     })
  } catch (err) {
    console.error('获取菜品列表失败：', err)
    res.status(500).json({ 
      code: 1,
      message: '服务器开小差了',
    })
  }
}

//获取分类列表
export async function getCategories(req, res) {
  try {
    const list = await findCategories()
    res.json({
      code: 0,
      data: list,
      message: 'ok'
    })
  } catch (err) {
    console.error('获取分类失败:', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}

//获取菜品详情
export async function getDishDetail(req, res) {
  try {
    const dish = await findDishDetail(req.params.id)
    if (!dish) {
      res.json({
        code: 1,
        data: null,
        message: '菜品不存在'
      })
      return
    }
    res.json({
      code: 0,
      data: dish,
      message: 'ok'
    })
  } catch (err) {
    console.error('获取菜品详情失败:', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}

//添加菜品
export async function postDish(req, res) {
  try {
    const { name, categoryId, memberId } = req.body
    if (!name || !categoryId) {
      res.json({
        code: 1,
        data: null,
        message: '菜名和分类必填'
      })
      return
    }
    if (name.length > 20) {
      return res.json({
        code: 1,
        data: null,
        message: '菜名最多20个字'
      })
    }
    if (!memberId) {
      res.json({
        code: 1,
        data: null,
        message: '请先设置身份'
      })
      return
    }
    const id = await createDish({ ...req.body, creatorId: memberId })
    res.json({
      code: 0,
      data: { id },
      message: '上新成功'
    })
  } catch (err) {
    console.error('添加菜品失败:', err)
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      res.json({
        code:1,
        data: null,
        message: err.message.includes('fk_dish_creator') ? '身份不存在' : '分类不存在'
      })
      return
    }
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}

//删除菜品
export async function deleteDish(req, res) {
  try {
    const { id } = req.params
    if (!/^\d+$/.test(id)) {
      res.json({
        code: 1,
        data: null,
        message: '菜品不存在'
      })
      return
    }
    const affected = await unpublishDish(id)
    if (affected === 0) {
      res.json({
        code: 1,
        data: null,
        message: '菜品不存在或已删除'
      })
      return
    }
    res.json({
      code: 0,
      data: null,
      message: '已删除'
    })
  } catch (err) {
    console.error('删除菜品失败：', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}