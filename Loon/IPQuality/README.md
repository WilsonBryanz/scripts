# 节点 IP 质量检测 · 混合模式（Loon）

常用单项直接显示原生结果，多项检测进网页按需选择。这是上游 [MaYIHEI/paperclip](https://github.com/MaYIHEI/paperclip/tree/main/loon/ipquality-web-test) 目前唯一在维护的 IP 检测插件；本仓库为留存版，脚本全部自托管（含核心检测脚本），不依赖上游。

## 📲 快速安装

* **Loon 一键安装**：[点击直接导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FIPQuality%2Fipquality-web-test.lpx)
* **插件订阅链接**（点击代码块右上角图标一键复制）：

```text
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/IPQuality/ipquality-web-test.lpx
```

## 使用

节点或策略组页面提供四个入口：基础信息、风险、流媒体与 AI 三项快捷检测直接显示 Loon 原生结果；「IP 自选检测 · 网页」通过通知进入 Safari，可选择一项或多项（15 个项目：基础信息、IP 类型属性、风险评分、风险因素、出口分流、BGP 信息/路径、HTTPS 轻量测速、三网探针延迟、MTR、HTTPS 稳定性、流媒体与 AI、地区一致性、数据状态等）。

要求 Loon 3.5.1(983)+（Rewrite v2 / Script v2）。

## 实现

- 三个快捷入口固定传入模块名，直接复用核心脚本生成原生报告。
- 自选入口保存本次检测 ID、目标节点与时间并发送通知；Loon 强制显示 generic 结果弹窗，因此返回简短的「检测页面已准备」提示。
- 报告外壳使用 Rewrite v2 内联 `response.body.mock("html", ...)`，响应 Header 使用批量数组参数；不连接真实报告服务器（`paperclip.test` 为本地 mock 域名）。
- 15 个检测项目对应 15 个本地 GET 接口；每个接口恢复节点页保存的目标节点，并由 `$httpClient` 显式绑定该节点。
- 「节点 HTTPS 轻量测速」通过目标节点访问 Cloudflare 官方 HTTPS/443 测速端点，整体最多约 14 秒。
- 「三网探针延迟」由 Globalping 分别选择电信 AS4134、联通 AS4837、移动 AS9808 的中国探针，测量探针到节点出口 IP 的 ICMP 往返延迟、丢包与抖动；不经过手机到节点的代理隧道。
- 网页最多并发两个模块，关闭的项目完全不请求；报告设置提供本地持久化「隐藏 IP」；外层网页与模块 iframe 跟随 iOS 深色模式；选中状态只保存在 Safari 本地，30 分钟后检测会话失效。

## 文件

- `ipquality-web-test.lpx`：插件（Rewrite v2 网页外壳 + Script 入口）
- `ipquality-quick.js`：快捷检测入口（基础/风险/流媒体）
- `ipquality-web-test.js`：自选检测网页入口
- `ipquality-web-module.js`：网页 15 个模块接口
- `ipquality-speed.js`：节点 HTTPS 轻量测速
- `ipquality-core.js`：核心检测脚本（上游 r32 固定版本，自托管）

## 当前边界

除 HTTPS 轻量测速外，其余模块暂时独立执行一次核心脚本，同时开启很多项目会重复请求基础来源，可能触发第三方 API 限流。HTTPS 轻量测速是节点到 Cloudflare Edge 的小样本估算；三网探针延迟是外部探针到出口 IP 的入站往返测量，出口不响应 ICMP 时可能失败。检测会将节点出口 IP 提交给第三方查询服务，介意时请勿使用。

## 更新日志

- 2026-12-26：以混合模式版替换旧版收录，脚本全部自托管，插件头统一格式

## 致谢

- 原作者 [MaYIHEI](https://github.com/MaYIHEI)（paperclip）
- [xykt 的 IPQuality](https://github.com/xykt/IPQuality)
