/**
 * Note Nexus - 插件主入口
 * 插件生命周期管理、命令注册、资源释放
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import {
		Editor,
		MarkdownView,
		MarkdownFileInfo,
		Modal,
		Notice,
		Plugin,
		DataAdapter,
	} from 'obsidian';
import {
	DEFAULT_SETTINGS,
	NoteNexusSettings,
	NoteNexusSettingTab,
} from './settings';
import { t, setLanguage, translations, SupportedLanguage, loadAllTranslationsFromFiles } from './i18n';
import { join } from 'path';

export default class NoteNexusPlugin extends Plugin {
	settings!: NoteNexusSettings;

	async onload() {
		await this.loadSettings();

		await this.initI18nDirectory();

		setLanguage(this.settings.language);

		this.addRibbonIcon('dice', t('ui', 'ribbonIcon'), (_evt: MouseEvent) => {
			new Notice('Note Nexus 已启动!');
		});

		const statusBarItemEl = this.addStatusBarItem();
		statusBarItemEl.setText(t('ui', 'statusBar'));

		this.addCommand({
			id: 'open-modal-simple',
			name: t('commands', 'openModalSimple'),
			callback: () => {
				new NoteNexusModal(this.app).open();
			},
		});

		this.addCommand({
			id: 'replace-selected',
			name: t('commands', 'replaceSelected'),
			editorCallback: (
				editor: Editor,
				_ctx: MarkdownView | MarkdownFileInfo,
			) => {
				editor.replaceSelection('Note Nexus');
			},
		});

		this.addCommand({
			id: 'open-modal-complex',
			name: t('commands', 'openModalComplex'),
			checkCallback: (checking: boolean) => {
				const markdownView =
					this.app.workspace.getActiveViewOfType(MarkdownView);
				if (markdownView) {
					if (!checking) {
						new NoteNexusModal(this.app).open();
					}
					return true;
				}
				return false;
			},
		});

		this.addSettingTab(new NoteNexusSettingTab(this.app, this));

		this.registerDomEvent(activeDocument, 'click', (_evt: MouseEvent) => {
			new Notice('点击');
		});

		this.registerInterval(
			window.setInterval(() => console.log('Note Nexus'), 5 * 60 * 1000),
		);
	}

	onunload() {}

	async loadSettings() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<NoteNexusSettings>,
		);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	private async initI18nDirectory(): Promise<void> {
		try {
			const pluginDir = this.manifest.dir;
			if (!pluginDir) {
				console.warn('Note Nexus: 插件目录未找到');
				return;
			}

			const i18nDir = join(pluginDir, 'i18n');
			const localesDir = join(i18nDir, 'locales');

			const adapter = this.app.vault.adapter;

			if (!(await adapter.exists(i18nDir))) {
				await adapter.mkdir(i18nDir);
				console.log(`Note Nexus: 创建 i18n 目录: ${i18nDir}`);
			}

			if (!(await adapter.exists(localesDir))) {
				await adapter.mkdir(localesDir);
				console.log(`Note Nexus: 创建 i18n/locales 目录: ${localesDir}`);
			}

			await this.releaseTranslationFiles(localesDir, adapter);

			await loadAllTranslationsFromFiles(adapter, localesDir);
		} catch (error) {
			console.error('Note Nexus: 创建 i18n 目录失败:', error);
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
					console.log(`Note Nexus: 释放翻译文件: ${filePath}`);
				} else {
					try {
						const existingContent = await adapter.read(filePath);
						const existingData = JSON.parse(existingContent) as { version?: string };

						if (existingData.version !== data.version) {
							const content = JSON.stringify(data, null, 2);
							await adapter.write(filePath, content);
							console.log(`Note Nexus: 更新翻译文件（版本 ${existingData.version} → ${data.version}）: ${filePath}`);
						}
					} catch {
						const content = JSON.stringify(data, null, 2);
						await adapter.write(filePath, content);
						console.log(`Note Nexus: 覆盖损坏的翻译文件: ${filePath}`);
					}
				}
			}
		} catch (error) {
			console.error('Note Nexus: 释放翻译文件失败:', error);
		}
	}
}

class NoteNexusModal extends Modal {
	onOpen() {
		const { contentEl } = this;
		contentEl.setText('Note Nexus!');
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}
