import React, { useRef, useState } from 'react';
import { Button, Tabs, Input, message } from 'antd';
import { InboxOutlined, UploadOutlined, EditOutlined } from '@ant-design/icons';
import { parseResumeFile } from '../../services/parser';
import { useResumeStore } from '../../store/resumeStore';

const { TextArea } = Input;

const FileUploader: React.FC = () => {
  const [uploading, setUploading] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setResume } = useResumeStore();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const content = await parseResumeFile(file);
      setResume(file.name, file.name, content);
      message.success(`${file.name} 解析成功`);
    } catch (err: any) {
      message.error(err.message || '文件解析失败');
    } finally {
      setUploading(false);
      // 重置 input 以允许重复选择同一文件
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasteConfirm = () => {
    const text = pasteText.trim();
    if (!text) { message.warning('请输入简历内容'); return; }
    setResume('', '手动输入', text);
    message.success('文本已载入');
  };

  const tabItems = [
    {
      key: 'upload',
      label: <span><UploadOutlined /> 上传文件</span>,
      children: (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt,.png,.jpg,.jpeg"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <Button icon={<InboxOutlined />} loading={uploading} onClick={() => fileInputRef.current?.click()}>
            选择文件
          </Button>
          <span style={{ marginLeft: 8, color: '#999', fontSize: 12 }}>
            支持 PDF / Word(.docx) / TXT / 图片
          </span>
        </div>
      ),
    },
    {
      key: 'paste',
      label: <span><EditOutlined /> 粘贴文本</span>,
      children: (
        <div>
          <TextArea rows={3} value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder="在此粘贴或输入简历文本内容..." />
          <Button type="primary" size="small" onClick={handlePasteConfirm} style={{ marginTop: 8 }}>确认载入</Button>
        </div>
      ),
    },
  ];

  return <Tabs items={tabItems} size="small" />;
};

export default FileUploader;
