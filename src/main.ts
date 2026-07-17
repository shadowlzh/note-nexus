import {
	Editor,
	MarkdownView,
	MarkdownFileInfo,
	Modal,
	Notice,
	Plugin,
} from 'obsidian';
import {
	DEFAULT_SETTINGS,
	NoteNexusSettings,
	NoteNexusSettingTab,
} from './settings';

export default class NoteNexusPlugin extends Plugin {
	settings!: NoteNexusSettings;

	async onload() {
		await this.loadSettings();

		this.addRibbonIcon('dice', 'Note Nexus', (_evt: MouseEvent) => {
			new Notice('Note Nexus 已启动!');
		});

		const statusBarItemEl = this.addStatusBarItem();
		statusBarItemEl.setText('Note Nexus');

		this.addCommand({
			id: 'open-modal-simple',
			name: '打开对话框（简单）',
			callback: () => {
				new NoteNexusModal(this.app).open();
			},
		});

		this.addCommand({
			id: 'replace-selected',
			name: '替换选中内容',
			editorCallback: (
				editor: Editor,
				_ctx: MarkdownView | MarkdownFileInfo,
			) => {
				editor.replaceSelection('Note Nexus');
			},
		});

		this.addCommand({
			id: 'open-modal-complex',
			name: '打开对话框（复杂）',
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
