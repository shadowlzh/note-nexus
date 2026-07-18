/**
 * Note Nexus - 综合设置面板
 * 负责综合设置标签页的具体内容
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { DataAdapter, Setting } from 'obsidian';
import NoteNexusPlugin from '../../../main';
import { t, setLanguage, SupportedLanguage, LanguageSetting, getAvailableLanguages, loadTranslationFromFile, detectLanguage, BUILTIN_TRANSLATIONS } from '../../../i18n';
import { join } from 'path';

export class GeneralPanel {
	private plugin: NoteNexusPlugin;
	private onLanguageChange: () => void;

	constructor(plugin: NoteNexusPlugin, onLanguageChange: () => void) {
		this.plugin = plugin;
		this.onLanguageChange = onLanguageChange;
	}

	async render(containerEl: HTMLElement): Promise<void> {
		const i18nDir = join(this.plugin.manifest.dir || '', 'i18n');
		const adapter = this.plugin.app.vault.adapter;

		let languageNames = await getAvailableLanguages(adapter, i18nDir);
		const availableLanguages = Object.keys(languageNames);

		if (availableLanguages.length === 0) {
			await this.rebuildI18nDirectory(i18nDir, adapter);
			languageNames = await getAvailableLanguages(adapter, i18nDir);
		}

		new Setting(containerEl)
			.setName(t('settings', 'general', 'language'))
			.setDesc(t('settings', 'general', 'languageDescription'))
			.addDropdown((dropdown) => {
				dropdown.addOption('auto', t('settings', 'general', 'autoDetect'));

				Object.entries(languageNames).forEach(([code, name]) => {
					dropdown.addOption(code, name);
				});

				const savedLang = this.plugin.settings.language;
				if (savedLang === 'auto') {
					dropdown.setValue('auto');
				} else {
					dropdown.setValue(savedLang);
				}

				dropdown.onChange(async (value) => {
					let activeLanguage: SupportedLanguage;

					if (value === 'auto') {
						activeLanguage = detectLanguage(availableLanguages);
					} else {
						activeLanguage = value as SupportedLanguage;
					}

					await loadTranslationFromFile(adapter, i18nDir, activeLanguage);
					setLanguage(activeLanguage);

					this.plugin.settings.language = value as LanguageSetting;
					await this.plugin.saveSettings();
					this.onLanguageChange();
				});
			});
	}

	private async rebuildI18nDirectory(i18nDir: string, adapter: DataAdapter): Promise<void> {
		try {
			const pluginDir = this.plugin.manifest.dir;
			if (!pluginDir) return;

			if (!(await adapter.exists(i18nDir))) {
				await adapter.mkdir(i18nDir);
			}

			await this.releaseTranslationFiles(i18nDir, adapter);
		} catch (error) {
			console.error('Note Nexus: 重建 i18n 目录失败:', error);
		}
	}

	private async releaseTranslationFiles(localesDir: string, adapter: DataAdapter): Promise<void> {
		try {
			for (const [lang, data] of Object.entries(BUILTIN_TRANSLATIONS)) {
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
