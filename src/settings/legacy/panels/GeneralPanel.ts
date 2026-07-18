/**
 * Note Nexus - 综合设置面板
 * 负责综合设置标签页的具体内容
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { Setting } from 'obsidian';
import NoteNexusPlugin from '../../../main';
import { t, setLanguage, getLanguage, LANGUAGE_NAMES, SupportedLanguage, getAvailableLanguages, loadTranslationFromFile } from '../../../i18n';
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

		const languageNames = await getAvailableLanguages(adapter, localesDir);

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
}
