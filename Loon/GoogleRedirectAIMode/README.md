# Google 重定向与 AI 模式 (Loon 插件)

基于 Loon `3.5.1+` 新版声明式 Rewrite 语法编写的轻量插件，用于将地区版 Google 域名自动重定向至主站 `://google.com`，并支持通过插件开关一键切换 **Google 搜索 AI 模式 (`udm=50`)**。

## 📲 快速安装

* **Loon 一键安装**：[点击直接导入 Loon]([https://nsloon.com](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FGoogleRedirectAIMode%2FGoogleRedirectAIMode.lpx
))
* **插件订阅链接**（点击代码块右上角图标一键复制）：
  ```text
  [https://githubusercontent.com](https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/GoogleRedirectAIMode/GoogleRedirectAIMode.lpx)
  ```

## ✨ 功能特性

* **地区域名重定向**：自动将 `g.cn`、`google.cn`、`google.com.hk` 的访问与搜索请求跳转至 `://google.com`。
* **原生 AI 模式支持**：通过附加 `udm=50` 参数，直接进入 Google Search AI Mode 对话式搜索界面。
* **可视化参数开关**：内置 `[Argument]` 开关，可在 Loon 插件页面随时开启或关闭“默认进入 AI 模式”，无需修改代码。
* **防死循环与标签兼容**：通过 `(?!.*udm=)` 负向先行断言，仅在未指定搜索标签时介入；在搜索结果页手动切换「图片」「视频」「网页」等标签时不会被强制拉回 AI 模式。

## 📋 环境要求

* **Loon 版本**：`3.5.1 (983)` 或更高版本（依赖新版 `request if ... then redirect(...)` 语法）。
* **网络条件**：
  * 需自行配置好 Google 相关分流策略。
  * 若启用 **AI 模式**，所使用的代理节点需位于 Google AI Mode 支持的地区（如美国等），且建议使用个人 Google 账号登录。

## 🚀 配置步骤

### 1. 导入插件
* 在 iOS Safari 中点击上方的 **「点击直接导入 Loon」** 链接，通过网页中转自动唤起 Loon 安装；
* 或复制上方 **插件订阅链接**，打开 **Loon -> 插件 -> 右上角 `+`** 粘贴链接并保存。

### 2. 开启 MitM（必选）
由于需要拦截并修改 HTTPS 搜索请求，必须开启 MitM：
1. 进入 Loon 首页的 **MitM** 模块。
2. 打开 **MitM 开关**。
3. 点击 **生成新的 CA 证书** 并安装，随后前往 iOS **设置 -> 通用 -> 关于本机 -> 证书信任设置** 中开启对 Loon 证书的完全信任。

### 3. 切换 AI 模式开关
安装后点击插件列表中的 **「Google 重定向与 AI 模式」** 进入详情页：
* **默认进入 AI 模式 = 开启（默认）**：访问 Google 地区主页或直接进行搜索时，自动进入 AI 模式 (`udm=50`)。
* **默认进入 AI 模式 = 关闭**：仅将 `g.cn`、`google.cn`、`google.com.hk` 重定向至常规 `://google.com` 页面。

## ⚠️ 常见问题

* **为什么没有跳转？**
  * 检查插件总开关以及 Loon 全局 **Rewrite（复写）**、**MitM** 开关是否均已开启。
  * 清理 Safari 浏览器历史记录与网站数据（避免 HSTS 或本地缓存影响），或使用无痕标签页测试。
* **跳转到 `://google.com` 后没有显示 AI 模式？**
  * 请确认当前节点 IP 所在地区已开放 Google AI Mode，并尝试登录个人 Google 账号后刷新。
