import { createOrder, removeOrder, findMenuByDate, findMarkedDates } from '../db/order.js'
import { findMembers,findMemberByName, createMember, updateMemberIp, findLatestMemberByIp } from '../db/member.js'
import { findIngredientsByDishIds } from '../db/dish.js'
//点菜
export async function postOrder(req, res) {
  try {
    const { dishId, memberId, menuDate } = req.body || {}
    if (!dishId || !memberId) {
      res.json({
        code: 1,
        data: null,
        message: '缺少菜品或成员参数'
      })
      return
    }
    const id = await createOrder({ dishId, memberId, menuDate })
    res.json({
      code: 0, 
      data: { id },
      message: '点菜成功'
    })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.json({
        code: 1,
        data: null,
        message: '今天已经点过这道菜啦'
      })
      return
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      res.json({
        code: 1,
        data: null,
        message: '菜品或成员不存在'
      })
      return
    }
    console.error('点菜失败:', err)
    res.status(500).json({ code: 1, message: '服务器开小差了' })
  }
}

//取消点菜
export async function deleteOrder(req, res) {
  try {
    const affected = await removeOrder(req.params.id)
    if (affected === 0) {
      res.json({
        code: 1,
        data: null,
        message: '记录不存在或已取消'
      })
      return
    }
    res.json({
      code: 0,
      data: null,
      message: '已取消'
    })
  } catch (err) {
    console.error('取消点菜失败:', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}

//成员列表
export async function getMember(req, res) {
  try {
    const list = await findMembers()
    res.json({
      code: 0,
      data: list,
      message: 'ok'
    })
  } catch (err) {
    console.error('获取成员失败:', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}
//某天菜单：菜品列表+买菜清单
export async function getMenu(req, res) {
  try {
    const rows = await findMenuByDate(req.query.date)

    const dishMap = new Map()
    for (const row of rows) {
      if (!dishMap.has(row.dishId)) {
        dishMap.set(row.dishId, {
          dishId: row.dishId,
          dishName: row.dishName,
          cover: row.cover,
          members: [],
        })
      }
      dishMap.get(row.dishId).members.push({
        orderId: row.orderId,
        memberId: row.memberId,
        memberName: row.memberName,
      })
    }
    const orders = [...dishMap.values()]

    const dishIds = orders.map((o) => o.dishId)
    const ingredients = await findIngredientsByDishIds(dishIds)
    const shoppingMap = new Map()
    for( const item of ingredients) {
      if (!shoppingMap.has(item.name)) {
        shoppingMap.set(item.name, { name: item.name, amounts: [] })
      }
      shoppingMap.get(item.name).amounts.push(item.amount)
    }
    const shoppingList = [...shoppingMap.values()].map((s) => ({
      name: s.name,
      amount: s.amounts.join('、'),
    }))

    res.json({
      code: 0,
      data: { orders, shoppingList },
      message: 'ok'
    })
  } catch (err) {
    console.error('获取菜单失败:', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}
//名字只允许汉字、英文、数字、-和_
const NAME_PATTERN = /^(?=.*[\u4e00-\u9fffA-Za-z0-9])[\u4e00-\u9fffA-Za-z0-9_-]+$/
//提取客户端IP
function getClientIp(req) {
  const raw = req.ip || ''
  const ip = raw.replace(/^::ffff:/, '')
  return ip === '::1' ? '127.0.0.1' : ip
}
//创建自定义成员
export async function postMember(req, res) {
  try {
    const rawName = req.body?.name
    const name = typeof rawName === 'string' ? rawName.trim() : ''
    if (!name) {
      return res.json({
        code: 1,
        data: null,
        message: '请输入名称'
      })
    }
    if (name.length > 16) {
      return res.json({
        code: 1,
        data: null,
        message: '名称限16字'
      })
    }
    if (!NAME_PATTERN.test(name)) {
      return res.json({
        code: 1,
        data: null,
        message: '名称只能包含汉字、英文、数字、-和_'
      })
    }
    //同名即同一个人
    const lastIp = getClientIp(req)
    let member = await findMemberByName(name)
    if (member) {
      await updateMemberIp(member.id, lastIp)
    } else {
      try {
        member = await createMember({ name, lastIp })
      } catch (dupErr) {
        //防撞名，后输入会撞唯一索引
        if (dupErr.code !== 'ER_DUP_ENTRY') throw dupErr
        member = await findMemberByName(name)
      }
    }
    return res.json({
      code: 0,
      data: member,
      message: 'ok'
    })
  } catch (err) {
    console.error('创建成员失败：', err)
    return res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}

//按IP自动识别历史身份
export async function recognizeMember(req, res) {
  try {
    const ip = getClientIp(req)
    if (!ip) {
      res.json({
        code: 0,
        data: null,
        message: 'ok'
      })
      return
    }
    const member = await findLatestMemberByIp(ip)
    res.json({
      code: 0,
      data: member,
      message: 'ok'
    })
  } catch (err) {
    console.error('识别历史身份失败：', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}
//查已点菜的日期
export async function getMarkedDates(req, res) {
  try {
    const month = req.query.month
    if (!/^\d{4}-\d{2}$/.test(month)) {
      res.json({
        code: 1,
        data: null,
        message: '月份格式应为YYYY-MM'
      })
      return
    }
    const dates = await findMarkedDates(month)
    res.json({
      code: 0,
      data: dates,
      message: 'ok'
    })
  } catch (err) {
    console.error('查询标记日期失败:', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}