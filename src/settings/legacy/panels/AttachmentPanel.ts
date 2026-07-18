/**
 * Note Nexus - 附件管理面板
 * 负责附件管理标签页的具体内容
 * Copyright (c) 2026 shadowlzh
 * Licensed under the MIT License
 */

import NoteNexusPlugin from '../../../main';
import { t } from '../../../i18n';

/**
 * 附件管理面板
 */
export class AttachmentPanel {
	private plugin: NoteNexusPlugin;

	constructor(plugin: NoteNexusPlugin) {
		this.plugin = plugin;
	}

	render(containerEl: HTMLElement): void {
		containerEl.createEl('p', {
			text: `[${t('settings', 'attachment', 'title')}] 占位文字 - 测试标签页切换功能`,
		});
		containerEl.createEl('p', { text: '此区域将放置该标签页的具体设置项' });
	}
}
