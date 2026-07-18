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
 * 设置语言类型（包含自动检测）
 */
export type LanguageSetting = SupportedLanguage | 'auto';

/**
 * 默认语言（未检测到或不支持的语言时使用）
 */
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

/**
 * 支持的语言数组（用于自动检测匹配）
 */
export const SUPPORTED_LANGUAGES: SupportedLanguage[] = ['zh-CN', 'en'];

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
