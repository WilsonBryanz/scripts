# 本机开发服务回环（dev-loopback）

## 📲 快速安装

* **Loon 一键安装**：[点击直接导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2FWilsonBryanz%2Fscripts%2Frefs%2Fheads%2Fmain%2FLoon%2FLoopback%2Fdev-loopback.lpx)
* **插件订阅链接**（点击代码块右上角图标一键复制）：

```text
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/Loopback/dev-loopback.lpx
```

通过 Loon 的 `include-tun` + `[IP Rewrite] reflect`，让发往 `10.7.0.1` 的流量反射回本机系统服务，替代 LocalDevVPN，供 iPadn / SideStore 等本机安装工具使用。

## 文件

- `dev-loopback.lpx`：Loon 插件（原作者 bb，源仓库 ios151/Rewrite 已下架，本仓库为留存版）

## 安装

Loon → 配置 → 插件 → +，导入：

```
https://raw.githubusercontent.com/WilsonBryanz/scripts/refs/heads/main/Loon/Loopback/dev-loopback.lpx
```

启用插件后**重连一次 Loon VPN**，使 `10.7.0.1/32` 进入 TUN 并反射回本机。

> ⚠️ **Loon 3.5.4（2026-12）已在底层移除 IP Rewrite 回环功能**（规避 App Store 下架审查），该版本起本插件无效，无法通过配置恢复。仍在 3.5.3 及更早版本且依赖回环的，不要升级。已升级的请改用 iPadn 内置回环 / LocalDevVPN 等替代方案。

## 要求

- Loon 3.5.3 (Build 1007) 或以上（`include-tun` 与 `[IP Rewrite]` 均为该版本新增）
- 使用期间 Loon VPN 必须开启：回环是隧道内的转发规则，不开 VPN 不生效

## 配置内容

```ini
[General]
ipv6-vif = off
include-tun = 10.7.0.1/32

[IP Rewrite]
10.7.0.1 = reflect
```

- `include-tun`：让 `10.7.0.1/32` 进入 Loon TUN（否则会被局域网直连规则绕过）
- `ipv6-vif = off`：关闭 IPv6 虚拟接口，避免回环被 IPv6 路径干扰
- `reflect`：将包的源/目的地址互换反射回本机，等效 LocalDevVPN 的回环

## 注意

- 插件源文件失效不等于插件失效：已导入的插件内容缓存在 Loon 本地，源仓库下架后仍可正常工作，**不要因为源链接 404 就删除正在使用的插件**
- iPadn 提示「另一个安装正在进行」时，先等安装完成或重启 iPadn，再读取本机应用
- 官方 TikTok 等带 SSL pinning 的应用与本插件无关，本插件不做 MITM

## 更新日志

- 2026-12-26：确认 Loon 3.5.4 已移除 IP Rewrite，本插件在该版本起失效
- 2026-12-26：留存原版插件内容（去除仅对镜像 URL 有效的 `#!source` 校验行），新增本说明
