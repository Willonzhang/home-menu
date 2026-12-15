import bcrypt from 'bcryptjs'
import { findAdminByUsername } from '../db/admin.js'
import crypto from 'node:crypto'
import { saveTrustedDevice, findTrustedDevice, removeTrustedDevice, touchTrustedDevice } from '../db/admin.js'


function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

//管理员登录
export async function login(req, res) {
  try {
    const { username, password } = req.body
    if (!username || !password) {
      res.json({
        code: 1,
        data: null,
        message: '用户名和密码必填'
      })
      return
    }
    const admin = await findAdminByUsername(username)
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      res.json({
        code: 1,
        data: null,
        message: '用户名或密码错误'
      })
      return
    }
    req.session.admin = { id: admin.id, username: admin.username }
    // 保存设备信息
    const deviceToken = crypto.randomBytes(32).toString('hex')
    const rawName = req.body?.deviceName
    const deviceName = typeof rawName === 'string' && rawName.trim() ? rawName.trim().slice(0, 64) : '我的电脑'
    await saveTrustedDevice(admin.id, hashToken(deviceToken), deviceName)
    res.json({
      code: 0,
      data: { username: admin.username, deviceToken },
      message: '登录成功',
    })
  } catch (err) {
    console.error('管理员登录失败:', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}
//退出登录
export async function logout(req, res) {
  const token = req.headers['x-admin-token']
  try {
    if (typeof token === 'string' && token) {
      await removeTrustedDevice(hashToken(token))
    }
  } catch (err) {
    console.error('吊销设备令牌失败：', err)
  }
  req.session.destroy(() => {
    res.json({
      code: 0,
      data: null,
      message: '已退出'
    })
  })
}
//查询当前登录状态
export async function me(req, res) {
  try {
    if (req.session?.admin) {
      res.json({
        code: 0,
        data: { username: req.session.admin.username },
        message: 'ok'
      })
      return
    }
    const token = req.headers['x-admin-token']
    if (typeof token === 'string' && token) {
      const device = await findTrustedDevice(hashToken(token))
      if (device) {
        await touchTrustedDevice(device.id)
        res.json({
          code: 0,
          data: { username: device.username },
          message: 'ok'
        })
        return
      }
    }
    res.json({
      code: 1,
      data: null,
      message: '未登录'
    })
  } catch (err) {
    console.error('查询登录状态失败：', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}