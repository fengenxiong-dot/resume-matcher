import React from 'react';
import { Spin, Empty, Alert } from 'antd';
import { useResumeStore } from '../../store/resumeStore';
import MatchResult from './MatchResult';
import RuleMatchPanel from './RuleMatchPanel';

const CompareView: React.FC = () => {
  const { evaluating, results, ruleMatchResult } = useResumeStore();

  if (evaluating) {
    return (
      <div style={{ padding: '40px 0', textAlign: 'center' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16, color: '#999' }}>正在评估中，请稍候...</div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <Empty
        description={'点击"确认评估"查看结果'}
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    );
  }

  return (
    <div>
      {ruleMatchResult && <RuleMatchPanel result={ruleMatchResult} />}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${results.length}, 1fr)`,
          gap: 12,
        }}
      >
        {results.map((result) => (
          <MatchResult key={result.modelId} result={result} />
        ))}
      </div>
    </div>
  );
};

export default CompareView;
