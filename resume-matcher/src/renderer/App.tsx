import React, { useEffect, useCallback, useState } from 'react';
import { Layout, Button, message, Typography } from 'antd';
import { ThunderboltOutlined } from '@ant-design/icons';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';

import ProfileList from './components/LeftPanel/ProfileList';
import FileUploader from './components/RightPanel/FileUploader';
import ResumePreview from './components/RightPanel/ResumePreview';
import HistoryPanel from './components/RightPanel/HistoryPanel';
import ModelSelector from './components/ResultPanel/ModelSelector';
import CompareView from './components/ResultPanel/CompareView';
import CompareTable from './components/ResultPanel/CompareTable';

import { useProfileStore } from './store/profileStore';
import { useResumeStore } from './store/resumeStore';
import { useConfigStore } from './store/configStore';
import { evaluateWithModels, evaluateCompare } from './services/api';
import { buildPrompt, buildComparePrompt } from './services/matcher';
import { evaluateRules } from './services/ruleEngine';

import type { EvaluationRecord, ComparisonResult, RuleMatchResult } from '../shared/types';

const { Header, Content } = Layout;
const { Title } = Typography;

const App: React.FC = () => {
  const { loadProfiles } = useProfileStore();
  const { loadModelConfigs, getSelectedModels } = useConfigStore();
  const {
    setEvaluating,
    setResults,
    setRuleMatchResult,
    evaluating,
    results,
    addHistory,
  } = useResumeStore();

  // 对比评估状态
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareResults, setCompareResults] = useState<ComparisonResult[]>([]);

  // 历史刷新计数器，每次评估完成后 +1，触发 HistoryPanel 重新加载
  const [historyVersion, setHistoryVersion] = useState(0);

  useEffect(() => {
    loadProfiles();
    loadModelConfigs();
  }, []);

  // 单候选人评估
  const handleEvaluate = useCallback(async () => {
    const profile = useProfileStore.getState().selectedProfile;
    const resume = useResumeStore.getState().resumeContent;
    const models = useConfigStore.getState().getSelectedModels();

    if (!profile) {
      message.warning('请先在左侧选择一个画像角色');
      return;
    }
    if (!resume) {
      message.warning('请先上传或粘贴简历');
      return;
    }
    if (models.length === 0) {
      message.warning('请至少选择一个评估模型');
      return;
    }

    setEvaluating(true);
    setCompareResults([]);

    // 运行规则引擎
    const ruleResults = evaluateRules(profile, resume);

    try {
      const modelResults = await evaluateWithModels(
        profile.content,
        resume,
        models,
        buildPrompt,
        ruleResults,
      );

      setResults(modelResults);
      setRuleMatchResult(ruleResults);

      // 从模型返回中提取候选人姓名
      let candidateName = '';
      for (const mr of modelResults) {
        const m = mr.rawResponse.match(/候选人姓名[：:]\s*(.+)/);
        if (m) { candidateName = m[1].trim(); break; }
      }

      const record: EvaluationRecord = {
        id: `eval-${Date.now()}`,
        profileId: profile.id,
        profileName: profile.name,
        resumeFileName: candidateName || useResumeStore.getState().resumeFileName || '未知文件',
        resumeContent: resume,
        modelResults,
        evaluatedAt: Date.now(),
      };
      await addHistory(record);

      // 触发历史刷新
      setHistoryVersion((v) => v + 1);

      setTimeout(() => {
        document.getElementById('result-area')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      message.error('评估失败：' + (err.message || '未知错误'));
    } finally {
      setEvaluating(false);
    }
  }, []);

  // 多候选人对比评估
  const handleCompare = useCallback(async (records: EvaluationRecord[]) => {
    const profile = useProfileStore.getState().selectedProfile;
    const models = useConfigStore.getState().getSelectedModels();

    if (!profile) {
      message.warning('请先在左侧选择一个岗位画像');
      return;
    }
    if (models.length === 0) {
      message.warning('请至少选择一个评估模型');
      return;
    }

    setCompareLoading(true);
    setResults([]);

    // 对比评估使用第一个简历运行规则引擎
    const firstRecord = records[0];
    const ruleResults = firstRecord ? evaluateRules(profile, firstRecord.resumeContent) : undefined;

    try {
      const candidates = records.map((r) => ({
        name: r.resumeFileName,
        content: r.resumeContent,
      }));

      const cmpResults = await evaluateCompare(
        profile.content,
        candidates,
        models,
        buildComparePrompt,
        ruleResults,
      );

      setCompareResults(cmpResults);

      setTimeout(() => {
        document.getElementById('compare-area')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      message.error('对比评估失败：' + (err.message || '未知错误'));
    } finally {
      setCompareLoading(false);
    }
  }, []);

  return (
    <ConfigProvider locale={zhCN}>
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Header
          style={{
            background: '#fff',
            borderBottom: '1px solid #e8e8e8',
            display: 'flex',
            alignItems: 'center',
            padding: '0 24px',
            height: 56,
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            人岗匹配系统
          </Title>
        </Header>

        <Content style={{ padding: 20, maxWidth: 1600, margin: '0 auto', width: '100%' }}>
          {/* 三栏布局：画像 | 简历 | 历史 */}
          <div style={{ display: 'flex', gap: 20, marginBottom: 20, height: 420 }}>
            {/* 左侧：岗位画像 */}
            <div
              style={{
                width: 280,
                minWidth: 260,
                background: '#fff',
                borderRadius: 8,
                padding: 16,
                border: '1px solid #e8e8e8',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Title level={5} style={{ marginBottom: 12, flexShrink: 0 }}>
                岗位画像
              </Title>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <ProfileList />
              </div>
            </div>

            {/* 中间：简历区（缩窄为原来一半） */}
            <div
              style={{
                flex: 1,
                background: '#fff',
                borderRadius: 8,
                padding: 16,
                border: '1px solid #e8e8e8',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              <Title level={5} style={{ marginBottom: 12, flexShrink: 0 }}>
                上传简历
              </Title>
              <div style={{ flexShrink: 0 }}>
                <FileUploader />
              </div>
              <div style={{ flex: 1, marginTop: 12, overflow: 'hidden' }}>
                <ResumePreview />
              </div>
            </div>

            {/* 右侧：历史记录 */}
            <div
              style={{
                flex: 1,
                background: '#fff',
                borderRadius: 8,
                padding: 16,
                border: '1px solid #e8e8e8',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              <Title level={5} style={{ marginBottom: 12, flexShrink: 0 }}>
                评估历史
              </Title>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <HistoryPanel onCompare={handleCompare} refreshKey={historyVersion} />
              </div>
            </div>
          </div>

          {/* 模型选择 */}
          <div
            style={{
              background: '#fff',
              borderRadius: 8,
              padding: 16,
              marginBottom: 20,
              border: '1px solid #e8e8e8',
            }}
          >
            <ModelSelector />
          </div>

          {/* 评估按钮 */}
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <Button
              type="primary"
              size="large"
              icon={<ThunderboltOutlined />}
              onClick={handleEvaluate}
              loading={evaluating}
              style={{ minWidth: 160, height: 44 }}
            >
              确认评估
            </Button>
          </div>

          {/* 单候选人评估结果 */}
          <div id="result-area">
            {(results.length > 0 || evaluating) && (
              <div
                style={{
                  background: '#fff',
                  borderRadius: 8,
                  padding: 20,
                  border: '1px solid #e8e8e8',
                  marginBottom: 20,
                }}
              >
                <Title level={5} style={{ marginBottom: 16 }}>
                  评估结果
                </Title>
                <CompareView />
              </div>
            )}
          </div>

          {/* 多候选人对比评估结果 */}
          <div id="compare-area">
            {(compareResults.length > 0 || compareLoading) && (
              <div
                style={{
                  background: '#fff',
                  borderRadius: 8,
                  padding: 20,
                  border: '1px solid #e8e8e8',
                }}
              >
                <Title level={5} style={{ marginBottom: 16 }}>
                  候选人对比
                </Title>
                <CompareTable results={compareResults} loading={compareLoading} />
              </div>
            )}
          </div>
        </Content>
      </Layout>
    </ConfigProvider>
  );
};

export default App;
