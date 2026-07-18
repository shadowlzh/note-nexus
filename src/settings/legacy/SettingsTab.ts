/**
 * Note Nexus - 旧版设置标签页
 * 使用 Obsidian 传统设置 API 实现设置界面
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import { App, PluginSettingTab, Setting } from 'obsidian';
import NoteNexusPlugin from '../../main';
import { NoteNexusSettings } from '../types';

/**
 * 旧版设置标签页（兼容 Obsidian < 1.13.0）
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

		new Setting(containerEl)
			.setName('设置 #1')
			.setDesc('这是一个示例设置')
			.addText((text) =>
				text
					.setPlaceholder('输入内容')
					.setValue(this.plugin.settings.mySetting)
					.onChange(async (value) => {
						this.plugin.settings.mySetting = value;
						await this.plugin.saveSettings();
					}),
			);
	}
}
