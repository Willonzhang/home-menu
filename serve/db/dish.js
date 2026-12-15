import pool from './pool.js'

export async function findAllDishes({ categoryId, keyword } = {}) {
  let sql = `
    SELECT d.id, d.category_id AS categoryId, c.name AS categoryName,
           d.name, d.cover, d.description, d.difficulty, d.cook_time AS cookTime
    FROM dish d JOIN category c ON c.id = d.category_id
    WHERE d.is_published = 1
  `
  const values = []
  if (categoryId) {
    sql += ' AND d.category_id = ?'
    values.push(categoryId)
  }
  if (keyword) {
    sql += ' AND d.name LIKE ?'
    values.push(`%${keyword}%`)
  }
  sql += ' ORDER BY d.id DESC'
  const [rows] = await pool.query(sql, values)
  return rows
}
//查全部分类
export async function findCategories() {
  const [rows] = await pool.query('SELECT id, name, sort FROM category ORDER BY sort ASC')
  return rows
}

//查一道菜的完整详情：基本信息+食材+步骤
export async function findDishDetail(id) {
  const [dishRows] = await pool.query(`
    SELECT d.id, d.category_id AS categoryId, c.name AS categoryName,
           d.name, d.cover, d.description, d.tips, d.difficulty, d.cook_time AS cookTime
    FROM dish d JOIN category c ON c.id = d.category_id
    WHERE d.id = ? AND d.is_published = 1
  `, [id])
  if (dishRows.length === 0) return null

  const [ingredients] = await pool.query(
    'SELECT name, amount FROM dish_ingredient WHERE dish_id = ? ORDER BY id ASC',
    [id],
  )
  const [steps] = await pool.query(
    'SELECT step_order AS stepOrder, content, image FROM dish_step WHERE dish_id = ? ORDER BY step_order ASC',
    [id],
  )
  return {
    ...dishRows[0],
    ingredients,
    steps
  }
}
//按id列表查食材
export async function findIngredientsByDishIds(dishIds) {
  if (dishIds.length === 0) return []
  const placeholders = dishIds.map(() => '?').join(',')
  const [rows] = await pool.query(
    `SELECT dish_id AS dishId, name, amount FROM dish_ingredient WHERE dish_id IN (${placeholders})`,
    dishIds,
  )
  return rows
}
//添加菜品
export async function createDish(data) {
  const { name, categoryId, creatorId, description, tips, difficulty, cookTime, ingredients, steps } = data
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    const [result] = await conn.query(
      `INSERT INTO dish (category_id, creator_id, name, description, tips, difficulty, cook_time)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [categoryId, creatorId || null, name, description || null, tips || null, difficulty || 1, cookTime || null],
    )
    const dishId = result.insertId

    //批量插入
    if (ingredients && ingredients.length > 0) {
      const rows = ingredients.map((i) => [dishId, i.name, i.amount || null])
      await conn.query('INSERT INTO dish_ingredient (dish_id, name, amount) VALUES ?', [rows])
    }
    if (steps && steps.length > 0) {
      const rows = steps.map((s, index) => [dishId, index + 1, s.content])
      await conn.query('INSERT INTO dish_step (dish_id, step_order, content) VALUES ?', [rows])
    }

    await conn.commit()
    return dishId
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}
//删除菜品
export async function unpublishDish(id) {
  const [result] = await pool.query('UPDATE dish SET is_published = 0 WHERE id = ?', [id])
  return result.affectedRows
}