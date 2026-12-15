# 今天吃什么（home-menu）

家庭点菜与菜谱管理 Web 应用：成员选择身份，浏览菜品并为当天菜单点菜，系统自动汇总生成买菜清单。

A family dining web app: pick a dining identity, order dishes for today's menu, and get a shopping list automatically.

## 功能

- 身份管理：输入昵称进入（限 16 字、查重），按 IP 自动识别上次使用的身份
- 菜品浏览：分类筛选、关键词搜索、菜品详情（食材、做法步骤、小贴士）
- 点菜：为今天或任意已过日期点菜 / 取消，同一人同一天同一道菜自动去重
- 买菜清单：按当天已点菜单自动汇总食材用量，支持勾选
- 日历选日期：菜单页可按日历切换日期，已点菜的日期显示红点标记
- 管理员：账号密码登录，添加新菜、下架菜品（菜单历史保留）

## 技术栈

- 前端：Vue 3.5、Vite、Pinia、Vue Router、Less（未使用 UI 组件库）
- 后端：Express 5、MySQL 8（mysql2/promise）
- 其他：express-session（会话）、bcryptjs（密码哈希）、express-rate-limit（接口限流）、lottie-web（加载动画）

## 目录结构

```text
home-menu/
├── client/                 # 前端
│   └── src/
│       ├── api/            # axios 请求封装，按业务域拆分
│       ├── components/     # 通用组件
│       ├── views/          # 页面
│       ├── stores/         # Pinia 状态
│       ├── styles/         # Less 变量与全局样式
│       └── assets/icon/    # 备用 SVG 图标
├── serve/                  # 后端
│   ├── routes/             # 路由
│   ├── controllers/        # 控制器
│   ├── db/                 # 数据访问（SQL 只在这一层）
│   ├── middlewares/        # 鉴权、限流
│   └── scripts/            # create-admin.js 管理员账号初始化
└── docs/sql/               # 建库 / 种子数据 / 升级脚本
```

## 快速开始

### 环境要求

- Node.js 22.18+（或 24.12+）
- MySQL 8.0

### 1. 初始化数据库

```bash
mysql -u root -p < docs/sql/HomeMenu.sql        # 建库建表（脚本自带 USE home_menu）
mysql -u root -p < docs/sql/seed.sql            # 种子数据：3 个分类 + 4 道示例菜（可选）
```

已有旧版本数据库时，改用升级脚本：

```bash
mysql -u root -p home_menu < docs/sql/upgrade.sql
```

### 2. 配置后端环境变量

在 `serve/` 目录下创建 `.env` 文件：

```ini
PORT=3000
DB_HOST=127.0.0.1
DB_USER=root
DB_PASS=你的数据库密码
DB_NAME=home_menu
SESSION_SECRET=任意随机字符串
```

`.env` 已被 `.gitignore` 排除，不会提交到仓库。

### 3. 创建管理员账号

```bash
cd serve
node scripts/create-admin.js admin 你的管理员密码
```

系统不内置任何管理员账号，首次使用必须执行本步骤。

### 4. 安装依赖并启动

```bash
# 后端，运行在 http://127.0.0.1:3000
cd serve && npm install && npm run dev

# 前端，运行在 http://localhost:5173
cd client && npm install && npm run dev
```

浏览器打开 `http://localhost:5173`。

## Docker 部署

不依赖本机 Node 和 MySQL，只要求已安装 Docker（含 Docker Compose v2）。

### 1. 获取代码

```bash
git clone https://github.com/Willonzhang/home-menu.git
cd home-menu
```

### 2. 配置部署变量

在项目根目录创建 `.env`（docker-compose 读取；与快速开始中的 `serve/.env` 无关，两种部署方式二选一）：

```ini
DB_PASS=设置一个数据库密码
SESSION_SECRET=任意随机字符串
```

### 3. 构建并启动

```bash
docker compose up -d --build
```

首次启动会自动建库并导入种子数据，包含三个容器：`web`（nginx，80 端口）、`serve`（后端）、`mysql`。

### 4. 创建管理员账号

```bash
docker compose exec serve node scripts/create-admin.js admin 你的管理员密码
```

### 5. 访问

浏览器打开 `http://localhost`。

### 数据与常用命令

- 数据存放在 `mysql-data` 数据卷中，`docker compose restart` 或重建容器不会丢失
- 停止：`docker compose down`；加 `-v` 会连同数据库数据一起删除，慎用
- 查看后端日志：`docker compose logs -f serve`

## 管理员功能

- 登录入口：手机端在首页左上角菜单抽屉内，PC 端在顶部导航栏
- 登录成功后可在菜品详情页删除菜品、在首页添加新菜
- 删除为下架式：菜品不再显示，已产生的点菜记录保留
- 登录成功的电脑会被记住（设备令牌），之后免密保持管理员状态；清浏览器数据或更换设备后，重新登录一次即可
- 「退出登录」会吊销当前设备的免密状态

## 安全与隐私

- `serve/.env` 含数据库密码与会话密钥，已被 `.gitignore` 排除，请勿提交或分享
- 开发服务器默认只监听 `127.0.0.1`，不对局域网和公网开放
- 提交昵称时服务端会记录提交者 IP（`family_member.last_ip`），用于下次自动识别身份，身份弹窗内有对应提示；不需要该功能可删除对应字段与逻辑
- 生产部署建议：nginx 反向代理 + HTTPS，`serve/app.js` 中 `trust proxy` 保持为 1
- 管理员密码只存 bcrypt 哈希；受信设备令牌在数据库中只存 SHA-256 哈希

## 路线图

- Docker 与 nginx 容器化部署
- 菜品编辑、封面图、首页排序

## 许可协议

本项目基于 [MIT](./LICENSE) 协议开源。
