# 安装指南

本仓库提供两种形态：**A 正式插件包**（推荐，稳定、可注册安装）与 **B 动态插件源码**（备选，会话内加载）。

## 形态 A：正式插件（推荐）

### 方式 A1：通过 npm 安装（推荐）

[**@xlennart/dsh-goal-mode**](https://www.npmjs.com/package/@xlennart/dsh-goal-mode) 已包含构建产物。以下命令由 DSH 从 npm 下载插件并注册到 `web` profile，无需克隆仓库或运行 `npm install -g`。插件 0.3.1 已在 DSH 0.4.0-rc.2 上验证。

#### 首次安装

在终端中运行以下命令，然后重启 DSH Web。打开工作区，在输入框工具行点击 ◎ 即可创建目标。

```sh
dsh plugin --profile web add "@xlennart/dsh-goal-mode@^0.3.1"
```

`^0.3.1` 允许更新到兼容的 0.3.x 版本。如需安装指定版本，或刚发布的版本暂时无法按范围解析，可使用 `dsh plugin --profile web add "@xlennart/dsh-goal-mode@0.3.1"`。

#### 从旧包或本地 tgz 迁移

如果原来安装的是无作用域的 `dsh-goal-mode`（如 0.2.1），请依次执行以下两条命令，完成后再重启 Web，避免同时加载两个目标栏。

```sh
dsh plugin --profile web remove dsh-goal-mode
dsh plugin --profile web add "@xlennart/dsh-goal-mode@^0.3.1"
```

如果已通过本地 tgz 安装带 `@xlennart/` 的新版，只需重新执行首次安装命令，即可切换到 npm 来源。两种安装方式共用 `ui-goal-mode` 设置。

#### 检查版本与后续更新

```sh
# 查看 web profile 实际安装的版本
dsh plugin --profile web list "@xlennart/dsh-goal-mode" --depth 0

# 从 npm 更新，完成后重启 DSH Web
dsh plugin --profile web update "@xlennart/dsh-goal-mode"
```

如果看不到 ◎，请在「设置 → 通用设置」中开启「在输入框工具行显示目标入口」。

### 方式 A2：GitHub Release 预构建包（离线备选）

仓库的 Release 附带预构建 tarball（含 `lib/` 构建产物，无需本地构建）：

```sh
# 1. 从 Release 下载 tarball（最新或固定版本）：
#    https://github.com/xlennart/dsh-goal-mode-enhance/releases/download/v0.3.1/xlennart-dsh-goal-mode-0.3.1.tgz

# 2. 装进 web profile（指向下载的 tgz 文件）
dsh plugin --profile web add E:\downloads\xlennart-dsh-goal-mode-0.3.1.tgz

# 3. 重启 DSH Desktop（或重启 dsh web）
```

> 说明：插件运行所需的 `@deepseek-ai/dsh-*`（0.4.0-rc.2 已公开发布）在包内以 optional peer 声明，
> 由宿主 profile 提供，tarball 内不含、也不需要它们；开发依赖已统一为公开发布版本，**不再**要求
> 本地 deepseek-harness 源码克隆。兼容性由包自身 `engines.dsh`（`>=0.4.0-rc.1 <0.5.0-0`）判定。

### 方式 A3：本地构建后安装（开发者）

要求：Node.js 22+（开发依赖均为公开发布版 `0.4.0-rc.2`，不再需要 deepseek-harness 源码克隆）。

```sh
# 1. 安装依赖并构建
npm install
npm run build

# 2. 装进 web profile
dsh plugin --profile web add file:/path/to/dsh-goal-mode

# 3. 重启 dsh web（或刷新页面）
```

卸载：

```sh
dsh plugin --profile web remove @xlennart/dsh-goal-mode
```

### 更新本地插件

`file:` 协议的本地依赖，pnpm 用 link 处理（不校验内容变化），`pnpm add --force` 不会刷新旧 bundle。更新请任选其一：

- **版本号递增**后重新 `add`；
- 先 `remove` 再 `add`；
- 或手动把构建产物（`lib/`）同步进 profile 的 `node_modules/@xlennart/dsh-goal-mode/`。

## 形态 B：动态插件（备选）

在任意 DSH 会话里，把 `host.js` / `client.js` 的内容分别作为 `code.host` / `code.client`，用 `cordis_define` + `cordis_run` 加载（idPrefix `goal`，name `goal-mode`）。详情见两个文件顶部注释。

> 形态 B 是会话级：每个会话需各自加载一次，页面刷新需重新激活。

## 两种形态的功能差异

形态 B 的 host 半额外包含：`goal_overview` 动态模型工具、包私有 RPC 与跨会话持久化历史合并。形态 A 当前注册设置命名空间与浏览器 UI，数据操作走 `ctx.remote.goals`。两条形态计划在后续版本统一（见 ROADMAP.md）。

## 注意事项

- 目标是**会话级**的：bar 显示的是当前会话的目标。
- 目标数据持久化在会话日志中，插件重启不丢失。
