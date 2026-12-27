# 中国移动 · 净化与签到（Loon 版）

中国移动 App 全方位去广告净化 + 每日多账号自动签到二合一，内置「我的 → 我的服务 → 净化设置」开关与账号管理界面。

> Loon 专用版：由 [Tag36/Surge](https://github.com/Tag36/Surge) 的 Surge 模块转换而来，脚本自托管于本仓库。原作者 Tag36（感谢 ccyykk666、ZenmoFeiShi）。

## 📲 快速安装

* **Loon 一键安装**：[点击直接导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FCMCC%2FCMCC.lpx)
* **插件订阅链接**（点击代码块右上角图标一键复制）：

```text
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/CMCC/CMCC.lpx
```

## 文件

- `CMCC.lpx` — Loon 插件（规则 + Rewrite + 脚本 + MITM）
- `cmcc-ad-clean.js` — 去广告净化 + App 内设置页
- `cmcc_sign.js` — 每日多账号签到（cron 08:05）

## 说明

- 开关在插件参数里调，也可在 App 内「我的 → 我的服务 → 净化设置」修改（App 内保存优先）。
- 签到需先开 capture 抓包，在 App 内登录/签到一次抓取凭证，抓完所有账号后可关。
- 需要 MITM 解密 `client.app.coc.10086.cn`、`h.app.coc.10086.cn`、`wx.10086.cn`，请确保 Loon 证书已安装并信任。
- 图标：`icon/apps/CMCC.png`。
