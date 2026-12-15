import bcrypt from 'bcryptjs'
import pool from '../db/pool.js'

const [username, password] = process.argv.slice(2)
if (!username || !password) {
  console.error('用法：node scripts/create-admin.js 用户名 密码')
  process.exit(1)
}
if (password.length < 6) {
  console.error('密码至少6位')
  process.exit(1)
}

const hash = await bcrypt.hash(password, 10)
try {
  await pool.query('INSERT INTO admin (username, password) VALUES (?, ?)', [username, hash])
  console.log(`管理员${username}创建成功`)
} catch (err) {
  if (err.code === 'ER_DUP_ENTRY') {
    console.error('该用户名已存在')
  } else {
    throw err
  }
} finally {
  pool.end()
}