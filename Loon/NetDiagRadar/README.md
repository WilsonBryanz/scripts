## 📲 快速安装

* **Loon 一键安装**：[点击直接导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FNetDiagRadar%2FNetDiagRadar.lpx)
* **插件订阅链接**（点击代码块右上角图标一键复制）：

```text
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/NetDiagRadar/NetDiagRadar.lpx
```

---------- 用法 ----------
1. 把 网络诊断雷达.js 放在插件同目录（或把下面几处 script("网络诊断雷达.js") 换成它的 raw 地址）。
2. 安装本插件。
3. Scripting 里打开「网络诊断雷达 Loon」→ 设置 → 快照地址填 http://1.1.1.1/radar/data
   「Loon 插件」一节可填参数后点「推送到 Loon」/「让 Loon 诊断并刷新」。
4. 手动验证：浏览器访问一次 http://1.1.1.1/radar/run，应返回 JSON。
