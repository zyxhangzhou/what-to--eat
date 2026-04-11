# what-to-eat

**Jump:** [English](#english) · [中文](#中文) · [日本語](#日本語)

---

## English

**What to Eat Today** is a small web app that helps you pick a nearby restaurant at random: get your location, search within a radius (via Google Places), see results on a map, spin a wheel, and open the chosen place on a map.

### Features

- Browser geolocation → nearby restaurant search (Google Places API, server-side proxy)
- Adjustable search radius (0–1500 m)
- Interactive map with markers
- “Gacha” wheel with one slice per candidate (cake-style segments)
- Result view with embedded map and “spin again”

### Stack

- **Ruby on Rails** 8.x, **SQLite**, **Propshaft**
- **Tailwind CSS** v4, **Hotwire** (Turbo + **Stimulus**)
- **Google Maps JavaScript API** + **Places API (New)** + **Maps Embed API**

### Prerequisites

- Ruby (see `.ruby-version`)
- Bundler
- A **Google Cloud** API key with the APIs above enabled (HTTP referrer restrictions recommended for browser keys)

### Configuration

Set the API key in the environment (never commit secrets):

```bash
export GOOGLE_MAPS_API_KEY="your_key_here"
```

Optional: use a `.env` file in the project root (ignored by Git if listed in `.gitignore`).

### Setup

```bash
bundle install
bin/rails db:prepare
bin/rails tailwindcss:build   # if styles look unstyled
```

### Run locally

```bash
bin/dev
# or
bin/rails server
```

Open [http://localhost:3000](http://localhost:3000).

### Tests & lint

```bash
bin/rails test
bin/rubocop
```

### Documentation

Product notes and acceptance criteria: [`PROD.md`](PROD.md).

---

## 中文

**今天吃什么？** 是一个帮你「随机决定附近吃哪家」的小型网站：获取定位、按半径搜索餐厅（Google Places）、在地图上看标记、转盘抽选、在结果页打开地图并可再抽一次。

### 功能概览

- 浏览器定位 → 附近餐厅搜索（Places API 由服务端转发，保护密钥）
- 搜索半径可调（0～1500 m）
- 地图与多点标记
- 转盘：每家店对应一扇区（蛋糕式分片）
- 结果页：店名、地址、评分、嵌入地图、「再抽一次」

### 技术栈

- **Ruby on Rails** 8.x、**SQLite**、**Propshaft**
- **Tailwind CSS** v4、**Hotwire**（Turbo + **Stimulus**）
- **Google Maps JavaScript API**、**Places API (New)**、**Maps Embed API**

### 环境要求

- Ruby（见 `.ruby-version`）
- Bundler
- **Google Cloud** 项目中的 API 密钥，并已启用上述 API（浏览器端 Key 建议配置 HTTP 引用来源限制）

### 配置

通过环境变量提供密钥（切勿提交到仓库）：

```bash
export GOOGLE_MAPS_API_KEY="你的密钥"
```

也可在项目根目录使用 `.env`（若已配置忽略规则且使用 dotenv 等）。

### 安装

```bash
bundle install
bin/rails db:prepare
bin/rails tailwindcss:build   # 若页面几乎无样式时再执行
```

### 本地运行

```bash
bin/dev
# 或
bin/rails server
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

### 测试与代码风格

```bash
bin/rails test
bin/rubocop
```

### 更多说明

产品与验收说明见 [`PROD.md`](PROD.md)。

---

## 日本語

**今日なに食べる？（What to eat）** は、現在地の近くのレストランをランダムに選ぶための小さな Web アプリです。位置情報の取得、半径内検索（Google Places）、地図上のマーカー、ルーレット抽選、結果の地図表示と「もう一度」までを一連の流れで行います。

### 機能

- ブラウザの位置情報 → 近くの飲食店検索（Places API はサーバー経由）
- 検索半径の調整（0～1500 m）
- 地図と複数マーカー
- 各候補が扇形になる「ガチャ」風ルーレット
- 結果画面：埋め込み地図、再抽選

### 技術スタック

- **Ruby on Rails** 8.x、**SQLite**、**Propshaft**
- **Tailwind CSS** v4、**Hotwire**（Turbo + **Stimulus**）
- **Google Maps JavaScript API**、**Places API (New)**、**Maps Embed API**

### 前提条件

- Ruby（`.ruby-version` 参照）
- Bundler
- 上記 API を有効化した **Google Cloud** の API キー（ブラウザ用キーはリファラー制限を推奨）

### 設定

キーは環境変数で渡します（リポジトリにコミットしないでください）。

```bash
export GOOGLE_MAPS_API_KEY="your_key_here"
```

プロジェクト直下の `.env` を使う場合は、Git の除外設定に注意してください。

### セットアップ

```bash
bundle install
bin/rails db:prepare
bin/rails tailwindcss:build   # スタイルが当たらない場合
```

### 起動

```bash
bin/dev
# または
bin/rails server
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

### テスト・Lint

```bash
bin/rails test
bin/rubocop
```

### ドキュメント

仕様・受け入れ条件は [`PROD.md`](PROD.md) を参照してください。
