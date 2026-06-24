/**
 * 解析简历文件（委托给主进程，保证 mammoth/pdf-parse 在 Node.js 环境运行）
 */
export async function parseResumeFile(filePath: string): Promise<string> {
  const result = await window.electronAPI.parseFile(filePath);

  if (!result.success) {
    throw new Error(result.error || '文件解析失败');
  }

  return result.text || '';
}
