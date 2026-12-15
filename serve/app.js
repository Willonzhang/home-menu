import express from 'express'
import config from './config.js'
import routes from './routes/index.js'
import session from 'express-session'

const app = express()

app.set('trust proxy', 1)
app.use(express.json())
app.use(session({
  secret: process.env.SESSION_SECRET || 'home-menu-dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    secure: false,
  },
}))

app.use('/api', routes)

app.listen(config.port, config.host, () => {
  console.log(`home-menu serve 运行在http://${config.host}:${config.port}`)
})