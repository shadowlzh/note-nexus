import { App, PluginSettingTab, Setting } from 'obsidian';
import NoteNexusPlugin from './main';

export interface NoteNexusSettings {
	mySetting: string;
}

export const DEFAULT_SETTINGS: NoteNexusSettings = {
	mySetting: 'default',
};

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
