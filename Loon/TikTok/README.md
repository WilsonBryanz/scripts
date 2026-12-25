# TikTok 分流与换区（Loon）

## 📲 快速安装

* **Loon 一键安装（主插件）**：[点击直接导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FTikTok%2FTikTok.ipx)
* **插件订阅链接（主插件）**（点击代码块右上角图标一键复制）：

```text
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/TikTok/TikTok.ipx
```

* **Loon 一键安装（换区伴随插件）**：[点击直接导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FTikTok%2FTikTok_Switcher.ipx)
* **插件订阅链接（换区伴随插件）**（点击代码块右上角图标一键复制）：

```text
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/TikTok/TikTok_Switcher.ipx
```

TikTok 免拔卡分流插件：官方版 TikTok + 支持 TikTok 的节点 IP 即可使用，**不需要 MITM 解密**。地区内容取决于节点 IP 所在国家/地区，切换策略组节点即切换地区。

## 文件说明

| 文件 | 作用 |
|---|---|
| `TikTok.ipx` | Loon 主插件：分流规则 + QUIC 阻断，无 MITM，官方版直接可用 |
| `TikTok_Switcher.ipx` | 伴随插件：换区脚本 + MITM，在 Loon 插件列表里开关，仅第三方/解密 IPA 版开启 |
| `TikTok_Switcher.js` | 节点联动换区脚本（需 MITM，官方版不可用，见下） |

## 安装

在 Loon 插件中添加：

```
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/TikTok/TikTok.ipx
```

添加时将插件的 `PROXY` 策略绑定到你的 TikTok 策略组（插件内规则统一写 `PROXY`，未绑定时默认走 DIRECT，分流不会生效）。

## 规则结构（TikTok.ipx）

1. **QUIC 阻断**：对 `tiktokv.com/.us/.eu`、`tiktokcdn.com/-us/-eu`、`byteoversea.com`、`ibyteimg.com` 的 UDP 443 用 `REJECT-NO-DROP` 拦截，强制回落 TCP，避免 QUIC 绕过分流。不伤 DNS 与国内抖音。
2. **精确子域名**：`p1/p3/p9/p16/p26-tt.byteimg.com` 等图片 CDN 精确域名、Akamai 节点、`musically.app.link`，避免放行整个国内字节主域名。
3. **核心主域名**：`tiktok.com/.in`、`tiktokv.com/.us/.eu`、`tik-tokapi.com`、`tiktokcdn*`、`tiktokshop*`、`musical.ly`、`muscdn.com` 等全区域接口与电商域名。
4. **海外字节系**：`byteoversea*`、`byteintl*`、`ibytedtos.com`、`ibyteimg.com`、`ttlivecdn.com`、`ttwebview.com` 等网关/直播/特效/WebView 域名。
5. **关键词与 ASN 兜底**：`DOMAIN-KEYWORD,tiktokcdn-`、`ttcdn-tos`，及字节 ASN `IP-ASN,11983` / `138699`（`no-resolve`）。注意 ASN 规则会把字节系 IP 流量整体拉入 TikTok 组，国内字节服务若以 IP 直连也可能被带入，介意者可删除这两行。

本地配置中如已有 `tiktok.com` / `tiktokcdn.com` / `tiktokv.com` 的后缀规则，本地规则优先于插件，不冲突，插件补齐其余域名。

## 换区伴随插件 TikTok_Switcher.ipx（默认不启用）

换区功能拆成独立伴随插件，在 Loon 里开关，不用改文件：

1. 在 Loon 插件中添加 `https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/TikTok/TikTok_Switcher.ipx`
2. **官方版 TikTok：不要启用这个插件**（或保持停用），只用主插件分流
3. **第三方 TikTok / 解密 IPA（去 SSL Pinning）版：启用伴随插件**，并在插件参数里打开「换区脚本」开关
4. 切回官方版时，先停用伴随插件再打开 TikTok

为什么拆插件而不是一个开关：Loon 的插件参数（Argument switch）只能控制脚本启停，控制不了 `[Mitm] hostname`——hostname 写进插件就无条件解密，官方版照样断连。把脚本和 MITM 放进伴随插件，插件本身的启用/停用就是完整开关。

### 换区脚本 TikTok_Switcher.js

脚本读取 TikTok 策略组当前选中的落地节点（支持嵌套策略组追踪），按节点名识别地区（美/日/台/韩/英欧，默认新加坡），改写请求 URL 中的 `region`、`mcc_mnc`、`timezone_name` 参数，实现节点与 App 地区联动。

**前提与实测结论（2026-12-25）：**

- 脚本是 `http-request` 类型，必须 MITM 解密 `*.tiktokv.com`、`*.byteoversea.com`、`*.tik-tokapi.com` 才能改写 URL。
- 官方版 TikTok 有 SSL Pinning：实测开启后 `api-h2.tiktokv.com` 请求全部 `mitm_failed` / `canceled` 重试，App 断连，脚本无法执行。
- 因此脚本与 MITM 已从主插件拆出到伴随插件 `TikTok_Switcher.ipx`，官方版不启用伴随插件即不受影响；仅去 SSL Pinning 的第三方/解密 IPA 版才启用。
- 脚本只改 URL 参数，不改请求头/请求体；节点名靠关键词匹配（美/日/台/韩/英/欧及城市名），纯编号命名的节点会落到默认新加坡区。

## 地区切换

不依赖脚本：TikTok 策略组切到哪个地区的节点，看到的就是哪个地区的内容。前提是节点 IP 本身支持 TikTok（原生/住宅 IP 成功率最高，机房 IP 可能被识别封锁）。

- 日本区 → 日本节点 / 日本住宅
- 美国区 → 美国节点 / 美国住宅
- 台湾区 → 台湾节点 / 台湾住宅

## 常见问题

**Q1：配了分流还是转圈、黑屏、无网络？**
先查节点：大概率是节点 IP 不支持 TikTok（被封锁或识别为机房 IP），换原生/住宅节点。再确认插件 `PROXY` 已绑定到 TikTok 策略组，而不是默认 DIRECT。

**Q2：需要开启 MITM 吗？**
不需要，也不要开。官方版 TikTok 开 MITM 会因 SSL Pinning 断连（实测见上）。

**Q3：会影响国内抖音吗？**
插件只含海外域名，抖音域名不在内；若抖音异常，给 `douyin.com` 等加 DIRECT 规则即可。注意 ASN 兜底规则可能带入字节系 IP 流量，见规则结构第 5 点。

**Q4：换区脚本怎么开关？**
启用/停用伴随插件 `TikTok_Switcher.ipx`，并在插件参数里打开「换区脚本」开关。官方版保持停用。

---

> 免责声明：本项目仅供学习与交流使用，请遵守当地法律法规，请勿用于非法用途。
