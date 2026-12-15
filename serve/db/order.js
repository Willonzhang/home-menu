import pool from './pool.js'
//点菜
export async function createOrder({ dishId, memberId, menuDate }) {
  const [result] = await pool.query(
    `INSERT INTO order_record (dish_id, member_id, menu_date)
    VALUES (?, ?, COALESCE(?, CURDATE()))`,
    [dishId, memberId, menuDate || null],
  )
  return result.insertId
}
//取消点菜
export async function removeOrder(id) {
  const [result] = await pool.query('DELETE FROM order_record WHERE id = ?', [id])
  return result.affectedRows
}
//查某天的点菜明细
export async function findMenuByDate(date) {
  const [rows] = await pool.query(`
    SELECT o.id AS orderId, o.dish_id AS dishId, d.name AS dishName, d.cover,
           m.id AS memberId, m.name AS memberName
    FROM order_record o JOIN dish d ON d.id = o.dish_id JOIN family_member m ON m.id = o.member_id WHERE o.menu_date = COALESCE(?, CURDATE())
    ORDER BY o.id ASC
  `, [date || null])
  return rows
}
//查已点菜的日期
export async function findMarkedDates(month) {
  const [rows] = await pool.query(
    `SELECT DISTINCT DATE_FORMAT(menu_date, '%Y-%m-%d') AS date
    FROM order_record
    WHERE menu_date >= ? AND menu_date < DATE_ADD(?, INTERVAL 1 MONTH)`,
    [`${month}-01`, `${month}-01`],
  )
  return rows.map((r) => r.date)
}