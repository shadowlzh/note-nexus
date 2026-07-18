/**
 * Note Nexus - 综合设置面板
 * 负责综合设置标签页的具体内容
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { Setting } from 'obsidian';
import NoteNexusPlugin from '../../../main';
import { t, setLanguage, getLanguage, LANGUAGE_NAMES, SupportedLanguage } from '../../../i18n';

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

	render(containerEl: HTMLElement): void {
		new Setting(containerEl)
			.setName(t('settings', 'general', 'language'))
			.setDesc(t('settings', 'general', 'languageDescription'))
			.addDropdown((dropdown) => {
				const currentLang = getLanguage();
				Object.entries(LANGUAGE_NAMES).forEach(([code, name]) => {
					dropdown.addOption(code, name);
				});
				dropdown.setValue(currentLang);
				dropdown.onChange(async (value) => {
					const lang = value as SupportedLanguage;
					setLanguage(lang);
					this.plugin.settings.language = lang;
					await this.plugin.saveSettings();
					this.onLanguageChange();
				});
			});
	}
}
