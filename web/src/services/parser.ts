import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// 设置 pdf.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

/**
 * 解析上传的简历文件（浏览器端）
 */
export async function parseResumeFile(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  switch (ext) {
    case 'txt':
      return readAsText(file);

    case 'pdf':
      return parsePDF(file);

    case 'docx':
      return parseDocx(file);

    case 'png':
    case 'jpg':
    case 'jpeg':
      return parseImage(file);

    case 'doc':
      return '[提示] 旧版 .doc 格式不支持自动解析。\n请用 Word 将文件另存为 .docx 格式后重新上传，\n或切换到「粘贴文本」标签手动粘贴简历内容。';

    default:
      throw new Error(`不支持的文件格式: ${ext}`);
  }
}

function readAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file, 'utf-8');
  });
}

async function parsePDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const texts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => item.str || '')
      .join(' ');
    texts.push(pageText);
  }

  const result = texts.join('\n').trim();
  if (!result) throw new Error('PDF 文件中未检测到文字内容（可能为扫描件图片）');
  return result;
}

async function parseDocx(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value || '';
}

async function parseImage(file: File): Promise<string> {
  const { recognize } = await import('tesseract.js');
  const imageUrl = URL.createObjectURL(file);
  try {
    const { data } = await recognize(imageUrl, 'chi_sim+eng', {
      logger: () => {}, // 静默
    });
    return (data.text || '').trim();
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
