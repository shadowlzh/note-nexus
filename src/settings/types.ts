/**
 * Note Nexus - 设置类型定义
 * 定义插件的所有设置项类型和默认值
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { SupportedLanguage, DEFAULT_LANGUAGE } from '../i18n/types';

/**
 * 插件设置接口
 */
export interface NoteNexusSettings {
	mySetting: string;
	language: SupportedLanguage;
}

/**
 * 默认设置值
 */
export const DEFAULT_SETTINGS: NoteNexusSettings = {
	mySetting: 'default',
	language: DEFAULT_LANGUAGE,
};
