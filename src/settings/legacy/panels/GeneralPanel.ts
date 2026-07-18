/**
 * Note Nexus - 综合设置面板
 * 负责综合设置标签页的具体内容
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { DataAdapter, Notice, Setting } from 'obsidian';
import NoteNexusPlugin from '../../../main';
import { t, setLanguage, getLanguage, LANGUAGE_NAMES, SupportedLanguage, getAvailableLanguages, loadTranslationFromFile, translations } from '../../../i18n';
import { join } from 'path';

/**
 * 综合设置面板
 */
export class GeneralPanel {
	private plugin: NoteNexusPlugin;
	private onLanguageChange: () => void;

	constructor(plugin: NoteNexusPlugin, onLanguageChange: () => void) {
		this.plugin = plugin;
		this.onLanguageChange = onLanguageChange;
	}

	async render(containerEl: HTMLElement): Promise<void> {
		const localesDir = join(this.plugin.manifest.dir || '', 'i18n', 'locales');
		const adapter = this.plugin.app.vault.adapter;

		let languageNames = await getAvailableLanguages(adapter, localesDir);

		if (Object.keys(languageNames).length === 0) {
			await this.rebuildI18nDirectory(localesDir, adapter);
			languageNames = await getAvailableLanguages(adapter, localesDir);
			new Notice('多语言文件已重建，请重新打开设置页面');
		}

		new Setting(containerEl)
			.setName(t('settings', 'general', 'language'))
			.setDesc(t('settings', 'general', 'languageDescription'))
			.addDropdown((dropdown) => {
				const currentLang = getLanguage();
				Object.entries(languageNames).forEach(([code, name]) => {
					dropdown.addOption(code, name);
				});
				dropdown.setValue(currentLang);
				dropdown.onChange(async (value) => {
					await loadTranslationFromFile(adapter, localesDir, value);
					setLanguage(value as SupportedLanguage);
					this.plugin.settings.language = value as SupportedLanguage;
					await this.plugin.saveSettings();
					this.onLanguageChange();
				});
			});
	}

	private async rebuildI18nDirectory(localesDir: string, adapter: DataAdapter): Promise<void> {
		try {
			const pluginDir = this.plugin.manifest.dir;
			if (!pluginDir) return;

			const i18nDir = join(pluginDir, 'i18n');

			if (!(await adapter.exists(i18nDir))) {
				await adapter.mkdir(i18nDir);
			}

			if (!(await adapter.exists(localesDir))) {
				await adapter.mkdir(localesDir);
			}

			await this.releaseTranslationFiles(localesDir, adapter);
			console.log('Note Nexus: 重建 i18n 目录完成');
		} catch (error) {
			console.error('Note Nexus: 重建 i18n 目录失败:', error);
		}
	}

	private async releaseTranslationFiles(localesDir: string, adapter: DataAdapter): Promise<void> {
		try {
			for (const [lang, data] of Object.entries(translations)) {
				const fileName = `${lang}.json`;
				const filePath = join(localesDir, fileName);

				if (!(await adapter.exists(filePath))) {
					const content = JSON.stringify(data, null, 2);
					await adapter.write(filePath, content);
				} else {
					try {
						const existingContent = await adapter.read(filePath);
						const existingData = JSON.parse(existingContent) as { version?: string };

						if (existingData.version !== data.version) {
							const content = JSON.stringify(data, null, 2);
							await adapter.write(filePath, content);
						}
					} catch {
						const content = JSON.stringify(data, null, 2);
						await adapter.write(filePath, content);
					}
				}
			}
		} catch (error) {
			console.error('Note Nexus: 释放翻译文件失败:', error);
		}
	}
}
