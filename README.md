# TSLA Dashboard — 特斯拉股价全方位分析看板

> 财报分析 · 技术分析 · 情绪分析 · 重大新闻事件

## 功能模块

| 模块 | 内容 |
|------|------|
| **总览** | 最新报价、K线主图、关键指标条 |
| **财报** | 营收趋势、利润率、现金流、EPS、估值指标 |
| **技术** | K线图、MA/RSI/MACD/布林带/成交量、信号标记 |
| **情绪新闻** | 综合情绪指数、恐惧贪婪、社媒情绪、新闻时间线、事件影响力评分 |

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 18 + TypeScript + Vite + Tailwind CSS + ECharts + Zustand |
| 后端 | FastAPI + APScheduler + SQLAlchemy + SQLite |
| 数据源 | yfinance（行情/财报）、pandas-ta（技术指标）、VADER（情绪）、GDELT（新闻） |
| 部署 | Docker Compose / 本地开发 |

## 快速启动

### 方式一：本地开发（推荐）

```bash
# 后端
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python -m app.main

# 前端（新终端）
cd frontend
npm install
npm run dev
```

访问：
- 前端：http://localhost:5173
- 后端 API：http://localhost:8000
- API 文档：http://localhost:8000/docs

### 方式二：Docker Compose

```bash
docker compose up --build
```

访问：
- 前端：http://localhost:3000
- 后端 API：http://localhost:8000

## 项目结构

```
tsla-dashboard/
├── backend/
│   ├── app/
│   │   ├── api/          # REST API 路由
│   │   ├── services/     # 业务逻辑层
│   │   ├── config.py     # 配置
│   │   ├── database.py   # 数据库连接
│   │   ├── models.py     # ORM 模型
│   │   ├── scheduler.py  # 定时任务
│   │   └── main.py       # FastAPI 入口
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/          # API 调用
│   │   ├── components/   # 通用组件
│   │   ├── pages/        # 页面
│   │   ├── stores/       # Zustand 状态管理
│   │   └── types/        # TypeScript 类型
│   ├── package.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

## API 端点

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/health` | 健康检查 |
| GET | `/api/price/latest` | 最新报价 |
| GET | `/api/price?period=1y` | 历史价格（OHLCV） |
| GET | `/api/financials/income` | 利润表 |
| GET | `/api/financials/balance` | 资产负债表 |
| GET | `/api/financials/cashflow` | 现金流量表 |
| GET | `/api/technical/indicators` | 技术指标 |
| GET | `/api/sentiment` | 综合情绪指数 |
| GET | `/api/news` | 新闻列表 |

## 定时任务

| 任务 | 频率 | 说明 |
|------|------|------|
| 价格数据 | 5 分钟 | 拉取最新 OHLCV 数据 |
| 技术指标 | 15 分钟 | 重新计算 MA/RSI/MACD/BOLL |
| 新闻抓取 | 30 分钟 | 抓取最新新闻并计算情绪分 |
| 财报检测 | 每日 | 检测是否有新财报发布 |

## 注意事项

- 首次启动时会自动初始化 SQLite 数据库并填充基础数据
- yfinance 数据有约 15 分钟延迟，适合个人分析用途
- 情绪分析默认使用 VADER（轻量级），如需更高精度可启用 FinBERT
