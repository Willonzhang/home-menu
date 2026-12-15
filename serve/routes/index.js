import { Router } from 'express'
import { getDishList, getCategories, getDishDetail, postDish, deleteDish } from '../controllers/dish.js'
import { postOrder, deleteOrder, getMember, postMember, recognizeMember, getMenu } from '../controllers/order.js'
import { createLimiter } from '../middlewares/rateLimit.js'
import { login, logout, me } from '../controllers/admin.js'
import { requireAdmin } from '../middlewares/auth.js'
import { getMarkedDates } from '../controllers/order.js'

const router = Router()

router.get('/dishes', getDishList)
router.get('/dishes/:id', getDishDetail)
router.get('/categories', getCategories)
router.get('/menus/marked-dates', getMarkedDates)
router.post('/orders', createLimiter(30), postOrder)
router.delete('/orders/:id', createLimiter(30), deleteOrder)
router.get('/members', getMember)
router.post('/members', createLimiter(10), postMember)
router.get('/members/recognize', recognizeMember)
router.get('/menus', getMenu)
router.post('/admin/login', createLimiter(5), login)
router.post('/admin/logout', logout)
router.get('/admin/me', me)
router.post('/dishes', createLimiter(5), requireAdmin, postDish)
router.delete('/dishes/:id', createLimiter(10), requireAdmin, deleteDish)

export default router