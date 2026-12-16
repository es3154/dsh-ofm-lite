<div align="center">
  <img src="icon.svg" alt="OFM Lite — DeepSeek Harness 渠道 / 分组 / 统一网关插件" width="120">

# dsh-ofm-lite

**OFM Lite** — DeepSeek Harness 插件：把 15 家账号渠道聚成**模型分组**，再经**一个端口、一个 Key**对外提供。

  <img alt="许可证" src="https://img.shields.io/badge/license-MIT-263146?style=flat-square">
  <img alt="零运行依赖" src="https://img.shields.io/badge/runtime%20deps-zero-4b6fff?style=flat-square">
  <img alt="无构建步骤" src="https://img.shields.io/badge/build%20step-none-7da1de?style=flat-square">

</div>

---

## 这是什么

一个 DSH（DeepSeek Harness）插件，三个页面：

| 页面 | 作用 |
| --- | --- |
| **渠道接入** | 15 家账号渠道的登录、账号池、模型开关、积分/签到、自动签到、限流异常汇总、账号导入导出 |
| **模型分组** | 从渠道模型池里挑模型组成分组；分组只是数据，**不向 DSH 注册任何 provider** |
| **统一网关** | 一个监听端口 + 一个 Key，每个分组一个 Base URL，对外只经网关提供 |

一句话：**渠道是来料，分组是配方，网关是出餐口**。DSH 内部不直接暴露渠道模型，客户端（含 DSH 自己）统一走网关 Base URL。

## 与原项目的关系

本插件是 **[dsh-our-free-model](https://github.com/bxwl5/dsh-our-free-model)**（原项目地址：https://github.com/Ebony-Vinyl/dsh-our-free-model）的**精简版**，由该项目的 `vendor/channel-pack` 演进而来。

- **渠道层完全复用**：`vendor/channel-pack` 是原项目里的渠道包，本仓库原样拷贝（未改一行源码）。它的上游是 [dsh-codearts-auth](https://gitee.com/iJetLi/deepseek-harness-codearts)，出处与许可证见 [`vendor/channel-pack/NOTICE.md`](vendor/channel-pack/NOTICE.md)。
- **浏览器半的渠道页从原项目原样搬入**：卡片、登录流程（浏览器授权 / 设备码 / 扫码 / 短信内嵌表单）、账号与模型列表、积分签到、异常汇总、账号导入导出，全部沿用原实现（见下文「代码来源」）。

裁掉的只是**免费模型车道**和原项目的其它页面：

| | dsh-our-free-model | **dsh-ofm-lite** |
| --- | :---: | :---: |
| 15 家账号渠道（登录/账号池/积分/签到/异常汇总/导入导出） | ✅ | ✅ 原样复用 |
| 模型分组（数据，不注册 provider） | ✅ | ✅ |
| 统一网关（端口 + Key + 分组 Base URL） | ✅ | ✅ |
| 免密免费车道（匿名 OpenCode / Kilo 免费池） | ✅ | ❌ 不做 |
| 数据看板 / 运行日志 / 路由编排 / 令牌 saver | ✅ | ❌ 不做 |
| 页面数 | 7 | **3** |

> ⚠️ **两个插件不要同时启用**——它们会重复挂载渠道包。装 lite 前请先禁用原项目。

## 渠道一览

15 家账号渠道，全部在「渠道接入」页自助登录（凭据只存本机凭据库）：

| 渠道 | 登录方式 | 对话 |
| --- | --- | :---: |
| CodeArts（华为云） | 浏览器授权 | ✅ |
| WorkBuddy 国内版 / 国际版（腾讯） | 浏览器授权 | ✅ |
| Qoder / Qoder 中国版（阿里系） | 浏览器授权 | ✅ |
| TRAE（字节） | 手机号 | ✅ |
| Cline | 浏览器授权 | ✅ |
| Loomy（讯飞） | 微信扫码 / 短信 | ✅ |
| Raccoon（商汤） | 手机号 | ✅ |
| MiniMax Code | 设备码 + PKCE | ✅ |
| ZCode（智谱） | 浏览器登录 | ✅ |
| Antigravity（Google） | 浏览器授权 | ✅ |
| Command Code | 浏览器授权（自动回调） | ✅ |
| OfficeAce 果办（华为云） | 浏览器授权（轮询授权码） | ✅ |
| AutoClaw（智谱，国内） | 手机号 + 短信验证码 | ✅ |

## 安装

**把仓库地址发给你的 AI（dsh 里的助手），让它帮你装**：

```
https://github.com/es3154/dsh-ofm-lite
```

或直接对 AI 说：

> 帮我安装这个插件：https://github.com/es3154/dsh-ofm-lite

也可以在 dsh 的插件管理里装本地包：

```bash
dsh plugin install link:D:/path/to/dsh-ofm-lite
```

装完打开 dsh 设置页 → **OFM Lite**。

> npm 上的同名包不是本仓库发布的，请勿从 npm 安装。

## 用法

### 1. 渠道接入

打开「渠道接入」页，点渠道卡片上的「添加账号」完成登录。展开卡片可以：

- 管账号：测试、刷新、启停、删除、看余额/积分与到期时间、限流徽标；
- 管模型：单个启停、全开/全关、重新获取远端目录、恢复失效模型；
- 领积分：一键领取（自动签到开着的渠道会每日自动领）；
- 看异常：页面下方「限流异常汇总」列出被限流的账号 × 模型与解禁时间；「签到结果」列出今日领取明细；
- 导账号：`导出账号` / `导入账号` 生成加密的 `.ofmkey` 包（口令只在本机内存里过一遍）。

### 2. 模型分组

在「模型分组」页新建分组，从模型池里挑模型（按模型族分组展示，可整族全选）。模型池 = 当前所有渠道登录后能被调用的模型。

分组 id 不可变，改名不影响已配置的 Base URL。

### 3. 统一网关

在「统一网关」页：

- 开网关、选监听地址（`127.0.0.1` 仅本机 / `0.0.0.0` 局域网）与端口（默认 18600，`0` = 自动）；
- 取网关 Key（显示 / 复制 / 轮换；轮换后旧 Key 立即失效）；
- 复制分组的 Base URL。

### 4. 接客户端

Base URL 形如：

```
http://127.0.0.1:18600/g/<分组 id>/v1
```

鉴权：`Authorization: Bearer <网关 Key>`（也接受 `x-api-key`，供 Anthropic 风格客户端）。

| 方法与路径 | 作用 |
| --- | --- |
| `GET /models` | 只列本分组的模型：id、`context_window`、`max_tokens`、`input` 模态、`reasoning` 档位 |
| `POST /chat/completions` | OpenAI Chat（支持 `stream`） |
| `POST /responses` | OpenAI Responses |
| `POST /messages` | Anthropic Messages |
| `POST /messages/count_tokens` | 粗估输入 token |

模型 id 形如 `merged:glm-5.3`；`merged:` 前缀保证它不会被误当成某家 provider 的模型。

分组之间互不可见：用 A 分组的 Base URL 请求 B 分组的模型返回 404；停用的分组不提供模型。

在 DSH 内部使用同一条链路：把 DSH 的自定义 provider 指向分组 Base URL，模型名填 `merged:<key>`，Key 填网关 Key。

## 派发与换人

一个 `merged:` 模型由多个渠道共同供给（名册来自渠道包）：

1. 后台为每个模型生成 **text / vision** 两套分配 —— vision 只从能看图的成员里排主备；
2. 请求进来按分配顺序试渠道，**首个答案落地即提交**（commit-on-first-answer-delta：避免重复计费与重复执行工具）；
3. 失败按类型分类（限流 / 超额 / 无权限 / 鉴权失效 / 上游故障 / 上下文超窗 / 请求级 4xx…），决定换不换下一个渠道、冷却多久、要不要记失败计数；
4. 同一渠道内的多个账号由渠道包自己的账号池选：上游拒绝时在**本次请求内**顺延到下一个账号。

图片走宿主附件服务：网关只接受 base64 `data:` URL（http(s) 外链一律拒绝——那会构成 SSRF），落盘成内容寻址引用后再送给渠道。

思考档位（`reasoning_effort`）按各渠道自己声明的档位翻译后透传；`/models` 会把该模型可用的档位列出来。

## 数据存放

| 路径 | 内容 |
| --- | --- |
| `~/.dsh/ofm-lite/settings.json` | 分组、网关配置（含网关 Key，0600）、分配参数 |
| `~/.dsh/ofm-lite/catalog.json` | 渠道模型目录缓存（上下文长度、最大输出、模态、档位） |
| `~/.dsh/ofm-lite/lane-streaks.json` | 连续失败计数（按模型 × 渠道） |
| `~/.dsh/channel-pack/` | **渠道包的目录**（账号、模型开关、签到台账）——与原项目共用 |
| DSH 凭据库 | 各渠道的登录凭据（不在本插件目录） |

插件不迁移、不清空渠道包的既有数据；两个插件共用同一份账号与凭据。

## 开发

```bash
node tests/run-all.mjs              # 离线测试（settings / catalog / dispatcher / gateway / host）
node scripts/client-lint.mjs        # 浏览器半静态检查（字典对齐 + 类名齐全）
node scripts/assemble-client.mjs    # 由 scripts/client-lite.js + 原版样式重建 client.js
```

端到端脚本需要本机已启用网关且分组存在：

```bash
$env:OFM_LITE_GATEWAY_KEY = '<网关 Key>'
node tests/gateway-e2e.mjs              # models / 鉴权 / 三协议 / 流式
node tests/gateway-e2e-multiturn.mjs    # 多轮 + 工具历史
node tests/gateway-e2e-fullgroup.mjs    # 36 模型全量 + 视觉轮
node tests/gateway-e2e-regression.mjs   # 5 轮记忆链 / 并行工具 / 跨协议 / 换道
```

### 代码来源

| 目录 | 来源 |
| --- | --- |
| `src/`、`index.js` | 本仓库（宿主半：网关、调度器、运行时、设置） |
| `scripts/client-lite.js` | 本仓库（浏览器半源文件，渠道页从原项目搬入） |
| `client.js` | **生成物** —— 由 `scripts/assemble-client.mjs` 重建，不要直接改 |
| `vendor/channel-pack/` | 原项目 `dsh-our-free-model` 的渠道包，原样拷贝；出处见 `vendor/channel-pack/NOTICE.md` |

改浏览器半只改 `scripts/client-lite.js`，然后跑 `assemble-client.mjs`。

## 许可

MIT，见 [LICENSE](LICENSE)。

`vendor/channel-pack` 遵循其自带的 LICENSE 与 NOTICE.md，其中披露了随包分发的各渠道官方客户端公开常数（AutoClaw / Loomy / Cline / Antigravity 的 client_id 等）——它们来自各渠道官方客户端的公开分发文件，不是本项目或用户的私密凭据。

本项目与任何模型提供方无隶属或背书关系。
