/**
 * Note Nexus - 设置入口
 * 根据 Obsidian 版本选择设置 API
 * 当前优先使用旧版 API，项目稳定后迁移到新版声明式设置 API
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

export type { NoteNexusSettings } from './types';
export { DEFAULT_SETTINGS } from './types';
export { NoteNexusSettingTab } from './legacy/SettingsTab';
