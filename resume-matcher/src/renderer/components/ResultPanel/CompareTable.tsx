import React from 'react';
import { Table, Tag, Tabs, Empty, Spin, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ComparisonResult } from '../../../shared/types';

const { Text } = Typography;

const matchColor: Record<string, string> = {
  high: '#52c41a',
  medium: '#faad14',
  low: '#ff4d4f',
};
const matchLabel: Record<string, string> = {
  high: '高',
  medium: '中',
  low: '低',
};

interface Props {
  results: ComparisonResult[];
  loading: boolean;
}

const CompareTable: React.FC<Props> = ({ results, loading }) => {
  if (loading) {
    return (
      <div style={{ padding: '40px 0', textAlign: 'center' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16, color: '#999' }}>正在进行对比评估，请稍候...</div>
      </div>
    );
  }

  if (results.length === 0) {
    return <Empty description="暂无对比结果" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  // 收集所有维度（去重）
  const allDimensions: string[] = [];
  for (const r of results) {
    for (const d of r.dimensions) {
      if (!allDimensions.includes(d)) {
        allDimensions.push(d);
      }
    }
  }

  const buildColumns = (dimensions: string[]): ColumnsType<Record<string, any>> => {
    const cols: ColumnsType<Record<string, any>> = [
      {
        title: '候选人',
        dataIndex: 'name',
        key: 'name',
        fixed: 'left',
        width: 120,
        render: (text: string) => <Text strong>{text}</Text>,
      },
    ];

    for (const dim of dimensions) {
      cols.push({
        title: dim,
        dataIndex: dim,
        key: dim,
        width: 150,
        render: (text: string) => (
          <Text style={{ fontSize: 13, whiteSpace: 'pre-wrap' }}>{text || '-'}</Text>
        ),
      });
    }

    cols.push({
      title: '综合匹配度',
      dataIndex: 'overallMatch',
      key: 'overallMatch',
      width: 110,
      fixed: 'right',
      render: (level: string) => (
        <Tag color={matchColor[level] || '#999'}>{matchLabel[level] || level}</Tag>
      ),
    });

    return cols;
  };

  // 如果只有一个模型结果，直接展示表格
  if (results.length === 1) {
    const r = results[0];
    const dataSource = r.candidates.map((c, i) => ({
      key: i,
      name: c.name,
      ...c.evaluations,
      overallMatch: c.overallMatch,
    }));

    return (
      <Table
        columns={buildColumns(r.dimensions.length > 0 ? r.dimensions : allDimensions)}
        dataSource={dataSource}
        size="small"
        scroll={{ x: 'max-content' }}
        pagination={false}
        bordered
      />
    );
  }

  // 多个模型结果用 Tab 切换
  const tabItems = results.map((r, idx) => {
    const dims = r.dimensions.length > 0 ? r.dimensions : allDimensions;
    const dataSource = r.candidates.map((c, i) => ({
      key: i,
      name: c.name,
      ...c.evaluations,
      overallMatch: c.overallMatch,
    }));

    return {
      key: r.modelId,
      label: r.modelName,
      children: (
        <div>
          {r.rawResponse.startsWith('错误') || r.rawResponse.startsWith('调用失败') ? (
            <Text type="danger">{r.rawResponse}</Text>
          ) : (
            <Table
              columns={buildColumns(dims)}
              dataSource={dataSource}
              size="small"
              scroll={{ x: 'max-content' }}
              pagination={false}
              bordered
            />
          )}
        </div>
      ),
    };
  });

  return <Tabs items={tabItems} />;
};

export default CompareTable;
