# 节点 IP 质量检测（Loon）

在 Loon 的节点或策略组页面查看所选节点的出口 IP、IP 类型与风险信息，并检测常见流媒体和 AI 服务可用性。结果按 VPS `IP.Check.Place` / `xykt/IPQuality` 的多源展示口径呈现，不生成自定义综合评分。

> 上游 [MaYIHEI/paperclip](https://github.com/MaYIHEI/paperclip/tree/main/loon/ipquality) 已归档（2026-11-07），官方建议改用「节点 IP 质量检测 · 混合模式」。本仓库为留存版，脚本已自托管，不依赖上游。

## 📲 快速安装

* **Loon 一键安装**：[点击直接导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FIPQuality%2Fipquality.lpx)
* **插件订阅链接**（点击代码块右上角图标一键复制）：

```text
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/IPQuality/ipquality.lpx
```

## 文件

- `ipquality.lpx`：插件（一键导入）
- `ipquality.js`：Loon `generic` 交互脚本（自托管）

## 使用步骤

1. 导入插件。
2. 打开节点或策略组页面，选中目标后运行「节点 IP 质量检测」。
3. 等待报告弹窗；首次开启流媒体检测时耗时会稍长。

推荐直接对具体节点运行。对策略组运行时，结果代表本次实际被策略组选中的出口。

## 插件参数

| 参数 | 默认值 | 说明 |
|---|---:|---|
| `MaskIP` | 关闭 | 隐藏报告中 IP 的后半段，适合截图分享 |
| `MediaTest` | 开启 | 检测 TikTok、Disney+、Netflix、YouTube、Prime Video、Reddit、ChatGPT |
| `MapNotification` | 关闭 | 完成后发送通知；点按通知可在 Apple 地图查看 IP 数据库估算的位置 |

## 报告内容

- **基础信息**：出口 IP、ASN、组织、国家/地区、城市、时区、坐标及 IP 类型。
- **多源风险**：分别展示各数据库返回的类型、风险评分和代理/VPN/Tor/机房等标记；数据冲突时保留原始结果。
- **服务可用性**：展示各服务本次请求的可用状态与地区。
- **数据状态**：显示本次成功来源、未返回来源和出口是否存在差异。

## 数据说明

- 脚本只展示本次实际返回的数据：没有返回不等于低风险、家宽或已解锁。
- 若不同检测服务看到的公网 IP 不同，会标注「分流出口」，只作补充，不用于评价主出口 IP。
- 地理位置来自 IP 数据库，是登记/城市级估算位置，不是设备 GPS。
- 检测会将节点出口 IP 提交给第三方查询服务（ip-api、ipapi.is、proxycheck、ippure、check.place 等）；介意时请勿使用。

## 已知限制

- 第三方数据库口径、限流、风控各不相同，部分来源未返回属正常。
- 流媒体结果只反映检测当时的网络响应，不代替登录账号后的实际播放。
- 优先检测 IPv4，IPv6 尚未单独出报告。
- Loon `generic` 无原始 TCP 与节点 DNS 查询能力，无法提供 SMTP 25、DNSBL、DNS 泄漏、traceroute、MTU、NAT 类型检测。

## 更新日志

- 2026-12-26：从上游留存到本仓库，脚本改自托管，插件头统一格式，新增快速安装与本说明

## 致谢

- 原作者 [MaYIHEI](https://github.com/MaYIHEI)（paperclip）
- [Roddy-D 的 Loon 节点质量查询插件](https://github.com/Roddy-D/Loon_plugins)
- [xykt 的 IPQuality](https://github.com/xykt/IPQuality)
