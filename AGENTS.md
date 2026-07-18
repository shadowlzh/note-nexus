# Obsidian 社区插件

## 项目概述

- 目标：Obsidian 社区插件（TypeScript → 打包为 JavaScript）。
- 入口文件：`src/main.ts` 编译为 `main.js`，由 Obsidian 加载。
- 发布所需文件：`main.js`、`manifest.json`。样式通过 Vite 内嵌到 `main.js` 中，无需单独的 `styles.css`。

## 环境与工具

- Node.js：使用当前 LTS 版本（推荐 Node 18+）。
- **包管理器：pnpm**（本项目使用 pnpm 作为包管理器 - `package.json` 定义了 pnpm 脚本和依赖）。
- **打包工具：Vite**（本项目使用 Vite 进行构建 - `vite.config.ts` 配置构建选项）。Vite 内置 Vue SFC 支持、HMR 和 Sass 支持，通过 lib 模式将所有外部依赖打包到 `main.js` 中。
- 类型定义：`obsidian` 类型定义。

**注意**：本项目对 pnpm 和 Vite 有特定的技术依赖。确保已安装 pnpm，并使用 pnpm 执行所有包管理和构建命令。

### 安装

```bash
pnpm install
```

### 开发（监听模式）

```bash
pnpm run dev
```

### 生产构建

```bash
pnpm run build
```

### 部署到 Obsidian 插件目录

```bash
pnpm run deploy
```

## 代码检查

- 已预先配置 ESLint，使用 `eslint-plugin-obsidianmd` 进行 Obsidian 特定规则检查。
- 运行 `pnpm run lint` 检查项目。
- GitHub Action 会自动对所有分支的每次提交进行检查。

## 文件与目录约定

- **将代码组织到多个文件中**：将功能拆分到不同模块，而不是将所有内容放在 `main.ts` 中。
- 源代码位于 `src/`。保持 `main.ts` 小巧，专注于插件生命周期（加载、卸载、注册命令、资源释放）。
- **项目文件结构**：
    ```
    note-nexus/
    ├── src/
    │   ├── main.ts                   # 插件主入口、生命周期、资源释放
    │   ├── icons/                    # 插件图标管理
    │   ├── vault-sqlite/             # sql.js 数据库封装
    │   ├── i18n/                     # 多语言 JSON（构建时内嵌到 main.js，插件自动释放翻译到 `i18n/` 目录，语言加载时从 `i18n/` 目录加载翻译，非内嵌资源）
    │   ├── themes/                   # 主题样式（明暗合一）
    │   ├── views/                    # Vue3 组件
    │   │   ├── recycle-bin/          # 回收站管理
    │   │   ├── attachment/           # 附件管理
    │   │   ├── mindmap/              # 导图笔记
    │   │   ├── properties/           # 笔记属性
    │   │   ├── note-query/           # 笔记查询
    │   │   ├── markdown-map/         # MD 导图
    │   │   └── sidebar/              # 侧边栏菜单
    │   ├── store/                    # Pinia 状态管理
    │   ├── commands/                 # 插件命令注册
    │   ├── settings/                 # 设置管理
    │   │   ├── index.ts              # 设置入口，根据版本选择 API
    │   │   ├── types.ts              # 设置类型定义（通用）
    │   │   ├── legacy/               # 旧版 API 设置代码（临时）
    │   │   │   └── SettingsTab.ts    # 旧版设置标签页
    │   │   └── declarative/          # 新版 API 设置代码（推荐，项目稳定后或obsidian正式版更新1.3.0在开发）
    │   │       └── SettingsTab.ts    # 新版设置标签页（支持搜索）
    │   ├── services/                 # 业务逻辑层
    │   │   └── vaultService/         # Obsidian 交互核心
    │   ├── types/                    # TypeScript 类型定义
    │   └── utils/                    # 工具函数
    ├── dist/
    │   ├── main.js                   # 编译输出（含内嵌资源）
    │   └── manifest.json             # 插件清单（从根目录复制）
    ├── scripts/
    │   └── deploy.mjs                # 部署脚本
    ├── manifest.json
    ├── versions.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tsconfig.node.json
    └── package.json
    ```
- **不要提交构建产物**：永远不要将 `node_modules/`、`dist/` 或其他生成文件提交到版本控制。
- 保持插件体积小。避免大型依赖。优先选择浏览器兼容的包。
- 生成的输出应放在 `dist/` 目录。发布产物必须位于库中插件文件夹的顶层（`main.js`、`manifest.json`）。样式通过 Vite 内嵌到 `main.js` 中，无需单独的 `styles.css`。

## 清单规则（`manifest.json`）

- 必须包含（非详尽列表）：
    - `id`（插件 ID；本地开发时应与文件夹名称匹配）
    - `name`
    - `version`（语义化版本 `x.y.z`）
    - `minAppVersion`
    - `description`
    - `isDesktopOnly`（布尔值）
    - 可选：`author`、`authorUrl`、`fundingUrl`（字符串或映射）
- 发布后切勿更改 `id`。将其视为稳定的 API。
- 使用较新 API 时，保持 `minAppVersion` 准确。
- 完整的要求定义在此处：<https://docs.obsidian.md/Reference/Manifest>

## 测试

- **自动安装测试**：构建完成后，`deploy` 脚本会将 `dist/` 目录内容复制到配置的 Obsidian Vault 插件目录（通过 `.vault-path` 文件配置）。
- **手动安装测试**（备用）：将 `main.js`、`manifest.json` 复制到：
    ```
    <Vault>/.obsidian/plugins/note-nexus/
    ```
- 重新加载 Obsidian，并在 **设置 → 社区插件** 中启用插件。

## 命令与设置

- 任何面向用户的命令应通过 `this.addCommand(...)` 添加。
- 如果插件有配置项，提供设置标签页和合理的默认值。
- 使用 `this.loadData()` / `this.saveData()` 持久化设置。
- 使用稳定的命令 ID；发布后避免重命名。

### 设置 API 兼容策略

Obsidian 1.13.0 引入了新的声明式设置 API（Declarative Settings），支持设置项搜索功能。根据官方迁移说明，新 API 维护更简单，建议直接使用新 API 开发。

- **新版 API**：使用 `PluginSettingTab` + `Setting` 类，为每个设置项添加 `data-search` 属性支持搜索功能
- **旧版 API**：仅在 Obsidian < 1.13.0 时使用，1.13.0 更新后直接舍弃

**弃用策略**：

| 阶段     | 条件               | 操作                                     |
| -------- | ------------------ | ---------------------------------------- |
| 当前阶段 | Obsidian < 1.13.0  | 使用旧版 API（无搜索支持）               |
| 更新后   | Obsidian >= 1.13.0 | 切换到新版 API（支持搜索），删除旧版代码 |

**新 API 参考文档**：

- [设置 API 文档](https://docs.obsidian.md/Plugins/User+interface/Settings#Create%20a%20settings%20definition)
- [迁移指南](https://docs.obsidian.md/plugins/guides/migrate-declarative-settings)
- [Obsidian 1.13.0 更新日志](https://obsidian.md/zh/changelog/)

## 版本控制与发布

- 在 `manifest.json` 中更新 `version`（语义化版本），并更新 `versions.json` 以映射插件版本 → 最小应用版本。
- 创建 GitHub Release，其标签必须与 `manifest.json` 的 `version` 完全匹配。不要使用前导 `v`。
- 将 `manifest.json`、`main.js` 作为单独的资产附加到发布中。
- 初始发布后，按照要求的流程在社区目录中添加/更新插件。

## 安全、隐私与合规

遵循 Obsidian 的 **开发者政策** 和 **插件指南**。特别注意：

- 默认使用本地/离线操作。仅在功能必需时才进行网络请求。
- 禁止隐藏的遥测。如果收集可选分析数据或调用第三方服务，需要明确的用户同意，并在 `README.md` 和设置中清晰记录。
- 绝不要执行远程代码、获取和执行脚本，或在正常发布之外自动更新插件代码。
- 最小化作用域：仅读取/写入库内必要的内容。不要访问库外的文件。
- 清晰披露使用的任何外部服务、发送的数据和风险。
- 尊重用户隐私。除非绝对必要且获得明确同意，否则不要收集库内容、文件名或个人信息。
- 避免欺骗性模式、广告或垃圾通知。
- 使用提供的 `register*` 辅助方法注册和清理所有 DOM、应用和间隔监听器，确保插件安全卸载。

## UX 与文案指南（适用于 UI 文本、命令、设置）

- 标题、按钮和名称优先使用首字母大写。
- 在分步文案中使用清晰、面向行动的祈使句。
- 使用 **粗体** 表示字面 UI 标签。交互操作优先使用"选择"。
- 使用箭头符号表示导航：**设置 → 社区插件**。
- 保持应用内字符串简短、一致、无专业术语。

## 性能

- 保持启动轻量化。将繁重工作延迟到需要时执行。
- 避免在 `onload` 期间执行长时间运行的任务；使用延迟初始化。
- 批量磁盘访问，避免过度扫描库。
- 对响应文件系统事件的昂贵操作进行防抖/节流。

## Git 工作流（AI 操作项目时必须遵循）

为确保 AI 操作过程中出现问题时能够安全回退，所有操作必须遵循以下流程：

### 操作前准备

1. **创建分支**：在进行任何修改前，创建一个新分支用于本次操作

    ```bash
    git checkout -b feat/功能描述  # 例如: feat/pnpm-migration, feat/settings-panel
    ```

2. **确认状态**：确保工作区干净，无未提交的更改
    ```bash
    git status  # 应显示 "nothing to commit, working tree clean"
    ```

### 操作过程

3. **分步提交**：每完成一个成功步骤后立即提交

    ```bash
    git add -A
    git commit -m "feat: 完成某功能的第一步 - 描述变更内容"
    ```

4. **验证后提交**：修改后必须验证（构建/测试）通过再提交

### 回退操作

5. **放弃未提交的更改**（AI 操作出错但未提交）

    ```bash
    git checkout -- .  # 丢弃所有未提交的更改，恢复到上次提交状态
    ```

6. **回退到上一个检查点**（已提交但需要回退）

    ```bash
    git log --oneline  # 查看提交历史，找到要回退的 commit hash
    git reset --hard <commit-hash>  # 回退到指定提交（注意：会丢弃之后的所有提交）
    ```

7. **切换回主分支**（分支完全不可用时）
    ```bash
    git checkout master  # 切换回稳定的主分支
    git branch -D feat/功能描述  # 删除有问题的分支
    ```

### 操作完成

8. **合并分支**：所有操作完成并验证通过后，合并回主分支
    ```bash
    git checkout master
    git merge feat/功能描述
    git branch -d feat/功能描述
    ```

### 注意事项

- **禁止直接在 master 分支上操作**：所有修改必须在独立分支上进行
- **频繁提交**：每完成一个可验证的步骤就提交一次，不要等到所有工作完成
- **提交信息清晰**：使用语义化提交信息（feat/fix/docs/refactor/chore）
- **定期推送到远程**：重要检查点推送到 GitHub 远程仓库

## 代码规范

### 命名约定

遵循 Obsidian 官方插件标准，确保代码风格与生态一致，便于后续提交社区商店审查。

| 类型           | 风格             | 示例                                 |
| -------------- | ---------------- | ------------------------------------ |
| 变量/函数/方法 | camelCase        | `userName`, `getNoteById()`          |
| 类/接口/类型   | PascalCase       | `NoteService`, `UserSettings`        |
| 常量           | UPPER_SNAKE_CASE | `DEFAULT_SETTINGS`, `MAX_RESULTS`    |
| 文件名         | kebab-case       | `note-service.ts`, `vault-sqlite.ts` |
| 命令 ID        | kebab-case       | `open-modal-simple`, `search-notes`  |

### 注释规范（强制）

使用中文注释解决长命名可读性问题，确保代码易于理解和维护：

1. **文件头部**：每个源文件必须包含中文功能描述和版权声明，格式如下：
    ```typescript
    /**
     * Note Nexus - 模块名称
     * 模块功能描述（中文）
     * Copyright (c) 2026 shadowlzh
     * Licensed under the MIT License
     */
    ```
2. **函数/方法**：使用 JSDoc 格式，包含参数、返回值、异常说明
3. **变量声明**：复杂变量必须添加中文注释说明用途
4. **复杂逻辑**：关键逻辑分支使用中文行注释解释
5. **导出声明**：导出的接口/类型必须有注释说明用途

```typescript
/**
 * 获取笔记内容
 * @param noteId - 笔记唯一标识
 * @returns 笔记内容字符串
 * @throws {Error} 当笔记不存在时抛出异常
 */
export async function getNoteById(noteId: string): Promise<string> {
	// 从数据库查询笔记（使用参数化查询防止SQL注入）
	const note = await db.query('SELECT content FROM notes WHERE id = ?', [
		noteId,
	]);
	if (!note) {
		throw new Error(`笔记 ${noteId} 不存在`);
	}
	return note.content;
}
```

### Obsidian API 优先规则

在 Obsidian 插件开发中，**必须优先使用 Obsidian 提供的 API**，而不是直接使用 Node.js 模块。直接使用 Node.js 模块在 Obsidian 插件环境中可能不生效或导致兼容性问题。

| 功能          | Node.js 模块（不推荐） | Obsidian API（推荐）                |
| ------------- | ---------------------- | ----------------------------------- |
| 文件/目录操作 | `fs`, `path`           | `this.app.vault.adapter`            |
| 读取文件      | `fs.readFileSync()`    | `adapter.read()`                    |
| 写入文件      | `fs.writeFileSync()`   | `adapter.write()`                   |
| 创建目录      | `fs.mkdirSync()`       | `adapter.mkdir()`                   |
| 判断存在      | `fs.existsSync()`      | `adapter.exists()`                  |
| 删除文件      | `fs.unlinkSync()`      | `adapter.remove()`                  |
| 获取目录列表  | `fs.readdirSync()`     | `adapter.list()`                    |
| 读取目录      | `fs.readFileSync()`    | `app.vault.getAbstractFileByPath()` |
| 监听文件变化  | `fs.watch()`           | `app.vault.on('modify', ...)`       |
| 定时器        | `setInterval()`        | `this.registerInterval()`           |
| DOM 事件监听  | `addEventListener()`   | `this.registerDomEvent()`           |

**使用示例：**

```typescript
// 正确：使用 Obsidian adapter 创建目录
const adapter = this.app.vault.adapter;
if (!(await adapter.exists(dirPath))) {
	await adapter.mkdir(dirPath);
}

// 错误：直接使用 Node.js fs 模块（在 Obsidian 中不生效）
import { mkdirSync, existsSync } from 'fs';
if (!existsSync(dirPath)) {
	mkdirSync(dirPath);
}
```

**注意事项：**

1. **adapter 是异步的**：所有方法都返回 Promise，需要使用 `async/await`
2. **路径格式**：使用 `/` 作为路径分隔符，与平台无关
3. **权限管理**：Obsidian 会自动处理文件权限和沙箱限制
4. **跨平台兼容**：使用 Obsidian API 确保在桌面端和移动端都能正常工作
5. **资源清理**：使用 `this.register*` 系列方法注册监听器和定时器，确保插件卸载时正确清理

### 安全规则

**代码层面**：

1. **禁止使用 `eval`**：任何情况下不得使用 `eval()` 或 `new Function()` 执行动态代码
2. **禁止动态远程加载**：不得通过 `import()` 动态加载远程脚本或资源
3. **禁止网络请求**：除非功能必需且获得用户明确同意，否则禁止任何网络请求
4. **权限最小化**：仅读取/写入库内必要的内容，不得访问库外文件

**防恶意举报**：

5. **原创代码声明**：所有代码必须为原创或合规使用第三方依赖，禁止复制其他项目代码
6. **独立项目声明**：项目与 Obsidian 官方无隶属关系，禁止使用官方 Logo 或名称混淆
7. **许可证合规**：所有第三方依赖必须在 `package.json` 中明确声明，遵循各自许可证
8. **仓库镜像**：定期同步代码到 GitLab/Gitee 等其他平台，防止主仓库被下架

### 防恶意举报防护体系

| 文件            | 作用                               |
| --------------- | ---------------------------------- |
| DISCLAIMER.md   | 法律声明，明确项目独立性和代码来源 |
| SECURITY.md     | 安全策略，建立正式的漏洞报告渠道   |
| CONTRIBUTING.md | 贡献指南，建立规范的开源项目形象   |
| README.md       | 用户文档，包含隐私政策和使用说明   |

**定期维护**：

- 使用 `git tag` 标记稳定版本
- 在 GitHub Release 中附加构建产物的 SHA256 校验值
- 定期推送代码到多个镜像仓库

## 编码约定

- 首选启用 `"strict": true` 的 TypeScript。
- **保持 `main.ts` 最小化**：仅关注插件生命周期（加载、卸载、注册命令、资源释放）。将所有功能逻辑委托给独立模块。
- **拆分大文件**：如果任何文件超过 \~200-300 行，考虑拆分为更小、更专注的模块。
- **使用清晰的模块边界**：每个文件应具有单一、明确的职责。
- 将所有内容打包到 `main.js`（无未打包的运行时依赖）。
- 如果需要移动兼容性，避免使用 Node/Electron API；相应设置 `isDesktopOnly`。
- 优先使用 `async/await` 而非 Promise 链；优雅处理错误。

## 移动端

- 在可行的情况下，在 iOS 和 Android 上进行测试。
- 除非 `isDesktopOnly` 为 `true`，否则不要假设仅桌面行为。
- 避免大型内存结构；注意内存和存储限制。

## Agent 执行规范

**应该做**

- 使用稳定的 ID 添加命令（发布后不要重命名）。
- 在设置中提供默认值和验证。
- 编写幂等代码路径，确保重新加载/卸载不会泄漏监听器或间隔。
- 对所有需要清理的内容使用 `this.register*` 辅助方法。

**不应该做**

- 在没有明显用户可见原因和文档的情况下引入网络调用。
- 在没有清晰披露和明确同意的情况下发布需要云服务的功能。
- 存储或传输库内容，除非必要且获得同意。

## 常见任务

### 在多个文件中组织代码

**main.ts**（最小化，仅生命周期）：

```ts
import { Plugin } from 'obsidian';
import { MySettings, DEFAULT_SETTINGS } from './settings';
import { registerCommands } from './commands';

export default class MyPlugin extends Plugin {
	settings!: MySettings;

	async onload() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<MySettings>,
		);
		registerCommands(this);
	}
}
```

**settings.ts**：

```ts
export interface MySettings {
	enabled: boolean;
	apiKey: string;
}

export const DEFAULT_SETTINGS: MySettings = {
	enabled: true,
	apiKey: '',
};
```

**commands/index.ts**：

```ts
import { Plugin } from 'obsidian';
import { doSomething } from './my-command';

export function registerCommands(plugin: Plugin) {
	plugin.addCommand({
		id: 'do-something',
		name: 'Do something',
		callback: () => doSomething(plugin),
	});
}
```

### 添加命令

```ts
this.addCommand({
	id: 'your-command-id',
	name: 'Do the thing',
	callback: () => this.doTheThing(),
});
```

### 持久化设置

```ts
interface MySettings { enabled: boolean }
const DEFAULT_SETTINGS: MySettings = { enabled: true };

async onload() {
  this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<MySettings>);
  await this.saveData(this.settings);
}
```

### 安全注册监听器

```ts
this.registerEvent(
	this.app.workspace.on('file-open', (f) => {
		/* ... */
	}),
);
this.registerDomEvent(activeWindow, 'resize', () => {
	/* ... */
});
this.registerInterval(
	window.setInterval(() => {
		/* ... */
	}, 1000),
);
```

## 故障排除

- 构建后插件无法加载：确保 `main.js` 和 `manifest.json` 位于 `<Vault>/.obsidian/plugins/<plugin-id>/` 插件文件夹的顶层。
- 构建问题：如果缺少 `main.js`，运行 `pnpm run build` 或 `pnpm run dev` 编译 TypeScript 源代码。
- 命令未显示：验证 `addCommand` 在 `onload` 之后运行，且 ID 唯一。
- 设置未持久化：确保 `loadData`/`saveData` 被 await，且更改后重新渲染 UI。
- 仅移动端问题：确认未使用仅桌面 API；检查 `isDesktopOnly` 并调整。

## 参考资料

- Obsidian 示例插件：<https://github.com/obsidianmd/obsidian-sample-plugin>
- API 文档：<https://docs.obsidian.md>
- 开发者政策：<https://docs.obsidian.md/Developer+policies>
- 插件指南：<https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines>
- 风格指南：<https://help.obsidian.md/style-guide>
