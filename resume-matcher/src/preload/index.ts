import { contextBridge, ipcRenderer } from 'electron';

const electronAPI = {
  // 文件操作
  openFileDialog: () => ipcRenderer.invoke('dialog:openFile') as Promise<string | null>,
  parseFile: (filePath: string) =>
    ipcRenderer.invoke('file:parse', filePath) as Promise<{ success: boolean; text?: string; error?: string }>,

  // 画像模板
  getProfiles: () => ipcRenderer.invoke('profiles:getAll'),
  saveProfile: (profile: any) => ipcRenderer.invoke('profiles:save', profile),
  deleteProfile: (id: string) => ipcRenderer.invoke('profiles:delete', id),
  batchDeleteProfiles: (ids: string[]) => ipcRenderer.invoke('profiles:batchDelete', ids),

  // 模型配置
  getModelConfigs: () => ipcRenderer.invoke('modelConfigs:getAll'),
  saveModelConfig: (config: any) => ipcRenderer.invoke('modelConfigs:save', config),
  deleteModelConfig: (id: string) => ipcRenderer.invoke('modelConfigs:delete', id),

  // 评估历史
  getHistory: () => ipcRenderer.invoke('history:getAll'),
  addHistory: (record: any) => ipcRenderer.invoke('history:add', record),
  deleteHistory: (id: string) => ipcRenderer.invoke('history:delete', id),
  clearHistory: () => ipcRenderer.invoke('history:clear'),
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
