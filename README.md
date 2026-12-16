<div align="center">
  <img src="icon.svg" alt="OFM Lite — DeepSeek Harness 渠道 / 分组 / 统一网关插件" width="120">

# dsh-ofm-lite

**简体中文**

  <img alt="许可证" src="https://img.shields.io/badge/license-MIT-263146?style=flat-square">
  <img alt="零依赖" src="https://img.shields.io/badge/dependencies-zero-4b6fff?style=flat-square">
  <img alt="无构建步骤" src="https://img.shields.io/badge/build%20step-none-7da1de?style=flat-square">

</div>

> 三个页面的 DSH 插件：**渠道接入 / 模型分组 / 统一网关**。
>
> 渠道层原样复用 [channel-pack](vendor/channel-pack)（15 家账号渠道的登录、账号池、模型开关、积分签到、自动签到、异常汇总、账号导入导出）；分组只是数据，不注册任何 DSH provider；对外只经插件自带的统一网关提供（一个端口、一个 Key，每个分组一个 Base URL）。

---

## 与 [dsh-our-free-model](https://github.com/Ebony-Vinyl/dsh-our-free-model) 的关系

本仓库是原插件的**精简版**，只保留「渠道 + 分组 + 统一网关」：

| | dsh-our-free-model | dsh-ofm-lite |
| --- | --- | --- |
| 账号渠道（登录 / 账号池 / 积分 / 签到 / 异常汇总 / 导入导出） | ✅ | ✅ 原样复用 |
| 免费模型车道（匿名 OpenCode / Kilo） | ✅ | ❌ 不做 |
| 模型分组（数据，不注册 provider） | ✅ | ✅ |
| 统一网关（端口 + Key + 分组 Base URL） | ✅ | ✅ |
| 数据看板 / 运行日志 / 路由编排 / 令牌 saver | ✅ | ❌ 不做 |
| 页面数 | 7 | 3（渠道 / 分组 / 网关） |

原版仍在 `D:\dhs\ofm`，两边**不要同时启用**——它们会重复挂载渠道包。

---

## 安装

**把本仓库链接发给你的 AI（dsh 里的助手），让它帮你装。**

仓库地址：

```
https://github.com/es3154/dsh-ofm-lite
```

也可以在 dsh 的插件管理里直接装本地包：

```bash
# 安装（链接方式，热重载即生效）
dsh plugin install link:D:/path/to/dsh-ofm-lite
```

安装后打开 dsh 设置页 → **OFM Lite**，有三个标签：

- **渠道接入**（默认第一页）：15 张渠道卡片，登录 / 账号 / 模型 / 积分 / 签到 / 异常汇总 / 账号导入导出；
- **模型分组**：从渠道模型池里挑模型组成分组，每个分组对应一个网关 Base URL；
- **统一网关**：启停、监听地址与端口、网关 Key（显示 / 复制 / 轮换）、各分组 Base URL。

> 渠道包内置的 8326 网关在本插件里**关闭**，对外只经统一网关提供。

---

## 分组与网关用法

在「模型分组」页建一个分组（例如 `ofm-e2e-test`），挑好模型后到「统一网关」页复制它的 Base URL：

```
http://127.0.0.1:18600/g/<分组 id>/v1
```

该 Base URL 下提供：

| 方法与路径 | 作用 |
| --- | --- |
| `GET /models` | 只列出本分组的模型（含 context / max_output / input 模态 / 思考档位） |
| `POST /chat/completions` | OpenAI Chat（支持 `stream`） |
| `POST /responses` | OpenAI Responses |
| `POST /messages` | Anthropic Messages |
| `POST /messages/count_tokens` | 粗估输入 token |

鉴权：`Authorization: Bearer <网关 Key>`（也接受 `x-api-key`，供 Anthropic 风格客户端）。Key 在网关页生成 / 轮换，只存在本机 `~/.dsh/ofm-lite/settings.json`。

模型 id 形如 `merged:glm-5.3`；分组之间不共享模型，用别的分组的模型会 404。

---

## 派发与换人

一个 `merged:` 模型由多个渠道共同供给（目录来自渠道包名册）：

1. 后台为每个模型生成 **text / vision** 两套分配（vision 只从能看图的成员里排主备）；
2. 请求进来按分配顺序试渠道，**首个答案 delta 落地即提交**（commit-on-first-answer-delta，避免重复计费）；
3. 失败分类（限流 / 超额 / 无权限 / 鉴权失效 / 上游故障 / 上下文超窗…）决定是否换下一个渠道、冷却多久；
4. 连续失败计数落盘（`~/.dsh/ofm-lite/lane-streaks.json`），成功清零。

图片走宿主附件服务：网关只接受 base64 `data:` URL（外链一律拒绝，避免 SSRF），落盘成内容寻址引用后再送给渠道。

---

## 开发

```bash
node tests/run-all.mjs        # 离线测试（settings / catalog / dispatcher / gateway / host）
node scripts/client-lint.mjs  # 浏览器半静态检查（字典对齐 + 类名齐全）
node scripts/assemble-client.mjs   # 由 scripts/client-lite.js + 原版样式重建 client.js
```

端到端脚本（需要本机已启用网关，且分组存在）：

```bash
$env:OFM_LITE_GATEWAY_KEY = '<网关 Key>'
node tests/gateway-e2e.mjs
node tests/gateway-e2e-regression.mjs
```

浏览器半的渠道页是**从原版 `dsh-our-free-model` 原样搬过来的**（卡片 / 登录流程 / 账号与模型列表 / 积分签到 / 异常汇总 / 导入导出），`scripts/client-lite.js` 是唯一需要维护的源文件。

---

## 许可

MIT。`vendor/channel-pack` 为原样拷贝，遵循其自带 LICENSE 与 NOTICE.md。
