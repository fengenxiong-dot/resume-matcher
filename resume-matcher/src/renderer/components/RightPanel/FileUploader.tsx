import React, { useState } from 'react';
import { Button, Tabs, Input, message } from 'antd';
import { InboxOutlined, UploadOutlined, EditOutlined } from '@ant-design/icons';
import { parseResumeFile } from '../../services/parser';
import { useResumeStore } from '../../store/resumeStore';

const { TextArea } = Input;

const FileUploader: React.FC = () => {
  const [uploading, setUploading] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const { setResume } = useResumeStore();

  const handleSelectFile = async () => {
    setUploading(true);
    try {
      const filePath = await window.electronAPI.openFileDialog();
      if (!filePath) {
        setUploading(false);
        return;
      }
      const fileName = filePath.split('\\').pop() || filePath.split('/').pop() || '未知文件';
      const content = await parseResumeFile(filePath);
      setResume(filePath, fileName, content);
      message.success(`${fileName} 解析成功`);
    } catch (err: any) {
      message.error(err.message || '文件解析失败');
    } finally {
      setUploading(false);
    }
  };

  const handlePasteConfirm = () => {
    const text = pasteText.trim();
    if (!text) {
      message.warning('请输入简历内容');
      return;
    }
    setResume('', '手动输入', text);
    message.success('文本已载入');
  };

  const tabItems = [
    {
      key: 'upload',
      label: (
        <span>
          <UploadOutlined /> 上传文件
        </span>
      ),
      children: (
        <div>
          <Button icon={<InboxOutlined />} loading={uploading} onClick={handleSelectFile}>
            选择文件
          </Button>
          <span style={{ marginLeft: 8, color: '#999', fontSize: 12 }}>
            支持 PDF / Word(.docx) / TXT
          </span>
        </div>
      ),
    },
    {
      key: 'paste',
      label: (
        <span>
          <EditOutlined /> 粘贴文本
        </span>
      ),
      children: (
        <div>
          <TextArea
            rows={3}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder="在此粘贴或输入简历文本内容..."
          />
          <Button
            type="primary"
            size="small"
            onClick={handlePasteConfirm}
            style={{ marginTop: 8 }}
          >
            确认载入
          </Button>
        </div>
      ),
    },
  ];

  return <Tabs items={tabItems} size="small" />;
};

export default FileUploader;
