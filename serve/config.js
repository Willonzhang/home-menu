import dotenv from 'dotenv'
dotenv.config()
export default {
  port: process.env.PORT || 3000,
  host: process.env.HOST || '127.0.0.1',
  db: {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
  },
}