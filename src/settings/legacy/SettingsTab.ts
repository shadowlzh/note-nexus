/**
 * Note Nexus - 设置标签页容器
 * 负责标签页切换逻辑，具体内容由各面板组件管理
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { App, PluginSettingTab } from 'obsidian';
import NoteNexusPlugin from '../../main';
import { t } from '../../i18n';
import { GeneralPanel } from './panels/GeneralPanel';
import { AttachmentPanel } from './panels/AttachmentPanel';

interface TabConfig {
	id: string;
	name: string;
}

/**
 * 设置标签页容器（兼容 Obsidian < 1.13.0）
 */
export class NoteNexusSettingTab extends PluginSettingTab {
	plugin: NoteNexusPlugin;
	private panels: Map<string, HTMLElement>;

	constructor(app: App, plugin: NoteNexusPlugin) {
		super(app, plugin);
		this.plugin = plugin;
		this.panels = new Map();
	}

	private getTabs(): TabConfig[] {
		return [
			{ id: 'general', name: t('settings', 'general', 'title') },
			{ id: 'attachment', name: t('settings', 'attachment', 'title') },
		];
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();
		this.panels.clear();

		const tabsContainer = containerEl.createDiv('note-nexus-settings-tabs');

		const tabButtons = tabsContainer.createDiv('note-nexus-tabs-header');

		this.getTabs().forEach((tab) => {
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

		this.getTabs().forEach((tab) => {
			const content = tabContent.createDiv('note-nexus-tab-panel');
			content.setAttribute('data-tab', tab.id);
			this.panels.set(tab.id, content);
		});

		this.renderPanels().then(() => {
			this.switchTab('general');
		});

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

	private async renderPanels(): Promise<void> {
		const generalPanel = new GeneralPanel(this.plugin, () => {
			this.display();
		});
		const generalContainer = this.panels.get('general');
		if (generalContainer) {
			await generalPanel.render(generalContainer);
		}

		const attachmentPanel = new AttachmentPanel(this.plugin);
		const attachmentContainer = this.panels.get('attachment');
		if (attachmentContainer) {
			attachmentPanel.render(attachmentContainer);
		}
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
