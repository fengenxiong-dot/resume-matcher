import React from 'react';
import { Card, Tag, Typography, List } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  MinusCircleOutlined,
} from '@ant-design/icons';
import type { ModelResult } from '../../../shared/types';

const { Text, Title } = Typography;

const levelConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
  high: { color: '#52c41a', icon: <CheckCircleOutlined />, label: '高' },
  medium: { color: '#faad14', icon: <MinusCircleOutlined />, label: '中' },
  low: { color: '#ff4d4f', icon: <CloseCircleOutlined />, label: '低' },
};

interface Props {
  result: ModelResult;
}

const MatchResult: React.FC<Props> = ({ result }) => {
  const level = levelConfig[result.matchLevel] || levelConfig.medium;

  // 检测是否是错误
  const isError = result.rawResponse.startsWith('错误') || result.rawResponse.startsWith('调用失败');

  if (isError) {
    return (
      <Card size="small" title={result.modelName} style={{ height: '100%' }}>
        <Text type="danger">{result.rawResponse}</Text>
      </Card>
    );
  }

  return (
    <Card
      size="small"
      title={result.modelName}
      style={{ height: '100%' }}
      headStyle={{ textAlign: 'center' }}
    >
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <Tag color={level.color} style={{ fontSize: 16, padding: '4px 16px' }}>
          {level.icon} 匹配度：{level.label}
        </Tag>
      </div>

      {result.strengths.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <Text strong style={{ color: '#52c41a' }}>
            优势
          </Text>
          <List
            size="small"
            dataSource={result.strengths}
            renderItem={(item) => (
              <List.Item style={{ padding: '2px 0', border: 'none', fontSize: 13 }}>
                <Text style={{ color: '#52c41a' }}>+ {item}</Text>
              </List.Item>
            )}
          />
        </div>
      )}

      {result.weaknesses.length > 0 && (
        <div>
          <Text strong style={{ color: '#ff4d4f' }}>
            不足
          </Text>
          <List
            size="small"
            dataSource={result.weaknesses}
            renderItem={(item) => (
              <List.Item style={{ padding: '2px 0', border: 'none', fontSize: 13 }}>
                <Text style={{ color: '#ff4d4f' }}>- {item}</Text>
              </List.Item>
            )}
          />
        </div>
      )}

      {result.strengths.length === 0 && result.weaknesses.length === 0 && !isError && (
        <Text type="secondary" style={{ display: 'block', textAlign: 'center' }}>
          模型未返回明确的优势或不足
        </Text>
      )}
    </Card>
  );
};

export default MatchResult;
