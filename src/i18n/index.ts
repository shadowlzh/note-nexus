/**
 * Note Nexus - i18n 主入口
 * 提供翻译功能和语言切换管理
 * 翻译文件从本地 i18n 目录动态加载
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { DataAdapter, getLanguage as getObsidianLanguage } from 'obsidian';
import { basename } from 'path';
import { Translation, SupportedLanguage, DEFAULT_LANGUAGE, LanguageSetting } from './types';
import zhCN from './zh-CN.json';
import en from './en.json';

const dynamicTranslations: Record<string, Translation> = {};

export const BUILTIN_TRANSLATIONS: Record<string, Translation> = {
	'zh-CN': zhCN,
	en: en,
};

let currentLanguage: SupportedLanguage = DEFAULT_LANGUAGE;

export function setLanguage(language: SupportedLanguage): void {
	currentLanguage = language;
}

export function getLanguage(): SupportedLanguage {
	return currentLanguage;
}

export function getTranslation(): Translation {
	return dynamicTranslations[currentLanguage] ?? dynamicTranslations[DEFAULT_LANGUAGE]!;
}

export async function loadTranslationFromFile(
	adapter: DataAdapter,
	localesDir: string,
	langCode: string,
): Promise<void> {
	try {
		const filePath = `${localesDir}/${langCode}.json`;
		if (await adapter.exists(filePath)) {
			const content = await adapter.read(filePath);
			const data = JSON.parse(content) as Translation;
			dynamicTranslations[langCode] = data;
		}
	} catch (error) {
		console.error(`Note Nexus: 加载翻译文件失败 ${langCode}:`, error);
	}
}

export async function loadAllTranslationsFromFiles(
	adapter: DataAdapter,
	localesDir: string,
): Promise<void> {
	try {
		const listedFiles = await adapter.list(localesDir);
		for (const file of listedFiles.files) {
			if (file.endsWith('.json')) {
				const fileName = basename(file);
				const langCode = fileName.replace('.json', '');
				await loadTranslationFromFile(adapter, localesDir, langCode);
			}
		}
	} catch (error) {
		console.error('Note Nexus: 加载所有翻译文件失败:', error);
	}
}

export function t<K extends keyof Translation>(key: K): Translation[K];
export function t<K extends keyof Translation, K2 extends keyof Translation[K]>(
	key: K,
	key2: K2,
): Translation[K][K2];
export function t<K extends keyof Translation, K2 extends keyof Translation[K], K3 extends keyof Translation[K][K2]>(
	key: K,
	key2: K2,
	key3: K3,
): Translation[K][K2][K3];
export function t(key: string, ...rest: string[]): string {
	let result: unknown = getTranslation();
	const keys = [key, ...rest];
	
	for (const k of keys) {
		if (result && typeof result === 'object' && k in result) {
			result = (result as Record<string, unknown>)[k];
		} else {
			return key;
		}
	}
	
	return typeof result === 'string' ? result : key;
}

export function detectLanguage(availableLanguages: string[]): SupportedLanguage {
	const obsidianLang = getObsidianLanguage();

	if (availableLanguages.includes(obsidianLang)) {
		return obsidianLang;
	}

	const prefix = obsidianLang.split('-')[0] || obsidianLang.split('_')[0] || '';

	for (const lang of availableLanguages) {
		if (lang.startsWith(prefix)) {
			return lang;
		}
	}

	return DEFAULT_LANGUAGE;
}

export type { SupportedLanguage, LanguageSetting };
export { DEFAULT_LANGUAGE };
export type { Translation };

export async function getAvailableLanguages(
	adapter: DataAdapter,
	localesDir: string,
): Promise<Record<string, string>> {
	const languageNames: Record<string, string> = {};

	try {
		if (!(await adapter.exists(localesDir))) {
			return languageNames;
		}

		const listedFiles = await adapter.list(localesDir);

		for (const file of listedFiles.files) {
			if (file.endsWith('.json')) {
				const fileName = basename(file);
				const langCode = fileName.replace('.json', '');
				const filePath = `${localesDir}/${fileName}`;

				try {
					const content = await adapter.read(filePath);
					const data = JSON.parse(content) as Translation;

					if (data.nativeName) {
						languageNames[langCode] = data.nativeName;
					} else if (data.name) {
						languageNames[langCode] = data.name;
					} else {
						languageNames[langCode] = langCode;
					}
				} catch {
					languageNames[langCode] = langCode;
				}
			}
		}
	} catch {
		console.error('Note Nexus: 读取可用语言列表失败');
	}

	return languageNames;
}
