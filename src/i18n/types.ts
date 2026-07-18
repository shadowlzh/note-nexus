/**
 * Note Nexus - i18n 类型定义
 * 定义翻译数据结构和语言相关类型
 * 翻译文件从本地 i18n 目录动态加载
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

/**
 * 语言代码类型（动态，从本地文件加载）
 */
export type SupportedLanguage = string;

/**
 * 设置语言类型（包含自动检测）
 */
export type LanguageSetting = SupportedLanguage | 'auto';

/**
 * 默认语言（未检测到或不支持的语言时使用）
 */
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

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
			autoDetect: string;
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
