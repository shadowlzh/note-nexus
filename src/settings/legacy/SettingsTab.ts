/**
 * Note Nexus - 旧版设置标签页
 * 使用 Obsidian 传统设置 API 实现设置界面，支持标签页切换和多语言
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { App, PluginSettingTab, Setting } from 'obsidian';
import NoteNexusPlugin from '../../main';
import { t, setLanguage, getLanguage, LANGUAGE_NAMES, SupportedLanguage } from '../../i18n';

/**
 * 旧版设置标签页（兼容 Obsidian < 1.13.0）
 * 支持多个标签页切换：综合设置、附件管理
 */
export class NoteNexusSettingTab extends PluginSettingTab {
	plugin: NoteNexusPlugin;

	constructor(app: App, plugin: NoteNexusPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		const tabsContainer = containerEl.createDiv('note-nexus-settings-tabs');

		const tabs = [
			{ id: 'general', name: t('settings', 'general', 'title') },
			{ id: 'attachment', name: t('settings', 'attachment', 'title') },
		];

		const tabButtons = tabsContainer.createDiv('note-nexus-tabs-header');

		tabs.forEach((tab) => {
			const button = tabButtons.createEl('button', {
				cls: 'note-nexus-tab-btn',
				text: tab.name,
				attr: { 'data-tab': tab.id },
			});
			button.addEventListener('click', () => {
				this.switchTab(tab.id);
			});
		});

		const tabContent = tabsContainer.createDiv('note-nexus-tabs-content');

		tabs.forEach((tab) => {
			const content = tabContent.createDiv('note-nexus-tab-panel');
			content.setAttribute('data-tab', tab.id);

			if (tab.id === 'general') {
				new Setting(content)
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
							this.display();
						});
					});
			} else {
				content.createEl('p', { text: `[${tab.name}] 占位文字 - 测试标签页切换功能` });
				content.createEl('p', { text: '此区域将放置该标签页的具体设置项' });
			}
		});

		this.switchTab('general');

		containerEl.createEl('style', {
			text: `
				.note-nexus-settings-tabs {
					width: 100%;
				}
				.note-nexus-tabs-header {
					display: flex;
					gap: 4px;
					margin-bottom: 16px;
					padding-bottom: 8px;
					border-bottom: 1px solid var(--background-modifier-border);
				}
				.note-nexus-tab-btn {
					padding: 8px 16px;
					border: none;
					background: transparent;
					color: var(--text-muted);
					font-size: 14px;
					cursor: pointer;
					border-radius: 4px 4px 0 0;
					transition: all 0.2s;
				}
				.note-nexus-tab-btn:hover {
					background: var(--background-hover);
					color: var(--text-normal);
				}
				.note-nexus-tab-btn.active {
					background: var(--background-primary);
					color: var(--text-normal);
					border-bottom: 2px solid var(--accent-color);
				}
				.note-nexus-tabs-content {
					min-height: 200px;
				}
				.note-nexus-tab-panel {
					display: none;
					padding: 8px;
				}
				.note-nexus-tab-panel.active {
					display: block;
				}
			`,
		});
	}

	private switchTab(tabId: string): void {
		const buttons = this.containerEl.querySelectorAll('.note-nexus-tab-btn');
		const panels = this.containerEl.querySelectorAll('.note-nexus-tab-panel');

		buttons.forEach((btn) => {
			btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
		});

		panels.forEach((panel) => {
			panel.classList.toggle('active', panel.getAttribute('data-tab') === tabId);
		});
	}
}
