import crypto from 'node:crypto'
import { findTrustedDevice, touchTrustedDevice } from '../db/admin.js'

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

//管理员鉴权
export async function requireAdmin(req, res, next) {
  try {
    if (req.session?.admin) {
      next()
      return
    }
    const token = req.headers['x-admin-token']
    if (typeof token === 'string' && token) {
      const device = await findTrustedDevice(hashToken(token))
      if (device) {
        await touchTrustedDevice(device.id)
        next()
        return
      }
    }
    res.status(401).json({
      code: 1,
      data: null,
      message: '请先登录管理员',
    })
  } catch (err) {
    console.error('管理员鉴权失败:', err)
    res.status(500).json({
      code: 1,
      message: '服务器开小差了'
    })
  }
}