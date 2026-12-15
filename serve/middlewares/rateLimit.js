import { rateLimit } from 'express-rate-limit'

export function createLimiter(limit) {
    return rateLimit({
        windowMs: 60 * 1000,
        limit,
        message: {
            code: 1,
            data: null,
            message: '操作太频繁，请稍后再试'
        },
    })
}