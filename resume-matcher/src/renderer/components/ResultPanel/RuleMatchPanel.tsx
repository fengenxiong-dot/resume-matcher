import React from 'react';
import { Card, Tag, Typography, Descriptions, Collapse } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import type { RuleMatchResult } from '../../../shared/types';

const { Text } = Typography;

interface Props {
  result: RuleMatchResult;
}

const renderMeetIcon = (value: boolean | null) => {
  if (value === true) return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
  if (value === false) return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
  return <QuestionCircleOutlined style={{ color: '#d9d9d9' }} />;
};

const renderMeetText = (value: boolean | null) => {
  if (value === true) return <Text type="success">是</Text>;
  if (value === false) return <Text type="danger">否</Text>;
  return <Text type="secondary">未设置要求</Text>;
};

const RuleMatchPanel: React.FC<Props> = ({ result }) => {
  const foundCount = result.keywordMatches.filter((k) => k.found).length;
  const total = result.keywordMatches.length;
  const hitRate = result.keywordHitRate;

  const hitRateColor = hitRate >= 0.7 ? 'green' : hitRate >= 0.4 ? 'orange' : 'red';

  return (
    <Card title="规则匹配结果" size="small" style={{ marginBottom: 16 }}>
      {/* 关键词命中 */}
      {total > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 8 }}>
            <Text strong>关键词命中 </Text>
            <Tag color={hitRateColor}>{Math.round(hitRate * 100)}%</Tag>
            <Text type="secondary" style={{ fontSize: 12 }}>
              （{foundCount}/{total}）
            </Text>
          </div>
          <Collapse
            ghost
            size="small"
            items={[{
              key: 'keywords',
              label: `查看详情（${foundCount} 命中 / ${total - foundCount} 未命中）`,
              children: (
                <div style={{ maxHeight: 200, overflow: 'auto' }}>
                  {result.keywordMatches.map((km, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 4, fontSize: 13 }}>
                      {km.found
                        ? <CheckCircleOutlined style={{ color: '#52c41a', marginTop: 3 }} />
                        : <CloseCircleOutlined style={{ color: '#ff4d4f', marginTop: 3 }} />
                      }
                      <Tag color={km.weight === 'required' ? 'red' : 'blue'} style={{ fontSize: 11, lineHeight: '18px' }}>
                        {km.weight === 'required' ? '必备' : '加分'}
                      </Tag>
                      <Text strong>{km.keyword}</Text>
                      {km.requiredYears != null && (
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          （要求 {km.requiredYears} 年经验）
                        </Text>
                      )}
                      {km.found && km.context && (
                        <Text
                          type="secondary"
                          ellipsis
                          style={{ flex: 1, fontSize: 12, maxHeight: 20 }}
                        >
                          {km.context}
                        </Text>
                      )}
                    </div>
                  ))}
                </div>
              ),
            }]}
          />
        </div>
      )}

      {total === 0 && (
        <div style={{ marginBottom: 16 }}>
          <Text type="secondary">未配置关键词筛选条件</Text>
        </div>
      )}

      {/* 院校 & 工作年限 */}
      <Descriptions column={2} size="small" bordered>
        <Descriptions.Item label="检测院校">
          {result.schoolTier.detectedSchool || <Text type="secondary">未检测到</Text>}
        </Descriptions.Item>
        <Descriptions.Item label="院校层级">
          {result.schoolTier.tier || '-'}
        </Descriptions.Item>
        <Descriptions.Item label="满足院校要求">
          {renderMeetIcon(result.schoolTier.meetsRequirement)} {renderMeetText(result.schoolTier.meetsRequirement)}
        </Descriptions.Item>
        <Descriptions.Item label="估算工作年限">
          {result.workYears.estimated != null
            ? <Text strong>{result.workYears.estimated} 年</Text>
            : <Text type="secondary">无法估算</Text>
          }
        </Descriptions.Item>
        <Descriptions.Item label="满足年限要求" span={2}>
          {renderMeetIcon(result.workYears.meetsRequirement)} {renderMeetText(result.workYears.meetsRequirement)}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
};

export default RuleMatchPanel;
