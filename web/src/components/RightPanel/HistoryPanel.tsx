import React, { useEffect, useState } from 'react';
import { List, Checkbox, Button, Tag, Empty, message, Popconfirm } from 'antd';
import { HistoryOutlined, DeleteOutlined, SwapOutlined } from '@ant-design/icons';
import { useResumeStore } from '../../store/resumeStore';
import type { EvaluationRecord } from '../../../shared/types';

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
  onCompare: (records: EvaluationRecord[]) => void;
  refreshKey: number;
}

const HistoryPanel: React.FC<Props> = ({ onCompare, refreshKey }) => {
  const { history, loadHistory, deleteHistory, clearAllHistory } = useResumeStore();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    loadHistory();
  }, [refreshKey]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 4) {
        message.warning('最多选择 4 份简历进行对比');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCompare = () => {
    if (selectedIds.length < 2) {
      message.warning('请至少选择 2 份简历进行对比');
      return;
    }
    const records = history.filter((r) => selectedIds.includes(r.id));
    onCompare(records);
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  if (history.length === 0) {
    return (
      <div style={{ padding: '16px 0' }}>
        <Empty
          description="暂无评估历史"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* 操作栏 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: 12, color: '#999' }}>
          {selectedIds.length > 0 ? `已选 ${selectedIds.length}/4` : '勾选以对比'}
        </span>
        <div>
          <Button
            size="small"
            type="primary"
            icon={<SwapOutlined />}
            onClick={handleCompare}
            disabled={selectedIds.length < 2}
            style={{ marginRight: 8 }}
          >
            对比评估
          </Button>
          <Popconfirm title="清空全部历史？" onConfirm={clearAllHistory}>
            <Button size="small" danger icon={<DeleteOutlined />}>
              清空
            </Button>
          </Popconfirm>
        </div>
      </div>

      {/* 历史列表 */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        <List
          size="small"
          dataSource={history}
          renderItem={(record) => {
            const isSelected = selectedIds.includes(record.id);
            return (
              <div
                style={{
                  padding: '8px 10px',
                  marginBottom: 6,
                  borderRadius: 6,
                  border: isSelected ? '1px solid #1677ff' : '1px solid #f0f0f0',
                  backgroundColor: isSelected ? '#e6f4ff' : '#fff',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => toggleSelect(record.id)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <Checkbox checked={isSelected} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 2 }}>
                      {record.resumeFileName}
                    </div>
                    <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
                      {record.profileName} · {formatTime(record.evaluatedAt)}
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {record.modelResults.map((mr) => (
                        <Tag
                          key={mr.modelId}
                          color={matchColor[mr.matchLevel] || '#999'}
                          style={{ fontSize: 11, lineHeight: '18px', margin: 0 }}
                        >
                          {mr.modelName}: {matchLabel[mr.matchLevel]}
                        </Tag>
                      ))}
                    </div>
                  </div>
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteHistory(record.id);
                      setSelectedIds((prev) => prev.filter((x) => x !== record.id));
                    }}
                  />
                </div>
              </div>
            );
          }}
        />
      </div>
    </div>
  );
};

export default HistoryPanel;
