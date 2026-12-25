# AI 服务分流规则（Loon）

## 📲 快速安装

* **Loon 一键订阅**：[点击直接导入 Loon](https://www.nsloon.com/openloon/import?rule=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FAI%2FAi.lsr)
* **规则订阅链接**（点击代码块右上角图标一键复制）：

```text
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/AI/Ai.lsr
```

AI 服务域名规则集，Loon `.lsr` 规则订阅格式。订阅后绑定到你的 AI 策略组，ChatGPT、Claude、Gemini 等 AI 流量统一走该组节点。

![icon](https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/icon/apps/ChatGPT.png)

## 文件说明

| 文件 | 作用 |
|---|---|
| `Ai.lsr` | AI 域名规则集（282 条规则（DOMAIN / DOMAIN-SUFFIX / IP-CIDR / QUIC 阻断），无策略字段，由订阅绑定决定出口） |

## 订阅地址

```
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/AI/Ai.lsr
```

在 Loon「配置 → 规则订阅」中添加，策略选择你的 AI 策略组（如 ChatGPT 组）。

## QUIC 精准阻断

文件顶部含 36 条 `AND,((PROTOCOL,UDP),(DEST-PORT,443),(DOMAIN-SUFFIX,域名)),REJECT-NO-DROP` 规则，覆盖 ChatGPT/OpenAI、Claude/Anthropic、Gemini/NotebookLM、Perplexity、Poe、Midjourney、Grok、Mistral、Cursor、Hugging Face、Character、Sora、Runway、Suno、ElevenLabs、OpenRouter、Groq、Cohere、Replicate、Windsurf、Devin、Manus、Dify、Copilot、AI Studio、Antigravity、Flow、Jules、Labs 等核心域名：仅拦截 UDP 443，强制回落 TCP，避免 QUIC 绕过分流与 DNS 一致性；不拦截 DNS（UDP 53）与其他 UDP 流量。

## 覆盖服务

按文件内分段：

- **通用基础设施**：auth0、cloudflare、statsig、arkoselabs、algolia 等 AI 服务共用的鉴权/风控/CDN 域名
- **OpenAI / ChatGPT**
- **Anthropic / Claude**
- **Google AI**：Gemini、Bard、AI Studio
- **NotebookLM**：含 `notebooklm-pa.googleapis.com`、`labstailwind.pa.googleapis.com` 等后端 API 域名（缺失会导致 NotebookLM 配额接口走错出口、页面不可用）
- **Microsoft Copilot**、**Muse AI**（Meta）、**xAI / Grok**、**Mistral AI**
- **Perplexity**、**Poe**、**Midjourney**、**Cursor**、**Dify**、**Manus**
- **GitHub Copilot**、**JetBrains AI**、**Hugging Face**

## 使用注意

1. **本地规则优先于订阅**：本地若有宽泛规则（如 `DOMAIN-SUFFIX,googleapis.com` 指向其他策略组），会压过本订阅里的具体域名，导致 Gemini/NotebookLM 后端 API 走错出口。本地不要留这类宽泛后缀规则，或给关键域名加本地精确规则兜底。
2. **DNS 与出口一致**：AI 域名建议用与 AI 策略组同地区的 DNS 解析（DoH 域名绑定到 AI 组 + `[Host]` 指定），避免解析地区与出口地区不一致触发风控。
3. **节点地区**：ChatGPT/Claude/Gemini 对出口地区敏感，AI 策略组建议固定美国等支持地区的节点，不要用 url-test 自动切换到不支持地区。
4. 本文件是规则订阅不是插件，文件头 `#!` 元信息为说明用途，Loon 订阅图标需在订阅设置里单独填 `img-url`。

## 更新记录

- 2026-12-26：增加插件式文件头（名称/作者/图标/版本日期/标签），新增本 README；对照 elianokk/ruleset AI Intl 合并 126 条国际 AI 规则（Claude 域名群、Google Antigravity/AI Studio/Flow/Jules、Runway/Suno/ElevenLabs、OpenRouter/Groq/Cohere、Sora、Windsurf/Devin 等，含 Anthropic 美国 IP 段 153.61.224.0/22、160.79.104.0/23）；国内 AI（混元/通义/文心/阶跃/智谱/Kimi/Qwen 等）与 Google 通用域名不合并，避免破坏现有分流
- 2026-12-25：NotebookLM 段补充 `labstailwind.pa.googleapis.com`

---

> 免责声明：本项目仅供学习与交流使用，请遵守当地法律法规，请勿用于非法用途。
