/**
 * OFM Lite — browser half.
 * Contributes one settings section (`settings.section` id `ofm-lite`) with
 * three pages: Groups, Gateway, Channels. The Channels page carries the
 * original Channel Pack UI verbatim (cards, login flows, account/model lists,
 * credits, anomaly + check-in panels, import/export); scripts/assemble-client.mjs
 * injects the shared stylesheet and brand icon from the original bundle.
 */
window.__ModuleLoader__.load({
  id: 'dsh-ofm-lite',
  factory: require => {
    const module = { exports: {} }
    const exports = module.exports
    const React = require('react')
    const { createElement: h, Fragment, useState, useEffect, useMemo, useRef, useCallback } = React

    const NS = 'settings.ofmLite'

    const BRAND_ICON = 'data:image/jpeg;base64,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'
    const inject = ['slots', 'locale']

    // ── copy ──────────────────────────────────────────────────────────────────
    const DICT = {
      zh: {
        'meta.title': "OFM Lite",
        'meta.description': "只保留渠道、分组、统一网关：渠道层复用原有账号渠道，分组按模型聚合，对外只经统一网关提供。",
        nav: "OFM Lite",
        title: "OFM Lite",
        loading: "正在加载…",
        loadFailed: "无法连接插件后端",
        retry: "重试",
        'nav.tab.groups': "模型分组",
        'nav.tab.channels': "渠道接入",
        'nav.tab.gateway': "统一网关",
        'groups.title': "模型分组",
        'groups.sub': "从当前渠道模型池里挑模型组成分组；每个分组对应一个网关 Base URL，列出并只派发本组模型。",
        'groups.list': "分组列表",
        'groups.limit': "最多 {n} 个分组",
        'groups.gcount': "{n}/{max} 个分组",
        'groups.poolCount': "可选模型 {n} 个",
        'groups.variantHint': "「{n}」的变体，与它同名但不是同一个模型",
        'groups.hidden': "默认分组已隐藏",
        'groups.new': "新建分组",
        'groups.empty': "还没有分组。点「新建分组」从模型池里挑选模型。",
        'groups.needName': "请填写分组名称",
        'groups.needModels': "请至少选择一个模型",
        'groups.saved': "分组已保存",
        'groups.savedWithDropped': "分组已保存，但 {n} 个模型当前不可用，已忽略",
        'groups.deleted': "分组已删除",
        'groups.editing': "编辑中",
        'groups.creating': "新建",
        'groups.namePh': "分组名称（最多 40 字）",
        'groups.searchPh': "搜索模型名称或 id",
        'groups.clear': "清空",
        'groups.noMatch': "没有匹配的模型",
        'groups.other': "其他",
        'groups.all': "全选",
        'groups.none': "取消全选",
        'groups.selected': "已选 {n} 个",
        'groups.delete': "删除",
        'groups.cancel': "取消",
        'groups.save': "保存",
        'groups.toggle': "启用/停用分组",
        'groups.offHint': "已停用：网关不提供此分组的模型",
        'groups.off': "已停用",
        'groups.more': "+{n}",
        'gw.title': "统一网关",
        'gw.sub': "一个监听端口、一个网关 Key；每个分组一个 Base URL，列出并只派发本组模型。",
        'gw.overview': "网关总览",
        'gw.running': "运行中",
        'gw.stopped': "未启用",
        'gw.enabled': "启用网关",
        'gw.host': "监听地址",
        'gw.hostLocal': "仅本机（127.0.0.1）",
        'gw.hostLan': "局域网（0.0.0.0）",
        'gw.port': "端口",
        'gw.apply': "应用",
        'gw.error': "网关错误：{message}",
        'gw.keyTitle': "网关 Key",
        'gw.keyHint': "所有分组共用一个 Key；客户端用 Authorization: Bearer <Key> 或 x-api-key。轮换后旧 Key 立即失效。",
        'gw.show': "显示",
        'gw.hide': "隐藏",
        'gw.copy': "复制",
        'gw.copied': "已复制",
        'gw.rotate': "轮换 Key",
        'gw.rotateConfirm': "确认轮换？轮换后所有客户端都要换新 Key。",
        'gw.keyNone': "尚未生成（启用网关或点显示时自动生成）",
        'gw.groupTitle': "分组 Base URL",
        'gw.groupHint': "每个分组一个 Base URL；模型 id 为分组内的 merged:<key>。",
        'gw.groupEmpty': "还没有分组，先到「模型分组」页新建。",
        'gw.modelCount': "{n} 个模型",
        'gw.groupEnabled': "启用",
        'gw.groupDisabled': "已停用",
        'gw.disabledNoModels': "已停用，Base URL 不提供模型",
        'gw.addresses': "可用地址",
        'gw.addressHint': "绑定 0.0.0.0 时显示局域网地址；复制任一地址拼 Base URL。",
        'gw.security': "绑定 0.0.0.0 时同网段设备都能访问该端口；Key 不要外传。",
        'gw.keyLabel': "Key",
        'gw.endpointTitle': "接口",
        'gw.endpointHint': "每个分组的 Base URL 下提供：GET /models、POST /chat/completions、POST /responses、POST /messages、POST /messages/count_tokens。",
        'reload.now': "热重载插件",
        'reload.auto': "文件变化自动热重载",
        reloading: "重载中…",
        'reload.failed': "热重载失败：{reason}",
        'settings.failed': "保存失败",
        'chan.title': "渠道接入",
        'chan.sub': "登录凭据只存本机凭据库",
        'chan.pack.failed': "渠道包加载失败：{reason}",
        'chan.pack.hint': "渠道包由本插件内置（vendor/channel-pack）。",
        'chan.state.on': "已接入",
        'chan.state.off': "未接入",
        'chan.state.closed': "已关闭",
        'chan.meta.accounts': "账号",
        'chan.meta.models': "模型",
        'chan.act.add': "添加账号",
        'chan.zcode.provider': "登录渠道",
        'chan.zcode.bigmodel': "bigmodel.cn",
        'chan.zcode.zai': "z.ai 国际版",
        'chan.act.refresh': "续期",
        'chan.act.test': "测试",
        'chan.act.delete': "移除",
        'chan.act.claim': "签到",
        'chan.fold.accounts': "账号",
        'chan.fold.models': "模型",
        'chan.noAccount': "还没有账号——点「添加账号」开始登录。",
        'chan.enabled': "已启用",
        'chan.act.enable': "启用",
        'chan.act.disable': "停用",
        'chan.expires.never': "长效",
        'chan.expires.expired': "已到期，请续期",
        'chan.disabled': "已停用",
        'chan.acct.ratelimited': "限流至 {time}",
        'chan.login.title': "登录 {name}",
        'chan.login.step1': "在浏览器中完成登录（若没有自动打开，点下面的按钮）。",
        'chan.login.step2': "登录成功后本页会自动完成，无需复制任何东西。",
        'chan.login.open': "打开登录页",
        'chan.login.embedded.qrLoading': "正在获取二维码…",
        'chan.login.embedded.qrHint': "请使用微信扫一扫，扫描二维码登录 Loomy",
        'chan.login.embedded.qrScanDone': "已扫码，请在手机上确认；如需绑定手机号请在下方填写",
        'chan.login.embedded.phoneBind': "该微信号未绑定手机号，请绑定后继续（或跳过用积分直接登录）",
        'chan.login.embedded.smsSent': "验证码已发送",
        'chan.login.embedded.smsSend': "发送验证码",
        'chan.login.embedded.smsSkip': "跳过绑定，直接登录",
        'chan.login.embedded.phone': "手机号",
        'chan.login.embedded.phonePlaceholder': "11 位手机号",
        'chan.login.embedded.send': "发送验证码",
        'chan.login.embedded.sent': "已发送（{s} s 后可重发）",
        'chan.login.embedded.code': "验证码",
        'chan.login.embedded.codePlaceholder': "短信验证码",
        'chan.login.embedded.submit': "登录",
        'chan.login.cancel': "取消",
        'chan.login.waiting': "已打开登录页，等待授权…（最长等待 10 分钟）",
        'chan.login.expired': "等待超时，请重新发起登录。",
        'chan.login.done': "账号已添加：{login}",
        'chan.login.failed': "登录未完成：{reason}",
        'chan.test.ok': "连接正常（{ms} ms）",
        'chan.test.failed': "测试失败：{reason}",
        'chan.claim.result': "已领取 {count} 个账号，共 {credit} 积分。",
        'chan.transfer.export': "导出账号",
        'chan.transfer.import': "导入账号",
        'chan.transfer.export.title': "导出渠道账号",
        'chan.transfer.import.title': "导入渠道账号",
        'chan.transfer.pass': "口令",
        'chan.transfer.pass.again': "再输一遍",
        'chan.transfer.pass.hint': "口令只用来加密这个文件，插件不保存它。忘了就无法解开这个文件。",
        'chan.transfer.export.warn': "这个文件里是全部渠道账号的登录凭据，等同于钥匙串 —— 不要发给别人，也不要放在网盘。",
        'chan.transfer.import.file': "选择配置文件（.ofmkey）",
        'chan.transfer.import.preview': "将要写入：新增 {added} 个账号、更新 {updated} 个；凭据 {creds} 条；涉及 {providers}。",
        'chan.transfer.import.missing': "其中 {count} 个账号在文件里没有凭据，导入后需要重新登录。",
        'chan.transfer.import.nocreds': "当前环境没有凭据服务，本次导入不会带凭据。",
        'chan.transfer.confirm': "确认导入",
        'chan.transfer.cancel': "取消",
        'chan.transfer.busy': "处理中…",
        'chan.transfer.done.export': "已导出 {accounts} 个账号、{creds} 条凭据。",
        'chan.transfer.done.import': "导入完成：新增 {added} 个、更新 {updated} 个。",
        'chan.claim.none': "今天没有可领取的积分。",
        'chan.model.free': "免费额度",
        'chan.model.dead': "已下架",
        'chan.model.hidden': "已隐藏",
        'chan.model.restore': "恢复显示",
        'chan.model.off': "关闭",
        'chan.model.on': "开启",
        'chan.model.enableAll': "全部开启",
        'chan.model.disableAll': "全部关闭",
        'chan.model.refetch': "刷新模型",
        'chan.model.refetching': "刷新中…",
        'chan.model.refetchHint': "从渠道远端重新拉取模型列表、倍率与思考档位",
        'chan.model.refetchDone': "模型列表已更新",
        'chan.model.refetchNoChange': "远端暂无新数据，已保留原列表",
        'chan.model.enabledCount': "已开启 {enabled}/{total}",
        'chan.model.quotaHint': "该模型的剩余额度",
        'chan.model.quotaExhaustedHint': "该模型的免费额度已用尽",
        'chan.model.quotaRemaining': "剩 {n}",
        'chan.model.quotaRemainingPercent': "剩 {n}%",
        'chan.model.quotaExhausted': "额度用尽",
        'chan.anomaly.title': "异常汇总",
        'chan.anomaly.rateLimit': "限流",
        'chan.anomaly.riskBlocked': "风控",
        'chan.anomaly.verifyBlocked': "验证受阻",
        'chan.anomaly.verifyHint': "领取需要安全验证，但本机产不出验证参数（通常是没有安装 Chrome/Chromium）。这不是账号被风控，装好浏览器后可再试。",
        'chan.anomaly.allModels': "全部模型",
        'chan.anomaly.col.channel': "渠道",
        'chan.anomaly.col.account': "账号",
        'chan.anomaly.col.kind': "异常类型",
        'chan.anomaly.col.model': "异常模型",
        'chan.anomaly.col.until': "解封时间",
        'chan.anomaly.col.remaining': "剩余时间",
        'chan.anomaly.day': "天",
        'chan.anomaly.hour': "小时",
        'chan.anomaly.minute': "分",
        'chan.anomaly.underMinute': "不到 1 分钟",
        'chan.anomaly.expired': "已解封",
        'chan.model.allScope': "仅操作当前渠道的全部模型",
        'chan.error': "操作失败：{reason}",
        'chan.confirm.delete': "移除账号 {name}？该账号的凭据会一并删除。",
        'chan.rpc.unavailable': "宿主未提供 connection 服务，渠道操作暂不可用。",
        'chan.credits.left': "剩余积分",
        'chan.credits.tokens': "剩余 Token",
        'chan.credits.dollars': "剩余余额（USD）",
        'chan.credits.quota': "剩余配额",
        'chan.credits.loaded': "已查询 {count} 个账号",
        'chan.credits.refresh': "刷新余额",
        'chan.credits.loading': "余额查询中…",
        'chan.credits.failed': "余额查询失败：{reason}",
        'chan.credits.partial': "{count} 个账号未能查询余额，请展开账号查看原因并重试。",
        'chan.credits.unavailable': "未返回余额数据",
        'chan.claim.failed': "领取失败：{reason}",
        'chan.auto.title': "每日自动签到",
        'chan.auto.running': "签到进行中…",
        'chan.auto.ran': "今日已自动签到",
        'chan.auto.off': "今日尚未签到",
        'chan.auto.last': "上次结果：{result}",
        'chan.auto.summary': "今日 {channels} 个渠道 {accounts} 个账号领取 {amounts}",
        'chan.unit.credit': "分",
        'chan.auto.summaryNone': "今日 {channels} 个渠道签到，未领到积分",
        'chan.checkin.title': "签到结果",
        'chan.checkin.col.channel': "渠道",
        'chan.checkin.col.account': "账号",
        'chan.checkin.col.amount': "领取",
        'chan.checkin.col.detail': "说明",
        'chan.checkin.claimed': "领取成功",
        'chan.checkin.already': "今日已领",
        'chan.checkin.failed': "领取异常",
        'chan.checkin.skipped': "无可领",
      },
      en: {
        'meta.title': "OFM Lite",
        'meta.description': "Channels, groups, one unified gateway. The channel layer reuses the account channels; groups are model aggregates; everything is served through one gateway.",
        nav: "OFM Lite",
        title: "OFM Lite",
        loading: "Loading…",
        loadFailed: "Cannot reach the plugin backend",
        retry: "Retry",
        'nav.tab.groups': "Groups",
        'nav.tab.channels': "Channels",
        'nav.tab.gateway': "Gateway",
        'groups.title': "Model groups",
        'groups.sub': "Pick models from the channel catalog to build a group; each group gets its own gateway Base URL and serves only its own models.",
        'groups.list': "Groups",
        'groups.limit': "Up to {n} groups",
        'groups.gcount': "{n}/{max} groups",
        'groups.poolCount': "{n} models available",
        'groups.variantHint': "Variant of \"{n}\" — same name, different model",
        'groups.hidden': "Default group hidden",
        'groups.new': "New group",
        'groups.empty': "No groups yet. Click \"New group\" and pick models from the pool.",
        'groups.needName': "Enter a group name",
        'groups.needModels': "Pick at least one model",
        'groups.saved': "Group saved",
        'groups.savedWithDropped': "Group saved; {n} model(s) are not currently available and were ignored",
        'groups.deleted': "Group deleted",
        'groups.editing': "Editing",
        'groups.creating': "New",
        'groups.namePh': "Group name (up to 40 chars)",
        'groups.searchPh': "Search model name or id",
        'groups.clear': "Clear",
        'groups.noMatch': "No matching models",
        'groups.other': "Other",
        'groups.all': "Select all",
        'groups.none': "Clear all",
        'groups.selected': "{n} selected",
        'groups.delete': "Delete",
        'groups.cancel': "Cancel",
        'groups.save': "Save",
        'groups.toggle': "Enable/disable group",
        'groups.offHint': "Disabled: the gateway does not serve this group",
        'groups.off': "Disabled",
        'groups.more': "+{n}",
        'gw.title': "Unified gateway",
        'gw.sub': "One port, one key; one Base URL per group listing and serving only that group.",
        'gw.overview': "Overview",
        'gw.running': "Running",
        'gw.stopped': "Off",
        'gw.enabled': "Enable gateway",
        'gw.host': "Bind address",
        'gw.hostLocal': "Localhost only (127.0.0.1)",
        'gw.hostLan': "LAN (0.0.0.0)",
        'gw.port': "Port",
        'gw.apply': "Apply",
        'gw.error': "Gateway error: {message}",
        'gw.keyTitle': "Gateway key",
        'gw.keyHint': "One key for all groups; clients send Authorization: Bearer <key> or x-api-key. Rotating invalidates the old key immediately.",
        'gw.show': "Show",
        'gw.hide': "Hide",
        'gw.copy': "Copy",
        'gw.copied': "Copied",
        'gw.rotate': "Rotate key",
        'gw.rotateConfirm': "Rotate the key? Every client will need the new one.",
        'gw.keyNone': "Not generated yet (created when the gateway is enabled or shown)",
        'gw.groupTitle': "Group Base URLs",
        'gw.groupHint': "One Base URL per group; model ids are the merged:<key> ids inside the group.",
        'gw.groupEmpty': "No groups yet — create one on the Groups page.",
        'gw.modelCount': "{n} models",
        'gw.groupEnabled': "Enabled",
        'gw.groupDisabled': "Disabled",
        'gw.disabledNoModels': "Disabled; the Base URL serves no models",
        'gw.addresses': "Addresses",
        'gw.addressHint': "When bound to 0.0.0.0, LAN addresses are shown; copy one to build Base URLs.",
        'gw.security': "Binding 0.0.0.0 lets every device on the network reach this port; keep the key private.",
        'gw.keyLabel': "Key",
        'gw.endpointTitle': "Endpoints",
        'gw.endpointHint': "Under each group Base URL: GET /models, POST /chat/completions, POST /responses, POST /messages, POST /messages/count_tokens.",
        'reload.now': "Hot-reload plugin",
        'reload.auto': "Hot-reload on file change",
        reloading: "Reloading…",
        'reload.failed': "Hot reload failed: {reason}",
        'settings.failed': "Save failed",
        'chan.title': "Channel access",
        'chan.sub': "Credentials stay in this machine's credential store",
        'chan.pack.failed': "Channel pack failed to load: {reason}",
        'chan.pack.hint': "The pack ships inside this plugin (vendor/channel-pack).",
        'chan.state.on': "Connected",
        'chan.state.off': "Not connected",
        'chan.state.closed': "Turned off",
        'chan.meta.accounts': "Accounts",
        'chan.meta.models': "Models",
        'chan.act.add': "Add account",
        'chan.zcode.provider': "Sign-in route",
        'chan.zcode.bigmodel': "bigmodel.cn",
        'chan.zcode.zai': "z.ai international",
        'chan.act.refresh': "Refresh",
        'chan.act.test': "Test",
        'chan.act.delete': "Remove",
        'chan.act.claim': "Check in",
        'chan.fold.accounts': "Accounts",
        'chan.fold.models': "Models",
        'chan.noAccount': "No account yet — press “Add account” to sign in.",
        'chan.enabled': "Enabled",
        'chan.act.enable': "Enable",
        'chan.act.disable': "Disable",
        'chan.expires.never': "Long-lived",
        'chan.expires.expired': "Expired — refresh needed",
        'chan.disabled': "Disabled",
        'chan.acct.ratelimited': "Rate-limited until {time}",
        'chan.login.title': "Sign in to {name}",
        'chan.login.step1': "Finish the sign-in in your browser (if it did not open, use the button below).",
        'chan.login.step2': "This page completes by itself once the browser flow does — nothing to copy.",
        'chan.login.open': "Open sign-in page",
        'chan.login.embedded.qrLoading': "Loading QR code…",
        'chan.login.embedded.qrHint': "Scan the QR code with WeChat to sign in to Loomy",
        'chan.login.embedded.qrScanDone': "Scanned — confirm on your phone; fill the form below if binding a phone is required",
        'chan.login.embedded.phoneBind': "This WeChat account has no phone bound — bind one to continue (or skip and sign in directly)",
        'chan.login.embedded.smsSent': "Code sent",
        'chan.login.embedded.smsSend': "Send code",
        'chan.login.embedded.smsSkip': "Skip binding, sign in directly",
        'chan.login.embedded.phone': "Phone",
        'chan.login.embedded.phonePlaceholder': "11-digit phone number",
        'chan.login.embedded.send': "Send code",
        'chan.login.embedded.sent': "Sent ({s} s to resend)",
        'chan.login.embedded.code': "Code",
        'chan.login.embedded.codePlaceholder': "SMS code",
        'chan.login.embedded.submit': "Sign in",
        'chan.login.cancel': "Cancel",
        'chan.login.waiting': "Sign-in page opened; waiting for authorization… (up to 10 minutes)",
        'chan.login.expired': "Timed out — please start the sign-in again.",
        'chan.login.done': "Account added: {login}",
        'chan.login.failed': "Sign-in did not complete: {reason}",
        'chan.test.ok': "Connection healthy ({ms} ms)",
        'chan.test.failed': "Test failed: {reason}",
        'chan.claim.result': "Claimed for {count} account(s), {credit} credits in total.",
        'chan.transfer.export': "Export accounts",
        'chan.transfer.import': "Import accounts",
        'chan.transfer.export.title': "Export channel accounts",
        'chan.transfer.import.title': "Import channel accounts",
        'chan.transfer.pass': "Passphrase",
        'chan.transfer.pass.again': "Repeat passphrase",
        'chan.transfer.pass.hint': "The passphrase only encrypts this file — the plugin never stores it. Lose it and the file cannot be opened.",
        'chan.transfer.export.warn': "This file holds the sign-in credentials of every channel account. Treat it like a key ring: do not share it, do not leave it in cloud storage.",
        'chan.transfer.import.file': "Choose a config file (.ofmkey)",
        'chan.transfer.import.preview': "Will write: {added} new account(s), {updated} updated; {creds} credential(s); providers: {providers}.",
        'chan.transfer.import.missing': "{count} account(s) carry no credential in this file and will need a fresh sign-in.",
        'chan.transfer.import.nocreds': "This host has no credential service, so no credentials will be imported.",
        'chan.transfer.confirm': "Import",
        'chan.transfer.cancel': "Cancel",
        'chan.transfer.busy': "Working…",
        'chan.transfer.done.export': "Exported {accounts} account(s) and {creds} credential(s).",
        'chan.transfer.done.import': "Import finished: {added} new, {updated} updated.",
        'chan.claim.none': "Nothing to claim today.",
        'chan.model.free': "Free quota",
        'chan.model.dead': "Retired",
        'chan.model.hidden': "Hidden",
        'chan.model.restore': "Restore visibility",
        'chan.model.off': "Hide",
        'chan.model.on': "Show",
        'chan.model.enableAll': "Show all",
        'chan.model.disableAll': "Hide all",
        'chan.model.refetch': "Refresh models",
        'chan.model.refetching': "Refreshing…",
        'chan.model.refetchHint': "Pull the model list, rates and reasoning levels from the channel again",
        'chan.model.refetchDone': "Model list updated",
        'chan.model.refetchNoChange': "Upstream returned no new data; kept the current list",
        'chan.model.enabledCount': "Shown {enabled}/{total}",
        'chan.model.quotaHint': "Remaining quota for this model",
        'chan.model.quotaExhaustedHint': "Free quota for this model is used up",
        'chan.model.quotaRemaining': "{n} left",
        'chan.model.quotaRemainingPercent': "{n}% left",
        'chan.model.quotaExhausted': "Quota used up",
        'chan.anomaly.title': "Limits",
        'chan.anomaly.rateLimit': "Rate limited",
        'chan.anomaly.riskBlocked': "Risk blocked",
        'chan.anomaly.verifyBlocked': "Verification blocked",
        'chan.anomaly.verifyHint': "Claiming needs a security check, but this machine cannot produce a verification param (usually no Chrome/Chromium installed). The account is not penalised — install a browser and retry.",
        'chan.anomaly.allModels': "All models",
        'chan.anomaly.col.channel': "Channel",
        'chan.anomaly.col.account': "Account",
        'chan.anomaly.col.kind': "Type",
        'chan.anomaly.col.model': "Model",
        'chan.anomaly.col.until': "Until",
        'chan.anomaly.col.remaining': "Remaining",
        'chan.anomaly.day': "d",
        'chan.anomaly.hour': "h",
        'chan.anomaly.minute': "m",
        'chan.anomaly.underMinute': "<1 min",
        'chan.anomaly.expired': "Cleared",
        'chan.model.allScope': "Apply to all models in this channel only",
        'chan.error': "Action failed: {reason}",
        'chan.confirm.delete': "Remove account {name}? Its credential is deleted with it.",
        'chan.rpc.unavailable': "This host exposes no connection service, so channel actions are unavailable.",
        'chan.credits.left': "Credits left",
        'chan.credits.tokens': "Tokens left",
        'chan.credits.dollars': "Balance left (USD)",
        'chan.credits.quota': "Quota left",
        'chan.credits.loaded': "{count} accounts queried",
        'chan.credits.refresh': "Refresh balance",
        'chan.credits.loading': "Querying balance…",
        'chan.credits.failed': "Balance query failed: {reason}",
        'chan.credits.partial': "Could not query {count} accounts. Expand accounts to see the reasons and retry.",
        'chan.credits.unavailable': "No balance data returned",
        'chan.claim.failed': "Claim failed: {reason}",
        'chan.auto.title': "Daily auto check-in",
        'chan.auto.running': "Check-in running…",
        'chan.auto.ran': "Checked in today",
        'chan.auto.off': "Not checked in today",
        'chan.auto.last': "Last result: {result}",
        'chan.auto.summary': "Today: {channels} channels, {accounts} accounts claimed {amounts}",
        'chan.unit.credit': "pts",
        'chan.auto.summaryNone': "Today: {channels} channels checked in, nothing claimed",
        'chan.checkin.title': "Check-in results",
        'chan.checkin.col.channel': "Channel",
        'chan.checkin.col.account': "Account",
        'chan.checkin.col.amount': "Claimed",
        'chan.checkin.col.detail': "Detail",
        'chan.checkin.claimed': "Claimed",
        'chan.checkin.already': "Already claimed",
        'chan.checkin.failed': "Failed",
        'chan.checkin.skipped': "Nothing to claim",
      },
    }    // ── helpers ───────────────────────────────────────────────────────────────
    const API = (() => {
      try { return new URL('api/ofm-lite', document.baseURI).pathname } catch { return '/api/ofm-lite' }
    })()
    const RPC_TIMEOUT = { quick: 8_000, probe: 30_000, write: 60_000, heavy: 90_000, bench: 180_000, long: 600_000 }
    async function api(path, options) {
      const { timeout = 8000, ...fetchOptions } = options ?? {}
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), timeout)
      try {
        const response = await fetch(`${API}${path}`, { ...fetchOptions, redirect: 'error', signal: ctrl.signal })
        const text = await response.text()
        let payload
        try { payload = text === '' ? {} : JSON.parse(text) } catch { payload = { error: text.slice(0, 200) } }
        if (!response.ok) throw new Error(payload?.error ?? `HTTP ${response.status}`)
        return payload
      } finally { clearTimeout(timer) }
    }
    const post = (path, body, timeout) => api(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      ...body === undefined ? {} : { body: JSON.stringify(body) },
      ...timeout === undefined ? {} : { timeout },
    })
    function usePanel(loader, deps) {
      const [state, setState] = useState({ status: 'loading', data: undefined, error: '' })
      const run = useCallback(() => {
        let alive = true
        setState(current => ({ status: current.data === undefined ? 'loading' : 'ready', data: current.data, error: '' }))
        loader().then(data => { if (alive) setState({ status: 'ready', data, error: '' }) })
          .catch(error => {
            if (!alive) return
            setState(current => current.data === undefined
              ? { status: 'error', data: undefined, error: String(error?.message ?? error) }
              : { status: 'ready', data: current.data, error: String(error?.message ?? error) })
          })
        return () => { alive = false }
      }, deps)
      useEffect(() => run(), [run])
      return { ...state, reload: run }
    }
    function useAsync(loader, deps) { const panel = usePanel(loader, deps); return { status: panel.status, data: panel.data, error: panel.error, reload: panel.reload } }
    function copy(text, done) {
      const finish = ok => done(ok)
      if (navigator?.clipboard?.writeText !== undefined) {
        navigator.clipboard.writeText(text).then(() => finish(true), () => finish(legacy(text)))
        return
      }
      finish(legacy(text))
    }
    function legacy(text) {
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(area)
        return ok
      } catch { return false }
    }

    function kilo(value) {
      const n = Math.round(Number(value) || 0)
      if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`
      if (n >= 1000) return `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}K`
      return String(n)
    }
    function toastHost() {
      let host = document.querySelector('.ofm_toasts')
      if (host === null) {
        host = document.createElement('div')
        host.className = 'ofm_toasts'
        document.body.appendChild(host)
      }
      return host
    }
    function showToast({ title, body, tone, actions = [], holdMs = 10000 }) {
      try {
        const host = toastHost()
        const card = document.createElement('div')
        card.className = 'ofm_toast' + (tone === undefined ? '' : ` ${tone}`)
        const head = document.createElement('div')
        head.textContent = String(title ?? '')
        card.appendChild(head)
        if (body !== undefined && body !== '') {
          const area = document.createElement('div')
          area.className = 'ofm_toastbody'
          area.textContent = String(body)
          card.appendChild(area)
        }
        if (actions.length > 0) {
          const row = document.createElement('div')
          row.className = 'ofm_toastactions'
          for (const action of actions) {
            const btn = document.createElement('button')
            btn.type = 'button'
            btn.className = 'ofm_btn'
            btn.textContent = action.label
            btn.addEventListener('click', () => { card.remove(); action.onClick?.() })
            row.appendChild(btn)
          }
          card.appendChild(row)
        }
        host.appendChild(card)
        while (host.children.length > 4) host.firstElementChild?.remove()
        if (holdMs > 0) { const timer = setTimeout(() => card.remove(), holdMs); timer.unref?.() }
        return card
      } catch { /* a toast must never break its caller */ }
      return undefined
    }
    const Switch = props => h('button', {
      type: 'button', className: 'ofm_switch', role: 'switch',
      'aria-checked': props.checked ? 'true' : 'false', disabled: props.disabled === true,
      onClick: props.onChange,
    }, h('i'), props.label === undefined ? null : h('span', null, props.label))
    const Pill = props => h('span', { className: `ofm_pill${props.strong ? ' strong' : ''}` },
      props.tone === undefined ? null : h('span', { className: `ofm_dot ${props.tone}` }), props.children)
    const Button = props => h('button', {
      type: 'button',
      className: 'ofm_btn' + (props.kind === undefined ? '' : ' ' + props.kind),
      disabled: props.disabled, onClick: props.onClick, title: props.title,
    }, props.children)
    function Section(props) {
      const [open, setOpen] = useState(props.collapsible !== true)
      const head = props.collapsible === true
        ? h('button', { type: 'button', className: 'ofm_secheadtoggle', 'aria-expanded': open ? 'true' : 'false', onClick: () => setOpen(c => !c) },
          h('span', { className: 'ofm_seccaret', 'aria-hidden': 'true' }, open ? '▾' : '▸'),
          h('span', { className: 'ofm_sec_title' }, props.title),
          props.hint === undefined ? null : h('span', { className: 'ofm_sec_hint' }, props.hint))
        : h('div', { className: 'ofm_sechead' },
          h('span', { className: 'ofm_sec_title' }, props.title),
          props.hint === undefined ? null : h('span', { className: 'ofm_sec_hint' }, props.hint))
      return h('section', { className: 'ofm_sec' }, head, open ? props.children : null)
    }
    function Panel(props) {
      return h('div', { className: `ofm_panel${props.className === undefined ? '' : ` ${props.className}`}` },
        props.title === undefined ? null : h('div', { className: 'ofm_paneltitle' }, props.title, props.hint === undefined ? null : h('span', { className: 'ofm_sec_hint' }, props.hint)),
        props.children)
    }
    function PageHero(props) {
      const { title, sub, children } = props
      return h('header', { className: 'ofm_hero ofm_glass' },
        h('div', { className: 'ofm_pagehead' },
          h('div', { className: 'ofm_pagetitle' }, h('h2', null, title), h('p', { className: 'ofm_pagesub' }, sub)),
          children))
    }
    function CopyButton(props) {
      const { t, text } = props
      const [done, setDone] = useState(false)
      useEffect(() => {
        if (!done) return
        const timer = setTimeout(() => setDone(false), 1400)
        return () => clearTimeout(timer)
      }, [done])
      return h(Button, { kind: 'ghost', onClick: () => copy(text, ok => { if (ok) setDone(true) }) }, done ? t('gw.copied') : t('gw.copy'))
    }

    const CHANNEL_ICONS = {
      'antigravity': 'data:image/png;base64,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',
      'codearts': 'data:image/png;base64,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',
      'buddy': 'data:image/png;base64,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',
      'workbuddy': 'data:image/png;base64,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',
      'qodercn': 'data:image/png;base64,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',
      'qoder': 'data:image/png;base64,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',
      'cline': 'data:image/png;base64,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',
      'raccoon': 'data:image/png;base64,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',
      'zcode': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAgklEQVR42u3XsRGAIAyF4UxgYe0g7j+FpZtgRwN36stLAhruqP+v4ICIdNaybsViy92yCj+CeMW7CO94gwgFRMUrIgFTAPbzgPe/Aa5nAInTAGicAtDE1QBtXAVgxGEAeuIpAFYYArDj81xEoQDLd+A1ID8k3wTkXDDEaDbEcBo1nl/XXoK4yMqvMgAAAABJRU5ErkJggg==',
    }

    /** The plugin's own brand mark (user-supplied artwork, 128px JPEG). */

    /**
     * The thirteen account channels enabled by OFM. Identity is static (it is
     * the product, not a reading), so the grid renders instantly and only the
     * *state* comes from the pack over RPC. `accent` drives each card's stripe
     * and logo tile; `login` picks the flow the card offers.
     */
    const CHANNEL_PROVIDERS = [
      { id: 'codearts', name: 'CodeArts', org: '华为云', accent: '#C7000B', note: 'DeepSeek · GLM · openPangu，每日免费额度', login: 'browser' },
      { id: 'buddy', name: 'WorkBuddy 国内版', org: '腾讯 · copilot.tencent.com', accent: '#0A7AFF', note: 'CodeBuddy 同一端点：DeepSeek · Kimi · GLM 免费线，每日积分', login: 'browser' },
      { id: 'workbuddy', name: 'WorkBuddy 国际版', org: '腾讯 · workbuddy.ai', accent: '#0B63CE', note: '国际版端点：独立账号与积分体系', login: 'browser' },
      { id: 'qoder', name: 'Qoder', org: '阿里系', accent: '#615CED', note: '每日 100 Credits，加密推理端点', login: 'browser' },
      { id: 'qodercn', name: 'Qoder 中国版', org: '阿里系', accent: '#7A6CF0', note: '中国版端点与模型池', login: 'browser' },
      { id: 'trae', name: 'TRAE', org: '字节', accent: '#00BFA6', note: '手机号登录', login: 'browser' },
      { id: 'cline', name: 'Cline', org: 'Cline', accent: '#5B5BD6', note: 'Cline 账号免费额度', login: 'browser' },
      { id: 'loomy', name: 'Loomy', org: '讯飞', accent: '#2F6BFF', note: '微信扫码，或短信验证码备用（余额查询）', login: 'browser+sms' },
      { id: 'raccoon', name: 'Raccoon', org: '商汤', accent: '#00A6A6', note: '手机号登录', login: 'browser' },
      { id: 'minimax', name: 'MiniMax Code', org: 'MiniMax', accent: '#E4007F', note: '设备码 + PKCE，每日签到', login: 'browser' },
      { id: 'zcode', name: 'ZCode', org: '智谱', accent: '#3B6EF6', note: '浏览器登录（需本机可开浏览器）', login: 'browser' },
      // 2026-11-01：接入远端模型目录（fetchAvailableModels，Antigravity 规格），
      // 卡片恢复「刷新模型」按钮；首拉失败时适配器回落静态兜底表。
      { id: 'antigravity', name: 'Antigravity', org: 'Google', accent: '#4285F4', note: 'Google Antigravity 免费线', login: 'browser' },
      { id: 'commandcode', name: 'Command Code', org: 'Command Code', accent: '#111827', note: '浏览器授权，自动回调', login: 'browser' },
      { id: 'officeace', name: 'OfficeAce 果办', org: '华为云', accent: '#C7000B', note: '浏览器授权，自动回调', login: 'browser' },
      { id: 'autoclaw', name: 'AutoClaw', org: '智谱', accent: '#3D5AFE', note: '手机号 + 短信验证码登录，国内站', login: 'browser' },
    ]

    /** 与现有 RPC 的能力对应：余额、每日领取及独立签到状态分别判断。 */
    const CHANNEL_CREDITS = {
      codearts: { claim: true },
      buddy: { claim: true, status: true },
      workbuddy: {},
      qoder: { claim: true },
      qodercn: { claim: true },
      trae: { claim: true },
      cline: { unit: 'dollars' },
      // loomy 签到已移除（2026-11-06）：只剩余额查询（credits.balances）。
      loomy: {},
      raccoon: {},
      minimax: { claim: true, status: true },
      zcode: { claim: true, unit: 'tokens' },
      antigravity: { unit: 'quota', quota: true },
      // 2026-10-24 补齐：这三家有真实的额度/签到接口，只是此前没接进面板。
      commandcode: {},
      // OfficeAce 是**积分制**（上游 `GET /v1/subscription` 的 skus[].quotas
      // 含 officeace_points，另有 bonus_skus：新用户 4000 + 每日签到 100）。
      // 2026-10-25：领取端点已接入（`POST /v1/subscription/bonus/claim`，
      // 上游一次调用把当天所有可领奖励一起发下来，幂等由上游保证）。
      officeace: { claim: true },
      // AutoClaw 是**积分制**：`GET {userapi}/agent-assetmgr/api/v2/wallets`
      // （v1 降级）；签到是「完成客户端任务」通用入口的一个 task_id
      // （`autoclaw-task-complete` + `task_id=daily_signin`），
      // 成功判据是 body 里的 reward_points/success，不能只看 HTTP 200。
      autoclaw: { claim: true },
    }

    /**
     * The host RPC the pack registered at `/api/channel-pack`.
     *
     * The pack's own browser half used the shell's connection service; this page
     * does the same instead of proxying through our JSON API, so channel traffic
     * keeps the connection's admission and the credential store stays the only
     * place a token exists. `connection` is read opportunistically: a shell that
     * explaining itself instead of breaking.
     */
    function sameChannelTransport(left, right) {
      return left === right || (left !== null && right !== null
        && typeof left === 'object' && typeof right === 'object'
        && left.connection === right.connection && left.call === right.call)
    }

    function channelTransport(rpc) {
      return typeof rpc?.transport === 'function' ? rpc.transport() : rpc
    }

    function useChannelRpc(ctx) {
      const ctxRef = useRef(ctx)
      ctxRef.current = ctx
      const readTransport = useCallback(() => {
        const current = ctxRef.current
        let connection
        try { connection = current?.connection } catch { /* service not provided yet */ }
        if (connection === undefined || connection === null) {
          try { connection = current?.get?.('connection') } catch { /* service not provided yet */ }
        }
        try {
          const call = connection?.rpc?.call
          return typeof call === 'function' ? { connection, call } : null
        } catch { return null }
      }, [])
      const [transport, setTransport] = useState(readTransport)
      useEffect(() => {
        let alive = true
        const check = () => {
          if (!alive) return
          const next = readTransport()
          setTransport(previous => sameChannelTransport(previous, next) ? previous : next)
        }
        check()
        const timer = setInterval(check, 500)
        return () => { alive = false; clearInterval(timer) }
      }, [readTransport])
      // Context wrappers do not invalidate readers; actual transport replacement does.
      const rpc = useCallback(async (method, payload, timeoutMs = 60_000) => {
        const latest = readTransport()
        if (latest === null) throw new Error('no-connection')
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), timeoutMs)
        try {
          const result = await latest.call.call(latest.connection.rpc, '/api', 'channel-pack', { method, payload }, controller.signal)
          if (result?.ok === true) return result.value
          if (result?.ok === false) throw new Error(result.error?.message ?? result.error?.code ?? 'rpc-failed')
          return result
        } finally { clearTimeout(timer) }
      }, [readTransport, transport])
      rpc.transport = readTransport
      return { available: transport !== null, rpc }
    }

    const ZCODE_PROVIDER_KEY = 'ofm:zcode:login-provider'
    function closeLoginPopup(popup) {
      try { if (popup && !popup.closed) popup.close() } catch { /* best effort */ }
    }

    /** 未来的毫秒时刻 → 「剩余 x 天/x 小时/x 分钟」人读文本。 */
    function remainingText(ts, locale) {
      const zh = String(locale ?? '').toLowerCase().startsWith('zh')
      const seconds = Math.max(1, Math.round((ts - Date.now()) / 1000))
      if (seconds < 60) return zh ? `${seconds} 秒后到期` : `expires in ${seconds}s`
      const minutes = Math.round(seconds / 60)
      if (minutes < 60) return zh ? `${minutes} 分钟后到期` : `expires in ${minutes}m`
      const hours = Math.round(minutes / 60)
      if (hours < 48) return zh ? `${hours} 小时后到期` : `expires in ${hours}h`
      return zh ? `${Math.round(hours / 24)} 天后到期` : `expires in ${Math.round(hours / 24)}d`
    }

    /** Human text for a millisecond timestamp, or the long-lived marker. */
    function expiryText(entry, t) {
      if (!Number.isFinite(entry?.expiresAt) || entry.expiresAt <= 0) return t('chan.expires.never')
      // expiresAt 是**未来**的到期时刻（凭据 expire_time），不能用 ago()：
      // ago 算 Date.now()-ts 且 Math.max(1,…)，未来时刻差为负 → 恒显示
      // 「1 秒前」（2026-11-01 审计实测）。已过期/临近的按剩余时长展示。
      if (entry.expiresAt <= Date.now()) return t('chan.expires.expired')
      return remainingText(entry.expiresAt, t.locale)
    }

    /**
     * 把 token 数格式化成人读缩写（`3000000` → `3.0M`）。
     *
     * ⚠️ 放在**前端**而不是后端：精度与缩写属于展示决定，
     * 不同屏宽/语言可能想要不同形态。后端只传原始 `amount` + `unit`。
     *
     * ⚠️ 提到 `ChannelCard` **外面**：签到汇总与签到表格也要用它
     * （用户 2026-10-27 加的两处），留在组件内会变成两处重复实现。
     */
    function formatTokens(amount) {
      const n = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0
      if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`
      if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
      if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
      return String(Math.trunc(n))
    }

    /**
     * 一家渠道的余额短标签：把 `usage.badge` 的逐账号读数折成一行看得懂的数。
     *
     * 口径与渠道卡一致：非配额制 = 各账号可用总余额相加；配额制（Antigravity /
     * antigravity 按资源包给 remainingFraction）= **最小**的那一档剩余百分比 —— 链路的
     * 可用性由最紧的一档决定，报合计会让人以为还能用很久。
     */
    function quotaSummaryOf(t, provider, payload) {
      const capability = CHANNEL_CREDITS[provider] ?? {}
      const accounts = Array.isArray(payload?.accounts) ? payload.accounts : []
      if (capability.quota === true) {
        const fractions = accounts.flatMap(row => (row.balance?.packages ?? [])
          .map(pkg => Number(pkg.remaining))
          .filter(value => Number.isFinite(value)))
        if (fractions.length === 0) return null
        return { text: `${Math.min(...fractions)}%`, title: t('chan.credits.quota'), tone: Math.min(...fractions) <= 10 ? 'low' : '' }
      }
      const totals = accounts.map(row => Number(row.balance?.total)).filter(value => Number.isFinite(value))
      if (totals.length === 0) return null
      const sum = totals.reduce((acc, value) => acc + value, 0)
      const text = capability.unit === 'dollars' ? `$${sum.toFixed(sum >= 100 ? 0 : 2)}`
        : capability.unit === 'credits' ? String(Math.trunc(sum))
          : formatTokens(sum)
      return { text, title: t(capability.unit === 'dollars' ? 'chan.credits.dollars' : capability.unit === 'tokens' ? 'chan.credits.tokens' : 'chan.credits.left'), tone: sum <= 0 ? 'low' : '' }
    }

    /**
     * 渠道卡片「登录两阶段」hook（2026-11-06 审计 #22 拆分第一步，行为零变更）：
     * 阶段一 startLogin —— 点击瞬间保留 transient activation，account.create 拿
     *   accountId/loginUrl，popup 导航或 open-external 打开；autoclaw 短信形态
     *   回 flowId 走卡片内嵌表单。
     * 阶段二 poll —— 3s 轮询占位条目，10 分钟超时；成功后刷新账号/积分/余额。
     * busy/notice 由调用方传入（与卡片其余 action 共用同一状态）。
     */
    function useChannelLogin(deps) {
      const { channel, rpc, post, t, onError, channelTransport, notifyChanged, onChanged,
              loadAccounts, loadCredits, loadBalances, flashNotice, setOpen,
              zcodeProvider, busy, setBusy, notice, setNotice } = deps
      const [login, setLogin] = useState(null)
      const loginAttempt = useRef(null)
      const [smsPhone, setSmsPhone] = useState('')
      const [smsCode, setSmsCode] = useState('')
      const [smsSentAt, setSmsSentAt] = useState(0)
      const [smsBusy, setSmsBusy] = useState(false)
      const [smsMessage, setSmsMessage] = useState('')
      // 短信重发倒计时走针（2026-11-06 审计 #29）：smsSentAt 是时间戳，组件不会
      // 因时间流逝而重渲染，需要独立的 1s tick 驱动倒计时文案。
      const [smsTick, setSmsTick] = useState(0)
      useEffect(() => {
        if (smsSentAt === 0) return undefined
        const timer = setInterval(() => setSmsTick(v => v + 1), 1000)
        return () => clearInterval(timer)
      }, [smsSentAt])

      const startLogin = async () => {
        if (loginAttempt.current && !loginAttempt.current.cancelled) return
        const attempt = { popup: null, cancelled: false, transport: channelTransport(rpc) }
        const current = () => !attempt.cancelled && sameChannelTransport(attempt.transport, channelTransport(rpc))
        loginAttempt.current = attempt
        setBusy('add'); setNotice('')
        // Reserve inside the click; a delayed RPC would lose transient activation.
        try {
          attempt.popup = window.open('about:blank', '_blank')
          if (attempt.popup) attempt.popup.opener = null
        } catch { closeLoginPopup(attempt.popup); attempt.popup = null }
        try {
          const value = await rpc('account.create', {
            provider: channel.id,
            ...channel.id === 'zcode' ? { zcodeProvider } : {},
          }, 90_000)
          if (!current()) { attempt.cancelled = true; closeLoginPopup(attempt.popup); return }
          const accountId = value?.accountId
          const url = value?.loginUrl
          if (typeof accountId !== 'string' || accountId === '') throw new Error('bad-answer')
          if (typeof url === 'string' && url !== '') {
            const target = new URL(url)
            if (url.length > 2048 || !['http:', 'https:'].includes(target.protocol) || target.username || target.password) throw new Error('bad-login-url')
            let opened = false
            try {
              if (attempt.popup && !attempt.popup.closed) {
                attempt.popup.location.replace(url)
                opened = true
                attempt.popup = null
              }
            } catch { /* the host can open it instead */ }
            closeLoginPopup(attempt.popup); attempt.popup = null
            if (!opened) {
              try { opened = (await post('/open-external', { url }, 15_000))?.opened === true } catch { /* manual link remains available */ }
            }
            // ⚠ 先判取消再兜底打开（2026-11-06 审计 #32）：await 期间 transport 被
            // 替换时若继续 window.open，用户会看到一个已打开的登录页而卡片无任何提示。
            if (!current()) { attempt.cancelled = true; return }
            if (!opened) {
              try { window.open(url, '_blank', 'noopener') } catch { /* the modal offers the link too */ }
            }
          } else { closeLoginPopup(attempt.popup); attempt.popup = null }
          // 卡片内嵌登录（2026-10-30）：autoclaw 短信不再弹本地页
          //（127.0.0.1 远程浏览器打不开），account.create 直接回 flowId 与二维码，
          // 由本卡片渲染并经 DSH 路由驱动。url 存在与否区分两种形态。
          // 2026-11-07：loomy-wechat 加入卡片内嵌（二维码直出，不弹本地页）。
          const loginKind = value?.loginKind === 'autoclaw-sms' || value?.loginKind === 'loomy-wechat'
            ? value.loginKind
            : null
          setLogin({
            accountId,
            url: typeof url === 'string' ? url : '',
            loginKind,
            flowId: loginKind === null ? '' : String(value?.flowId ?? ''),
            startedAt: Date.now(),
          })
          setOpen('accounts')
        } catch (error) {
          closeLoginPopup(attempt.popup)
          if (current()) onError(channel, error)
        } finally {
          if (loginAttempt.current === attempt && !attempt.cancelled) {
            loginAttempt.current = null
            setBusy('')
          }
        }
      }

      // Poll the placeholder until its credential lands. Ten minutes matches the
      // window the pack keeps a pending login link alive for.
// 卡片内嵌形态（autoclaw）另外驱动服务端轮询：
      // 所以它的间隔独立（1.2s 发一次，服务端自己做单飞合并）。

      useEffect(() => {
        if (login === null) return undefined
        let alive = true
        const timer = setInterval(async () => {
          if (Date.now() - login.startedAt > 10 * 60_000) {
            if (alive) { setLogin(null); setNotice(t('chan.login.expired')) }
            return
          }
          try {
            const value = await rpc('login.poll', { accountId: login.accountId, provider: channel.id })
            if (!alive) return
            if (value?.done === true) {
              setLogin(null)
              if (value.success === false) {
                setNotice(t('chan.login.failed').replace('{reason}', value.error ?? '未知原因'))
              } else {
                flashNotice(t('chan.login.done').replace('{login}', value.login ?? ''))
                notifyChanged()
                void loadAccounts()
                void loadCredits()
                void loadBalances(true)
              }
            } else if (typeof value?.error === 'string' && value.error !== '') {
              setLogin(null)
              setNotice(t('chan.login.failed').replace('{reason}', value.error))
            }
          } catch { /* the link may still complete; keep polling */ }
        }, 3000)
        return () => { alive = false; clearInterval(timer) }
      }, [login, rpc, channel.id, t, onChanged, loadAccounts, loadCredits, loadBalances])


      const [loomyQr, setLoomyQr] = useState('')
      const [loomySmsNeeded, setLoomySmsNeeded] = useState(false)
      const [loomyError, setLoomyError] = useState('')
      useEffect(() => { if (login === null) { setLoomyQr(''); setLoomySmsNeeded(false); setLoomyError('') } }, [login === null])
      // Loomy 卡片内嵌二维码轮询（2026-11-07）：拉一次二维码，随后 2.5s 轮询
      // wechatPoll；need_phone 出绑定表单；done 走与 login.poll 相同的收尾。
      useEffect(() => {
        if (login === null || login.loginKind !== 'loomy-wechat' || login.flowId === '') return undefined
        let alive = true
        let qrLoaded = false
        const finish = (success, reason) => {
          if (!alive) return
          setLogin(null)
          if (success) {
            flashNotice(t('chan.login.done').replace('{login}', ''))
            notifyChanged()
            void loadAccounts()
            void loadCredits()
            void loadBalances(true)
          } else {
            setNotice(t('chan.login.failed').replace('{reason}', reason ?? '未知原因'))
          }
        }
        const tick = async () => {
          if (!qrLoaded) {
            try {
              const qr = await rpc('loomy.wechatQr', { flowId: login.flowId })
              if (alive && qr?.qrDataUrl) { setLoomyQr(String(qr.qrDataUrl)); qrLoaded = true }
            } catch (error) { if (alive) setLoomyError(String(error?.message ?? error)); return }
          }
          try {
            const outcome = await rpc('loomy.wechatPoll', { flowId: login.flowId })
            if (!alive) return
            if (outcome?.status === 'done') {
              setLoomyQr(''); setLoomySmsNeeded(false); setLoomyError('')
              finish(true, '')
            } else if (outcome?.status === 'need_phone') {
              setLoomySmsNeeded(true)
            } else if (outcome?.status === 'error') {
              setLoomyError(String(outcome.message ?? '轮询失败'))
            }
          } catch (error) {
            // 流程不存在（过期/已收尾）→ 收尾，避免死轮询
            if (alive && /不存在或已过期/.test(String(error?.message ?? error))) finish(false, String(error?.message ?? error))
          }
        }
        void tick()
        const timer = setInterval(tick, 2500)
        return () => { alive = false; clearInterval(timer) }
      }, [login, rpc, channel.id, t, notifyChanged, loadAccounts, loadCredits, loadBalances, flashNotice])

      // The pack's login is two-phase: `account.create` returns the URL to open
      // *immediately* (a popup opened after a 30-second await is blocked), then
      // the browser flow finishes in the background and `login.poll` sees the
      // credential appear. The placeholder account is real from the first
      // moment, so the card can poll against it.
      useEffect(() => {
        if (loginAttempt.current?.cancelled) {
          loginAttempt.current = null
          setBusy(value => value === 'add' ? '' : value)
        }
        return () => {
          const attempt = loginAttempt.current
          if (attempt) { attempt.cancelled = true; closeLoginPopup(attempt.popup) }
        }
      }, [channel.id])
      useEffect(() => {
        const attempt = loginAttempt.current
        if (!attempt || sameChannelTransport(attempt.transport, channelTransport(rpc))) return
        attempt.cancelled = true
        closeLoginPopup(attempt.popup)
        loginAttempt.current = null
        setBusy(value => value === 'add' ? '' : value)
      }, [rpc])
      return { login, setLogin, startLogin,
               smsPhone, setSmsPhone, smsCode, setSmsCode, smsSentAt, setSmsSentAt,
               smsBusy, setSmsBusy, smsMessage, setSmsMessage, smsTick,
               loomyQr, loomySmsNeeded, loomyError }
    }

    function ChannelCard(props) {
      const { channel, status, rpc, t, onError, onChanged, auto, onAutoRefresh, cardIndex = 0 } = props
      // ⚠️ 卡片侧「通知其它组件」的统一出口（2026-11-01 复审）：事件带
      // provider —— 广播原本在页面层且不带载荷，15 张卡全部响应，一次动作
      // 最多 20 个并发 credits.balances（各 90s 超时）。守卫在卡片的
      // ofm:channels 监听器里；无 detail 的旧事件（测试桩）保持全量刷新。
      const notifyChanged = () => {
        onChanged()
        try { window.dispatchEvent(new CustomEvent('ofm:channels', { detail: { provider: channel.id } })) } catch { /* no window */ }
      }
      const [open, setOpen] = useState(null)
      const [accounts, setAccounts] = useState(undefined)
      const [models, setModels] = useState(undefined)
      const [credits, setCredits] = useState(undefined)
      // 实时积分：每个账号的剩余余额（credits.balances），卡片汇总 + 账号行
      // 逐条展示；随账号列表与领积分动作刷新，另有一个慢轮询兜底。
      const [balances, setBalances] = useState(undefined)
      const [busy, setBusy] = useState('')
      const [notice, setNotice] = useState('')
      // 成功类提示必须**自动消失**：旧实现只 setNotice 不清除，于是登录成功后
      // 卡片底部永远挂着一行「已接入：xxx」，与头部状态行重复；用户点「续期」
      // 走 accountAction（内部 setNotice('')）才顺带清掉 —— 表现为「点续期后消失」。
      const noticeTimer = useRef(null)
      useEffect(() => () => { if (noticeTimer.current) clearTimeout(noticeTimer.current) }, [])
      const flashNotice = useCallback((text) => {
        setNotice(text)
        if (noticeTimer.current) clearTimeout(noticeTimer.current)
        noticeTimer.current = setTimeout(() => setNotice(''), 4000)
      }, [])
      const modelBatchPending = useRef(false)
      const [balanceError, setBalanceError] = useState('')
      const [balanceLoading, setBalanceLoading] = useState(false)
      const balancePending = useRef(null)
      const balanceGeneration = useRef(0)
      const claimPending = useRef(false)
      const creditCapability = CHANNEL_CREDITS[channel.id]
      const [zcodeProvider, setZcodeProvider] = useState(() => {
        try { return window.localStorage?.getItem(ZCODE_PROVIDER_KEY) === 'zai' ? 'zai' : 'bigmodel' } catch { return 'bigmodel' }
      })
      const chooseZcodeProvider = value => {
        if (value !== 'bigmodel' && value !== 'zai') return
        setZcodeProvider(value)
        try { window.localStorage?.setItem(ZCODE_PROVIDER_KEY, value) } catch { /* preference still applies this session */ }
      }
      const balanceLabel = creditCapability?.unit === 'tokens' ? t('chan.credits.tokens')
        : creditCapability?.unit === 'dollars' ? t('chan.credits.dollars')
          : creditCapability?.quota ? t('chan.credits.quota') : t('chan.credits.left')

      const accountsCount = status?.accounts?.total ?? 0
      const enabledCount = status?.accounts?.enabled ?? 0
      const modelsTotal = status?.models?.total ?? 0
      const modelsOff = status?.models?.disabled ?? 0
      const connected = enabledCount > 0
      const chanState = status?.closed === true ? 'off' : connected ? 'on' : 'idle'
      const stateText = status?.closed === true ? t('chan.state.closed') : connected ? t('chan.state.on') : t('chan.state.off')

      const loadAccounts = useCallback(async () => {
        try {
          const value = await rpc('account.list', { provider: channel.id })
          setAccounts(value?.accounts ?? [])
        } catch (error) { setAccounts([]); onError(channel, error) }
      }, [rpc, channel.id, onError])
      const loadModels = useCallback(async () => {
        try {
          const value = await rpc('model.list', { provider: channel.id })
          setModels(value?.models ?? [])
        } catch (error) { setModels([]); onError(channel, error) }
      }, [rpc, channel.id, onError])
      const loadCredits = useCallback(async () => {
        if (!CHANNEL_CREDITS[channel.id]?.status) return
        try {
          const value = await rpc('credits.status', { provider: channel.id })
          setCredits(value?.accounts ?? [])
        } catch { setCredits([]) }
      }, [rpc, channel.id])
      const loadBalances = useCallback((afterWrite = false) => {
        // （2026-11-01 复审曾在此加「空对象不发请求」守卫，回退：后端
        // credits.balances 对 workbuddy/raccoon/commandcode 都有真实分支
        // （productById buddy 系 / 4214 / 3934），channel-credits-ui-test
        // 也把它们列为「必须查询余额」的契约面。空对象 `{}` 只表示
        // 无 claim/status 能力，balances 能力在后端分派表里。）
        if (!CHANNEL_CREDITS[channel.id] || !rpc) return Promise.resolve()
        const pending = balancePending.current
        if (!afterWrite && pending?.provider === channel.id && pending.rpc === rpc) return pending.promise
        const generation = ++balanceGeneration.current
        const request = { provider: channel.id, rpc }
        balancePending.current = request
        setBalanceLoading(true); setBalanceError('')
        request.promise = (async () => {
          try {
            const value = await rpc('credits.balances', { provider: channel.id, ...afterWrite ? { force: true } : {} }, RPC_TIMEOUT.heavy)
            if (generation === balanceGeneration.current) setBalances(value?.accounts ?? [])
          } catch (error) {
            if (generation === balanceGeneration.current) {
              setBalances([])
              setBalanceError(String(error?.message ?? error))
            }
          } finally {
            if (generation === balanceGeneration.current) setBalanceLoading(false)
            if (balancePending.current === request) balancePending.current = null
          }
        })()
        return request.promise
      }, [rpc, channel.id])
      // ── 登录两阶段（2026-11-06 审计 #22 拆分第一步）：state/effect 全在 hook 内，行为等价 ──
      const { login, setLogin, startLogin,
              smsPhone, setSmsPhone, smsCode, setSmsCode, smsSentAt, setSmsSentAt,
              smsBusy, setSmsBusy, smsMessage, setSmsMessage, smsTick,
              loomyQr, loomySmsNeeded, loomyError } =
        useChannelLogin({ channel, rpc, post, t, onError, channelTransport, notifyChanged, onChanged,
                          loadAccounts, loadCredits, loadBalances, flashNotice, setOpen,
                          zcodeProvider, busy, setBusy, notice, setNotice })
      useEffect(() => {
        setBalances(undefined); setBalanceError('')
        void loadBalances()
        return () => { balanceGeneration.current++; balancePending.current = null }
      }, [loadBalances])
      // A slow heartbeat keeps the numbers honest while the page sits open:
      // balances move whenever a model is used elsewhere, and a stale credit
      // count reads as "I have more quota than I do".
      useEffect(() => {
        if (!CHANNEL_CREDITS[channel.id]) return undefined
        // 2026-11-06 审计：15 张卡的无抖动 90s 定时器会同刻惊群（同一秒内 15 个
        // credits.balances 并发打向宿主）。按卡片序号错峰：挂载即查不变（那是
        // useEffect 前一段的事），之后的周期触发错开 (index%12)*7.5s 相位、
        // 周期仍 90s。两个句柄都在 cleanup 里清。
        const phase = (cardIndex % 12) * 7_500
        const first = setTimeout(() => { void loadBalances() }, phase + 90_000)
        const timer = setInterval(() => { void loadBalances() }, 90_000)
        return () => { clearTimeout(first); clearInterval(timer) }
      }, [channel.id, loadBalances])
      const balanceOf = accountId => {
        const row = (balances ?? []).find(entry => entry.accountId === accountId)
        return row?.balance === null || row?.balance === undefined ? null : row.balance
      }
      const balancesTotal = (balances ?? []).reduce((sum, row) => sum + (Number.isFinite(row.balance?.total) ? row.balance.total : 0), 0)
      const balancesKnown = (balances ?? []).some(row => Number.isFinite(row.balance?.total))
      const balanceFailures = (balances ?? []).filter(row => row.error || !Number.isFinite(row.balance?.total)).length

      // Refetch what is on screen whenever the pack reports a change for this
      // channel: an account added in another tab, a completed background login,
      // a claim that moved the numbers.
      useEffect(() => {
        const onEvent = event => {
          // 事件带 provider 时只刷对应卡片；无 provider（兼容旧调用）才全刷。
          const provider = event?.detail?.provider
          if (typeof provider === 'string' && provider !== '' && provider !== channel.id) return
          if (open === 'accounts') { void loadAccounts(); void loadCredits() }
          if (open === 'models') void loadModels()
          void loadBalances()
        }
        window.addEventListener('ofm:channels', onEvent)
        return () => window.removeEventListener('ofm:channels', onEvent)
      }, [open, loadAccounts, loadModels, loadCredits, loadBalances, channel.id])

      const toggle = async fold => {
        if (open === fold) { setOpen(null); return }
        setOpen(fold)
        if (fold === 'accounts') { setAccounts(undefined); await loadAccounts(); void loadCredits(); void loadBalances() }
        if (fold === 'models') { setModels(undefined); await loadModels() }
      }

      /**
       * 提交粘贴的凭据。
       *
       * 走后端 `account.adopt` —— 它用各渠道自己的解析函数做形状校验，
       * 避免「UI 收下了、适配器用不了」的半残凭据。
       */
      /** 账号行显示名：nickname 空串/null 都回退 id（autoclaw 旧凭据 nickname=''）。 */
      const displayNameOf = row => {
        const nickname = typeof row?.nickname === 'string' ? row.nickname.trim() : ''
        return nickname !== '' ? nickname : String(row?.id ?? '')
      }

      const accountAction = async (key, accountId, fn) => {
        setBusy(key); setNotice('')
        try { await fn() } catch (error) { onError(channel, error) } finally { setBusy('') }
      }

      const setAllModels = async disabled => {
        if (busy !== '' || modelBatchPending.current || !rpc || !models?.length) return
        modelBatchPending.current = true
        try {
          await accountAction(disabled ? 'models:hide' : 'models:show', '', async () => {
            await rpc('model.setAllDisabled', { provider: channel.id, disabled })
            await loadModels()
            notifyChanged()
          })
        } finally { modelBatchPending.current = false }
      }

      /**
       * 「重新获取模型」：强制让渠道适配器去**远端**重拉目录（模型列表 + 倍率 +
       * 思考档位），然后重画本卡片。
       *
       * 与上面的全开/全关共用一个 pending 锁：两者都改模型目录，并发点会让
       * 两次 `loadModels` 的结果互相覆盖。
       */
      /**
       * 渲染一个模型的额度标签（绿=还剩多少 / 红=已用尽）。
       *
       * 后端传的是 `{ kind: 'remaining', amount, unit }` 这类结构化数据，
       * 文案与数值格式都在这里决定 —— 换语言或改措辞只动 i18n，不动后端。
       */
      const quotaBadge = model => {
        const quota = model?.quota
        if (!quota || typeof quota !== 'object') return null
        const exhausted = quota.kind === 'exhausted'
        // percent 单位（Antigravity 按模型分桶的 remainingFraction）：显示
        // 「剩 85%」，不走 formatTokens（那会把 85 显示成 token 数）。
        const text = exhausted
          ? t('chan.model.quotaExhausted')
          : quota.unit === 'percent'
            ? t('chan.model.quotaRemainingPercent').replace('{n}', String(quota.amount))
            : t('chan.model.quotaRemaining').replace('{n}', formatTokens(quota.amount))
        if (text === '') return null
        return h('span', {
          className: 'ofm_creditbadge strong ofm_quotabadge' + (exhausted ? ' exhausted' : ''),
          title: exhausted ? t('chan.model.quotaExhaustedHint') : t('chan.model.quotaHint'),
        }, text)
      }

      const refetchModels = async () => {
        if (busy !== '' || modelBatchPending.current || !rpc) return
        modelBatchPending.current = true
        try {
          await accountAction('models:refetch', '', async () => {
            const value = await rpc('model.refresh', { provider: channel.id }, RPC_TIMEOUT.write)
            await loadModels()
            notifyChanged()
            setNotice(value?.refreshed === false
              ? t('chan.model.refetchNoChange')
              : t('chan.model.refetchDone'))
          })
        } finally { modelBatchPending.current = false }
      }

      const removeAccount = async accountId => {
        const entry = (accounts ?? []).find(row => row.id === accountId)
        if (typeof window !== 'undefined' && typeof window.confirm === 'function'
          && !window.confirm(t('chan.confirm.delete').replace('{name}', entry?.nickname ?? accountId))) return
        await accountAction('del:' + accountId, accountId, async () => {
          await rpc('account.delete', { accountId })
          notifyChanged(); await loadAccounts(); void loadBalances(true)
        })
      }

      const claim = async () => {
        if (!creditCapability?.claim || busy !== '' || claimPending.current) return
        claimPending.current = true
        setBusy('claim'); setNotice('')
        try {
          const value = await rpc('credits.claimAll', { provider: channel.id }, RPC_TIMEOUT.bench)
          const summary = value?.summary ?? value
          const claimed = Number(summary?.claimed ?? 0)
          const credit = Number(summary?.totalCredit ?? 0)
          const failed = (value?.results ?? []).filter(row => row.outcome?.kind === 'failed')
          const successText = t('chan.claim.result').replace('{count}', String(claimed)).replace('{credit}', String(credit))
          const failureText = t('chan.claim.failed').replace('{reason}', failed.map(row => row.outcome.message).join('；'))
          setNotice(failed.length > 0 ? claimed > 0 ? `${successText}；${failureText}` : failureText
            : claimed > 0 ? successText : t('chan.claim.none'))
          // 台账是「今日已领」徽标的唯一来源，领完必须立刻重读，否则徽标要等
          // 下一次 45 秒轮询才出现。
          void loadCredits(); void loadBalances(true); void onAutoRefresh?.()
        } catch (error) { onError(channel, error) } finally { claimPending.current = false; setBusy('') }
      }

      const creditFor = accountId => (credits ?? []).find(row => row.accountId === accountId)?.status ?? null

      /**
       * 某账号**今日已领**的额度（格式化成可直接拼进余额徽标的文本）。
       *
       * 最终形态（2026-10-28 定）：不单独占徽标，作为余额徽标的增量后缀
       * ——「剩余积分 12,345 (+200)」。
       *
       * ⚠️ 数据源是**自动签到的逐账号台账**（`usage.autoCheckin().results`），
       * 不是各渠道自己的 credits API —— 后者只有 `buddy` / `minimax` 会回
       * `today_credit`，其余渠道恒为 0，于是以前只有这两个渠道有徽标。
       * 台账写在 `credits.claimAll` 的统一出口，**手动「签到」与自动签到都写它**
       * （见 `auto-checkin.ts` 的 `recordClaimResult`），所以能覆盖全部可签到渠道。
       *
       * 顺序：台账优先（它记录的是**本插件今天真的领到的**），没有台账行时才回落到
       * 上游自己报的 `todayCredit`（比如领完了才打开插件、或积分是在官网领的）。
       *
       * @returns 例如 `1,000` / `100.0Mtoken`；今天没领到则 `null`。
       */
      const todayClaimedAmount = accountId => {
        const rows = Array.isArray(auto?.results) ? auto.results : []
        const row = rows.find(entry => entry.provider === channel.id
          && entry.accountId === accountId
          && entry.outcome === 'claimed')
        let amount
        let unit
        if (row !== undefined) {
          amount = Number(row.amount)
          unit = row.unit
        } else {
          const upstream = creditFor(accountId)
          if (upstream?.todayCheckedIn !== true) return null
          amount = Number(upstream.todayCredit)
          unit = 'credit'
        }
        if (!Number.isFinite(amount) || amount <= 0) return null
        // token 与积分量纲不同（见 credits.ts 的 totalByUnit 说明），不能混写。
        return unit === 'token' ? `${formatTokens(amount)}token` : `${amount.toLocaleString()}${t('chan.unit.credit')}`
      }

      const card = h('article', {
        className: `ofm_chan ofm_glass${status?.closed === true ? ' off' : ''}`,
        'data-state': chanState,
        style: { '--chan-accent': channel.accent },
      },
        h('div', { className: 'ofm_chanhead' },
          h('span', { className: 'ofm_chanlogo', 'aria-hidden': 'true' },
            CHANNEL_ICONS[channel.id] !== undefined
              ? h('img', { src: CHANNEL_ICONS[channel.id], alt: '' })
              : channel.name.slice(0, 2).toUpperCase()),
          h('span', { className: 'ofm_chanid' },
            h('b', null, channel.name),
            h('span', null, channel.org)),
          h('span', { className: 'ofm_chanstate' },
            h('span', { className: `ofm_dot ${connected ? 'ok' : status?.closed === true ? 'err' : ''}` }),
            stateText)),
        h('p', { className: 'ofm_note' }, channel.note),
        h('div', { className: 'ofm_chanmeta' },
          h('span', null, `${t('chan.meta.accounts')} `, h('b', null, `${enabledCount}/${accountsCount}`)),
          h('span', null, `${t('chan.meta.models')} `, h('b', null, modelsTotal === 0 ? '—' : `${modelsTotal - modelsOff}/${modelsTotal}`)),
          creditCapability ? h('span', { className: 'ofm_credittotal' },
            `${balanceLabel} `,
            h('b', null, balanceLoading ? '…' : balancesKnown
              ? creditCapability.quota ? t('chan.credits.loaded').replace('{count}', String((balances ?? []).filter(row => Number.isFinite(row.balance?.total)).length)) : kilo(balancesTotal)
              : balances === undefined ? '…' : '—')) : null),
        h('div', { className: 'ofm_chanacts' },
          channel.id === 'zcode' ? h('div', { className: 'ofm_seg', role: 'group', 'aria-label': t('chan.zcode.provider') },
            h('button', {
              type: 'button', disabled: busy !== '' || !rpc,
              'aria-pressed': zcodeProvider === 'bigmodel',
              onClick: () => chooseZcodeProvider('bigmodel'),
            }, t('chan.zcode.bigmodel')),
            h('button', {
              type: 'button', disabled: busy !== '' || !rpc,
              'aria-pressed': zcodeProvider === 'zai',
              onClick: () => chooseZcodeProvider('zai'),
            }, t('chan.zcode.zai'))) : null,
          h('button', {
            // 一个账号都没有时是**主操作**（用 accent 强调）；已有账号后降为普通按钮，
            // 免得四五个按钮里它一直抢眼（用户 2026-10-27：样式不统一、太丑）。
            type: 'button', className: enabledCount === 0 && accountsCount === 0 ? 'ofm_actbtn accent' : 'ofm_actbtn',
            disabled: busy !== '' || !rpc,
            'aria-busy': busy === 'add' ? 'true' : undefined,
            onClick: startLogin,
          }, busy === 'add' ? '…' : t('chan.act.add')),
          accountsCount > 0 ? h('button', {
            type: 'button', className: 'ofm_actbtn', disabled: busy !== '' || !rpc, 'aria-busy': busy === 'refreshAll' ? 'true' : undefined,
            onClick: () => accountAction('refreshAll', '', async () => {
              for (const row of accounts ?? await rpc('account.list', { provider: channel.id }).then(v => v?.accounts ?? [])) {
                try { await rpc('account.refresh', { accountId: row.id }, RPC_TIMEOUT.heavy) } catch (error) { onError(channel, error) }
              }
              notifyChanged(); await loadAccounts(); void loadBalances(true)
            }),
          }, busy === 'refreshAll' ? '…' : t('chan.act.refresh')) : null,
          creditCapability ? h('button', {
            type: 'button', className: 'ofm_actbtn', disabled: balanceLoading || busy !== '' || !rpc,
            'aria-busy': balanceLoading ? 'true' : undefined, onClick: () => void loadBalances(true),
          }, balanceLoading ? t('chan.credits.loading') : t('chan.credits.refresh')) : null,
          creditCapability?.claim ? h('button', {
            type: 'button', className: 'ofm_actbtn', disabled: busy !== '' || !rpc, 'aria-busy': busy === 'claim' ? 'true' : undefined,
            onClick: claim,
          }, busy === 'claim' ? '…' : t('chan.act.claim')) : null,
          // 2026-10-30（用户要求）：账号 / 模型两个折叠按钮**与操作按钮同一行**，
          // 排在行尾。原先它们独立成行、顶上有分隔线（现已去掉）。
          h('div', { className: 'ofm_chanfolds' },
            h('button', { type: 'button', className: 'ofm_foldtoggle', 'data-open': open === 'accounts' ? 'true' : 'false', onClick: () => void toggle('accounts') },
              h('svg', { viewBox: '0 0 12 12', 'aria-hidden': 'true' }, h('path', { d: 'M3 1.5l6 4.5-6 4.5z' })),
              t('chan.fold.accounts'), accounts === undefined ? null : ` (${accounts.length})`),
            h('button', { type: 'button', className: 'ofm_foldtoggle', 'data-open': open === 'models' ? 'true' : 'false', onClick: () => void toggle('models') },
              h('svg', { viewBox: '0 0 12 12', 'aria-hidden': 'true' }, h('path', { d: 'M3 1.5l6 4.5-6 4.5z' })),
              t('chan.fold.models'), models === undefined ? null : ` (${models.length})`)),
          ),
        /*
         * 粘贴输入区**移出** `ofm_chanacts`。
         *
         * 它是个多行 textarea，混在按钮 flex 行里会：①被 flex 拉伸/压缩得宽窄不一，
         * ②把整行高度撑乱，导致同一行的按钮错位。独立成块后占满整行宽度。
         */
        notice !== '' ? h('p', { className: 'ofm_note' }, notice) : null,
        balanceError !== '' ? h('p', { className: 'ofm_balanceerror', role: 'alert' },
          t('chan.credits.failed').replace('{reason}', balanceError))
          : balanceFailures > 0 ? h('p', { className: 'ofm_balanceerror', role: 'status' },
            t('chan.credits.partial').replace('{count}', String(balanceFailures))) : null,
        open === 'accounts' ? h('div', { className: 'ofm_chanfold' },
          accounts === undefined ? h('div', { className: 'ofm_skel', style: { minHeight: 44 } })
            : accounts.length === 0 ? h('p', { className: 'ofm_note' }, t('chan.noAccount'))
              : h('div', { className: 'ofm_acctlist' }, accounts.map(row => {
                const pending = row.refreshable !== true && !Number.isFinite(row.expiresAt)
                return h('div', { className: 'ofm_acct' + (pending ? ' pending' : ''), key: row.id },
                  // 2026-11-07（用户报障 autoclaw 不显示账号名）：nickname 可能是空字符串
                  //（旧凭据时代登录的存量账号），空串不是 nullish → 必须显式兜底到 id。
                  h('span', { className: 'ofm_acctname', title: displayNameOf(row) }, displayNameOf(row)),
                  h('span', { className: 'ofm_acctmeta' },
                    row.enabled === false ? t('chan.disabled') : t('chan.enabled'),
                    ' · ',
                    expiryText(row, t),
                    // ★ 轮询透明度（待办 2026-11-04）：账号被限流时用户看不出
                    // 「为什么一直同一号」。条目自带 modelRateLimits（池条目字段），
                    // 这里把仍未过期的标记显示成「限流至 HH:MM」角标。
                    (() => {
                      const limits = row.modelRateLimits ?? {}
                      const soon = Object.values(limits).filter(value => Number(value) > Date.now())
                      if (soon.length === 0) return null
                      const time = new Date(Math.max(...soon))
                      const label = `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`
                      return h('span', { className: 'ofm_acctlimit', title: Object.keys(limits).join(', ') },
                        ' · ', t('chan.acct.ratelimited').replace('{time}', label))
                    })()),
                  (() => {
                    const balance = balanceOf(row.id)
                    // 今日已领的增量（可能为 null：今天没领到或还没领）。
                    const bonus = todayClaimedAmount(row.id)
                    if (!creditCapability) return null
                    if (balanceLoading) return h('span', { className: 'ofm_note' }, t('chan.credits.loading'))
                    const result = (balances ?? []).find(entry => entry.accountId === row.id)
                    if (balance === null || !Number.isFinite(balance.total)) return h('span', { className: 'ofm_balanceerror' },
                      balanceError ? t('chan.credits.failed').replace('{reason}', balanceError)
                        : result?.error || t('chan.credits.unavailable'))
                    const reading = creditCapability.quota
                      ? (balance.packages ?? []).map(pkg => `${pkg.name} ${pkg.remaining}%`).join(' · ') || '—'
                      : kilo(balance.total)
                    return h('span', { className: 'ofm_creditbadge strong', title: balanceLabel },
                      `${balanceLabel} ${reading}`,
                      // 「剩余积分 12,345 (+200)」：增量跟在余额后面，不再单占一个徽标
                      // （用户 2026-10-28：「太挤了」）。
                      bonus === null ? null : h('span', { className: 'ofm_creditdelta' }, ` (+${bonus})`))
                  })(),
                  h('span', { className: 'ofm_acctacts' },
                    h('button', {
                      type: 'button', className: 'ofm_minibtn', disabled: busy !== '' || !rpc,
                      onClick: () => accountAction('test:' + row.id, row.id, async () => {
                        const value = await rpc('account.test', { accountId: row.id }, RPC_TIMEOUT.heavy)
                        setNotice(value?.ok === false
                          ? t('chan.test.failed').replace('{reason}', value?.error ?? '')
                          : t('chan.test.ok').replace('{ms}', String(value?.ms ?? value?.latencyMs ?? '—')))
                      }),
                    }, t('chan.act.test')),
                    h('button', {
                      type: 'button', className: 'ofm_minibtn', disabled: busy !== '' || !rpc,
                      onClick: () => accountAction('refresh:' + row.id, row.id, async () => {
                        await rpc('account.refresh', { accountId: row.id }, RPC_TIMEOUT.heavy)
                        notifyChanged(); await loadAccounts(); void loadBalances(true)
                      }),
                    }, t('chan.act.refresh')),
                    h('button', {
                      type: 'button', className: 'ofm_minibtn', disabled: busy !== '' || !rpc,
                      onClick: () => accountAction('toggle:' + row.id, row.id, async () => {
                        await rpc('account.update', { accountId: row.id, patch: { enabled: row.enabled === false } })
                        notifyChanged(); await loadAccounts()
                      }),
                    }, row.enabled === false ? t('chan.act.enable') : t('chan.act.disable')),
                    h('button', {
                      type: 'button', className: 'ofm_minibtn danger', disabled: busy !== '' || !rpc,
                      onClick: () => void removeAccount(row.id),
                    }, t('chan.act.delete'))))
              }))) : null,
        open === 'models' ? h('div', { className: 'ofm_chanfold' },
          models === undefined ? h('div', { className: 'ofm_skel', style: { minHeight: 44 } })
            : models.length === 0 ? h('p', { className: 'ofm_note' }, '—')
              : h(Fragment, null,
                h('div', { className: 'ofm_row ofm_modelactions' },
                  h('span', { className: 'ofm_note ofm_modelactions_count' }, t('chan.model.enabledCount')
                    .replace('{enabled}', String(models.filter(model => model.disabled !== true).length))
                    .replace('{total}', String(models.length))),
                  // 三个按钮**并列、等宽等高**（用户 2026-10-27 要求）。
                  // 统一 ghost 样式：刷新按钮此前是实心主按钮，视觉上比另外两个大。
                  h('button', {
                    type: 'button', className: 'ofm_btn ghost ofm_actionbtn', disabled: busy !== '' || !rpc,
                    title: t('chan.model.allScope'), 'aria-busy': busy === 'models:show' ? 'true' : undefined,
                    onClick: () => void setAllModels(false),
                  }, t('chan.model.enableAll')),
                  h('button', {
                    type: 'button', className: 'ofm_btn ghost ofm_actionbtn', disabled: busy !== '' || !rpc,
                    title: t('chan.model.allScope'), 'aria-busy': busy === 'models:hide' ? 'true' : undefined,
                    onClick: () => void setAllModels(true),
                  }, t('chan.model.disableAll')),
                  // 「刷新模型」只对**有远端目录端点**的渠道显示
                  // （用户 2026-10-27：没有的渠道直接删掉按钮，不要点了才报错）。
                  channel.noRemoteCatalog === true ? null : h('button', {
                    type: 'button', className: 'ofm_btn ghost ofm_actionbtn', disabled: busy !== '' || !rpc,
                    title: t('chan.model.refetchHint'),
                    'aria-busy': busy === 'models:refetch' ? 'true' : undefined,
                    onClick: () => void refetchModels(),
                  }, busy === 'models:refetch' ? t('chan.model.refetching') : t('chan.model.refetch'))),
                h('div', { className: 'ofm_modellist' }, models.map(model => h('div', {
                className: 'ofm_modelrow' + (model.disabled === true ? ' off' : ''),
                key: model.id,
              },
                h('span', { className: 'ofm_id', title: model.id }, model.name ?? model.id),
                // 额度标签：绿=还剩多少 / 红=已用尽（用户 2026-10-27）。
                // 后端只给结构化数据（kind/amount/unit），**文案与格式在这里**，
                // 这样英文界面不漏中文「剩」，精度也由前端决定（见 types.ts ModelQuota）。
                quotaBadge(model),
                model.isFree === true ? h('span', { className: 'ofm_tagpill free' }, t('chan.model.free')) : null,
                model.dead === true ? h('span', { className: 'ofm_tagpill dead' }, t('chan.model.dead')) : null,
                model.disabled === true ? h('span', { className: 'ofm_tagpill' }, t('chan.model.hidden')) : null,
                h('button', {
                  type: 'button', className: 'ofm_minibtn', disabled: busy !== '' || !rpc,
                  onClick: () => accountAction('model:' + model.id, '', async () => {
                    if (model.dead === true) await rpc('model.clearDead', { provider: channel.id, modelId: model.id })
                    else await rpc('model.setDisabled', { provider: channel.id, modelId: model.id, disabled: model.disabled !== true })
                    await loadModels(); notifyChanged()
                  }),
                }, model.dead === true ? t('chan.model.restore') : model.disabled === true ? t('chan.model.on') : t('chan.model.off'))))))) : null)

      // ── 卡片内嵌登录（2026-10-30）：autoclaw 短信表单 ──
      // 这两个渠道不再有 127.0.0.1 本地页（远程浏览器打不开），状态直接渲染在
      // 渠道卡片里；成功/失败仍由 login.poll 收尾（见上方 effect）。
      // 2026-11-08 终审修复：此处原有一段重复的短信倒计时 effect（setInterval
      // 引用未解构的 setSmsTick）——走针逻辑已由 useChannelLogin 内的同款 effect
      // 承担（3403-3408），该残留每秒抛一次未捕获 ReferenceError，已整段删除。

      // Loomy 卡片内嵌二维码（2026-11-07）：qr data URL + 轮询状态 + 绑定手机号表单。
      const embeddedLogin = login?.loginKind === 'autoclaw-sms' ? login : null
      const loomyEmbedded = login?.loginKind === 'loomy-wechat' ? login : null
      const embeddedBody = (() => {
        if (loomyEmbedded !== null) {
          if (loomyQr === '') {
            return h('div', { className: 'ofm_embedlogin' },
              h('span', { className: 'ofm_note' }, loomyError !== '' ? loomyError : t('chan.login.embedded.qrLoading')))
          }
          return h('div', { className: 'ofm_embedlogin' },
            h('div', { className: 'ofm_qrwrap' },
              h('img', { className: 'ofm_qr', alt: 'Loomy 微信登录二维码', src: loomyQr }),
              h('span', { className: 'ofm_qrhint' }, loomySmsNeeded ? t('chan.login.embedded.qrScanDone') : t('chan.login.embedded.qrHint')),
              loomySmsNeeded
                ? h('div', { className: 'ofm_smsbind' },
                  h('span', { className: 'ofm_note' }, t('chan.login.embedded.phoneBind')),
                  h('input', {
                    className: 'ofm_input', type: 'tel', inputMode: 'numeric', maxLength: 14,
                    placeholder: t('chan.login.embedded.phonePlaceholder'),
                    value: smsPhone, onInput: event => setSmsPhone(event.target.value),
                  }),
                  h('div', { className: 'ofm_fieldrow' },
                    h('button', {
                      type: 'button', className: 'ofm_btn',
                      disabled: smsBusy || smsPhone.trim() === '',
                      onClick: async () => {
                        setSmsBusy(true)
                        try {
                          await rpc('loomy.wechatSms', { flowId: loomyEmbedded.flowId, action: 'send_sms', phone: smsPhone.trim() })
                          flashNotice(t('chan.login.embedded.smsSent'))
                        } catch (error) { setLoomyError(String(error?.message ?? error)) } finally { setSmsBusy(false) }
                      },
                    }, t('chan.login.embedded.smsSend')),
                    h('button', {
                      type: 'button', className: 'ofm_btn', disabled: smsBusy,
                      onClick: async () => {
                        setSmsBusy(true)
                        try { await rpc('loomy.wechatSms', { flowId: loomyEmbedded.flowId, action: 'skip' }); flashNotice(t('chan.login.done').replace('{login}', '')); setLogin(null) } catch (error) { setLoomyError(String(error?.message ?? error)) } finally { setSmsBusy(false) }
                      },
                    }, t('chan.login.embedded.smsSkip'))))
                : null),
            loomyError !== '' ? h('span', { className: 'ofm_note ofm_balanceerror' }, loomyError) : null)
        }
        if (embeddedLogin === null) return null
        // autoclaw 短信表单
        const waitSeconds = smsSentAt === 0 ? 0 : Math.max(0, 60 - Math.round((Date.now() - smsSentAt) / 1000))
        return h('div', { className: 'ofm_embedlogin' },
          h('label', { className: 'ofm_field' },
            h('span', { className: 'ofm_fieldlabel' }, t('chan.login.embedded.phone')),
            h('input', {
              className: 'ofm_input', type: 'tel', inputMode: 'numeric', maxLength: 14,
              placeholder: t('chan.login.embedded.phonePlaceholder'),
              value: smsPhone, onInput: event => setSmsPhone(event.target.value),
            })),
          h('div', { className: 'ofm_fieldrow' },
            h('label', { className: 'ofm_field ofm_grow' },
              h('span', { className: 'ofm_fieldlabel' }, t('chan.login.embedded.code')),
              h('input', {
                className: 'ofm_input', type: 'text', inputMode: 'numeric', maxLength: 8,
                placeholder: t('chan.login.embedded.codePlaceholder'),
                value: smsCode, onInput: event => setSmsCode(event.target.value),
              })),
            h('button', {
              type: 'button', className: 'ofm_btn', disabled: smsBusy || waitSeconds > 0 || smsPhone.trim() === '',
              onClick: async () => {
                setSmsBusy(true); setSmsMessage('')
                try {
                  // 15s 超时兜底：api() 的 8s 兜底不覆盖这里的裸 fetch，
                  // 挂起会让 smsBusy 永久 true、按钮锁死（2026-11-01 审计）。
                  const response = await fetch(`/api/channel-pack/login/autoclaw/send?flow=${encodeURIComponent(embeddedLogin.flowId)}`, {
                    method: 'POST', headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ phone: smsPhone }),
                    signal: AbortSignal.timeout(15_000),
                  })
                  const value = await response.json().catch(() => null)
                  if (value?.ok === true) { setSmsSentAt(Date.now()); setSmsMessage('') }
                  else setSmsMessage(value?.message ?? '发送失败')
                } catch (error) { setSmsMessage(error instanceof Error ? error.message : String(error)) }
                finally { setSmsBusy(false) }
              },
            }, smsBusy ? '…' : waitSeconds > 0 ? t('chan.login.embedded.sent').replace('{s}', String(waitSeconds)) : t('chan.login.embedded.send'))),
          smsMessage === '' ? null : h('div', { className: 'ofm_embedmsg' }, smsMessage),
          h('button', {
            type: 'button', className: 'ofm_btn primary', disabled: smsBusy || smsCode.trim() === '' || smsPhone.trim() === '',
            onClick: async () => {
              setSmsBusy(true); setSmsMessage('')
              try {
                // 同 send：15s 超时兜底，防止按钮永久锁死。
                const response = await fetch(`/api/channel-pack/login/autoclaw/verify?flow=${encodeURIComponent(embeddedLogin.flowId)}`, {
                  method: 'POST', headers: { 'content-type': 'application/json' },
                  body: JSON.stringify({ code: smsCode }),
                  signal: AbortSignal.timeout(15_000),
                })
                const value = await response.json().catch(() => null)
                if (value?.ok !== true) setSmsMessage(value?.message ?? '登录失败')
              } catch (error) { setSmsMessage(error instanceof Error ? error.message : String(error)) }
              finally { setSmsBusy(false) }
            },
          }, smsBusy ? '…' : t('chan.login.embedded.submit')))
      })()

      const modal = login === null ? null : h('div', { className: 'ofm_scrim' },
        h('div', { className: 'ofm_modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('chan.login.title').replace('{name}', channel.name) },
          h('div', { className: 'ofm_modalhead' }, t('chan.login.title').replace('{name}', channel.name)),
          h('div', { className: 'ofm_modalbody ofm_loginbody' },
            embeddedBody !== null ? embeddedBody : h('div', { className: 'ofm_loginbody' },
              h('div', { className: 'ofm_loginstep' }, h('b', null, '1'), h('span', null, t('chan.login.step1'))),
              h('div', { className: 'ofm_loginstep' }, h('b', null, '2'), h('span', null, t('chan.login.step2'))),
              login.url === '' ? null : h('code', { className: 'ofm_mono', style: { wordBreak: 'break-all', whiteSpace: 'pre-wrap' } }, login.url),
              h('p', { className: 'ofm_note ofm_scanline' }, t('chan.login.waiting')))),
          h('div', { className: 'ofm_modalfoot' },
            embeddedLogin === null && login.url !== '' ? h('a', { className: 'ofm_btn primary', href: login.url, target: '_blank', rel: 'noreferrer noopener' }, t('chan.login.open')) : null,
            h('button', { type: 'button', className: 'ofm_btn ghost', onClick: () => { setLogin(null); setSmsMessage(''); setSmsCode('') } }, t('chan.login.cancel')))))

      return h(Fragment, null, card, modal)
    }

    /**
     * 渠道账号导入导出（2026-12-07 用户需求）。
     *
     * ## 为什么是「账号 + 凭据」而不是整个渠道配置
     *
     * 用户划定的范围：只搬能登录的账号，模型开关、渠道排序、轮询策略一概不动。
     * 所以这里既不发 `settings` 的 PATCH，也不碰 `account.setStrategy` ——
     * 三条后端路由（/channel-export、/channel-import/preview、/channel-import）
     * 只读写 `state.json` 的 accounts 与 credentials。
     *
     * ## 为什么导入分两步
     *
     * 导入是覆盖性操作。先在服务端算一遍「会新增几个、更新几个、缺几条凭据」，
     * 用户看过再决定写不写。预览与落盘走同一份比对逻辑，不会两处不一致。
     *
     * ⚠️ 口令只在组件内存里过一遍：不写 localStorage、不进 URL、不留日志。
     */
    function ChannelTransferDialog(props) {
      const { t, mode, onClose, onDone } = props
      const [pass, setPass] = useState('')
      const [again, setAgain] = useState('')
      const [fileText, setFileText] = useState('')
      const [fileName, setFileName] = useState('')
      const [preview, setPreview] = useState(null)
      const [envelope, setEnvelope] = useState('')
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')

      const isExport = mode === 'export'

      const doExport = async () => {
        setError('')
        if (pass === '') { setError(t('chan.transfer.pass') + '…'); return }
        if (pass !== again) { setError(t('chan.transfer.pass.again')); return }
        setBusy(true)
        try {
          const value = await post('/channel-export', { passphrase: pass, confirmPassphrase: again }, RPC_TIMEOUT.write)
          // Blob + a.download：文件不经过后端，口令也就没有理由在服务端多留一秒。
          const blob = new Blob([value.file], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = value.filename
          document.body.appendChild(link)
          link.click()
          link.remove()
          setTimeout(() => URL.revokeObjectURL(url), 4000)
          /**
           * 成功即关闭（2026-12-07 用户实测反馈：「确定后弹窗没有关闭」）。
           *
           * 结论放在页面那行提示里，不留在弹窗里：导出已经把文件交出去了，
           * 弹窗留着只会挡住下面的渠道卡片；而导入成功后用户要看的正是卡片上
           * 的账号数有没有变。
           */
          onDone?.(t('chan.transfer.done.export')
            .replace('{accounts}', String(value.accounts ?? 0))
            .replace('{creds}', String(value.credentials ?? 0)))
          onClose?.()
        } catch (next) {
          setError(String(next?.message ?? next))
        } finally {
          setBusy(false)
        }
      }

      const doPreview = async () => {
        setError('')
        if (fileText === '') { setError(t('chan.transfer.import.file')); return }
        if (pass === '') { setError(t('chan.transfer.pass') + '…'); return }
        setBusy(true)
        try {
          const value = await post('/channel-import/preview', { envelope: fileText, passphrase: pass }, RPC_TIMEOUT.write)
          setPreview(value?.preview ?? null)
          setEnvelope(fileText)
        } catch (next) {
          setPreview(null)
          setError(String(next?.message ?? next))
        } finally {
          setBusy(false)
        }
      }

      const doImport = async () => {
        setError('')
        setBusy(true)
        try {
          const value = await post('/channel-import', { envelope, passphrase: pass, confirm: true }, RPC_TIMEOUT.write)
          // 同 doExport：结论交给页面那行提示，弹窗立即关闭 —— 用户接下来要看
          // 的是渠道卡片上的账号数，而不是盯着一个已经完成的操作。
          onDone?.(t('chan.transfer.done.import')
            .replace('{added}', String(value?.accounts?.added ?? 0))
            .replace('{updated}', String(value?.accounts?.updated ?? 0)))
          onClose?.()
        } catch (next) {
          setError(String(next?.message ?? next))
        } finally {
          setBusy(false)
        }
      }

      const pickFile = event => {
        const file = event?.target?.files?.[0]
        if (file === undefined) return
        setFileName(file.name)
        setPreview(null)
        setError('')
        const reader = new FileReader()
        reader.onload = () => setFileText(typeof reader.result === 'string' ? reader.result : '')
        reader.onerror = () => setError(t('chan.transfer.import.file'))
        reader.readAsText(file)
      }

      const previewLine = preview === null ? null : t('chan.transfer.import.preview')
        .replace('{added}', String(preview.accounts?.added ?? 0))
        .replace('{updated}', String(preview.accounts?.updated ?? 0))
        .replace('{creds}', String(preview.credentials?.available ?? 0))
        .replace('{providers}', (preview.providers ?? []).join('、') || '—')

      return h('div', { className: 'ofm_scrim', onClick: event => { if (event.target === event.currentTarget) onClose() } },
        h('div', { className: 'ofm_modal', role: 'dialog', 'aria-modal': 'true',
          'aria-label': isExport ? t('chan.transfer.export.title') : t('chan.transfer.import.title') },
          h('div', { className: 'ofm_modalhead' }, isExport ? t('chan.transfer.export.title') : t('chan.transfer.import.title')),
          h('div', { className: 'ofm_modalbody' },
            isExport ? h('p', { className: 'ofm_note ofm_warnline' }, t('chan.transfer.export.warn')) : null,
            !isExport ? h('div', { className: 'ofm_field' },
              h('label', null, t('chan.transfer.import.file')),
              h('input', {
                className: 'ofm_input', type: 'file', accept: '.ofmkey,application/json',
                onChange: pickFile, disabled: busy,
              }),
              fileName === '' ? null : h('div', { className: 'ofm_note' }, fileName)) : null,
            h('div', { className: 'ofm_field' },
              h('label', null, t('chan.transfer.pass')),
              h('input', {
                className: 'ofm_input', type: 'password', value: pass, autoComplete: 'new-password',
                disabled: busy, onChange: event => setPass(event.target.value),
              })),
            isExport ? h('div', { className: 'ofm_field' },
              h('label', null, t('chan.transfer.pass.again')),
              h('input', {
                className: 'ofm_input', type: 'password', value: again, autoComplete: 'new-password',
                disabled: busy, onChange: event => setAgain(event.target.value),
              })) : null,
            h('p', { className: 'ofm_note' }, t('chan.transfer.pass.hint')),
            previewLine === null ? null : h('p', { className: 'ofm_note' }, previewLine),
            preview !== null && preview.credentials?.serviceAvailable === false
              ? h('p', { className: 'ofm_note ofm_warnline' }, t('chan.transfer.import.nocreds')) : null,
            preview !== null && (preview.credentials?.missing ?? 0) > 0
              ? h('p', { className: 'ofm_note ofm_warnline' }, t('chan.transfer.import.missing')
                .replace('{count}', String(preview.credentials.missing))) : null,
            error === '' ? null : h('div', { className: 'ofm_callout ofm_error' }, error)),
          h('div', { className: 'ofm_modalfoot' },
            h('button', { type: 'button', className: 'ofm_btn ghost', onClick: onClose, disabled: busy },
              t('chan.transfer.cancel')),
            isExport
              ? h('button', { type: 'button', className: 'ofm_btn primary', onClick: () => void doExport(), disabled: busy },
                busy ? t('chan.transfer.busy') : t('chan.transfer.export'))
              : preview === null
                ? h('button', { type: 'button', className: 'ofm_btn primary', onClick: () => void doPreview(), disabled: busy },
                  busy ? t('chan.transfer.busy') : t('chan.transfer.import'))
                : h('button', { type: 'button', className: 'ofm_btn primary', onClick: () => void doImport(), disabled: busy },
                  busy ? t('chan.transfer.busy') : t('chan.transfer.confirm')))))
    }

    function ChannelsPage(props) {
      const { t, ctx, summary } = props
      const { available, rpc } = useChannelRpc(ctx)
      // The pack runs a daily auto check-in engine across the credit channels;
      // this page is where it is switched and watched (usage.autoCheckin).
      const [auto, setAuto] = useState(undefined)
      const loadAuto = useCallback(async () => {
        if (!available) return
        try { const value = await rpc('usage.autoCheckin', {}, RPC_TIMEOUT.probe); setAuto(value?.autoCheckin ?? null) } catch { setAuto(null) }
      }, [available, rpc])
      useEffect(() => { void loadAuto() }, [loadAuto])
      // OFM Lite：账号轮询开关已从渠道页移除（用户 2026-12-16 要求。
      // 后端账号池策略仍由 channel-pack 自己的 state.json 决定，界面不再切换。
      /**
       * 导入导出弹窗：`null` = 关闭，`'export'` / `'import'` = 当前模式。
       *
       * 弹窗挂在页面根部（与登录弹窗同一层），而不是塞进顶部那行。
       */
      const [transferMode, setTransferMode] = useState(null)
      /**
       * 导入导出的结果提示 + 4 秒自动清除。
       *
       * 与 `ChannelCard` 的成功提示同一口径（那边是 `noticeTimer`）：成功类
       * 文案必须自己消失，否则会一直挂着，看起来像还没做完。
       */
      const [transferNotice, setTransferNotice] = useState('')
      const transferNoticeTimer = useRef(null)
      const showTransferNotice = useCallback(message => {
        setTransferNotice(typeof message === 'string' ? message : '')
        if (transferNoticeTimer.current) clearTimeout(transferNoticeTimer.current)
        if (typeof message === 'string' && message !== '') {
          transferNoticeTimer.current = setTimeout(() => {
            setTransferNotice('')
            transferNoticeTimer.current = null
          }, 5000)
        }
      }, [])
      useEffect(() => () => {
        if (transferNoticeTimer.current) clearTimeout(transferNoticeTimer.current)
      }, [])
      const toggleAuto = async () => {
        try { const value = await rpc('usage.autoCheckin', { enabled: auto?.enabled !== true }, RPC_TIMEOUT.write); setAuto(value?.autoCheckin ?? null) } catch { /* the status refresh tells */ }
      }
      const [statuses, setStatuses] = useState(undefined)
      const [error, setError] = useState('')
      const pack = summary?.channels ?? { state: 'pending', error: '' }
      // The pack is what answers this page's RPC, so *the RPC answering* is the
      // readiness signal — the summary's `channels` bit can be a step behind:
      // it is read when the page mounts, while the pack's dynamic import may
      // still be in flight, and a page that trusted it would show an empty grid
      // for as long as that stale read lasted. The summary state is then only
      // the failure *reason* when the probes never come back.
      const [ready, setReady] = useState(pack.state === 'ready')

      const statusGeneration = useRef(0)
      const statusRetry = useRef(null)
      const statusRequest = useRef(0)
      const statusApplied = useRef(0)
      const loadStatus = useCallback(async (attempt = 0, generation = statusGeneration.current) => {
        if (attempt === 0) { clearTimeout(statusRetry.current); statusRetry.current = null }
        if (!available) return
        const request = ++statusRequest.current
        const transport = channelTransport(rpc)
        const current = () => generation === statusGeneration.current && request >= statusApplied.current
          && sameChannelTransport(transport, channelTransport(rpc))
        try {
          const value = await rpc('provider.status', { providers: CHANNEL_PROVIDERS.map(row => row.id) })
          if (!current()) return
          statusApplied.current = request
          setStatuses(value?.statuses ?? {})
          setReady(true)
          setError('')
        } catch (err) {
          if (!current()) return
          // The pack imports asynchronously on a cold start; retry a bounded
          // few times before believing the failure and surfacing the reason.
          if (attempt < 4) {
            clearTimeout(statusRetry.current)
            statusRetry.current = setTimeout(() => { if (current()) void loadStatus(attempt + 1, generation) }, 4000)
            return
          }
          setError(String(err?.message ?? err))
        }
      }, [available, rpc])

      useEffect(() => {
        void loadStatus()
        return () => { statusGeneration.current++; clearTimeout(statusRetry.current); statusRetry.current = null }
      }, [loadStatus])
      // A second poll loop, slow: the pack pushes nothing for accounts changed
      // in another window, and a stale count on this page is the kind of quiet
      // wrongness that reads as a bug. Local actions refresh immediately.
      useEffect(() => {
        if (!available) return undefined
        const timer = setInterval(() => {
          void loadStatus()
          // 同一个节奏顺带重读签到台账：后台自动签到跑完后，账号行上的
          // 「今日已领」徽标最多 45 秒就跟上，不用刷新页面。
          void loadAuto()
        }, 45_000)
        return () => clearInterval(timer)
      }, [available, loadStatus, loadAuto])

      // onChanged 下传给 15 张 ChannelCard；真正的广播在卡片里发（那里才有
      // channel 闭包），且事件带 provider —— 一次登录/领赏只有本渠道卡片响应，
      // 其余 19 张不再各自发起 credits.balances（2026-11-01 复审）。
      const onChanged = useCallback(() => {
        void loadStatus()
      }, [loadStatus])

      const onError = useCallback((channel, err) => {
        const reason = String(err?.message ?? err)
        showToast({ title: t('chan.error').replace('{reason}', reason).slice(0, 120), body: channel.name, tone: 'warn' })
      }, [t])

      const connected = statuses === undefined ? 0 : CHANNEL_PROVIDERS.filter(row => (statuses[row.id]?.accounts?.enabled ?? 0) > 0).length
      const failed = !ready && pack.state === 'failed'

      /**
       * 「异常汇总」：跨渠道拉当前仍在生效的模型限流。
       *
       * 用户的实际场景是 4 账号 × 2 模型交叉限流（a 缺 hy3、b 缺 ds、
       * c 缺 hy3、d 缺 ds）—— 这种二维状态放进账号界面或模型界面都会丢信息，
       * 而 15 个渠道要逐个点开才能发现有谁被限。故单独汇总成一个板块，
       * 放在渠道列表下方。
       */
      const [anomalies, setAnomalies] = useState([])
      const loadAnomalies = useCallback(async () => {
        if (!available) return
        try {
          const value = await rpc('account.anomalies', {}, RPC_TIMEOUT.probe)
          setAnomalies(Array.isArray(value?.anomalies) ? value.anomalies : [])
        } catch { setAnomalies([]) }
      }, [available, rpc])
      useEffect(() => {
        void loadAnomalies()
        // 与状态轮询同节奏（45 秒），限流解禁后板块自动收缩。
        const timer = setInterval(() => { void loadAnomalies() }, 45_000)
        return () => clearInterval(timer)
      }, [loadAnomalies])

      return h('div', { className: 'ofm_page' },
        h('header', { className: 'ofm_hero ofm_glass' },
          h('div', { className: 'ofm_pagehead' },
            h('div', { className: 'ofm_pagetitle ofm_pagetitle_chan' },
              h('h2', null, t('chan.title')),
              // 2026-11-07（用户）：副标题与「已接入 N/M」「账号 M」同一行齐平。
              h('div', { className: 'ofm_subrow' },
                h('p', { className: 'ofm_pagesub' }, t('chan.sub')),
                h('div', { className: 'ofm_subpills' },
                  h(Pill, { strong: true, tone: ready ? 'ok' : failed ? 'err' : 'warn' },
                    ready ? `${connected}/${CHANNEL_PROVIDERS.length} ${t('chan.state.on')}` : t('chan.state.off')),
                  h(Pill, null, `${t('chan.meta.accounts')} ${statuses === undefined ? '—' : CHANNEL_PROVIDERS.reduce((sum, row) => sum + (statuses[row.id]?.accounts?.enabled ?? 0), 0)}`))))),
          auto == null ? null : h('div', { className: 'ofm_row ofm_autorow' },
            h(Switch, { checked: auto.enabled === true, label: t('chan.auto.title'), onChange: () => void toggleAuto() }),
            h(Pill, { tone: auto.running === true ? 'warn' : auto.ranToday === true ? 'ok' : '' },
              auto.running === true ? t('chan.auto.running') : auto.ranToday === true ? t('chan.auto.ran') : t('chan.auto.off')),
            /*
             * 汇总改为「今日 N 个渠道 M 个账号领取 xxx分」（用户 2026-10-27：
             * 「自动卡片不再只看上次结果」）。
             *
             * ⚠️ 数据取自逐账号明细（auto.results），**不再**解析 lastResult 那句
             * 自然语言 —— 那是上一轮的历史字符串，措辞一变就解析不出来，而且它
             * 不含「哪些账号」。明细里两样都有。
             */
            (() => {
              const rows = Array.isArray(auto.results) ? auto.results : []
              if (rows.length === 0) {
                // 没有明细（今天没跑过 / 旧文档）时退回上一轮那句结果，
                // 至少还能看到发生了什么。
                return typeof auto.lastResult === 'string' && auto.lastResult !== ''
                  ? h('span', { className: 'ofm_note', title: auto.lastResult }, t('chan.auto.last').replace('{result}', auto.lastResult.length > 60 ? `${auto.lastResult.slice(0, 60)}…` : auto.lastResult))
                  : null
              }
              const claimedRows = rows.filter(row => row.outcome === 'claimed')
              const channelCount = new Set(claimedRows.map(row => row.provider)).size
              // 按单位分别累加：token 与积分不能相加（见 credits.ts 的 totalByUnit 说明）。
              let credit = 0; let token = 0
              for (const row of claimedRows) {
                const amount = Number(row.amount)
                if (!Number.isFinite(amount) || amount <= 0) continue
                if (row.unit === 'token') token += amount; else credit += amount
              }
              const amounts = [
                credit > 0 ? `${credit.toLocaleString()}${t('chan.unit.credit')}` : '',
                token > 0 ? `${formatTokens(token)}token` : '',
              ].filter(Boolean).join(' ')
              const text = amounts === ''
                ? t('chan.auto.summaryNone').replace('{channels}', String(channelCount))
                : t('chan.auto.summary')
                  .replace('{channels}', String(channelCount))
                  .replace('{accounts}', String(claimedRows.length))
                  .replace('{amounts}', amounts)
              return h('span', { className: 'ofm_note' }, text)
            })(),
            /*
             * ★ 账号导入导出（2026-12-07 用户需求）—— 与轮询开关同一行，
             * 靠右对齐。只在有 RPC 时出现：这两个按钮做的事全在后端。
             */
            available
              ? h('div', { className: 'ofm_transferbar' },
                h('button', {
                  type: 'button', className: 'ofm_btn ghost small',
                  onClick: () => setTransferMode('export'),
                }, t('chan.transfer.export')),
                h('button', {
                  type: 'button', className: 'ofm_btn ghost small',
                  onClick: () => setTransferMode('import'),
                }, t('chan.transfer.import')))
              : null)),
        failed ? h('div', { className: 'ofm_callout ofm_error' },
          h('div', null, t('chan.pack.failed').replace('{reason}', pack.error ?? ''), h('div', { className: 'ofm_note' }, t('chan.pack.hint')))) : null,
        !available ? h('div', { className: 'ofm_callout' }, h('div', null, t('chan.rpc.unavailable'))) : null,
        /*
         * 卡片网格 + 两张汇总表统一装进 ofm_chanstack（flex + gap:14px）。
         *
         * 用户 2026-10-28：「能不能像两个渠道卡片之间的间隙一样，渠道离异常汇总、
         * 签到结果离异常汇总距离一样」—— 卡片之间是 14px，而 ofm_page 的 flex gap
         * 是 20px、面板自身又有 margin-top:14px，于是「卡片→汇总」20px、
         * 「汇总→汇总」34px，都比 14px 大，看起来疏远。装进本容器后三者统一 14px。
         */
        h('div', { className: 'ofm_chanstack' },
          !ready ? h('div', { className: 'ofm_chanwrap' },
            [0, 1, 2].map(index => h('div', { className: 'ofm_skel', key: index, style: { minHeight: 168 } }))) : null,
          ready ? h('div', { className: 'ofm_chanwrap' }, CHANNEL_PROVIDERS.map((channel, cardIndex) => h(ChannelCard, {
            key: channel.id,
            cardIndex,
            channel,
            status: statuses?.[channel.id],
            rpc: available ? rpc : null,
            t,
            onError,
            onChanged,
            // 「今日已领」徽标的数据源（逐账号台账）。所有可签到渠道共用这一份，
            // 见 ChannelCard.todayClaimed。
            auto,
            onAutoRefresh: loadAuto,
          }))) : null,
          anomalies.length === 0 ? null : h(AnomalyPanel, {
            anomalies,
            channelName: id => CHANNEL_PROVIDERS.find(row => row.id === id)?.name ?? id,
            t,
          }),
          /*
           * 签到结果表格（用户 2026-10-27）：排在异常汇总之后，两者都是
           * 「15 个渠道下方」的汇总板块，视觉同源。
           * ⚠️ 组件内部在没有行时自己返回 null，这里不用再判一次。
           */
          h(CheckinPanel, {
            results: Array.isArray(auto?.results) ? auto.results : [],
            channelName: id => CHANNEL_PROVIDERS.find(row => row.id === id)?.name ?? id,
            t,
          })),
        error !== '' && !failed ? h('p', { className: 'ofm_note' }, `${t('chan.error').replace('{reason}', error)}`) : null,
        /**
         * 导入导出的**结果提示**（2026-12-07 用户实测：「确定后弹窗没有关闭」）。
         *
         * 结论放在页面上而不是弹窗里：弹窗一完成就关，用户接下来要看的是渠道
         * 卡片上的账号数有没有变。4 秒后自动消失，与其它成功提示同一口径
         *（见 ChannelCard 的 noticeTimer），不会长期占版面。
         */
        transferNotice === '' ? null : h('div', { className: 'ofm_callout ofm_transfernotice' }, transferNotice),
        /**
         * 导入导出弹窗。挂在这里而不是顶部那行：`.ofm_scrim` 是 fixed 覆盖层，
         * 挂在 inline-flex 容器里会和开关抢行高，也会被父容器的 overflow 裁掉。
         */
        transferMode === null ? null : h(ChannelTransferDialog, {
          t,
          mode: transferMode,
          onClose: () => setTransferMode(null),
          // 成功回调：刷新账号状态 + 把结论写到页面提示上。
          onDone: message => {
            showTransferNotice(message)
          },
        }))
    }

    /**
     * 「异常汇总」表格（用户 2026-10-27 要求，放在 16 个渠道卡片下方）。
     *
     * ## 为什么是表格
     *
     * 用户的实际场景是「账号 × 模型」二维状态（4 账号 × 2 模型交叉限流）。
     * 之前的徽标行在信息密度上不够：看不出哪列是什么、无法横向对比。
     * 改成表格后与「模型」板块的视觉语言一致，且每列语义明确：
     *
     * ```
     * 渠道      账号              异常类型  异常模型              解封时间      剩余时间
     * workbuddy workbuddy/bxwl5   限流      deepseek-v4.1-flash  10月30日09:18 5小时49分
     * workbuddy workbuddy/1768…   限流      全部模型              10月30日10:10 4小时57分
     * ```
     *
     * ## 只列限流，不列「账号封禁」
     *
     * 数据层没有账号级封禁：`pool.permanentLocked(provider)` 是**渠道级**开关
     * （Loomy 的「锁定永久积分」，防误烧），语义与「账号被封」不同。
     *
     * ## 两类语义
     *
     * - `modelName === undefined` → 该账号**全部模型**都被限（"整个用不了"）；
     * - 有 `modelName` → 只有该模型被限。
     */
    function AnomalyPanel(props) {
      const { anomalies, channelName, t } = props
      // 默认**折叠**（用户 2026-10-28 要求）：这个板块只在限流/异常时才出现，
      // 但它排在 20 张渠道卡片下方，展开的表格会把版面拉得很长。标题行本来就
      // 带着条目数徽标，折叠时也能一眼看出「有几条」。
      const [open, setOpen] = useState(false)

      /** 解封时刻：`10月30日09:18`（跨年时补年份，避免歧义）。 */
      const absolute = ms => {
        const at = new Date(ms)
        const hhmm = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`
        const md = `${at.getMonth() + 1}月${at.getDate()}日`
        const sameYear = at.getFullYear() === new Date().getFullYear()
        return sameYear ? `${md}${hhmm}` : `${at.getFullYear()}年${md}${hhmm}`
      }

      /**
       * 剩余时长：`5小时49分` / `3天2小时` / `<1分钟`。
       *
       * ⚠️ 刻意不显示秒：这个板块 45 秒才刷新一次，显示秒会立刻过期，
       * 让人以为卡住了。分钟粒度与刷新节奏匹配。
       */
      const remaining = ms => {
        const left = ms - Date.now()
        if (left <= 0) return t('chan.anomaly.expired')
        const minutes = Math.floor(left / 60_000)
        if (minutes < 1) return t('chan.anomaly.underMinute')
        const days = Math.floor(minutes / (60 * 24))
        const hours = Math.floor((minutes % (60 * 24)) / 60)
        const mins = minutes % 60
        const parts = []
        if (days > 0) parts.push(`${days}${t('chan.anomaly.day')}`)
        if (hours > 0) parts.push(`${hours}${t('chan.anomaly.hour')}`)
        if (days === 0) parts.push(`${mins}${t('chan.anomaly.minute')}`)
        return parts.join('')
      }

      return h('section', { className: 'ofm_anomaly' },
        h('button', {
          type: 'button', className: 'ofm_anomalyhead',
          'aria-expanded': open ? 'true' : 'false',
          onClick: () => setOpen(!open),
        },
          h('span', { className: 'ofm_anomalytitle' },
            h('span', { className: 'ofm_anomalydot', 'aria-hidden': 'true' }),
            t('chan.anomaly.title'),
            h('span', { className: 'ofm_anomalycount' }, String(anomalies.length))),
          h('span', { className: 'ofm_anomalychev', 'aria-hidden': 'true' }, open ? '▾' : '▸')),
        open ? h('div', { className: 'ofm_anomalyscroll' },
          h('div', { className: 'ofm_anomalyheadrow', role: 'row' },
            h('span', { className: 'ofm_anomalycell', role: 'columnheader' }, t('chan.anomaly.col.channel')),
            h('span', { className: 'ofm_anomalycell', role: 'columnheader' }, t('chan.anomaly.col.account')),
            h('span', { className: 'ofm_anomalycell', role: 'columnheader' }, t('chan.anomaly.col.kind')),
            h('span', { className: 'ofm_anomalycell', role: 'columnheader' }, t('chan.anomaly.col.model')),
            h('span', { className: 'ofm_anomalycell', role: 'columnheader' }, t('chan.anomaly.col.until')),
            h('span', { className: 'ofm_anomalycell', role: 'columnheader' }, t('chan.anomaly.col.remaining'))),
          h('div', { className: 'ofm_anomalybody', role: 'rowgroup' },
            anomalies.map((row, index) => h('div', {
              className: 'ofm_anomalyrow', role: 'row',
              key: `${row.provider}:${row.accountId}:${row.modelName ?? '*'}:${index}`,
            },
              h('span', { className: 'ofm_anomalycell channel', role: 'cell' }, channelName(row.provider)),
              h('span', { className: 'ofm_anomalycell account', role: 'cell', title: row.accountId }, row.accountName),
              h('span', { className: 'ofm_anomalycell', role: 'cell' },
                h('span', {
                  className: 'ofm_anomalykind'
                    + (row.kind === 'risk-blocked' ? ' risk' : row.kind === 'verification-blocked' ? ' verify' : ''),
                  title: row.kind === 'verification-blocked' ? t('chan.anomaly.verifyHint') : undefined,
                },
                  row.kind === 'risk-blocked' ? t('chan.anomaly.riskBlocked')
                    : row.kind === 'verification-blocked' ? t('chan.anomaly.verifyBlocked')
                      : t('chan.anomaly.rateLimit'))),
              h('span', {
                className: 'ofm_anomalycell ' + (row.modelName === undefined ? 'allmodels' : 'model'),
                role: 'cell', title: row.modelName ?? '',
              }, row.kind === 'risk-blocked' || row.kind === 'verification-blocked' ? '—'
                : row.modelName === undefined ? t('chan.anomaly.allModels') : row.modelName),
              /**
               * ⚠ 「验证受阻」是**已经发生的时刻**，不是冷却截止时刻 —— 没有
               * 「剩余等待」这回事（装好浏览器随时可再试）。显示成剩余时间会让
               * 用户白等一个不存在的冷却，所以两列都改成「上次发生」+「—」。
               */
              /**
               * 解封时间一律显示 `resetAtMs`。
               *
               * 上游**没给**解封时间的错误（`verification-blocked` 这类「我们这侧
               * 缺件」的现场），后端按 `happenedAtMs + 1 小时` 折算出一个解封
               * 时刻填进 `resetAtMs`（用户 2026-11-04 定的规则：「实际上没有给
               * 解封时间的错误，按照 1 个小时来显示」）。
               *
               * 这样一来这一列只有一种语义 —— 解封时间 —— 不再需要按 kind 分叉
               * 渲染，也不会再出现「显示一个早就过去的时刻却不过期」。
               */
              h('span', {
                className: 'ofm_anomalycell until', role: 'cell',
                title: row.kind === 'verification-blocked' ? t('chan.anomaly.verifyHint') : undefined,
              }, absolute(row.resetAtMs)),
              h('span', { className: 'ofm_anomalycell remaining', role: 'cell' },
                remaining(row.resetAtMs)))))) : null)
    }

    /**
     * 签到结果表格（用户 2026-10-27）。
     *
     * 形态按用户给的截图：「领取成功 / 领取异常 × 渠道 × 账号 × 积分」。
     * 与 `AnomalyPanel` 同一套视觉语言（白底灰框、可折叠、表头内高光），
     * 因为它就排在渠道卡片下方、紧挨着异常汇总。
     *
     * ⚠️ 分组而不是按渠道横向铺开：渠道数量会变（20 个里今天跑了 11 个），
     * 横向铺开会随渠道增减而抖动列宽；按「结果分组 + 每行一个账号」纵向排，
     * 列宽只受声明控制（与 AnomalyPanel 同样的教训）。
     */
    function CheckinPanel(props) {
      const { channelName, t } = props
      /**
       * ★ 按「渠道 + 账号」去重（2026-11-04 用户报「签到结果栏炸了，一堆签到结果」）。
       *
       * 根因在后端（写回时把其他渠道的行重复收进了 `merged`），已在
       * `auto-checkin.ts` 修掉并加了回归用例；这里保留一层**渲染侧兜底**：
       * 面板是最后一个能拦住脏数据的地方，历史文档、旧版本写下的行、
       * 将来再有人改坏合并逻辑，都不该让用户看到同一条记录出现三次。
       *
       * 后写覆盖先写 —— 与后端 `mergeAccountResult` 的「最近一次为准」同语义。
       */
      const results = (() => {
        const raw = Array.isArray(props.results) ? props.results : []
        const seen = new Map()
        for (const row of raw) {
          if (row === null || typeof row !== 'object') continue
          seen.set(`${row.provider}\u0000${row.accountId}`, row)
        }
        return [...seen.values()]
      })()
      // 默认**折叠**（用户 2026-10-28 要求）：签到明细是「事后核对」用的，
      // 平时不需要占版面；摘要（今日 N 个渠道 / M 个账号 / 领取总额）在渠道卡片
      // 的自动签到板块里已经有了，这里折叠不丢信息。
      const [open, setOpen] = useState(false)

      /** 金额格式：token 走 M/K 缩写，积分走千分位（与渠道卡片同一口径）。 */
      const formatAmount = row => {
        const value = Number(row.amount)
        if (!Number.isFinite(value) || value <= 0) return ''
        if (row.unit === 'token') return `+${formatTokens(value)}token`
        // credit 金额原先裸数字（审查 2026-11-05）：与 token 侧不一致，补单位。
        return `+${value.toLocaleString()}${t('chan.unit.credit')}`
      }

      const claimed = results.filter(row => row.outcome === 'claimed')
      const abnormal = results.filter(row => row.outcome === 'failed')
      // 「今日已领」既不是收益也不是异常：单独一组，避免用户以为今天白跑了。
      const already = results.filter(row => row.outcome === 'already-claimed')
      const skipped = results.filter(row => row.outcome === 'skipped')

      /**
       * 渲染一组（表头 + 该组所有行）。
       *
       * ⚠️ 空组必须返回 **`[]` 而不是 `null`**：调用处是 `...group(...)`，
       * 展开 `null` 会抛 `TypeError: ... is not iterable`，整个设置页白屏。
       * （2026-10-27 实际踩过：只要有任意一组为空就崩 —— 而「今天没有失败
       * 的渠道」是常态，所以这个 bug 必然触发。）
       */
      const group = (rows, label, className) => rows.length === 0 ? [] : [
        h('div', { className: 'ofm_checkinheadrow', role: 'row', key: `${className}-head` },
          h('span', { className: 'ofm_checkincell', role: 'columnheader' }, ''),
          h('span', { className: 'ofm_checkincell', role: 'columnheader' }, t('chan.checkin.col.channel')),
          h('span', { className: 'ofm_checkincell', role: 'columnheader' }, t('chan.checkin.col.account')),
          h('span', { className: 'ofm_checkincell', role: 'columnheader' }, t('chan.checkin.col.amount')),
          h('span', { className: 'ofm_checkincell', role: 'columnheader' }, t('chan.checkin.col.detail'))),
        ...rows.map((row, index) => h('div', {
          className: 'ofm_checkinrow', role: 'row',
          key: `${className}:${row.provider}:${row.accountId}:${index}`,
        },
          h('span', { className: 'ofm_checkincell', role: 'cell' },
            h('span', { className: `ofm_checkinkind ${className}` }, label)),
          h('span', { className: 'ofm_checkincell channel', role: 'cell' }, channelName(row.provider)),
          h('span', { className: 'ofm_checkincell account', role: 'cell', title: row.accountId }, row.accountName),
          h('span', { className: 'ofm_checkincell amount', role: 'cell' },
            className === 'claimed'
              // ★ 绿色底徽章（用户 2026-10-27：「+100 +1000 这些都用绿色的底色，
              //   如 zcode 的额度显示效果一样」）。复用 `ofm_creditbadge strong`
              //   与 `ofm_quotabadge` —— zcode 余量用的就是这两个类，视觉一致。
              ? h('span', { className: 'ofm_creditbadge strong ofm_quotabadge' }, formatAmount(row))
              : null),
          h('span', { className: 'ofm_checkincell detail', role: 'cell', title: row.message ?? '' },
            row.message ?? ''))),
      ]

      const rows = [
        ...group(claimed, t('chan.checkin.claimed'), 'claimed'),
        ...group(already, t('chan.checkin.already'), 'already'),
        ...group(abnormal, t('chan.checkin.failed'), 'failed'),
        ...group(skipped, t('chan.checkin.skipped'), 'skipped'),
      ]

      if (rows.length === 0) return null
      return h('section', { className: 'ofm_checkin' },
        h('button', {
          type: 'button', className: 'ofm_checkinhead',
          'aria-expanded': open ? 'true' : 'false',
          onClick: () => setOpen(!open),
        },
          h('span', { className: 'ofm_checkintitle' },
            h('span', { className: 'ofm_checkindot', 'aria-hidden': 'true' }),
            t('chan.checkin.title'),
            h('span', { className: 'ofm_checkincount' }, String(results.length))),
          h('span', { className: 'ofm_checkinchev', 'aria-hidden': 'true' }, open ? '▾' : '▸')),
        open ? h('div', { className: 'ofm_checkinscroll' },
          h('div', { className: 'ofm_checkinbody', role: 'rowgroup' }, rows)) : null)
    }

    // ── groups page (data-only groups; no DSH provider registration) ──────────
    const CUSTOM_LIMIT = 8
    function ProvidersPage(props) {
      const { t, data, apply, busy } = props
      const groups = Array.isArray(data.groups) ? data.groups : []
      const [draft, setDraft] = useState(null)
      const [query, setQuery] = useState('')
      const rows = useMemo(() => new Map((data.catalog ?? []).map(row => [row.id, row])), [data.catalog])
      const pool = useMemo(() => (data.catalog ?? []).filter(row => {
        const q = query.trim().toLowerCase()
        return q === '' || String(row.name).toLowerCase().includes(q) || row.id.toLowerCase().includes(q)
      }), [data.catalog, query])
      const families = useMemo(() => {
        const map = new Map()
        const rest = []
        const keyOf = row => {
          const fromName = String(row.name ?? '').trim().toLowerCase().match(/^[a-z]+/)
          if (fromName !== null) return fromName[0]
          const fromId = String(row.id ?? '').replace(/^merged:/, '').toLowerCase().match(/^[a-z]+/)
          return fromId === null ? null : fromId[0]
        }
        for (const row of pool) {
          const key = keyOf(row)
          if (key === null) { rest.push(row); continue }
          if (!map.has(key)) map.set(key, [])
          map.get(key).push(row)
        }
        const buckets = []
        for (const [key, list] of map) buckets.push({ key, label: key.toUpperCase(), rows: list })
        buckets.sort((a, b) => b.rows.length - a.rows.length || a.key.localeCompare(b.key))
        if (rest.length > 0) {
          rest.sort((a, b) => String(a.name).localeCompare(String(b.name)))
          buckets.push({ key: '__other', label: t('groups.other'), rows: rest })
        }
        return buckets
      }, [pool, t])
      const chosen = new Set(draft?.models ?? [])
      const shortName = id => String(rows.get(id)?.name ?? id.replace(/^merged:/, ''))
      const editing = draft !== null && groups.some(group => group.id === draft.id)
      const startNew = () => { setQuery(''); setDraft({ id: `ofm-${Date.now().toString(36)}`, name: '', models: [] }) }
      const startEdit = group => { setQuery(''); setDraft({ id: group.id, name: group.name, models: [...group.models] }) }
      const stopEdit = () => { setQuery(''); setDraft(null) }
      const toggle = id => setDraft(current => current === null ? current : ({
        ...current,
        models: current.models.includes(id) ? current.models.filter(other => other !== id) : [...current.models, id],
      }))
      const toggleFamily = list => setDraft(current => {
        if (current === null) return current
        const ids = list.map(row => row.id)
        const on = ids.every(id => current.models.includes(id))
        return { ...current, models: on ? current.models.filter(id => !ids.includes(id)) : [...new Set([...current.models, ...ids])] }
      })
      const save = async () => {
        if (draft === null) return
        const name = draft.name.trim()
        if (name === '') return showToast({ title: t('groups.needName'), tone: 'warn' })
        if (draft.models.length === 0) return showToast({ title: t('groups.needModels'), tone: 'warn' })
        const result = await apply({ customProviders: [...groups.filter(group => group.id !== draft.id), { id: draft.id, name, models: draft.models }] })
        const dropped = Array.isArray(result?.droppedModels) ? result.droppedModels : []
        stopEdit()
        if (dropped.length > 0) showToast({ title: t('groups.savedWithDropped').replace('{n}', String(dropped.length)), body: dropped.join(' · '), tone: 'warn', holdMs: 8000 })
        else showToast({ title: t('groups.saved'), body: name })
      }
      const remove = async () => {
        if (draft === null) return
        await apply({ customProviders: groups.filter(group => group.id !== draft.id) })
        stopEdit()
        showToast({ title: t('groups.deleted') })
      }
      const toggleEnabled = group => apply({ customProviders: groups.map(other => other.id === group.id ? { ...other, enabled: other.enabled === false } : other) })
      const item = group => h('button', {
        type: 'button', key: group.id, className: 'ofm_gitem' + (group.enabled === false ? ' off' : ''),
        'aria-pressed': draft !== null && draft.id === group.id ? 'true' : 'false',
        title: group.enabled === false ? t('groups.offHint') : group.models.map(shortName).join(' · '),
        onClick: () => startEdit(group),
      },
      h('span', { className: 'ofm_gitemtop' },
        h('span', { className: 'ofm_gitemname' }, group.name),
        h('span', {
          type: 'button', role: 'switch', className: 'ofm_gswitch',
          'aria-checked': group.enabled !== false ? 'true' : 'false',
          'aria-label': t('groups.toggle'), title: t('groups.toggle'),
          onClick: event => { event.stopPropagation(); event.preventDefault(); toggleEnabled(group) },
        }),
        h('span', { className: 'ofm_gcount' }, String(group.models.length))),
      h('span', { className: 'ofm_gitemchips' },
        group.enabled === false ? h('span', { className: 'ofm_gchipmini off' }, t('groups.off')) : null,
        group.models.slice(0, 3).map(id => h('span', { className: 'ofm_gchipmini', key: id }, shortName(id))),
        group.models.length > 3 ? h('span', { className: 'ofm_gchipmini' }, t('groups.more').replace('{n}', String(group.models.length - 3))) : null))
      const addCard = h('button', {
        type: 'button', className: 'ofm_gitem add', disabled: busy || draft !== null || groups.length >= CUSTOM_LIMIT, onClick: startNew,
      }, t('groups.new'))
      const editor = draft === null ? null : h('div', { className: 'ofm_panel ofm_gedit' },
        h('div', { className: 'ofm_ghead' },
          h('span', { className: 'ofm_paneltitle' }, draft.name.trim() === '' ? t('groups.new') : draft.name.trim()),
          h('span', { className: 'ofm_gid' }, draft.id),
          h('span', { className: 'ofm_sec_hint' }, editing ? t('groups.editing') : t('groups.creating'))),
        h('div', { className: 'ofm_gname' },
          h('input', { className: 'ofm_input', placeholder: t('groups.namePh'), value: draft.name, maxLength: 40,
            onInput: event => { const value = event.target.value; setDraft(current => current === null ? current : { ...current, name: value }) } })),
        h('div', { className: 'ofm_gsearch' },
          h('input', { className: 'ofm_input', placeholder: t('groups.searchPh'), value: query, onInput: event => setQuery(event.target.value) }),
          h('button', { type: 'button', className: 'ofm_gmini', disabled: busy || draft.models.length === 0, onClick: () => setDraft(current => current === null ? current : { ...current, models: [] }) }, t('groups.clear'))),
        h('div', { className: 'ofm_gpicker' },
          families.length === 0
            ? h('p', { className: 'ofm_note' }, t('groups.noMatch'))
            : families.map(bucket => h('div', { className: 'ofm_gfam', key: bucket.key },
              h('div', { className: 'ofm_gfamhead' },
                h('span', { className: 'ofm_gfamname' }, bucket.label),
                h('span', { className: 'ofm_note' }, String(bucket.rows.length)),
                h('button', { type: 'button', className: 'ofm_gmini', onClick: () => toggleFamily(bucket.rows) }, bucket.rows.every(row => chosen.has(row.id)) ? t('groups.none') : t('groups.all'))),
              h('div', { className: 'ofm_gchips' }, bucket.rows.map(row => h('button', {
                type: 'button', key: row.id, className: 'ofm_chip', 'aria-pressed': chosen.has(row.id) ? 'true' : 'false',
                title: row.variantBase === '' ? row.id : `${row.id} — ${t('groups.variantHint').replace('{n}', String(row.variantBase).replace(/^merged:/, ''))}`,
                onClick: () => toggle(row.id),
              }, row.name)))))),
        h('div', { className: 'ofm_gfoot' },
          h('span', { className: 'ofm_gfootmeta' }, t('groups.selected').replace('{n}', String(draft.models.length))),
          editing ? h(Button, { kind: 'ghost', disabled: busy, onClick: remove }, t('groups.delete')) : null,
          h(Button, { kind: 'ghost', onClick: stopEdit }, t('groups.cancel')),
          h(Button, { disabled: busy, onClick: save }, t('groups.save'))))
      return h('div', { className: 'ofm_page' },
        h(PageHero, { title: t('groups.title'), sub: t('groups.sub') },
          h('div', { className: 'ofm_pills' },
            h(Pill, { strong: true }, t('groups.gcount').replace('{n}', String(groups.length)).replace('{max}', String(CUSTOM_LIMIT))),
            h(Pill, null, t('groups.poolCount').replace('{n}', String(pool.length))),
            h(Pill, { tone: 'ok' }, t('groups.hidden')))),
        h(Section, { title: t('groups.list'), hint: t('groups.limit').replace('{n}', String(CUSTOM_LIMIT)) },
          h('div', { className: 'ofm_ggrid' }, groups.map(item), groups.length >= CUSTOM_LIMIT ? null : addCard),
          groups.length === 0 ? h('p', { className: 'ofm_note' }, t('groups.empty')) : null),
        editor)
    }

    // ── gateway page ─────────────────────────────────────────────────────────
    function GatewayPage(props) {
      const { t, panel } = props
      const data = panel.data
      const [busy, setBusy] = useState(false)
      const [key, setKey] = useState('')
      const [keyShown, setKeyShown] = useState(false)
      const [notice, setNotice] = useState('')
      const [host, setHost] = useState(data?.host ?? '127.0.0.1')
      const [port, setPort] = useState(String(data?.port ?? 18600))
      useEffect(() => { if (data !== undefined) { setHost(data.host ?? '127.0.0.1'); setPort(String(data.port ?? 18600)) } }, [data?.host, data?.port])
      const apply = async patch => {
        setBusy(true); setNotice('')
        try { await post('/gateway/apply', patch); await panel.reload() }
        catch (error) { setNotice(String(error?.message ?? error)) }
        finally { setBusy(false) }
      }
      const showKey = async () => {
        try {
          if (keyShown) { setKeyShown(false); return }
          const result = await api('/gateway/key'); setKey(result.key ?? ''); setKeyShown(true)
        } catch (error) { setNotice(String(error?.message ?? error)) }
      }
      const rotate = async () => {
        setBusy(true); setNotice('')
        try { const result = await post('/gateway/rotate'); setKey(result.key ?? ''); setKeyShown(true); await panel.reload() }
        catch (error) { setNotice(String(error?.message ?? error)) }
        finally { setBusy(false) }
      }
      if (data === undefined) {
        return panel.status === 'error'
          ? h('div', { className: 'ofm_page' }, h(PageHero, { title: t('gw.title'), sub: t('gw.sub') }, null), h('div', { className: 'ofm_callout ofm_error' }, h('div', null, panel.error)), h(Button, { onClick: () => panel.reload() }, t('retry')))
          : h('div', { className: 'ofm_page' }, h(PageHero, { title: t('gw.title'), sub: t('gw.sub') }, null), h('p', { className: 'ofm_note' }, t('loading')))
      }
      return h('div', { className: 'ofm_page' },
        h(PageHero, { title: t('gw.title'), sub: t('gw.sub') }, null),
        notice !== '' ? h('div', { className: 'ofm_callout ofm_error' }, h('div', null, notice)) : null,
        h(Section, { title: t('gw.overview'), hint: data.running ? t('gw.running') : t('gw.stopped') },
          h('div', { className: 'ofm_panel' },
            h('div', { className: 'ofm_row' },
              h(Pill, { strong: true, tone: data.running ? 'ok' : 'warn' }, data.running ? t('gw.running') : t('gw.stopped')),
              h(Switch, { checked: data.enabled === true, label: t('gw.enabled'), disabled: busy, onChange: () => void apply({ enabled: data.enabled !== true }) })),
            data.error ? h('div', { className: 'ofm_callout ofm_error' }, h('div', null, t('gw.error').replace('{message}', data.error))) : null,
            h('div', { className: 'ofm_row' },
              h('label', { className: 'ofm_field' }, h('span', null, t('gw.host')),
                h('select', { className: 'ofm_input', value: host, onChange: e => setHost(e.target.value) },
                  h('option', { value: '127.0.0.1' }, t('gw.hostLocal')),
                  h('option', { value: '0.0.0.0' }, t('gw.hostLan')))),
              h('label', { className: 'ofm_field' }, h('span', null, t('gw.port')),
                h('input', { className: 'ofm_input', type: 'number', min: 0, max: 65535, value: port, onInput: e => setPort(e.target.value), style: { width: 120 } }))),
            h('div', { className: 'ofm_row' },
              h(Button, { disabled: busy, onClick: () => void apply({ host, port: Number(port) }) }, t('gw.apply')),
              data.addresses.length > 0 ? h('span', { className: 'ofm_note' }, `${t('gw.addresses')}: ${data.addresses.join(', ')}`) : null),
            h('p', { className: 'ofm_note' }, t('gw.addressHint')))),
        h(Section, { title: t('gw.keyTitle'), hint: t('gw.keyHint') },
          h('div', { className: 'ofm_panel' },
            h('div', { className: 'ofm_row' },
              h('span', { className: 'ofm_note' }, t('gw.keyLabel')),
              h('code', { className: 'ofm_mono' }, keyShown && key !== '' ? key : (data.hasKey === true ? '••••••••••••••••' : '—')),
              h(Button, { kind: 'ghost', disabled: busy, onClick: () => void showKey() }, keyShown ? t('gw.hide') : t('gw.show')),
              keyShown && key !== '' ? h(CopyButton, { t, text: key }) : null,
              h(Button, { kind: 'ghost', disabled: busy, onClick: () => { if (typeof window.confirm === 'function' && !window.confirm(t('gw.rotateConfirm'))) return; void rotate() } }, t('gw.rotate'))),
            data.hasKey !== true ? h('p', { className: 'ofm_note' }, t('gw.keyNone')) : null)),
        h(Section, { title: t('gw.groupTitle'), hint: t('gw.groupHint') },
          data.groups.length === 0 ? h('p', { className: 'ofm_note' }, t('gw.groupEmpty')) : null,
          h('div', { className: 'ofm_ggrid' }, data.groups.map(group => h('div', { className: 'ofm_gitem', key: group.id, style: { cursor: 'default' } },
            h('span', { className: 'ofm_gitemtop' },
              h('span', { className: 'ofm_gitemname' }, group.name),
              h(Pill, { tone: group.enabled ? 'ok' : '' }, group.enabled ? t('gw.groupEnabled') : t('gw.groupDisabled')),
              h('span', { className: 'ofm_gcount' }, t('gw.modelCount').replace('{n}', String(group.models.length)))),
            h('span', { className: 'ofm_gitemchips' },
              group.enabled
                ? h('code', { className: 'ofm_mono', style: { wordBreak: 'break-all' } }, group.url === '' ? '—' : group.url)
                : h('span', { className: 'ofm_gchipmini off' }, t('gw.disabledNoModels')),
              group.url !== '' ? h(CopyButton, { t, text: group.url }) : null),
            h('span', { className: 'ofm_note' }, group.id))))),
        h(Section, { title: t('gw.endpointTitle'), hint: t('gw.endpointHint') },
          h('p', { className: 'ofm_note' }, t('gw.security'))))
    }

    // ── maintenance strip (in channels header) ─────────────────────────────────
    function Maintenance(props) {
      const { t, meta, reloadMeta, settings, apply } = props
      const [reloading, setReloading] = useState(false)
      const [error, setError] = useState('')
      const hotReload = async () => {
        if (reloading) return
        setReloading(true); setError('')
        try { await post('/reload', undefined, 15_000); reloadMeta() }
        catch (err) { setError(t('reload.failed').replace('{reason}', String(err?.message ?? err))) }
        finally { setReloading(false) }
      }
      const autoOn = settings?.autoReloadWatch === true
      return h('span', { className: 'ofm_row', style: { gap: 8, flexWrap: 'wrap' } },
        h('span', { className: 'ofm_note' }, `v${meta?.version ?? '—'}`),
        h(Button, { kind: 'ghost', disabled: reloading, onClick: () => void hotReload() }, reloading ? t('reloading') : t('reload.now')),
        apply === undefined ? null : h(Switch, {
          checked: autoOn,
          label: t('reload.auto'),
          onChange: () => void apply({ autoReloadWatch: !autoOn }),
        }),
        error === '' ? null : h('span', { className: 'ofm_note' }, error))
    }

    // ── shell ─────────────────────────────────────────────────────────────────
    const TAB_KEY = 'ofm-lite.tab'
    const TABS = ['channels', 'groups', 'gateway']
    function Shell(props) {
      const { t, data, summary, meta } = props
      const [tab, setTab] = useState(() => {
        try { const saved = window.localStorage?.getItem(TAB_KEY); return TABS.includes(saved) ? saved : 'channels' } catch { return 'channels' }
      })
      useEffect(() => { try { window.localStorage?.setItem(TAB_KEY, tab) } catch { /* ignore */ } }, [tab])
      const gatewayPanel = usePanel(() => api('/gateway'), [])
      useEffect(() => { if (tab === 'gateway') gatewayPanel.reload() }, [tab])
      const [busyApply, setBusyApply] = useState(false)
      const doApply = async patch => {
        setBusyApply(true)
        try {
          const result = await post('/settings', patch)
          summary.reload(); gatewayPanel.reload()
          return result
        } catch (error) {
          showToast({ title: t('settings.failed'), body: String(error?.message ?? error), tone: 'warn' })
          return undefined
        } finally { setBusyApply(false) }
      }
      const nav = h('nav', { className: 'ofm_nav' },
        h('span', { className: 'ofm_navbrand' }, h('span', { className: 'ofm_navmark', 'aria-hidden': 'true' }, h('img', { src: BRAND_ICON, alt: '' })), t('title')),
        h('div', { className: 'ofm_tabs', role: 'tablist' },
          [['channels', t('nav.tab.channels'), CHANNEL_PROVIDERS.length],
           ['groups', t('nav.tab.groups'), (data.groups ?? []).length],
           ['gateway', t('nav.tab.gateway'), null]].map(([id, label, num]) => h('button', {
            key: id, type: 'button', role: 'tab', 'aria-selected': tab === id ? 'true' : 'false', className: 'ofm_tab', 'data-on': tab === id ? 'true' : 'false',
            onClick: () => setTab(id),
          }, label, num === null ? null : h('span', { className: 'ofm_tabnum' }, String(num))))))
      const page = tab === 'channels'
        ? h(Fragment, null,
          h('div', { className: 'ofm_row', style: { justifyContent: 'flex-end' } }, h(Maintenance, { t, meta, reloadMeta: summary.reload, settings: data.settings, apply: doApply })),
          h(ChannelsPage, { t, ctx: props.ctx, summary: data }))
        : tab === 'gateway'
          ? h(GatewayPage, { t, panel: gatewayPanel })
          : h(ProvidersPage, { t, data, apply: doApply, busy: busyApply })
      return h('div', { className: 'ofm_root ofm_shell' },
        h('div', { className: 'ofm_aurora', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
        nav, page)
    }

    // ── registration ──────────────────────────────────────────────────────────
    function localeTag(ctx) {
      try {
        const snapshot = typeof ctx.locale?.getLocale === 'function' ? ctx.locale.getLocale() : ctx.locale?.getSnapshot?.()
        const value = snapshot?.active ?? ctx.locale?.locale
        return typeof value === 'string' ? value : document.documentElement.lang || 'en'
      } catch { return 'en' }
    }

    function SettingsPage(props) {
      const t = props.t
      const [meta, setMeta] = useState(undefined)
      const summary = useAsync(() => api('/summary'), [])
      const reloadMeta = () => { void api('/meta').then(setMeta).catch(() => {}) }
      useEffect(() => { reloadMeta() }, [])
      if (summary.status === 'loading' && summary.data === undefined) return h('div', { className: 'ofm_root' }, h('p', { className: 'ofm_note' }, t('loading')))
      if (summary.status === 'error' && summary.data === undefined) {
        return h('div', { className: 'ofm_root' },
          h('div', { className: 'ofm_callout ofm_error' }, h('div', null, h('b', null, t('loadFailed')), h('div', null, summary.error))),
          h('div', null, h(Button, { onClick: () => summary.reload() }, t('retry'))))
      }
      return h(Shell, { t, data: summary.data, summary, meta, ctx: props.ctx })
    }

    // ── styles (copied from the original client stylesheet; namespaced ofm_*) ──
        const CSS = `
    /* ═══════════════════════════════════════════════════════════════════════
       Our Free Model — visual system
       统一令牌：所有色值取自宿主 --dsw-alias-* 变量，昼夜由宿主切换。
       层级约定：layer-3 凹槽/页面底 · layer-2 面板 · layer-1 浮起元素。
       动效约定：transform/opacity 优先；常规 150–300ms、覆盖层 300–400ms。
       ═══════════════════════════════════════════════════════════════════════ */
    .ofm_root{--ease-instrument:cubic-bezier(.16,1,.3,1);--ease-settle:cubic-bezier(.34,1.4,.4,1);--gap:14px;display:flex;flex-direction:column;gap:calc(var(--gap)*1.4);max-width:1080px;font-size:13px;line-height:1.55;color:var(--dsw-alias-label-primary);-webkit-font-smoothing:antialiased}
    .ofm_root::before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.022;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E")}
    .ofm_root>*{position:relative;z-index:1}
    .ofm_root *{box-sizing:border-box}
    .ofm_root ::-webkit-scrollbar{width:10px;height:10px}
    .ofm_root ::-webkit-scrollbar-track{background:transparent}
    .ofm_root ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-tertiary) 32%,transparent);border-radius:99px;border:2.5px solid transparent;background-clip:padding-box}
    .ofm_root ::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--dsw-alias-label-tertiary) 52%,transparent);background-clip:padding-box;border:2.5px solid transparent}
    .ofm_root{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-tertiary) 32%,transparent) transparent}
    
    .ofm_root ::selection{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 24%,transparent)}
    /* ── 键盘可达性：只给键盘聚焦画聚焦环，鼠标点击不出现 ─────────────────── */
    .ofm_root :focus-visible{outline:2px solid color-mix(in srgb,var(--dsw-alias-state-business-primary) 78%,transparent);outline-offset:2px;box-shadow:0 0 0 4px color-mix(in srgb,var(--dsw-alias-state-business-primary) 13%,transparent)}
    /* ══ 页头 hero ═════════════════════════════════════════════════════════ */
    .ofm_hero{position:relative;display:flex;flex-direction:column;gap:9px;padding:14px 18px;border-radius:16px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 78%,transparent);background:linear-gradient(165deg,color-mix(in srgb,var(--dsw-alias-bg-layer-3) 88%,transparent),color-mix(in srgb,var(--dsw-alias-bg-layer-1) 82%,transparent));overflow:hidden}
    .ofm_hero::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 150% at 12% -20%,color-mix(in srgb,var(--dsw-alias-state-business-primary) 13%,transparent),transparent 58%),radial-gradient(90% 120% at 88% 130%,color-mix(in srgb,var(--dsw-alias-state-success-primary) 7%,transparent),transparent 60%)}
    .ofm_hero>*{position:relative}
    .ofm_pagehead{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap}
    .ofm_pagetitle{display:flex;flex-direction:column;gap:6px;min-width:0}
    .ofm_pagetitle h2{margin:0;font-size:23px;font-weight:760;letter-spacing:-.6px;line-height:1.2;background:linear-gradient(120deg,var(--dsw-alias-label-primary) 20%,color-mix(in srgb,var(--dsw-alias-label-primary) 55%,var(--dsw-alias-state-business-primary)));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
    .ofm_pagesub{margin:0;font-size:12.5px;color:var(--dsw-alias-label-secondary);max-width:70ch}
    /* 渠道页（2026-11-07 用户定稿）：副标题文案左对齐，统计胶囊**贴右**；
       ⚠ 只作用渠道页的专用 class —— 全局 .ofm_hero .ofm_pagetitle 会破坏
       数据看板/运行日志等页（它们 pagetitle 有兄弟 pills 靠 auto margin 贴右）。 */
    .ofm_pagetitle.ofm_pagetitle_chan{flex:1;min-width:0}
    /* Loomy 卡片内嵌二维码（2026-11-07）：居中显示 + 手机号绑定表单区域。 */
    .ofm_qrwrap{display:flex;flex-direction:column;align-items:center;gap:8px}
    .ofm_qr{width:180px;height:180px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:#fff}
    .ofm_qrhint{font-size:11.5px;color:var(--dsw-alias-label-secondary);text-align:center;max-width:220px;line-height:1.5}
    .ofm_smsbind{display:flex;flex-direction:column;gap:6px;width:100%}
    
    .ofm_subrow{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0;width:100%}
    .ofm_subrow .ofm_pagesub{max-width:none}
    .ofm_subpills{display:flex;gap:6px;margin-left:auto;flex-shrink:0;justify-content:flex-end}
    /* 自动签到行两端分布：只给第 2 个子元素（状态 pill）一个 auto margin，
       把它连同后面的汇总/轮询整组推到右；其余元素紧随，不再各自分摊空间。 */
    .ofm_autorow > :nth-child(2){margin-left:auto}
    /* ── 账号轮询（渠道内，全局）────────────────────────────────────────────
       2026-11-04 起**并入顶部卡片的自动签到那一行**（用户要求），不再单独成块。
       与「路由轮询」（combo 成员之间，通常就是不同渠道）是两套独立机制。
    
       次数固定 10，没有输入框 —— 用户明确「轮询次数固定 10，不再显示了设置
       轮询次数了」，故原先那套独立设置块的样式一并删除（保留了带分隔线的开关容器）。 */
    /* ⚠️ 2026-11-04 用户反馈「前面多了一个竖线」「按钮对齐别扭」：
       原先这里用 ::before 画了一道 1px 分隔线，而 align-self:stretch 让它随行高
       （含 Pill 的 padding）一起变长，看起来就是一根突兀的竖杠 —— 直接删除。
       对齐改用统一的行内盒高（见 .ofm_row 的 min-height）。
       ⚠️ 本段位于模板字符串内：注释里**不能出现反引号**，否则会提前截断字符串。 */
    .ofm_autostrategy{display:inline-flex;align-items:center;gap:6px;min-width:0}
    /* 账号导入导出：贴在轮询开关右侧，不抢行高。 */
    .ofm_transferbar{display:inline-flex;align-items:center;gap:6px;margin-left:auto;min-width:0}
    .ofm_transferbar .ofm_btn{white-space:nowrap}
    /* 出口文件等同于钥匙串：这句用警示色，别让人顺手截图发出去。 */
    .ofm_warnline{color:var(--dsw-alias-state-warning-primary,#b45309)}
    /* 导入导出完成后的一次性提示：贴在页面底部，5 秒后自清。 */
    .ofm_transfernotice{margin-top:10px}
    .ofm_btn.small{font-size:11.5px;padding:3px 9px}
    .ofm_pagehead .ofm_pills{margin-left:auto}
    .ofm_pills{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto}
    .ofm_pill{display:inline-flex;align-items:center;gap:6px;min-height:20px;padding:0 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 78%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 4%);font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;transition:border-color .16s ease,color .16s ease}
    .ofm_pill.strong{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
    .ofm_dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-label-tertiary);flex:none}
    @keyframes ofm-dot-breathe{0%,100%{opacity:1}50%{opacity:.55}}
    .ofm_dot.ok{background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 18%,transparent);animation:ofm-dot-breathe 2.6s ease-in-out infinite}
    .ofm_dot.warn{background:var(--dsw-alias-state-warning-primary,#f0a441);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 18%,transparent)}
    .ofm_dot.err{background:var(--dsw-alias-state-error-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-error-primary) 18%,transparent)}
    /* ══ 区块与分节 ════════════════════════════════════════════════════════ */
    .ofm_sec{display:flex;flex-direction:column;gap:10px}
    .ofm_sechead{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;padding-bottom:6px;border-bottom:1px solid var(--dsw-alias-border-l1)}
    .ofm_sec_title{font-size:14px;font-weight:680;letter-spacing:-.2px}
    .ofm_sec_hint{font-size:11.5px;color:var(--dsw-alias-label-tertiary);margin-left:auto}
    .ofm_secheadtoggle{display:flex;align-items:baseline;gap:10px;width:100%;font:inherit;text-align:left;padding:0 0 6px;border:0;border-bottom:1px solid var(--dsw-alias-border-l1);background:none;color:inherit;cursor:pointer}
    .ofm_secheadtoggle:hover .ofm_sec_title{color:var(--dsw-alias-state-business-primary)}
    .ofm_seccaret{font-size:10px;color:var(--dsw-alias-label-tertiary);flex:none}
    .ofm_grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:8px}
    .ofm_grid1{grid-template-columns:1fr}
    /* ══ 卡片（双层 bezel：hairline 边框 + 顶部内高光 + 柔和外阴影） ═══════ */
    .ofm_card{position:relative;display:flex;flex-direction:column;gap:3px;padding:7px 9px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-layer-3) 80%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 6%),0 1px 2px color-mix(in srgb,var(--dsw-alias-state-business-primary) 7%,transparent),0 3px 10px color-mix(in srgb,var(--dsw-alias-state-business-primary) 4%,transparent);transition:transform .2s cubic-bezier(.32,.72,0,1),box-shadow .24s ease,border-color .18s ease}
    .ofm_card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 66%,var(--dsw-alias-border-l2));box-shadow:inset 0 1px 0 rgb(255 255 255 / 9%),0 16px 34px color-mix(in srgb,var(--dsw-alias-state-business-primary) 12%,transparent)}
    .ofm_card.dim{opacity:.68}
    .ofm_cardhead{display:flex;align-items:center;gap:6px;line-height:1.25}
    .ofm_cardname{font-size:12px;font-weight:650;letter-spacing:-.1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .ofm_badge{margin-left:auto;font-size:10px;font-weight:600;line-height:1.5;padding:0 7px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 60%,transparent);white-space:nowrap}
    .ofm_badge.available{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,transparent)}
    .ofm_badge.region-blocked{color:var(--dsw-alias-state-warning-primary,#f0a441);border-color:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 10%,transparent)}
    .ofm_badge.throttled,.ofm_badge.unavailable{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent)}
    .ofm_badge.unknown{color:var(--dsw-alias-label-tertiary)}
    .ofm_id{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;line-height:1.2;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .ofm_tags{display:flex;gap:4px;flex-wrap:wrap}
    .ofm_tag{font-size:9.5px;line-height:1.5;padding:0 6px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 70%,transparent);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
    .ofm_chantag{font-size:10px;font-weight:650;padding:2px 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-business-primary) 50%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 9%,transparent);color:var(--dsw-alias-state-business-primary);white-space:nowrap}
    /* ══ 新品/热门徽标与高速标签（置顶的 opencode 免费模型） ═════════════════ */
    .ofm_newtag{flex:none;font-size:9.5px;font-weight:750;letter-spacing:.4px;padding:2px 7px;border-radius:999px;color:#fff;background:var(--dsw-alias-state-error-primary);box-shadow:0 1px 4px color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent);white-space:nowrap;text-transform:uppercase}
    .ofm_hottag{flex:none;font-size:10px;font-weight:700;line-height:1;padding:2px 6px;border-radius:999px;color:#fff;background:var(--dsw-alias-state-error-primary);box-shadow:0 1px 4px color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent);white-space:nowrap}
    .ofm_tag.fast{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,transparent);font-weight:650}
    .ofm_card.pinned{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 42%,var(--dsw-alias-border-l2));box-shadow:inset 0 1px 0 rgb(255 255 255 / 6%),0 2px 6px color-mix(in srgb,var(--dsw-alias-state-error-primary) 14%,transparent),0 6px 18px color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent)}
    .ofm_card.pinned:hover{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 62%,var(--dsw-alias-border-l2))}
    .ofm_metrics{display:flex;gap:10px;font-size:10.5px;line-height:1.3;color:var(--dsw-alias-label-tertiary);flex-wrap:wrap}
    .ofm_metrics b{color:var(--dsw-alias-label-secondary);font-weight:600;font-variant-numeric:tabular-nums}
    .ofm_note{font-size:10.5px;color:var(--dsw-alias-label-tertiary);line-height:1.38}
    /* ══ 面板 ══════════════════════════════════════════════════════════════ */
    .ofm_forward{gap:6px;padding:9px 12px}
    .ofm_forward .ofm_row{gap:6px}
    .ofm_forward pre{max-height:110px;margin:0;padding:5px 8px;font-size:10px;line-height:1.42}
    .ofm_panel{padding:10px 12px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 82%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 5%),0 2px 6px rgb(0 0 0 / 4%);display:flex;flex-direction:column;gap:7px}
    .ofm_paneltitle{font-size:12px;font-weight:680;letter-spacing:.2px;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;gap:8px}
    .ofm_paneltitle .ofm_sec_hint{font-weight:400;letter-spacing:0}
    /* ★ 2026-11-04：行内控件（开关按钮、胶囊、说明文字）高度不一时，align-items:center
       会让它们各自按自身盒高居中 —— 看起来就是「按钮没对齐」。这里给整行定一个
       最小行高，开关与胶囊的视觉中心才落在同一条线上。
       ⚠️ 本段在模板字符串内：注释里不能出现反引号。 */
    .ofm_row{display:flex;gap:7px;align-items:center;flex-wrap:wrap;min-height:24px}
    .ofm_row > *{flex-shrink:0}
    /*
     * 模型列表的三个批量按钮：「全部开启 / 全部关闭 / 刷新模型」并列等宽。
     *
     * 用户 2026-10-27 要求三者并列且大小一致 —— 此前刷新按钮是实心主按钮
     * （无 ghost 类），在视觉上比另外两个重、也比它们宽，看起来像「太大了」。
     * 现在统一为 ghost，并用 flex 均分宽度、固定最小宽度防换行挤压。
     */
    .ofm_modelactions{width:100%;flex-wrap:nowrap;gap:8px}
    .ofm_modelactions_count{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .ofm_modelactions .ofm_actionbtn{flex:0 0 auto;min-width:84px;padding:6px 12px;font-size:12px;
      text-align:center;white-space:nowrap}
    @media (max-width: 420px) {
      /* 窄屏放不下三个时允许换行，但保持等宽观感。 */
      .ofm_modelactions{flex-wrap:wrap}
      .ofm_modelactions_count{flex:1 1 100%}
      .ofm_modelactions .ofm_actionbtn{flex:1 1 0;min-width:0}
    }
    /* ══ 请求热度图 ════════════════════════════════════════════════════════ */
    .ofm_heat{display:grid;grid-auto-flow:column;grid-auto-columns:12px;grid-template-rows:repeat(7,12px);justify-content:start;gap:2px;overflow-x:auto;padding:2px 0 6px}
    .ofm_cell{width:12px;height:12px;border-radius:3.5px;background:var(--dsw-alias-bg-layer-1);outline:1px solid var(--dsw-alias-border-l1);outline-offset:-1px;transition:transform .14s ease,background .3s ease}
    .ofm_cell:hover{transform:scale(1.25)}
    .ofm_cell.l1{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 24%,transparent);outline-color:transparent}
    .ofm_cell.l2{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 45%,transparent);outline-color:transparent}
    .ofm_cell.l3{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 68%,transparent);outline-color:transparent}
    .ofm_cell.l4{background:var(--dsw-alias-state-business-primary);outline-color:transparent}
    .ofm_scale{display:flex;align-items:center;gap:4px;font-size:10.5px;color:var(--dsw-alias-label-tertiary);margin-left:auto}
    .ofm_scale .ofm_cell{width:10px;height:10px}
    /* ══ 分段选择器 ════════════════════════════════════════════════════════ */
    .ofm_seg{display:inline-flex;padding:3px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);gap:2px;box-shadow:inset 0 1px 2px rgb(0 0 0 / 5%)}
    .ofm_seg button{border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;font-weight:550;padding:3px 11px;border-radius:8px;cursor:pointer;transition:color .16s ease,background .16s ease,box-shadow .16s ease}
    .ofm_seg button:hover{color:var(--dsw-alias-label-primary)}
    .ofm_seg button[aria-pressed="true"]{background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);box-shadow:0 1px 3px rgb(0 0 0 / 12%),inset 0 1px 0 rgb(255 255 255 / 6%)}
    .ofm_svg{display:block;width:100%;height:auto;overflow:visible}
    /* ══ 筛选 chips ════════════════════════════════════════════════════════ */
    .ofm_chips{display:flex;gap:6px;flex-wrap:wrap}
    .ofm_chip{display:inline-flex;align-items:center;gap:6px;font-size:11px;padding:3px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 72%,transparent);cursor:pointer;color:var(--dsw-alias-label-secondary);transition:border-color .16s ease,color .16s ease,background .16s ease}
    .ofm_chip:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
    .ofm_chip[aria-pressed="true"]{border-color:color-mix(in srgb,currentColor 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 70%,transparent)}
    .ofm_swatch{width:8px;height:8px;border-radius:3px;flex:none}
    /* ══ 数据表格 ══════════════════════════════════════════════════════════ */
    .ofm_table{width:100%;min-width:760px;border-collapse:collapse;font-size:11.5px}
    .ofm_tablewrap{overflow-x:auto;max-width:100%}
    .ofm_table th{text-align:left;font-weight:560;font-size:10.5px;letter-spacing:.4px;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);padding:0 10px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);white-space:nowrap}
    .ofm_table td{padding:7px 10px;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 62%,transparent);font-variant-numeric:tabular-nums}
    .ofm_table td:first-child{font-weight:600}
    .ofm_table tbody tr{transition:background .15s ease}
    .ofm_table tbody tr:hover td{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 5%,transparent)}
    .ofm_table tr:last-child td{border-bottom:0}
    .ofm_num{text-align:right}
    /* ══ 按钮（分层状态） ══════════════════════════════════════════════════ */
    .ofm_btn{font:inherit;font-size:12px;font-weight:580;padding:4px 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-layer-3) 84%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 5%),0 1px 2px rgb(0 0 0 / 6%);color:var(--dsw-alias-label-primary);cursor:pointer;transition:transform .18s var(--ease-instrument),border-color .2s var(--ease-instrument),background .2s var(--ease-instrument),box-shadow .22s var(--ease-instrument),opacity .16s ease}
    .ofm_btn:hover:not(:disabled){border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 62%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 7%,var(--dsw-alias-bg-layer-3));transform:translateY(-1px);box-shadow:inset 0 1px 0 rgb(255 255 255 / 7%),0 3px 8px rgb(0 0 0 / 9%)}
    .ofm_btn:active:not(:disabled){transform:scale(.985);transition-duration:.1s;box-shadow:inset 0 1px 0 rgb(255 255 255 / 4%)}
    .ofm_btn:disabled{opacity:.45;cursor:default;box-shadow:none;transform:none}
    .ofm_btn.primary{background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-state-business-primary) 88%,#fff),var(--dsw-alias-state-business-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 82%,#000);color:var(--dsw-alias-label-on-accent,#fff);box-shadow:inset 0 1px 0 rgb(255 255 255 / 18%),0 2px 8px color-mix(in srgb,var(--dsw-alias-state-business-primary) 32%,transparent)}
    .ofm_btn.primary:hover:not(:disabled){background:linear-gradient(180deg,var(--dsw-alias-state-business-primary),color-mix(in srgb,var(--dsw-alias-state-business-primary) 88%,#000));border-color:var(--dsw-alias-state-business-primary);box-shadow:inset 0 1px 0 rgb(255 255 255 / 20%),0 4px 14px color-mix(in srgb,var(--dsw-alias-state-business-primary) 42%,transparent)}
    .ofm_btn.ghost{background:transparent;box-shadow:none;border-color:transparent;color:var(--dsw-alias-label-secondary)}
    .ofm_btn.ghost:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 80%,transparent);border-color:var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary)}
    .ofm_textbtn{font:inherit;font-size:11.5px;padding:3px 6px;border:0;border-radius:7px;background:none;color:var(--dsw-alias-label-tertiary);cursor:pointer;transition:color .16s ease,background .16s ease}
    .ofm_textbtn:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 70%,transparent);text-decoration:underline}
    .ofm_textbtn:disabled{opacity:.45;cursor:default}
    .ofm_minibtn{font:inherit;font-size:11px;font-weight:540;padding:3px 9px;border-radius:8px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 85%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-layer-3) 70%,transparent);color:var(--dsw-alias-label-secondary);cursor:pointer;transition:transform .12s ease,border-color .16s ease,color .16s ease,background .16s ease,opacity .16s ease}
    .ofm_minibtn:hover:not(:disabled){border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 60%,transparent);color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 7%,transparent);transform:translateY(-1px)}
    .ofm_minibtn:active:not(:disabled){transform:scale(.96)}
    .ofm_minibtn:disabled{opacity:.45;cursor:default;transform:none}
    .ofm_minibtn.danger:hover:not(:disabled){border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 60%,transparent);color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 7%,transparent)}
    /* ══ 表单 ══════════════════════════════════════════════════════════════ */
    .ofm_field{display:flex;flex-direction:column;gap:2px;min-width:120px}
    .ofm_field>span{font-size:11px;color:var(--dsw-alias-label-tertiary)}
    .ofm_input{font:inherit;font-size:12px;padding:4px 9px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);box-shadow:inset 0 1px 2px rgb(0 0 0 / 5%);color:var(--dsw-alias-label-primary);min-width:0;width:100%;transition:border-color .16s ease,box-shadow .16s ease}
    .ofm_input::placeholder{color:var(--dsw-alias-label-tertiary)}
    .ofm_input:hover{border-color:color-mix(in srgb,var(--dsw-alias-border-l2) 60%,var(--dsw-alias-label-tertiary))}
    .ofm_input:focus{outline:none;border-color:var(--dsw-alias-state-business-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-business-primary) 20%,transparent)}
    /* ══ 开关（spring 滑块） ═══════════════════════════════════════════════ */
    .ofm_switch{display:inline-flex;align-items:center;min-height:20px;gap:9px;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent;appearance:none;background:transparent;border:0;padding:0;font:inherit;color:inherit}
    .ofm_switch i{width:32px;height:18px;border-radius:999px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);box-shadow:inset 0 1px 3px rgb(0 0 0 / 8%);position:relative;transition:background .2s ease,border-color .2s ease,box-shadow .2s ease;flex:none}
    .ofm_switch:hover i{filter:brightness(1.05)}
    .ofm_switch[aria-checked="true"]:hover i{filter:brightness(1.08)}
    .ofm_switch i::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:var(--dsw-alias-label-secondary);box-shadow:0 1px 3px rgb(0 0 0 / 22%);transition:transform .26s cubic-bezier(.34,1.3,.64,1),background .2s ease,width .16s ease}
    .ofm_switch:active i::after{width:17px}
    .ofm_switch[aria-checked="true"] i{background:var(--dsw-alias-state-business-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 85%,#000);box-shadow:inset 0 1px 3px rgb(0 0 0 / 12%)}
    .ofm_switch[aria-checked="true"] i::after{transform:translateX(14px);background:#fff}
    .ofm_switch[aria-checked="true"]:active i::after{transform:translateX(13px)}
    .ofm_switch:focus-visible i{box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-business-primary) 22%,transparent)}
    .ofm_mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;padding:7px 10px;border-radius:9px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);overflow-x:auto;white-space:pre;color:var(--dsw-alias-label-secondary)}
    /* ══ 提示条 ════════════════════════════════════════════════════════════ */
    .ofm_callout{display:flex;gap:9px;padding:10px 12px;border-radius:11px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 9%,transparent);font-size:11.5px;line-height:1.5;color:var(--dsw-alias-label-primary)}
    .ofm_error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent)}
    /* ══ 小组件统计 ════════════════════════════════════════════════════════ */
    .ofm_stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:8px}
    .ofm_stat{padding:7px 10px;border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 78%,transparent);border:1px solid var(--dsw-alias-border-l1);box-shadow:inset 0 1px 0 rgb(255 255 255 / 4%)}
    .ofm_stat b{display:block;font-size:16px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.3px}
    .ofm_stat span{font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
    /* ══ 公告（首次引导） ══════════════════════════════════════════════════ */
        /* The onboarding slot is mounted inside the shell, but Announcement portals its
           scrim into document.body so third-party sidebar stacking contexts cannot trap
           the fixed overlay. Mask colour, blur and z-index mirror the Modal layer of the
           shell so this reads as first-party. */
    @keyframes ofm-fadein{from{opacity:0}to{opacity:1}}
    @keyframes ofm-popin{from{opacity:0;transform:translateY(16px) scale(.965)}to{opacity:1;transform:none}}
    /* ══ 公告中心 ══════════════════════════════════════════════════════════ */
    /* ══ 进度条 ════════════════════════════════════════════════════════════ */
    /* ══ Toast（fixed 到视口，浮在所有层之上） ════════════════════════════ */
    .ofm_toasts{position:fixed;right:18px;bottom:18px;z-index:1200;display:flex;flex-direction:column;gap:10px;max-width:min(380px,calc(100vw - 36px));font-family:inherit}
    .ofm_toast{position:relative;display:flex;flex-direction:column;gap:6px;padding:12px 14px 12px 16px;border-radius:13px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 94%,transparent);backdrop-filter:blur(14px) saturate(150%);-webkit-backdrop-filter:blur(14px) saturate(150%);box-shadow:inset 0 1px 0 rgb(255 255 255 / 7%),0 14px 40px rgb(0 0 0 / 26%);font-size:12.5px;line-height:1.5;color:var(--dsw-alias-label-primary);animation:ofm-toast-rise .32s cubic-bezier(.16,1,.3,1);overflow:hidden}
    .ofm_toast{transform-origin:bottom right;will-change:transform}
    .ofm_toast::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--dsw-alias-state-business-primary)}
    .ofm_toast.warn::before{background:var(--dsw-alias-state-warning-primary,#f0a441)}
    .ofm_toast.urgent::before{background:var(--dsw-alias-state-error-primary)}
    .ofm_toast.warn{border-color:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 42%,var(--dsw-alias-border-l2))}
    .ofm_toast.urgent{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 42%,var(--dsw-alias-border-l2))}
    .ofm_toast .ofm_toasttitle{font-weight:660;font-size:12.5px;display:flex;align-items:center;gap:7px}
    .ofm_toast .ofm_toastbody{color:var(--dsw-alias-label-secondary);max-height:180px;overflow:auto;overflow-wrap:anywhere}
    .ofm_toast .ofm_toastbody p{margin:0 0 5px}
    .ofm_toast .ofm_toastbody p:last-child{margin-bottom:0}
    .ofm_toast .ofm_toastbody img{max-width:100%}
    .ofm_toastactions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
    .ofm_toastclose{margin-left:auto;background:transparent;border:0;color:var(--dsw-alias-label-tertiary);cursor:pointer;font:inherit;font-size:13px;padding:0 2px;transition:color .14s ease}
    .ofm_toastclose:hover{color:var(--dsw-alias-label-primary)}
    @keyframes ofm-toast-rise{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
    /* ══ 模态 ══════════════════════════════════════════════════════════════ */
    @media (max-width:720px){.ofm_sec_hint{margin-left:0;width:100%}.ofm_pills{margin-left:0;width:100%}}
    /* ══ 鱼缸（品牌装饰：玻璃缸 + 水位 + 波光 + 鱼群） ════════════════════ */
    .ofm_tank{position:relative;width:206px;height:128px;border-radius:16px;overflow:hidden;flex:none;background:linear-gradient(180deg,rgba(127,166,255,.10),rgba(127,166,255,.03));box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l1)}
    .ofm_tankwater{position:absolute;left:0;right:0;bottom:0;height:var(--lvl,0%);transition:height 1.4s cubic-bezier(.22,.61,.36,1)}
    .ofm_tank.ok .ofm_tankwater{background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-state-business-primary) 72%,transparent),var(--dsw-alias-state-business-primary))}
    .ofm_tank.busy .ofm_tankwater{background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 72%,transparent),var(--dsw-alias-state-warning-primary,#f0a441))}
    .ofm_tank.over .ofm_tankwater{background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-state-error-primary) 72%,transparent),var(--dsw-alias-state-error-primary))}
    .ofm_tankdeep{position:absolute;inset:0;overflow:hidden}
    .ofm_wave{position:absolute;left:0;top:-6px;width:200%;height:7px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 8' preserveAspectRatio='none'%3E%3Cpath d='M0 4 Q15 0 30 4 T60 4 T90 4 T120 4 V8 H0Z' fill='rgba(255,255,255,.45)'/%3E%3C/svg%3E") repeat-x;background-size:60px 7px;animation:ofmwave 5.5s linear infinite}
    .ofm_wave.w2{top:-4px;opacity:.45;animation-duration:8.5s;animation-direction:reverse}
    @keyframes ofmwave{to{transform:translateX(60px)}}
    .ofm_bubble{position:absolute;bottom:-8px;width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.5);opacity:0;animation:ofmbub 7s ease-in infinite}
    .ofm_bubble.b1{left:14%;animation-delay:0s}
    .ofm_bubble.b2{left:32%;width:3px;height:3px;animation-delay:2.2s;animation-duration:9s}
    .ofm_bubble.b3{left:55%;animation-delay:4.1s}
    .ofm_bubble.b4{left:71%;width:7px;height:7px;animation-delay:1.3s;animation-duration:8s}
    .ofm_bubble.b5{left:86%;width:4px;height:4px;animation-delay:5.4s;animation-duration:10s}
    @keyframes ofmbub{0%{transform:translateY(0);opacity:0}12%{opacity:.75}100%{transform:translateY(-136px);opacity:0}}
    .ofm_fish{position:absolute;left:-34px;width:26px;height:13px;animation:ofmswim 12s linear infinite;will-change:transform;filter:drop-shadow(0 1px 2px rgb(0 0 0 / 18%))}
    .ofm_fish.f1{bottom:14px}
    .ofm_fish.f1 svg,.ofm_fish.f3 svg{transform:scaleX(-1)}
    .ofm_fish.f2{bottom:44px;animation-duration:16s;animation-delay:-7s;animation-name:ofmswimrev}
    .ofm_fish.f3{bottom:68px;width:19px;height:10px;animation-duration:9.5s;animation-delay:-3.5s}
    .ofm_fish svg{display:block;width:100%;height:100%;fill:rgba(255,255,255,.82)}
    @keyframes ofmswim{0%{transform:translateX(0)}100%{transform:translateX(270px)}}
    @keyframes ofmswimrev{0%{transform:translateX(270px)}100%{transform:translateX(0)}}
    .ofm_tankglass{position:absolute;inset:0;pointer-events:none;border-radius:16px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),inset 0 18px 32px rgba(255,255,255,.06),inset 0 -12px 24px rgba(0,0,0,.10)}
    .ofm_tankrays{position:absolute;inset:-30% -12%;pointer-events:none;opacity:.5;background:repeating-linear-gradient(104deg,rgb(255 255 255 / 7%) 0 9px,transparent 9px 30px);mix-blend-mode:soft-light;animation:ofmrays 11s ease-in-out infinite alternate}
    @keyframes ofmrays{from{transform:translateX(-14px) rotate(-.4deg)}to{transform:translateX(14px) rotate(.4deg)}}
    .ofm_tankshine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(196deg,rgb(255 255 255 / 13%) 0%,transparent 32%)}
    @media (prefers-reduced-motion:reduce){.ofm_wave,.ofm_bubble,.ofm_fish,.ofm_tankrays{animation:none}}
    /* ══ 三页外壳：极光底 · 毛玻璃导航 · 页过渡 ═════════════════════════════
       The aurora is a fixed layer *inside* our root: a flat shell background gives
       backdrop-filter nothing to sample, so every glass surface would read as a
       plain translucent box. It sits at z-index:-1 with isolation:isolate on the
       shell, which keeps it behind our content and above the app background without
       ever escaping into the shell's own stacking order. */
    .ofm_shell{position:relative;display:flex;flex-direction:column;gap:18px;max-width:1120px;isolation:isolate}
    .ofm_aurora{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
    .ofm_aurora i{position:absolute;display:block;border-radius:50%;filter:blur(70px);opacity:.42;animation:ofmdrift 44s ease-in-out infinite alternate}
    .ofm_aurora i:nth-child(1){width:46vw;height:46vw;left:-12vw;top:-14vw;background:radial-gradient(circle,color-mix(in srgb,var(--dsw-alias-state-business-primary) 62%,transparent),transparent 68%)}
    .ofm_aurora i:nth-child(2){width:38vw;height:38vw;right:-10vw;top:4vh;background:radial-gradient(circle,rgba(62,207,160,.42),transparent 70%);animation-duration:56s;animation-delay:-12s}
    .ofm_aurora i:nth-child(3){width:42vw;height:42vw;left:22vw;bottom:-18vw;background:radial-gradient(circle,rgba(227,106,166,.34),transparent 70%);animation-duration:64s;animation-delay:-26s}
    @keyframes ofmdrift{0%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(3vw,2vh,0) scale(1.09)}100%{transform:translate3d(-3vw,-2vh,0) scale(.96)}}
    .ofm_nav{position:sticky;top:0;z-index:30;display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px 12px;padding:10px 12px;border-radius:16px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 82%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 62%,transparent);backdrop-filter:blur(20px) saturate(160%);-webkit-backdrop-filter:blur(20px) saturate(160%);box-shadow:inset 0 1px 0 rgb(255 255 255 / 7%),0 8px 26px rgb(0 0 0 / 10%)}
    .ofm_navbrand{display:flex;align-items:center;gap:9px;font-weight:700;font-size:14px;letter-spacing:-.2px;white-space:nowrap}
    .ofm_navmark{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;flex:none;background:linear-gradient(145deg,var(--dsw-alias-state-business-primary),color-mix(in srgb,var(--dsw-alias-state-business-primary) 42%,#3ECFA0));box-shadow:0 4px 12px color-mix(in srgb,var(--dsw-alias-state-business-primary) 40%,transparent),inset 0 1px 0 rgb(255 255 255 / 22%)}
    .ofm_navmark svg{width:16px;height:16px;fill:#fff}
    .ofm_tabs{position:relative;grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:13px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 80%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 62%,transparent);box-shadow:inset 0 1px 2px rgb(0 0 0 / 4%)}
    .ofm_tabglider{position:absolute;top:0;left:0;border-radius:10px;background:linear-gradient(150deg,color-mix(in srgb,var(--dsw-alias-bg-layer-3) 92%,transparent),color-mix(in srgb,var(--dsw-alias-bg-layer-2) 88%,transparent));box-shadow:0 3px 10px rgb(0 0 0 / 14%),inset 0 1px 0 rgb(255 255 255 / 9%);transition:transform .34s cubic-bezier(.22,.61,.36,1),width .34s cubic-bezier(.22,.61,.36,1),height .34s cubic-bezier(.22,.61,.36,1);pointer-events:none}
    .ofm_tab{position:relative;z-index:1;font:inherit;font-size:12px;font-weight:600;padding:6px 13px;border-radius:10px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;white-space:nowrap;transition:color .2s ease}
    .ofm_tab[data-on="true"]{color:var(--dsw-alias-label-primary)}
    .ofm_tab:hover{color:var(--dsw-alias-label-primary)}
    .ofm_tab .ofm_navspacer{display:none}
    .ofm_tabnum{font-variant-numeric:tabular-nums;font-weight:600;color:var(--dsw-alias-label-tertiary);margin-left:6px;font-size:11px}
    /* The star belongs beside the brand: grid auto-placement would push it below
       the tabs row (they come first in the DOM) and stretch it across the row. */
    .ofm_page{display:flex;flex-direction:column;gap:20px;animation:ofmpagein .4s cubic-bezier(.16,1,.3,1)}
    @keyframes ofmpagein{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
    /* ── 毛玻璃表面：只给大块面用 backdrop-filter，小卡片用半透明叠层，滚动更顺 */
    .ofm_glass{background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 68%,transparent);backdrop-filter:blur(16px) saturate(150%);-webkit-backdrop-filter:blur(16px) saturate(150%);border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 78%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 6%),0 12px 34px rgb(0 0 0 / 9%)}
    .ofm_scrim{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:var(--dsw-alias-bg-mask-1, rgb(0 0 0 / 32%));backdrop-filter:var(--dsw-mask-blur, blur(8px)) saturate(140%);-webkit-backdrop-filter:var(--dsw-mask-blur, blur(8px)) saturate(140%);animation:ofm-fadein .24s ease}
    .ofm_modal{width:min(520px,92vw);max-height:min(80vh,600px);border-radius:18px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 95%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 8%),0 28px 80px rgb(0 0 0 / 42%);display:flex;flex-direction:column;overflow:hidden;animation:ofm-popin .34s cubic-bezier(.16,1,.3,1)}
    .ofm_modalhead{padding:17px 20px 11px;display:flex;align-items:center;gap:10px;font-size:15px;font-weight:720;letter-spacing:-.2px}
    .ofm_modalbody{padding:4px 20px 16px;overflow:auto;font-size:12.5px;line-height:1.7;color:var(--dsw-alias-label-secondary)}
    .ofm_modalbody p{margin:0 0 6px}
    .ofm_modalfoot{display:flex;justify-content:flex-end;gap:8px;padding:12px 20px;border-top:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 72%,transparent)}
    .ofm_root .ofm_hero,.ofm_root .ofm_panel,.ofm_root .ofm_modal{background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 70%,transparent);backdrop-filter:blur(18px) saturate(155%);-webkit-backdrop-filter:blur(18px) saturate(155%);box-shadow:inset 0 1px 0 rgb(255 255 255 / 7%),0 14px 40px rgb(0 0 0 / 10%)}
    /* ══ 鱼缸加大版（页头） ════════════════════════════════════════════════ */
    .ofm_tankrow{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
    .ofm_tankside{flex:1;min-width:236px;display:flex;flex-direction:column;gap:7px;justify-content:center}
    .ofm_tank.xl{width:264px;height:148px;border-radius:20px;box-shadow:inset 0 0 0 1px rgb(255 255 255 / 12%),0 16px 40px rgb(0 0 0 / 14%)}
    .ofm_tank.xl .ofm_tankglass{border-radius:20px}
    /* ══ 渠道接入页 ════════════════════════════════════════════════════════ */
    /* 「异常汇总」表格（放在 15 个渠道卡片下方，仅在有限流时出现） */
    /*
     * 渠道卡片 → 异常汇总 → 签到结果：三者间距统一 14px（用户 2026-10-28）。
     *
     * 做法是给这三块套一个 ofm_chanstack（flex + gap:14px），并把面板自身的
     * margin-top 归零。此前面板带 margin-top:14px、父级 ofm_page 又是 flex + gap:20px，
     * 两者相加变成 34px —— 比卡片之间的 14px 宽了一倍多，看起来「隔得太远」。
     */
    .ofm_chanstack{display:flex;flex-direction:column;gap:14px}
    .ofm_anomaly{margin-top:0;border:1px solid var(--dsw-alias-border-l2);
      border-radius:12px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}
    .ofm_anomalyhead{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;
      padding:10px 14px;font:inherit;font-size:12.5px;font-weight:600;color:inherit;background:none;border:0;
      cursor:pointer;text-align:left}
    .ofm_anomalytitle{display:inline-flex;align-items:center;gap:8px}
    .ofm_anomalydot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-warning-primary,#f0a441);flex:0 0 auto}
    .ofm_anomalycount{font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px;
      color:var(--dsw-alias-state-warning-primary,#f0a441);
      background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 14%,transparent)}
    .ofm_anomalychev{font-size:11px;opacity:.6}
    /* 表格：窄屏横向滚动，不挤压列宽（列多，硬换行会读不出来） */
    .ofm_anomalyscroll{overflow-x:auto;border-top:1px solid var(--dsw-alias-border-l2)}
    /*
     * 列布局照「免费模型」页的模型表：**grid + minmax(fr) + 固定 gap**，
     * 而不是 table + 百分比（用户 2026-10-27 截图对比后指出列宽分配不均）。
     *
     * 为什么不用 table：table 的列宽由内容与百分比共同决定，账号列容易被长昵称
     * 撑开、时间列被压缩，视觉上就是「中间留白很大、两边挤」。
     * grid 的 fr 比例只受声明控制，与内容长度无关，六列才会稳定均分。
     */
    .ofm_anomalyheadrow,.ofm_anomalyrow{
      display:grid;
      grid-template-columns:
        minmax(104px,1.25fr) /* 渠道：「WorkBuddy 国际版」要完整 */
        minmax(80px,.68fr)   /* 账号：昵称本身就短，不值得多占 */
        minmax(72px,.5fr)    /* 异常类型：只放一个「限流」徽标 */
        minmax(184px,3.4fr)  /* 异常模型：长名（DeepSeek-V4.1-Flash · x0.25）必须完整 */
        minmax(88px,.9fr)    /* 解封时间 */
        minmax(74px,.75fr);  /* 剩余时间 */
      gap:16px;padding:9px 16px;align-items:center}
    .ofm_anomalyheadrow{position:sticky;top:0;z-index:2;
      font-size:11px;font-weight:600;letter-spacing:.045em;
      color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);
      /* 表头下线略深（与参考页的 md-line 同档）：它是表头与数据的分界。 */
      border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 78%,transparent);
      /* 内高光：参考页表头有 inset 白线，白底上让表头有轻微隆起感。 */
      box-shadow:inset 0 1px 0 rgb(255 255 255 / 55%)}
    .ofm_anomalybody .ofm_anomalyrow{
      font-size:12px;font-variant-numeric:tabular-nums;
      /*
       * 数据行之间的分隔线要**比表头线更淡**：参考页用的是两档色
       * （表头 md-line #e9e4db、行间 md-line-soft #f1ece3）。同一条线会让
       * 表头显得过重（用户 2026-10-27 对比截图后指出）。
       */
      border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 30%,transparent)}
    .ofm_anomalybody .ofm_anomalyrow:last-child{border-bottom:0}
    .ofm_anomalybody .ofm_anomalyrow:hover{background:color-mix(in srgb,var(--dsw-alias-bg-layer-3) 45%,transparent)}
    /* 单元格统一单行省略：长展示名换行会把该行撑高，与相邻列错位。 */
    .ofm_anomalycell{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.6}
    .ofm_anomalycell.channel{color:var(--dsw-alias-label-secondary);font-size:11.5px}
    .ofm_anomalycell.account{font-weight:580}
    .ofm_anomalycell.model{font-variant-numeric:tabular-nums}
    .ofm_anomalycell.allmodels{font-weight:600;color:var(--dsw-alias-state-warning-primary,#f0a441)}
    .ofm_anomalycell.until,.ofm_anomalycell.remaining{font-size:11.5px}
    .ofm_anomalycell.until{color:var(--dsw-alias-label-secondary)}
    .ofm_anomalycell.remaining{font-weight:600}
    /*
     * 窄屏收紧间隙：六列的 minmax 下限相加约 602px，加上 5×16 gap 与左右内边距
     * 需要 714px；820px 以下的容器装不下就会冒出横向滚动条（用户 2026-10-28
     * 的桌面截图是宽的，但侧边栏收起时容器会变窄）。此处把 gap 降到 12px、
     * 内边距降到 12px，同样内容只需 686px —— 常见的窄侧栏也能一屏放下。
     */
    @media (max-width:860px){
      .ofm_anomalyheadrow,.ofm_anomalyrow{gap:12px;padding:9px 12px}
    }
    .ofm_anomalykind{display:inline-block;font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:999px;white-space:nowrap;
      color:var(--dsw-alias-state-warning-primary,#f0a441);
      background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 14%,transparent)}
    /* 风控（3012）与限流（橙色）必须**分色**（用户 2026-11-03）：限流等就行，
     * 风控再点会升级封禁 —— 红色是唯一能传达「别再碰它」的颜色。 */
    .ofm_anomalykind.risk{color:var(--dsw-alias-state-error-primary);
      background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 14%,transparent)}
    /* 「验证受阻」= 我们这侧缺件（没装 chromium / 验证冷却），不是账号被罚。
     * 用中性蓝而不是红：红色在这种语境下会让人以为账号要被封，从而不敢再试；
     * 而这条的正确动作恰恰是「装好浏览器再试」。 */
    .ofm_anomalykind.verify{color:var(--dsw-alias-state-business-primary,#3b82f6);
      background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#3b82f6) 14%,transparent)}
    /*
     * 签到结果表格（用户 2026-10-27）。与异常汇总共用同一套视觉语言：白底、
     * 灰框、可折叠、表头内高光 —— 它俩在页面上紧挨着，样式必须同源。
     *
     * 列布局用 grid + minmax(fr) 而不是 table + 百分比：table 的列宽会被内容
     * 撑开（账号昵称长短不一），grid 的 fr 只受声明控制。这是异常汇总那轮
     * 用户对比截图后得出的同一条教训。
     */
    .ofm_checkin{margin-top:0;border:1px solid var(--dsw-alias-border-l2);
      border-radius:12px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}
    .ofm_checkinhead{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;
      padding:10px 14px;font:inherit;font-size:12.5px;font-weight:600;color:inherit;background:none;border:0;
      cursor:pointer;text-align:left}
    .ofm_checkintitle{display:inline-flex;align-items:center;gap:8px}
    .ofm_checkindot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-success-primary,#22a06b);flex:0 0 auto}
    .ofm_checkincount{font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px;
      color:var(--dsw-alias-state-success-primary,#22a06b);
      background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#22a06b) 14%,transparent)}
    .ofm_checkinchev{font-size:11px;opacity:.6}
    .ofm_checkinscroll{overflow-x:auto;border-top:1px solid var(--dsw-alias-border-l2)}
    .ofm_checkinheadrow,.ofm_checkinrow{
      display:grid;
      grid-template-columns:
        minmax(76px,.9fr)    /* 结果分组标签 */
        minmax(100px,1.2fr)  /* 渠道 */
        minmax(130px,1.6fr)  /* 账号 */
        minmax(96px,1.1fr)   /* 领取数量 */
        minmax(120px,1.5fr); /* 说明 */
      gap:16px;padding:9px 16px;align-items:center}
    .ofm_checkinheadrow{position:sticky;top:0;z-index:2;
      font-size:11px;font-weight:600;letter-spacing:.045em;
      color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);
      border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 78%,transparent);
      box-shadow:inset 0 1px 0 rgb(255 255 255 / 55%)}
    .ofm_checkinbody .ofm_checkinrow{
      font-size:12px;font-variant-numeric:tabular-nums;
      border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 30%,transparent)}
    .ofm_checkinbody .ofm_checkinrow:last-child{border-bottom:0}
    .ofm_checkinbody .ofm_checkinrow:hover{background:color-mix(in srgb,var(--dsw-alias-bg-layer-3) 45%,transparent)}
    .ofm_checkincell{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.6}
    .ofm_checkincell.channel{color:var(--dsw-alias-label-secondary);font-size:11.5px}
    .ofm_checkincell.account{font-weight:580}
    .ofm_checkincell.detail{font-size:11.5px;color:var(--dsw-alias-label-secondary)}
    .ofm_checkinkind{display:inline-block;font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:999px;white-space:nowrap}
    .ofm_checkinkind.claimed{color:var(--dsw-alias-state-success-primary,#22a06b);
      background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#22a06b) 14%,transparent)}
    .ofm_checkinkind.already{color:var(--dsw-alias-label-secondary);
      background:color-mix(in srgb,var(--dsw-alias-border-l2) 55%,transparent)}
    .ofm_checkinkind.failed{color:var(--dsw-alias-state-danger-primary,#d93025);
      background:color-mix(in srgb,var(--dsw-alias-state-danger-primary,#d93025) 12%,transparent)}
    .ofm_checkinkind.skipped{color:var(--dsw-alias-label-secondary);opacity:.75;
      background:color-mix(in srgb,var(--dsw-alias-border-l2) 40%,transparent)}
    .ofm_chanwrap{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:14px}
    .ofm_chan{position:relative;display:flex;flex-direction:column;gap:12px;padding:16px 17px 15px;border-radius:16px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-layer-3) 78%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 5%),0 1px 2px rgb(0 0 0 / 5%);overflow:hidden;transition:transform .22s cubic-bezier(.32,.72,0,1),box-shadow .24s ease,border-color .2s ease}
    .ofm_chan::before{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,var(--chan-accent,var(--dsw-alias-state-business-primary)),transparent 78%);opacity:.95}
    .ofm_chan:hover{transform:translateY(-3px);box-shadow:inset 0 1px 0 rgb(255 255 255 / 8%),0 18px 40px rgb(0 0 0 / 15%);border-color:color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 55%,transparent)}
    .ofm_chan.off{opacity:.62}
    .ofm_chanhead{display:flex;align-items:center;gap:11px}
    .ofm_chanlogo{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;flex:none;font-weight:800;font-size:13px;color:#fff;letter-spacing:-.3px;background:linear-gradient(150deg,var(--chan-accent,var(--dsw-alias-state-business-primary)),color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 45%,#101828));box-shadow:0 6px 16px color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 34%,transparent),inset 0 1px 0 rgb(255 255 255 / 22%)}
    .ofm_chan:hover .ofm_chanlogo{transform:scale(1.06) rotate(-3deg);transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
    .ofm_chanlogo{transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
    .ofm_chanid{display:flex;flex-direction:column;gap:2px;min-width:0}
    .ofm_chanid b{font-size:14px;font-weight:700;letter-spacing:-.2px}
    .ofm_chanid span{font-size:11px;color:var(--dsw-alias-label-tertiary)}
    .ofm_chanstate{margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:11px;color:var(--dsw-alias-label-secondary);padding:3px 10px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 90%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 70%,transparent);white-space:nowrap}
    .ofm_chanmeta{display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px;color:var(--dsw-alias-label-tertiary)}
    .ofm_chanmeta b{color:var(--dsw-alias-label-secondary);font-weight:650;font-variant-numeric:tabular-nums}
    .ofm_chanacts{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
    /*
     * 渠道卡片操作按钮（用户 2026-10-27：太丑、样式不统一、太大把「账号/模型」挤走）。
     *
     * 上一版同一行混用两种类：ofm_btn（实心 + 阴影 + hover 上浮 1px）与
     * ofm_btn ghost（全透明无边框），四个按钮看起来像三套设计。
     *
     * 现在统一成一种**紧凑的次级按钮**：等内高、等圆角、只用描边区分层级，
     * 且**不做位移**动画 —— 一行四个按钮同时上浮会让整块区域抖动。
     * 比 ofm_btn 小一圈：左右内边距 14px→10px、字号 12→11.5、圆角 9→7。
     */
    .ofm_actbtn{display:inline-flex;align-items:center;justify-content:center;gap:5px;
      font:inherit;font-size:11.5px;font-weight:560;line-height:1;
      /* 2026-10-30（用户：这一排太宽）：左右内边距 10→7px，行内 gap 6→5px。 */
      padding:6px 7px;border-radius:7px;white-space:nowrap;
      border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 82%,transparent);
      background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 55%,transparent);
      color:var(--dsw-alias-label-secondary);cursor:pointer;
      transition:color .16s ease,background .16s ease,border-color .16s ease,opacity .16s ease}
    .ofm_actbtn:hover:not(:disabled){color:var(--dsw-alias-label-primary);
      border-color:color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 46%,var(--dsw-alias-border-l2));
      background:color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 7%,transparent)}
    .ofm_actbtn:active:not(:disabled){background:color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 13%,transparent)}
    .ofm_actbtn:disabled{opacity:.42;cursor:default}
    /* 主操作（还没有账号时的「添加账号」/ 粘贴提交）：同尺寸，只提高对比度，不做成实心大块 */
    .ofm_actbtn.accent{color:var(--chan-accent,var(--dsw-alias-state-business-primary));font-weight:620;
      border-color:color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 52%,transparent);
      background:color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 10%,transparent)}
    .ofm_actbtn.accent:hover:not(:disabled){background:color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 17%,transparent);
      border-color:var(--chan-accent,var(--dsw-alias-state-business-primary));color:var(--dsw-alias-label-primary)}
    /* 折叠开关（账号 / 模型）：与操作按钮同行、排在行尾。
       2026-10-30 用户要求从「独立成行 + 分隔线」改为同行内联。 */
    .ofm_chanfolds{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-left:auto}
    .ofm_acctlist{display:flex;flex-direction:column;gap:6px}
    .ofm_acct{display:flex;align-items:center;flex-wrap:wrap;gap:9px;padding:7px 10px;border-radius:11px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 82%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 62%,transparent);font-size:12px;transition:border-color .16s ease,background .16s ease}
    .ofm_acct:hover{border-color:var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 88%,transparent)}
    .ofm_acct.pending{border-style:dashed}
    .ofm_acctname{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px}
    .ofm_acctmeta{font-size:10.5px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}
    /* 账号行的限流角标（2026-11-05 轮询透明度）：一眼看出「为什么一直同一号」。 */
    .ofm_acctlimit{color:var(--dsw-alias-state-warn,#8a6215)}
    .ofm_balanceerror{flex-basis:100%;overflow-wrap:anywhere;color:var(--dsw-alias-state-error-primary);font-size:11px}
    .ofm_acctacts{margin-left:auto;display:flex;gap:5px;flex-wrap:wrap}
    .ofm_modellist{display:flex;flex-direction:column;gap:4px;max-height:238px;overflow:auto;padding-right:2px}
    .ofm_modelrow{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 55%,transparent);font-size:11.5px;transition:background .15s ease}
    .ofm_modelrow:hover{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 85%,transparent)}
    .ofm_modelrow.off{opacity:.5}
    .ofm_modelrow .ofm_id{flex:1;min-width:0}
    .ofm_tagpill{font-size:10px;font-weight:560;padding:1px 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 90%,transparent);color:var(--dsw-alias-label-tertiary);white-space:nowrap}
    .ofm_tagpill.free{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,transparent)}
    .ofm_tagpill.dead{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent)}
    .ofm_chanfold{border-top:1px dashed color-mix(in srgb,var(--dsw-alias-border-l1) 85%,transparent);padding-top:10px;display:flex;flex-direction:column;gap:8px}
    .ofm_foldtoggle{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--dsw-alias-label-secondary);background:transparent;border:0;cursor:pointer;font-family:inherit;padding:0;transition:color .15s ease}
    .ofm_foldtoggle svg{transition:transform .3s cubic-bezier(.32,.72,0,1)}
    .ofm_foldtoggle:hover svg{transform:translateY(1px)}
    .ofm_foldtoggle:hover{color:var(--dsw-alias-label-primary)}
    .ofm_foldtoggle svg{width:10px;height:10px;fill:currentColor;transition:transform .22s ease}
    .ofm_foldtoggle[data-open="true"] svg{transform:rotate(90deg)}
    /* ══ 骨架屏 ════════════════════════════════════════════════════════════ */
    .ofm_skel{position:relative;overflow:hidden;border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 60%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 60%,transparent);min-height:96px;animation:ofmpulse 1.8s ease-in-out infinite}
    .ofm_skel::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 30%,color-mix(in srgb,var(--dsw-alias-bg-layer-1) 55%,transparent) 50%,transparent 70%);transform:translateX(-100%);animation:ofm-skel-shine 1.8s ease-in-out infinite}
    @keyframes ofm-skel-shine{0%{transform:translateX(-100%)}60%,100%{transform:translateX(100%)}}
    .ofm_skel::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent,rgb(255 255 255 / 8%) 42%,transparent 74%);animation:ofmshine 1.5s ease-in-out infinite}
    @keyframes ofmshine{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
    @keyframes ofmpulse{0%,100%{opacity:1}50%{opacity:.55}}
    /* ══ 卡片内嵌登录（autoclaw 短信，2026-10-30）══════════════ */
    .ofm_embedlogin{display:flex;flex-direction:column;align-items:center;gap:10px;padding:4px 0}
    .ofm_field{display:flex;flex-direction:column;gap:5px;align-self:stretch}
    .ofm_fieldlabel{font-size:11.5px;color:var(--dsw-alias-label-secondary)}
    .ofm_fieldrow{display:flex;gap:8px;align-items:flex-end;align-self:stretch}
    .ofm_fieldrow .ofm_grow{flex:1}
    /* ⚠ 输入框样式复用面板既有的 .ofm_input（1164 行起，dsw-alias-* 主题感知）——
       不要在这里再定义一份：硬编码浅色 fallback 会覆盖主题变量，
       深色模式下表现为「白底白字」（2026-10-30 用户实测）。 */
    .ofm_field .ofm_input{font-size:13px;padding:8px 10px}
    .ofm_embedmsg{font-size:12px;color:var(--dsw-alias-state-danger-primary,#d93025);text-align:center;align-self:stretch}
    
    /* ══ 登录引导 ══════════════════════════════════════════════════════════ */
    .ofm_loginbody{display:flex;flex-direction:column;gap:14px}
    .ofm_loginstep{display:flex;gap:11px;align-items:flex-start;font-size:12.5px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
    .ofm_loginstep b{flex:none;width:21px;height:21px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:650;background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 14%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-state-business-primary) 35%,transparent);color:var(--dsw-alias-state-business-primary)}
    .ofm_scanline{animation:ofmscan 2.2s ease-in-out infinite}
    @keyframes ofmscan{0%,100%{opacity:.35}50%{opacity:.85}}
    /* ══ 数据看板 KPI ══════════════════════════════════════════════════════ */
    .ofm_kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
    .ofm_kpi{display:flex;flex-direction:column;gap:6px;padding:15px 17px;border-radius:16px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-layer-3) 78%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 5%),0 1px 2px rgb(0 0 0 / 5%);transition:transform .22s cubic-bezier(.32,.72,0,1),box-shadow .24s ease,border-color .2s ease}
    .ofm_kpi:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 45%,var(--dsw-alias-border-l2));box-shadow:inset 0 1px 0 rgb(255 255 255 / 8%),0 16px 36px rgb(0 0 0 / 13%)}
    .ofm_kpilabel{font-size:11px;font-weight:560;letter-spacing:.4px;text-transform:uppercase;color:var(--dsw-alias-label-tertiary)}
    .ofm_kpivalue{font-size:25px;font-weight:760;letter-spacing:-.7px;line-height:1.15;font-variant-numeric:tabular-nums;background:linear-gradient(120deg,var(--dsw-alias-label-primary),color-mix(in srgb,var(--dsw-alias-state-business-primary) 55%,var(--dsw-alias-label-primary)));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
    .ofm_kpi:hover .ofm_kpivalue{transform:translateY(-1px);transition:transform .3s cubic-bezier(.34,1.56,.64,1)}
    .ofm_kpivalue{transition:transform .3s cubic-bezier(.34,1.56,.64,1);display:inline-block}
    .ofm_kpisub{font-size:11px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
    .ofm_kpi.warn .ofm_kpivalue{-webkit-text-fill-color:var(--dsw-alias-state-warning-primary,#f0a441);background:none}
    .ofm_logfailed td{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 5%,transparent)}
    /* ══ 真实图标与积分展示 ════════════════════════════════════════════════ */
    .ofm_navmark img,.ofm_chanlogo img{width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block}
    .ofm_chanlogo{padding:0;overflow:hidden}
    .ofm_credittotal b{color:var(--dsw-alias-state-success-primary);font-variant-numeric:tabular-nums}
    /* 余额徽标里的「今日增量」：同色系、略淡，跟在「剩余积分」后面 */
    .ofm_creditdelta{font-weight:600;opacity:.75}
    .ofm_creditbadge{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:600;padding:2px 9px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 50%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 9%,transparent);color:var(--dsw-alias-state-warning-primary,#f0a441);white-space:nowrap}
    .ofm_creditbadge.strong{max-width:100%;white-space:normal;overflow-wrap:anywhere;color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 50%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,transparent)}
    /* 模型额度标签：绿色=还剩多少 / 红色=已用尽（用户 2026-10-27 指定）。
       ofm_quotabadge 覆盖 .strong 的 green，exhausted 再改成 danger 色；
       单行不换行，避免长模型名把徽标挤成两行。 */
    .ofm_quotabadge{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .ofm_quotabadge.exhausted{color:var(--dsw-alias-state-danger-primary,#d93025);border-color:color-mix(in srgb,var(--dsw-alias-state-danger-primary,#d93025) 50%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-danger-primary,#d93025) 9%,transparent)}
    /* ══ 账号池状态 ════════════════════════════════════════════════════════ */
    .ofm_pooltop{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
    .ofm_poolbadge{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 72%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 4%);font-size:12.5px;font-weight:650;white-space:nowrap}
    .ofm_pooldot{width:8px;height:8px;border-radius:50%;flex:none;background:var(--dsw-alias-label-tertiary)}
    .ofm_poolbadge.ok{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,transparent)}
    .ofm_poolbadge.ok .ofm_pooldot{background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 18%,transparent)}
    .ofm_poolbadge.busy{color:var(--dsw-alias-state-warning-primary,#f0a441);border-color:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f0a441) 40%,transparent)}
    .ofm_poolbadge.busy .ofm_pooldot{background:var(--dsw-alias-state-warning-primary,#f0a441);animation:ofmpulse 1.4s ease-in-out infinite}
    .ofm_poolbadge.over{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,transparent)}
    .ofm_poolbadge.over .ofm_pooldot{background:var(--dsw-alias-state-error-primary);animation:ofmpulse .8s ease-in-out infinite}
    .ofm_poolstats{display:flex;gap:22px;flex-wrap:wrap}
    .ofm_poolstats .ofm_stat b{font-size:17px}
    .ofm_poolstats .ofm_stat.hot b{color:var(--dsw-alias-state-error-primary)}
    .ofm_poolmeta{display:flex;gap:8px 18px;align-items:baseline;flex-wrap:wrap;justify-content:space-between}
    @media (max-width:760px){.ofm_tank.xl{width:100%;max-width:340px}.ofm_tab{flex:1 1 auto;text-align:center}}
    /* ══ 动效降级：用户系统开启"减少动态效果"时全部收敛 ═══════════════════ */
    /* —— 交互锚点增强：激活态 / 状态色 / 加载态（additive，不改既有规则） —— */
    /* tab：激活项在滑块底衬之上再补一道品牌下划线，选中更明确 */
    .ofm_tab[aria-selected="true"]{color:var(--dsw-alias-label-primary)}
    .ofm_tab[aria-selected="true"]::after{content:"";position:absolute;left:12px;right:12px;bottom:3px;height:2px;border-radius:2px;background:var(--dsw-alias-state-business-primary);opacity:.85;transition:opacity .18s cubic-bezier(.32,.72,0,1)}
    /* 渠道卡：随接入状态着色顶部 hairline 与外发光（已接入=品牌色、关闭=灰、待接入=琥珀弱化） */
    .ofm_chan[data-state="on"]::before{background:linear-gradient(90deg,var(--chan-accent,var(--dsw-alias-state-business-primary)),color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 30%,transparent));opacity:1}
    .ofm_chan[data-state="on"]{border-color:color-mix(in srgb,var(--chan-accent,var(--dsw-alias-state-business-primary)) 34%,var(--dsw-alias-border-l2))}
    .ofm_chan[data-state="idle"]::before{background:linear-gradient(90deg,var(--dsw-alias-state-warning-primary,#f0a441),transparent);opacity:.6}
    .ofm_chan[data-state="off"]::before{background:linear-gradient(90deg,var(--dsw-alias-label-tertiary),transparent);opacity:.5}
    /* 按钮：异步进行中显示内联 spinner（aria-busy 锚点，文字仍保留占位避免布局跳动） */
    .ofm_btn[aria-busy="true"]{position:relative;color:transparent !important;pointer-events:none}
    .ofm_btn[aria-busy="true"]::after{content:"";position:absolute;left:50%;top:50%;width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;border:2px solid color-mix(in srgb,currentColor 30%,var(--dsw-alias-label-secondary));border-top-color:var(--dsw-alias-label-primary);animation:ofm-btn-spin .7s linear infinite}
    @keyframes ofm-btn-spin{to{transform:rotate(360deg)}}
    @media (prefers-reduced-motion:reduce){.ofm_root *,.ofm_root *::before,.ofm_root *::after{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important}}
    /* ═══ 精密仪器精修层（世界观：原厂仪器手感）：颜色听宿主，质感在阻尼。曲线 --ease-instrument 冲得快落得稳，--ease-settle 极轻过冲。退场比进场快。 ═══ */
    .ofm_glass{transition:border-color .22s var(--ease-instrument),box-shadow .26s var(--ease-instrument),transform .22s var(--ease-instrument),background .22s var(--ease-instrument)}
    .ofm_glass:hover{border-color:color-mix(in srgb,var(--dsw-alias-border-l2) 92%,var(--dsw-alias-state-business-primary));box-shadow:0 1px 2px rgb(0 0 0 / 5%),0 10px 28px -14px color-mix(in srgb,var(--dsw-alias-state-business-primary) 18%,transparent)}
    .ofm_kpi{transition:border-color .22s var(--ease-instrument),transform .22s var(--ease-instrument),box-shadow .26s var(--ease-instrument)}
    .ofm_kpi:hover{transform:translateY(-1px)}
    .ofm_kpivalue{transition:transform .3s var(--ease-settle),color .2s var(--ease-instrument);display:inline-block}
    .ofm_kpi:hover .ofm_kpivalue{transform:translateY(-1px) scale(1.015);color:var(--dsw-alias-label-primary)}
    .ofm_table tbody tr{transition:background .14s var(--ease-instrument)}
    .ofm_seg button,.ofm_chip{transition:background .2s var(--ease-instrument),color .2s var(--ease-instrument),border-color .2s var(--ease-instrument),box-shadow .22s var(--ease-settle)}
    .ofm_minibtn{transition:transform .14s var(--ease-instrument),border-color .18s var(--ease-instrument),color .18s var(--ease-instrument),background .18s var(--ease-instrument)}
    .ofm_minibtn:active:not(:disabled){transform:scale(.98);transition-duration:.09s}
    .ofm_root input,.ofm_root select,.ofm_root textarea{transition:border-color .18s var(--ease-instrument),box-shadow .2s var(--ease-instrument),background .18s var(--ease-instrument)}
    @media (prefers-reduced-motion:reduce){.ofm_glass,.ofm_kpi,.ofm_kpivalue,.ofm_minibtn{transition:none!important}.ofm_kpi:hover,.ofm_kpi:hover .ofm_kpivalue{transform:none}}
    
    /* ==== V5 INSTRUMENT START ==== */
    /* 精密仪器·样板间覆盖层：1px细边+内高光，无外投影；颜色全部听宿主 var(--dsw-alias-*)。
       夜(暗)高光更刃、纹理更显；昼(亮)高光收敛、纹理近乎哑。reduced-motion 去位移留状态。 */
    
    /* ── ① 面板卡片 .ofm_panel / .ofm_card ─────────────────────────── */
    /* 双基底：拉丝细纹(repeating-linear-gradient)垫底，实体色覆盖在上，从边缘隐约透出拉丝感 */
    .ofm_root .ofm_panel{
      background:
        repeating-linear-gradient(115deg, rgb(255 255 255 / 4.5%) 0 1px, transparent 1px 2.5px) padding-box,
        color-mix(in srgb, var(--dsw-alias-bg-layer-2) 86%, transparent) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 7%), inset 0 -14px 28px -18px rgb(0 0 0 / 16%) !important;
      transition: border-color .22s var(--ease-instrument), box-shadow .26s var(--ease-instrument), transform .22s var(--ease-instrument) !important;
    }
    .ofm_root .ofm_card{
      background:
        repeating-linear-gradient(115deg, rgb(255 255 255 / 4.5%) 0 1px, transparent 1px 2.5px) padding-box,
        color-mix(in srgb, var(--dsw-alias-bg-layer-3) 84%, transparent) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 8%), inset 0 -12px 24px -16px rgb(0 0 0 / 14%) !important;
      transition: transform .22s var(--ease-instrument), box-shadow .26s var(--ease-instrument), border-color .2s var(--ease-instrument) !important;
    }
    /* hover：kinetic tension —— 位移压浅(-1px)，去掉外投影，靠边色提亮+高光增强传递"浮起" */
    .ofm_root .ofm_card:hover{
      transform: translateY(-1px) !important;
      border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 58%, var(--dsw-alias-border-l2)) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 11%), inset 0 -12px 24px -16px rgb(0 0 0 / 10%) !important;
    }
    
    /* ── ② 按钮 .ofm_btn ─────────────────────────── */
    /* kinetic tension：外壳 active 陷落(scale .985)，内部 ::after 扫光条反向滑过形成"外陷内顶" */
    .ofm_root .ofm_btn{
      position: relative !important;
      overflow: hidden !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 7%) !important;
      transition: transform .16s var(--ease-settle), border-color .2s var(--ease-instrument), background .2s var(--ease-instrument), box-shadow .2s var(--ease-instrument), opacity .16s var(--ease-instrument) !important;
    }
    .ofm_root .ofm_btn::after{
      content: "" !important;
      position: absolute !important;
      top: 0 !important; bottom: 0 !important;
      left: -60% !important; width: 42% !important;
      background: linear-gradient(100deg, transparent, rgb(255 255 255 / 14%), transparent) !important;
      transform: skewX(-18deg) !important;
      transition: left .5s var(--ease-instrument) !important;
      pointer-events: none !important;
    }
    /* hover：扫光滑过（exit slower than press）；去掉原外投影，仅留顶部高光 */
    .ofm_root .ofm_btn:hover:not(:disabled){
      transform: translateY(-1px) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 10%) !important;
    }
    .ofm_root .ofm_btn:hover:not(:disabled)::after{
      left: 118% !important;
    }
    /* active：快速陷落(.09s) + 内阴影加深=物理按压；松开靠 --ease-settle 回弹 */
    .ofm_root .ofm_btn:active:not(:disabled){
      transform: scale(.985) !important;
      transition-duration: .09s !important;
      box-shadow: inset 0 2px 5px rgb(0 0 0 / 14%), inset 0 1px 0 rgb(255 255 255 / 3%) !important;
    }
    /* primary 按钮保留主色渐变，仅把外投影换成更克制的内高光+轻凹槽 */
    .ofm_root .ofm_btn.primary{
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 22%), inset 0 -10px 18px -12px rgb(0 0 0 / 24%) !important;
    }
    .ofm_root .ofm_btn.primary:hover:not(:disabled){
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 26%), inset 0 -10px 18px -12px rgb(0 0 0 / 18%) !important;
    }
    
    /* ── ③ 表格行 hover .ofm_table tbody tr ─────────────────────────── */
    /* 行首 2px 主色竖条用 transform:scaleY 展开(不触发布局)；exit(.12s) 比 entrance(.16s) 快 */
    .ofm_root .ofm_table tbody tr{
      transition: background .16s var(--ease-instrument) !important;
    }
    .ofm_root .ofm_table tbody tr td:first-child{
      position: relative !important;
    }
    .ofm_root .ofm_table tbody tr td:first-child::before{
      content: "" !important;
      position: absolute !important;
      left: 0 !important; top: 6px !important; bottom: 6px !important;
      width: 2px !important; border-radius: 2px !important;
      background: var(--dsw-alias-state-business-primary) !important;
      transform: scaleY(0) !important;
      transform-origin: center !important;
      opacity: 0 !important;
      transition: transform .16s var(--ease-instrument), opacity .12s var(--ease-instrument) !important;
      pointer-events: none !important;
    }
    .ofm_root .ofm_table tbody tr:hover td:first-child::before{
      transform: scaleY(1) !important;
      opacity: 1 !important;
    }
    /* 数字列表针走格感：tabular-nums + pl5-tick 机械顿挫(steps) */
    .ofm_root .ofm_table td{
      font-variant-numeric: tabular-nums !important;
    }
    /* 表针走格：离散百分比快照模拟 steps 顿挫——同值连帧=停格，瞬间跳格=机械感；@keyframes 里用不了 steps() 函数，用帧堆出来 */
    @keyframes pl5-tick{
      0%,24%{ transform: translateY(0); }
      25%,54%{ transform: translateY(-1.5px); }
      55%,79%{ transform: translateY(-.75px); }
      80%,100%{ transform: translateY(0); }
    }
    
    /* ── 昼(not-dark)收敛：整块为 ① 块与批改② 的逐字重复（2026-11-06 审计程序化
       级联验证 background/shadow 有效值均由后份决定），删除语义等价。 ── */
    /* ── reduced-motion 降级：去位移/回弹/扫光/顿挫，保留颜色与不透明度反馈 ── */
    @media (prefers-reduced-motion: reduce){
      /* 统一过渡降级：所有交互件只留颜色/不透明度反馈，去位移 */
      .ofm_root .ofm_card,
      .ofm_root .ofm_panel,
      .ofm_root .ofm_btn,
      .ofm_root .ofm_table tbody tr,
      .ofm_root .ofm_table tbody tr td:first-child::before,
      .ofm_root .ofm_switch i,
      .ofm_root .ofm_switch i::after,
      .ofm_root .ofm_seg button,
      .ofm_root .ofm_stat,
      .ofm_root .ofm_input,
      .ofm_root .ofm_chanlogo{
        transition: border-color .12s ease, background .12s ease, box-shadow .12s ease, opacity .12s ease, color .12s ease !important;
      }
      /* 去位移/回弹/陷落 */
      .ofm_root .ofm_card:hover,
      .ofm_root .ofm_btn:hover:not(:disabled),
      .ofm_root .ofm_btn:active:not(:disabled),
      .ofm_root .ofm_stat:hover,
      .ofm_root .ofm_seg button:active:not([aria-pressed="true"]),
      .ofm_root .ofm_chan:hover .ofm_chanlogo{
        transform: none !important;
      }
      /* 开关捏扁还原 */
      .ofm_root .ofm_switch:active i::after{
        width: 14px !important;
      }
      /* 扫光条砍掉 */
      .ofm_root .ofm_btn::after{
        content: none !important;
      }
      /* 呼吸灯停跳，但保留颜色状态 */
      .ofm_root .ofm_dot.ok{
        animation: none !important;
        opacity: 1 !important;
      }
      /* 表针走格动画停走，但保留数字本身 */
      .ofm_root .ofm_kpi:hover .ofm_kpivalue,
      .ofm_root .ofm_stat:hover b{
        animation: none !important;
      }
    }
    
    /* ── ④ 输入框 .ofm_input：仪器凹槽手感 ─────────────────────────── */
    /* 常态凹槽(inset 顶高光+底内阴影)；focus 时凹槽不动，只换边色+外发光，像仪器被点亮 */
    .ofm_root .ofm_input{
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 6%), inset 0 2px 6px -2px rgb(0 0 0 / 10%) !important;
      transition: border-color .18s var(--ease-instrument), box-shadow .2s var(--ease-instrument), background .18s var(--ease-instrument) !important;
    }
    .ofm_root .ofm_input:hover{
      border-color: color-mix(in srgb, var(--dsw-alias-border-l2) 55%, var(--dsw-alias-state-business-primary)) !important;
    }
    .ofm_root .ofm_input:focus{
      border-color: var(--dsw-alias-state-business-primary) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 6%), inset 0 2px 6px -2px rgb(0 0 0 / 8%), 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary) 16%, transparent) !important;
    }
    
    /* ── ⑤ 开关 .ofm_switch：spring 滑块阻尼 ─────────────────────────── */
    /* 滑块用 --ease-settle 带回弹；按下时滑块变宽=被"捏扁"，松开回弹归位 */
    .ofm_root .ofm_switch i{
      box-shadow: inset 0 1px 3px rgb(0 0 0 / 10%), inset 0 -1px 0 rgb(255 255 255 / 4%) !important;
      transition: background .22s var(--ease-instrument), border-color .22s var(--ease-instrument), box-shadow .22s var(--ease-instrument) !important;
    }
    .ofm_root .ofm_switch i::after{
      background: var(--dsw-alias-label-primary) !important;
      box-shadow: 0 1px 3px rgb(0 0 0 / 28%), inset 0 1px 0 rgb(255 255 255 / 20%) !important;
      transition: transform .28s var(--ease-settle), background .2s var(--ease-instrument), width .14s var(--ease-instrument) !important;
    }
    .ofm_root .ofm_switch[aria-checked="true"] i{
      box-shadow: inset 0 1px 3px rgb(0 0 0 / 14%), inset 0 -1px 0 rgb(255 255 255 / 8%) !important;
    }
    .ofm_root .ofm_switch[aria-checked="true"] i::after{
      background: var(--dsw-alias-label-on-accent, #fff) !important;
    }
    .ofm_root .ofm_switch:active i::after{
      width: 17px !important;
    }
    
    /* ── ⑥ 徽章/药丸/标签 .ofm_badge/.ofm_pill/.ofm_tag/.ofm_chantag/.ofm_chip ── */
    /* 统一加顶部发丝高光；状态色只用 color-mix 调透明度，不换色相 */
    .ofm_root .ofm_pill,
    .ofm_root .ofm_tag,
    .ofm_root .ofm_chip,
    .ofm_root .ofm_chantag{
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 5%) !important;
      transition: border-color .2s var(--ease-instrument), color .2s var(--ease-instrument), background .2s var(--ease-instrument), transform .18s var(--ease-settle) !important;
    }
    .ofm_root .ofm_badge{
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 6%) !important;
      transition: border-color .2s var(--ease-instrument), color .2s var(--ease-instrument), background .2s var(--ease-instrument) !important;
    }
    /* 状态点呼吸灯保留，但改成 pl5- 前缀、机械顿挫更明显的两拍节奏 */
    @keyframes pl5-dot-breathe{
      0%,100%{ opacity:1; }
      50%{ opacity:.45; }
    }
    .ofm_root .ofm_dot.ok{
      animation: pl5-dot-breathe 2.4s cubic-bezier(.4,0,.6,1) infinite !important;
    }
    /* 分段控件选中块：加顶部高光，按下时微微陷落 */
    .ofm_root .ofm_seg button[aria-pressed="true"]{
      box-shadow: 0 1px 3px rgb(0 0 0 / 10%), inset 0 1px 0 rgb(255 255 255 / 8%) !important;
      transition: color .18s var(--ease-instrument), background .18s var(--ease-instrument), box-shadow .2s var(--ease-settle) !important;
    }
    .ofm_root .ofm_seg button:active:not([aria-pressed="true"]){
      transform: scale(.97) !important;
    }
    
    /* ── ⑦ 原生件接管：滚动条 / selection / caret / 聚焦环 ─────────────── */
    /* 滚动条：仪器滑轨——thumb 加顶部高光与底部凹槽，hover 时轻微增亮 */
    .ofm_root ::-webkit-scrollbar-thumb{
      background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 30%, transparent) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 8%), inset 0 -1px 0 rgb(0 0 0 / 10%) !important;
      transition: background .2s var(--ease-instrument) !important;
    }
    .ofm_root ::-webkit-scrollbar-thumb:hover{
      background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 48%, transparent) !important;
    }
    /* 文本选择：主色薄涂，昼模式再淡一点避免刺眼 */
    .ofm_root ::selection{
      background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 20%, transparent) !important;
    }
    /* 光标：跟随主色 */
    .ofm_root input, .ofm_root textarea{
      caret-color: var(--dsw-alias-state-business-primary) !important;
    }
    /* 聚焦环：仪器刻度环——细环+外晕，用 --ease-instrument 淡入 */
    .ofm_root :focus-visible{
      outline: 2px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 72%, transparent) !important;
      outline-offset: 2px !important;
      box-shadow: 0 0 0 4px color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent) !important;
      transition: box-shadow .18s var(--ease-instrument), outline-color .18s var(--ease-instrument) !important;
    }
    
    /* ── ⑧【师傅批改①】拉丝纹理增强：已与 ① 块基底逐字一致（2026-11-06 审计
       程序化验证 panel/card 两份 background 逐字相同、级联下后份本就赢得空——
       整块删除，语义等价）。────────────────────────────────────────────── */
    
    /* ── ①-not-dark 昼模式基底（panel layer-2 90% / card layer-3 88%）──
       2026-11-06 审计压平时误判重复删除，程序化级联对比发现 card 88% 的有效
       来源在此处，恢复一份（与原值逐字一致）。 */
    @media not (prefers-color-scheme: dark){
      .ofm_root .ofm_panel{
        background:
          repeating-linear-gradient(115deg, rgb(255 255 255 / 4%) 0 1px, transparent 1px 2.5px) padding-box,
          color-mix(in srgb, var(--dsw-alias-bg-layer-2) 90%, transparent) !important;
      }
      .ofm_root .ofm_card{
        background:
          repeating-linear-gradient(115deg, rgb(255 255 255 / 4%) 0 1px, transparent 1px 2.5px) padding-box,
          color-mix(in srgb, var(--dsw-alias-bg-layer-3) 88%, transparent) !important;
      }
    }
    
    /* ── ⑧【师傅批改②】昼模式高光压暗：45-62% → 30-38%，更克制 ─────────── */
    @media not (prefers-color-scheme: dark){
      .ofm_root .ofm_panel{
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 34%), inset 0 -14px 28px -18px rgb(0 0 0 / 6%) !important;
      }
      .ofm_root .ofm_card{
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 38%), inset 0 -12px 24px -16px rgb(0 0 0 / 5%) !important;
      }
      .ofm_root .ofm_card:hover{
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 42%), inset 0 -12px 24px -16px rgb(0 0 0 / 4%) !important;
      }
      .ofm_root .ofm_btn{
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 36%) !important;
      }
      .ofm_root .ofm_btn:hover:not(:disabled){
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 44%) !important;
      }
      .ofm_root .ofm_pill,
      .ofm_root .ofm_tag,
      .ofm_root .ofm_chip,
      .ofm_root .ofm_chantag,
      .ofm_root .ofm_badge{
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 30%) !important;
      }
      .ofm_root .ofm_input{
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 34%), inset 0 2px 6px -2px rgb(0 0 0 / 6%) !important;
      }
    }
    
    /* ── ⑧【师傅批改③】表格竖条语言统一：所有表格行 hover 都带主色竖条 ── */
    /* 仅给数据表 .ofm_table 统一竖条。
       同时把 .ofm_stat 等"类表格"卡片也纳入 hover 微提亮，保持语言一致 */
    .ofm_root .ofm_stat{
      transition: border-color .2s var(--ease-instrument), box-shadow .22s var(--ease-instrument), transform .2s var(--ease-settle) !important;
    }
    .ofm_root .ofm_stat:hover{
      border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 38%, var(--dsw-alias-border-l1)) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 7%) !important;
      transform: translateY(-1px) !important;
    }
    
    /* ── ⑩【返工·收编租界】导航标/渠道标 全部听宿主变量 ───────────────────── */
    /* L1181 .ofm_navmark 混 #3ECFA0 —— 统一改混 label-primary，零品牌色 */
    /* 导航标：去掉 #3ECFA0 混色，改混 label-primary；外投影换成内高光+轻凹槽 */
    .ofm_root .ofm_navmark{
      background: linear-gradient(145deg, var(--dsw-alias-state-business-primary), color-mix(in srgb, var(--dsw-alias-state-business-primary) 58%, var(--dsw-alias-label-primary))) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 26%), inset 0 -6px 12px -8px rgb(0 0 0 / 20%) !important;
    }
    .ofm_root .ofm_navmark svg{
      fill: var(--dsw-alias-label-on-accent, #fff) !important;
    }
    /* 渠道标：--chan-accent 兜底本来就是宿主变量，收编写死的 #fff / #101828，外投影换内高光 */
    .ofm_root .ofm_chanlogo{
      color: var(--dsw-alias-label-on-accent, #fff) !important;
      background: linear-gradient(150deg, var(--chan-accent, var(--dsw-alias-state-business-primary)), color-mix(in srgb, var(--chan-accent, var(--dsw-alias-state-business-primary)) 52%, var(--dsw-alias-bg-layer-3))) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 24%), inset 0 -8px 14px -10px rgb(0 0 0 / 22%) !important;
      transition: transform .3s var(--ease-settle) !important;
    }
    .ofm_root .ofm_chan:hover .ofm_chanlogo{
      transform: scale(1.05) rotate(-2deg) !important;
    }
    
    /* ── ⑩【返工·收编 SEASON 落地件】色板/选中 chip/渠道卡顶条 ─────────────── */
    /* SEASON 数组在 JS(L1663) 里、靠内联 style 注入，CSS 改不了值；
       收编它落地的元素，让质感听宿主：色板加高光、chip 选中不再花、渠道卡顶条收敛 */
    .ofm_root .ofm_swatch{
      border-radius: 3px !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 30%), inset 0 -1px 0 rgb(0 0 0 / 16%) !important;
    }
    /* chip 选中态：JS 注入彩色背景，这里压回宿主语言——主色薄涂+主色边，去掉杂色 */
    .ofm_root .ofm_chip[aria-pressed="true"]{
      background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, transparent) !important;
      border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 55%, transparent) !important;
      color: var(--dsw-alias-state-business-primary) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 8%) !important;
    }
    /* 渠道卡顶条(::before 用 --chan-accent)：收敛高度与发光，听宿主凹槽语言 */
    .ofm_root .ofm_chan::before{
      height: 2px !important;
      box-shadow: 0 1px 0 rgb(255 255 255 / 6%) !important;
    }
    .ofm_root .ofm_chan[data-state="on"]{
      border-color: color-mix(in srgb, var(--chan-accent, var(--dsw-alias-state-business-primary)) 30%, var(--dsw-alias-border-l2)) !important;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 7%) !important;
    }
    
    /* ── ⑩【返工·接上 pl5-tick】KPI/统计数字获得表针走格感 ─────────────── */
    /* 挂到 KPI 大数字与统计卡数字：hover 时数字以机械顿挫走一格，模拟仪表指针跳动 */
    .ofm_root .ofm_kpivalue,
    .ofm_root .ofm_stat b{
      display: inline-block !important;
    }
    .ofm_root .ofm_kpi:hover .ofm_kpivalue,
    .ofm_root .ofm_stat:hover b{
      animation: pl5-tick .34s var(--ease-instrument) 1 !important;
    }
    /* ==== V5 INSTRUMENT END ==== */
    /* ── 聚合渠道 / 省 Token / 路由：新页面的表面 ─────────────────────────────
       动效一律走 150–250ms 的短过渡，不弹跳；reduced-motion 下由文件末尾的
       媒体查询整体关掉。ofm_rise 用 backwards 而不是 both：动画结束后元素回到
       样式表里的 transform，卡片的 hover 抬升才不会被动画的终态钉死。 */
    .ofm_rise{animation:ofmrisein .22s cubic-bezier(.22,.61,.36,1) backwards}
    @keyframes ofmrisein{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
    .ofm_duo{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(272px,100%),1fr));gap:12px;align-items:start}
    .ofm_duo>*{min-width:0}
    .ofm_picklist{display:block;max-height:330px;overflow:auto;padding:2px}
    .ofm_pickrow{display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:8px;text-align:left;font:inherit;padding:6px 9px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 62%,transparent);color:var(--dsw-alias-label-primary);cursor:pointer;transition:border-color .16s ease,background .16s ease,transform .16s ease}
    .ofm_pickrow:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary);transform:translateY(-1px)}
    .ofm_pickrow[aria-pressed="true"]{border-color:var(--dsw-alias-state-business-primary);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 12%,transparent)}
    .ofm_pickrow:disabled{opacity:.55;cursor:default}
    .ofm_pickgroup{display:block;margin-bottom:4px}
    .ofm_pickgrouphead{display:flex;align-items:center;gap:6px;width:100%;font:inherit;text-align:left;padding:5px 7px;border-radius:8px;border:1px solid transparent;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,transparent);color:var(--dsw-alias-label-secondary);cursor:pointer}
    .ofm_pickgrouphead:hover{border-color:var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary)}
    .ofm_pickcaret{flex:none;font-size:10px;width:10px;color:var(--dsw-alias-label-tertiary)}
    .ofm_pickgrouptitle{flex:1;min-width:0;font-size:11px;letter-spacing:.05em;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    /* ══ 看板折叠卡网格（FoldCard）══════════════════════════════════════════ */
    .ofm_foldgrid{display:flex;flex-direction:column;gap:8px}
    .ofm_foldcard{padding:8px 10px;gap:6px}
    /* 卡内的图表面板不再另起一张卡（用户 2026-11-03 第 3 项）：折叠卡本身就是
       卡片，里面再套一层带边框和内光的 Panel 就成了「卡中卡」，两层圆角两层
       边线。展开后只要内容贴着卡的内边距即可。 */
    .ofm_foldcard>.ofm_panel{padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important}
    .ofm_foldhead{display:flex;align-items:center;gap:6px;width:100%;font:inherit;font-size:11.5px;text-align:left;padding:0;border:0;background:none;color:var(--dsw-alias-label-secondary);cursor:pointer;min-width:0}
    .ofm_foldhead:hover .ofm_foldtitle{color:var(--dsw-alias-state-business-primary)}
    .ofm_foldtitle{font-weight:640;font-size:11.5px;white-space:nowrap}
    .ofm_foldhint{font-size:10.5px;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:auto;text-align:right}
    .ofm_pickquota{flex:none;font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 42%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,transparent);color:var(--dsw-alias-state-success-primary);white-space:nowrap;font-variant-numeric:tabular-nums}
    .ofm_pickquota.low{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 48%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent);color:var(--dsw-alias-state-error-primary)}
    .ofm_pickgroupbadge{flex:none;font-size:10px;min-width:16px;text-align:center;padding:0 5px;border-radius:8px;background:var(--dsw-alias-state-business-primary);color:#fff}
    .ofm_pickgroupbody{display:grid;grid-template-columns:repeat(auto-fill,minmax(214px,1fr));gap:6px;padding:6px 0 2px 4px}
    .ofm_pickhead{display:flex;align-items:center;gap:6px;min-width:0;flex:1}
    .ofm_pickhead b{font-size:12px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}
    .ofm_pickcheck{flex:none;font-size:11px;font-weight:700;color:var(--dsw-alias-state-business-primary)}
    .ofm_meter{height:9px;border-radius:99px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);overflow:hidden}
    .ofm_meter i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,color-mix(in srgb,var(--dsw-alias-state-business-primary) 62%,transparent),var(--dsw-alias-state-business-primary));transition:width .55s cubic-bezier(.22,.61,.36,1)}
    .ofm_member{display:flex;align-items:center;gap:8px;padding:6px 9px;border-radius:10px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 82%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 58%,transparent);font-size:11.5px;transition:border-color .16s ease,background .16s ease;cursor:grab}
    .ofm_member:active{cursor:grabbing}
    .ofm_member.dragover{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 62%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 8%,transparent)}
    .ofm_member .ofm_id{flex:1;min-width:0}
    .ofm_snippet{margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.6;padding:9px 11px;border-radius:10px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);white-space:pre;overflow:auto;max-height:230px}
    @media (max-width:600px){.ofm_duo{grid-template-columns:1fr}.ofm_pickgroupbody{grid-template-columns:1fr}.ofm_member{flex-wrap:wrap}}
    @media (prefers-reduced-motion:reduce){.ofm_rise,.ofm_page{animation:none}.ofm_pickrow,.ofm_member,.ofm_meter i,.ofm_card,.ofm_kpi,.ofm_chan{transition:none}.ofm_root .ofm_card:hover,.ofm_pickrow:hover:not(:disabled){transform:none}}
    
    /* ══ 模型分组工作台 ═══════════════════════════════════════════════════════
       2026-11-18 第二版：设置面板的可用宽度只有 700px 出头，第一版的双栏（290 +
       1fr）把编辑器挤成一条缝，模型胶囊一行放不下三个 —— 于是改成「分组卡网格
       在上、编辑器整宽在下」：卡片组按 206px 自适应铺开，与插件其它页的卡片语言
       一致；编辑器吃到整宽，胶囊一行能排五六个，选模型不必横向猜。 */
    .ofm_ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(206px,1fr));gap:8px}
    .ofm_gitem{position:relative;display:flex;flex-direction:column;gap:7px;min-height:78px;text-align:left;font:inherit;padding:10px 12px;border-radius:11px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 88%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-layer-3) 78%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255 / 5%),0 2px 8px rgb(0 0 0 / 5%);color:inherit;cursor:pointer;transition:border-color .16s ease,background .16s ease,transform .18s cubic-bezier(.32,.72,0,1),box-shadow .18s ease}
    .ofm_gitem:hover:not(:disabled){transform:translateY(-2px);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 52%,var(--dsw-alias-border-l2));box-shadow:inset 0 1px 0 rgb(255 255 255 / 8%),0 12px 26px color-mix(in srgb,var(--dsw-alias-state-business-primary) 10%,transparent)}
    .ofm_gitem[aria-pressed="true"]{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 62%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 10%,var(--dsw-alias-bg-layer-3));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsw-alias-state-business-primary) 28%,transparent)}
    .ofm_gitem.off{opacity:.62}
    .ofm_gitem.off:hover{transform:none}
    .ofm_gchipmini.off{color:var(--dsw-alias-label-tertiary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 7%,transparent)}
    /* 卡内启停开关：复用 .ofm_switch 的轨道配色，但小一号、不带文字 —— 卡片空间
       只够放轨道，含义由 aria-label 与悬停提示承担。 */
    .ofm_gswitch{position:relative;flex:none;width:26px;height:15px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);box-shadow:inset 0 1px 2px rgb(0 0 0 / 8%);cursor:pointer;transition:background .18s ease,border-color .18s ease;padding:0}
    .ofm_gswitch::after{content:"";position:absolute;top:1px;left:1px;width:11px;height:11px;border-radius:50%;background:var(--dsw-alias-label-tertiary);transition:transform .18s cubic-bezier(.32,.72,0,1),background .18s ease}
    .ofm_gswitch[aria-checked="true"]{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 55%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 22%,var(--dsw-alias-bg-layer-1))}
    .ofm_gswitch[aria-checked="true"]::after{transform:translateX(11px);background:var(--dsw-alias-state-business-primary)}
    .ofm_gswitch:hover{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 65%,var(--dsw-alias-border-l2))}
    .ofm_gitem.add{align-items:center;justify-content:center;gap:0;border-style:dashed;border-color:color-mix(in srgb,var(--dsw-alias-border-l2) 82%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 46%,transparent);color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:640;box-shadow:none}
    .ofm_gitem.add:hover:not(:disabled){color:var(--dsw-alias-state-business-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 7%,transparent);transform:none}
    .ofm_gitem.add:disabled{opacity:.5;cursor:default}
    .ofm_gitemtop{display:flex;align-items:center;gap:8px;min-width:0}
    .ofm_gitemname{flex:1;min-width:0;font-size:12.5px;font-weight:660;letter-spacing:-.1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .ofm_gcount{flex:none;font-size:10px;font-weight:700;line-height:1.6;min-width:18px;text-align:center;padding:0 6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 78%,transparent);color:var(--dsw-alias-label-secondary);white-space:nowrap}
    .ofm_gitemchips{display:flex;gap:4px;flex-wrap:wrap}
    .ofm_gchipmini{max-width:118px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;line-height:1.6;padding:0 6px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 80%,transparent);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-tertiary)}
    .ofm_gedit{gap:9px}
    .ofm_ghead{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}
    .ofm_gid{flex:none;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;padding:1px 7px;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 72%,transparent);color:var(--dsw-alias-label-tertiary);white-space:nowrap}
    .ofm_gname{display:flex;align-items:center;gap:8px}
    .ofm_gname .ofm_input{flex:1 1 auto;font-size:13px;padding:7px 10px}
    .ofm_gsearch{display:flex;align-items:center;gap:7px}
    .ofm_gsearch .ofm_input{flex:1 1 auto}
    .ofm_gpicker{display:flex;flex-direction:column;gap:13px;padding:1px 2px 2px 1px}
    .ofm_gfam{display:flex;flex-direction:column;gap:6px;min-width:0}
    .ofm_gfamhead{display:flex;align-items:baseline;gap:8px}
    .ofm_gfamname{font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary)}
    .ofm_gchips{display:flex;flex-wrap:wrap;gap:5px}
    .ofm_gchips .ofm_chip{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:inherit;text-align:left}
    .ofm_gchips .ofm_chip[aria-pressed="true"]{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 56%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 15%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary)}
    .ofm_gmini{font:inherit;font-size:10.5px;padding:1px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:none;color:var(--dsw-alias-label-tertiary);cursor:pointer;white-space:nowrap;transition:color .16s ease,border-color .16s ease}
    .ofm_gmini:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
    .ofm_gmini:disabled{opacity:.45;cursor:default}
    .ofm_gfamhead .ofm_gmini{margin-left:auto}
    .ofm_gfoot{position:sticky;bottom:0;z-index:1;display:flex;align-items:center;gap:8px;padding:9px 0 1px;border-top:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 92%,transparent)}
    .ofm_gfootmeta{margin-right:auto;font-size:11px;color:var(--dsw-alias-label-secondary)}
    
    
    /* ── 推荐项目页：两张「去点 Star」的卡片 ─────────────────────────────────
       这一页只有一件事要促成——点开仓库、点下 Star。所以卡片比常规模型卡大一档，
       入场逐张错峰（--i 由调用方给），悬停抬升；主 CTA 是渐变星按钮，带一圈呼吸
       光环与悬停扫光；数字用 count-up 落地。全部只动 transform/opacity/颜色。
       动效降级：文件末尾的 reduced-motion 块统一关掉位移与动画。 */
    `

    function apply(ctx) {
      const t = ctx.locale.bind(NS)
      ctx.effect(() => ctx.locale.register(NS, { zh: DICT.zh, en: DICT.en }), 'ofm-lite: dictionaries')
      ctx.effect(() => {
        let style = null
        const ensureStyles = () => {
          if (style !== null && style.isConnected) return
          style = document.createElement('style')
          style.setAttribute('data-plugin', 'dsh-ofm-lite')
          style.textContent = CSS
          document.head.appendChild(style)
        }
        const disposeStyles = () => { if (style !== null) { style.remove(); style = null } }
        ctx.slots.inject('settings.section', () => {
          ensureStyles()
          return ctx.slots.register({
            name: 'settings.section', id: 'ofm-lite', order: 36, label: () => t('nav'), locale: NS,
          }, props => h(SettingsPage, { ...props, locale: localeTag(ctx), ctx }))
        })
        return disposeStyles
      }, 'ofm-lite: styles (lazy)')
    }
    exports.apply = apply
    exports.inject = inject
    exports.name = 'ofm-lite'
    exports.__test = { DICT, Shell, ChannelsPage, ProvidersPage, GatewayPage, CSS, api }
    return module.exports
  },
})
