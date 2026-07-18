/**
 * Note Nexus - i18n 类型定义
 * 定义翻译数据结构和支持的语言列表
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

/**
 * 支持的语言列表
 */
export type SupportedLanguage = 'zh-CN' | 'en';

/**
 * 默认语言
 */
export const DEFAULT_LANGUAGE: SupportedLanguage = 'zh-CN';

/**
 * 语言名称映射（用于显示）
 */
export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
	'zh-CN': '中文（简体）',
	en: 'English',
};

/**
 * 翻译数据结构
 */
export interface Translation {
	version: string;
	name: string;
	nativeName: string;
	settings: {
		general: {
			title: string;
			language: string;
			languageDescription: string;
		};
		attachment: {
			title: string;
		};
	};
	commands: {
		openModalSimple: string;
		replaceSelected: string;
		openModalComplex: string;
	};
	ui: {
		ribbonIcon: string;
		statusBar: string;
	};
}
