import { readFileSync, copyFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, join } from 'path';

const PLUGIN_ID = 'note-nexus';
const VAULT_PATH_FILE = '.vault-path';

function getPluginDir() {
	if (!existsSync(VAULT_PATH_FILE)) {
		console.error(`错误: ${VAULT_PATH_FILE} 文件未找到`);
		console.error('请创建 .vault-path 文件并填入 Obsidian 插件目录路径');
		process.exit(1);
	}

	const content = readFileSync(VAULT_PATH_FILE, 'utf8');
	
	const pluginDir = content
		.split('\n')
		.map(line => line.trim())
		.filter(line => line && !line.startsWith('#'))
		.shift();
	
	if (!pluginDir) {
		console.error('错误: .vault-path 文件中未包含有效路径');
		process.exit(1);
	}

	return join(pluginDir, PLUGIN_ID);
}

function copyFiles(pluginDir) {
	if (!existsSync(pluginDir)) {
		mkdirSync(pluginDir, { recursive: true });
		console.log(`创建目录: ${pluginDir}`);
	}

	const files = [
		{ src: resolve('dist', 'main.js'), dest: 'main.js' },
		{ src: resolve('manifest.json'), dest: 'manifest.json' },
	];
	let copiedCount = 0;

	for (const { src, dest } of files) {
		const destPath = join(pluginDir, dest);

		if (!existsSync(src)) {
			console.warn(`警告: ${src} 未找到，跳过`);
			continue;
		}

		copyFileSync(src, destPath);
		copiedCount++;
		console.log(`已复制: ${dest} -> ${destPath}`);
	}

	return copiedCount;
}

async function main() {
	try {
		const pluginDir = getPluginDir();
		console.log(`正在部署到插件目录: ${pluginDir}`);
		
		const copiedCount = copyFiles(pluginDir);
		
		if (copiedCount > 0) {
			console.log(`\n✅ 成功部署 ${copiedCount} 个文件`);
			console.log(`插件位置: ${pluginDir}`);
		} else {
			console.log('\n⚠️ 未复制任何文件');
			process.exit(1);
		}
	} catch (err) {
		console.error(`\n❌ 部署失败: ${err.message}`);
		process.exit(1);
	}
}

main();
