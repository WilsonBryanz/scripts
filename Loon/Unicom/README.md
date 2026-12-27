# 中国联通 · 净化与签到（Loon 版）

中国联通 App 去广告净化 + 每日多账号自动签到，内置净化开关与签到账号管理面板。

> Loon 专用版：由 [Tag36/Surge](https://github.com/Tag36/Surge) 的 Surge 模块转换而来，脚本自托管于本仓库。原作者 Tag36（感谢 ccyykk666、ZenmoFeiShi）。

## 📲 快速安装

* **Loon 一键安装**：[点击直接导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FUnicom%2FUnicom.lpx)
* **插件订阅链接**（点击代码块右上角图标一键复制）：

```text
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/Unicom/Unicom.lpx
```

## 文件

- `Unicom.lpx` — Loon 插件（规则 + Rewrite + 脚本 + MITM）
- `unicom-ad-clean.js` — 去广告净化 + App 内设置面板
- `unicom_sign.js` — 每日多账号签到（cron 08:15）
- `unicom-flow.js` / `unicom-flow-capture.js` — 联通余量 v4（原 ChinaTelecomOperators/ChinaUnicom，定时参数在插件参数 `cron` 里改，默认每 5 分钟）
- `unicom-component.js` — 组件服务 Cookie 抓取（原 ByteValley ChinaUnicom，抓含 ecs_token 的 Cookie 存 `ComponentService.ChinaUnicom.Settings.Cookie`）

## 说明

- 开关在插件参数里调，也可在 App 内「我的 → 我的订单旁 → 净化设置」修改（App 内保存优先）。
- 签到需先开 SignCapture 抓包，在 App 内登录/签到一次抓取凭证，抓完所有账号后可关。
- 需要 MITM 解密 `m.client.10010.com`、`img.client.10010.com`、`activity.10010.com`、`act.10010.com`、`loginxx.10010.com`，请确保 Loon 证书已安装并信任。
- 图标：`icon/apps/CUCC.png`。
