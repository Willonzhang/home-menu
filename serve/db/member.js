import pool from './pool.js'
//查全部成员
export async function findMembers() {
  const [rows] = await pool.query('SELECT id, name, avatar FROM family_member ORDER BY id ASC')
  return rows
}
//按名字查成员
export async function findMemberByName(name) {
  const [rows] = await pool.query('SELECT id, name, avatar FROM family_member WHERE name = ? LIMIT 1', [name])
  return rows[0] || null
}
//新建成员
export async function createMember({ name, lastIp }) {
  const [result] = await pool.query(
    'INSERT INTO family_member (name, last_ip) VALUES (?, ?)',
    [name, lastIp || null]
  )
  return {
    id: result.insertId,
    name,
    avatar: null
  }
}
//更新成员最近使用的IP
export async function updateMemberIp(id, lastIp) {
  await pool.query('UPDATE family_member SET last_ip = ? WHERE id = ?', [lastIp || null, id])
}
//按IP查找最近的人
export async function findLatestMemberByIp(lastIp) {
  const [rows] = await pool.query(
    'SELECT id, name, avatar FROM family_member WHERE last_ip = ? ORDER BY id DESC LIMIT 1',
    [lastIp]
  )
  return rows[0] || null
}