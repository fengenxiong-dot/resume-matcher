import React from 'react';
import { Input, Empty, Collapse, Tag, Typography } from 'antd';
import { FileTextOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useResumeStore } from '../../store/resumeStore';

const { TextArea } = Input;
const { Text } = Typography;

const ResumePreview: React.FC = () => {
  const { resumeFileName, resumeContent, setResume, ruleMatchResult } = useResumeStore();

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setResume('', resumeFileName || '', e.target.value);
  };

  if (!resumeContent && !resumeFileName) {
    return (
      <Empty
        description="尚未上传简历"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        style={{ marginTop: 20 }}
      />
    );
  }

  const keywordMatches = ruleMatchResult?.keywordMatches?.filter((k) => k.found).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {resumeFileName && (
        <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <FileTextOutlined />
          <span style={{ fontWeight: 500, fontSize: 13 }}>{resumeFileName}</span>
        </div>
      )}
      <TextArea
        value={resumeContent || ''}
        onChange={handleContentChange}
        placeholder="简历内容将显示在此，支持手动编辑..."
        style={{
          flex: 1,
          resize: 'none',
          fontFamily: 'inherit',
          fontSize: 13,
          lineHeight: 1.6,
        }}
      />

      {/* 关键词命中面板 */}
      {ruleMatchResult && ruleMatchResult.keywordMatches.length > 0 && (
        <Collapse
          ghost
          size="small"
          style={{ marginTop: 8, flexShrink: 0 }}
          items={[{
            key: 'keywords',
            label: (
              <span>
                关键词命中
                <Tag color="blue" style={{ marginLeft: 8, fontSize: 11 }}>
                  {ruleMatchResult.keywordMatches.filter((k) => k.found).length}/{ruleMatchResult.keywordMatches.length}
                </Tag>
              </span>
            ),
            children: (
              <div style={{ maxHeight: 160, overflow: 'auto' }}>
                {ruleMatchResult.keywordMatches.map((km, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 4, fontSize: 12 }}>
                    {km.found
                      ? <CheckCircleOutlined style={{ color: '#52c41a', marginTop: 2 }} />
                      : <CloseCircleOutlined style={{ color: '#ff4d4f', marginTop: 2 }} />
                    }
                    <Tag color={km.weight === 'required' ? 'red' : 'blue'} style={{ fontSize: 11, lineHeight: '18px' }}>
                      {km.weight === 'required' ? '必备' : '加分'}
                    </Tag>
                    <Text strong style={{ minWidth: 60 }}>{km.keyword}</Text>
                    {km.context && (
                      <Text type="secondary" ellipsis style={{ flex: 1 }}>
                        {km.context}
                      </Text>
                    )}
                  </div>
                ))}
              </div>
            ),
          }]}
        />
      )}
    </div>
  );
};

export default ResumePreview;
