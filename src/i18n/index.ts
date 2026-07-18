/**
 * Note Nexus - i18n 主入口
 * 提供翻译功能和语言切换管理
 * 翻译文件在构建时内嵌到 main.js 中
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { DataAdapter } from 'obsidian';
import { Translation, SupportedLanguage, DEFAULT_LANGUAGE, LANGUAGE_NAMES } from './types';
import zhCN from './locales/zh-CN.json';
import en from './locales/en.json';

const translations: Record<SupportedLanguage, Translation> = {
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
	return translations[currentLanguage];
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

export type { SupportedLanguage };
export { DEFAULT_LANGUAGE, LANGUAGE_NAMES };

export { translations };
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
				const langCode = file.replace('.json', '');
				const filePath = `${localesDir}/${file}`;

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
