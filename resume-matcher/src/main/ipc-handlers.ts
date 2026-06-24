import { ipcMain, dialog, BrowserWindow } from 'electron';
import * as fs from 'fs';
import * as mammoth from 'mammoth';
import store from './store';

// pdf-parse 声明
declare function pdfParse(buffer: Buffer): Promise<{ text: string }>;

export function registerIpcHandlers(): void {
  // 打开文件对话框
  ipcMain.handle('dialog:openFile', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [
        { name: '简历文件', extensions: ['pdf', 'docx', 'doc', 'txt', 'png', 'jpg', 'jpeg'] },
      ],
    });
    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }
    return result.filePaths[0];
  });

  // 解析简历文件（主进程执行，保证 mammoth/pdf-parse 在 Node.js 环境下运行）
  ipcMain.handle('file:parse', async (_event, filePath: string) => {
    try {
      const ext = filePath.split('.').pop()?.toLowerCase() || '';
      const buffer = fs.readFileSync(filePath);

      switch (ext) {
        case 'txt':
          return { success: true, text: buffer.toString('utf-8') };

        case 'pdf': {
          const pdfParseLib = require('pdf-parse');
          const data = await pdfParseLib(buffer);
          return { success: true, text: data.text || '' };
        }

        case 'docx': {
          const result = await mammoth.extractRawText({ buffer });
          return { success: true, text: result.value || '' };
        }

        case 'png':
        case 'jpg':
        case 'jpeg': {
          const { recognize } = require('tesseract.js');
          const { data } = await recognize(buffer, 'chi_sim+eng', {
            logger: () => {}, // 静默进度
          });
          return { success: true, text: (data.text || '').trim() };
        }

        case 'doc':
          return {
            success: true,
            text: '[提示] 旧版 .doc 格式不支持自动解析。\n请用 Word 将文件另存为 .docx 格式后重新上传，\n或切换到「粘贴文本」标签手动粘贴简历内容。',
          };

        default:
          return { success: false, error: `不支持的文件格式: ${ext}` };
      }
    } catch (err: any) {
      return { success: false, error: err.message || '文件解析失败' };
    }
  });

  // ===== 画像模板 CRUD =====
  ipcMain.handle('profiles:getAll', async () => {
    return store.get('profiles');
  });

  ipcMain.handle('profiles:save', async (_event, profile: any) => {
    const profiles = store.get('profiles');
    const idx = profiles.findIndex((p: any) => p.id === profile.id);
    if (idx >= 0) {
      profiles[idx] = profile;
    } else {
      profiles.push(profile);
    }
    store.set('profiles', profiles);
    return true;
  });

  ipcMain.handle('profiles:delete', async (_event, id: string) => {
    const profiles = store.get('profiles');
    store.set('profiles', profiles.filter((p: any) => p.id !== id));
    return true;
  });

  ipcMain.handle('profiles:batchDelete', async (_event, ids: string[]) => {
    const profiles = store.get('profiles');
    store.set('profiles', profiles.filter((p: any) => !ids.includes(p.id)));
    return true;
  });

  // ===== 模型配置 CRUD =====
  ipcMain.handle('modelConfigs:getAll', async () => {
    return store.get('modelConfigs');
  });

  ipcMain.handle('modelConfigs:save', async (_event, config: any) => {
    const configs = store.get('modelConfigs');
    const idx = configs.findIndex((c: any) => c.id === config.id);
    if (idx >= 0) {
      configs[idx] = config;
    } else {
      configs.push(config);
    }
    store.set('modelConfigs', configs);
    return true;
  });

  ipcMain.handle('modelConfigs:delete', async (_event, id: string) => {
    const configs = store.get('modelConfigs');
    store.set('modelConfigs', configs.filter((c: any) => c.id !== id));
    return true;
  });

  // ===== 评估历史 =====
  ipcMain.handle('history:getAll', async () => {
    return store.get('history');
  });

  ipcMain.handle('history:add', async (_event, record: any) => {
    const history = store.get('history');
    history.unshift(record);
    // 只保留最近 100 条
    if (history.length > 100) {
      history.length = 100;
    }
    store.set('history', history);
    return true;
  });

  ipcMain.handle('history:delete', async (_event, id: string) => {
    const history = store.get('history');
    store.set('history', history.filter((r: any) => r.id !== id));
    return true;
  });

  ipcMain.handle('history:clear', async () => {
    store.set('history', []);
    return true;
  });
}
