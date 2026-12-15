import pool from './pool.js'

//查找管理员
export async function findAdminByUsername(username) {
  const [rows] = await pool.query(
    'SELECT id, username, password FROM admin WHERE username = ?',
    [username],
  )
  return rows[0] || null
}

//查找管理员设备
export async function saveTrustedDevice(adminId, tokenHash, deviceName) {
  await pool.query(
    'INSERT INTO admin_device (admin_id, device_name, token_hash) VALUES (?, ?, ?)',
    [adminId, deviceName, tokenHash],
  )
}

//联表拿用户名
export async function findTrustedDevice(tokenHash) {
  const [rows] = await pool.query(
    `SELECT d.id, d.admin_id, a.username
    FROM admin_device d JOIN admin a ON a.id = d.admin_id
    WHERE d.token_hash = ?`,
    [tokenHash],
  )
  return rows[0] || null
}

//退出登录删除
export async function removeTrustedDevice(tokenHash) {
  const [result] = await pool.query('DELETE FROM admin_device WHERE token_hash = ?', [tokenHash])
  return result.affectedRows
}

//更新最近使用时间
export async function touchTrustedDevice(id) {
  await pool.query('UPDATE admin_device SET last_used_at = NOW() WHERE id = ?', [id])
}