import React, { useEffect, useState } from 'react';
import { Checkbox, Button, Space, Modal, Form, Input, message, Tooltip } from 'antd';
import { SettingOutlined, PlusOutlined, KeyOutlined } from '@ant-design/icons';
import { useConfigStore } from '../../store/configStore';
import type { ModelConfig } from '../../../shared/types';

const ModelSelector: React.FC = () => {
  const { modelConfigs, selectedModelIds, toggleModel } = useConfigStore();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<ModelConfig | null>(null);
  const [focusKey, setFocusKey] = useState(false); // 标记是否需要聚焦 API Key 输入框
  const [form] = Form.useForm();

  useEffect(() => {
    // 当 Modal 打开且需要聚焦 API Key 时
    if (settingsOpen && focusKey) {
      setTimeout(() => {
        const input = document.querySelector<HTMLInputElement>('#apiKeyInput');
        input?.focus();
      }, 100);
      setFocusKey(false);
    }
  }, [settingsOpen, focusKey]);

  const handleOpenSettings = (config?: ModelConfig, askForKey = false) => {
    if (config) {
      setEditingConfig(config);
      form.setFieldsValue({
        name: config.name,
        apiEndpoint: config.apiEndpoint,
        apiKey: config.apiKey,
        modelName: config.modelName,
      });
      if (askForKey) setFocusKey(true);
    } else {
      setEditingConfig(null);
      form.resetFields();
    }
    setSettingsOpen(true);
  };

  const handleToggleOrPrompt = (config: ModelConfig) => {
    if (!config.apiKey) {
      // 未配置 Key，弹出配置框引导填写
      handleOpenSettings(config, true);
    } else {
      toggleModel(config.id);
    }
  };

  const handleSaveConfig = async () => {
    const values = await form.validateFields();
    const config: ModelConfig = {
      id: editingConfig?.id || `custom-model-${Date.now()}`,
      name: values.name.trim(),
      apiEndpoint: values.apiEndpoint.trim(),
      apiKey: values.apiKey.trim(),
      modelName: values.modelName.trim(),
      isDefault: editingConfig?.isDefault || false,
    };
    await useConfigStore.getState().saveModelConfig(config);
    message.success('模型配置已保存');
    setSettingsOpen(false);
  };

  const handleDeleteConfig = async (config: ModelConfig) => {
    await useConfigStore.getState().deleteModelConfig(config.id);
    message.success('已删除');
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontWeight: 500 }}>选择评估模型（最多3个）</span>
        <Button size="small" icon={<PlusOutlined />} onClick={() => handleOpenSettings()}>
          添加模型
        </Button>
      </div>

      <Space wrap>
        {modelConfigs.map((config) => {
          const hasKey = !!config.apiKey;
          return (
            <Checkbox
              key={config.id}
              checked={selectedModelIds.includes(config.id)}
              onChange={() => handleToggleOrPrompt(config)}
              disabled={!hasKey && selectedModelIds.includes(config.id)}
            >
              <Tooltip title={!hasKey ? '点击配置 API Key' : config.apiEndpoint}>
                <span style={{ color: hasKey ? 'inherit' : '#faad14', cursor: 'pointer' }}>
                  {!hasKey && <KeyOutlined style={{ marginRight: 2, fontSize: 11 }} />}
                  {config.name}
                </span>
              </Tooltip>
              <SettingOutlined
                style={{ marginLeft: 4, fontSize: 12, color: '#999', cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenSettings(config);
                }}
              />
            </Checkbox>
          );
        })}
      </Space>

      <Modal
        title={editingConfig ? '编辑模型配置' : '添加模型'}
        open={settingsOpen}
        onCancel={() => setSettingsOpen(false)}
        onOk={handleSaveConfig}
        destroyOnClose
        footer={(_, { OkBtn, CancelBtn }) => {
          const config = editingConfig;
          return (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                {config && (
                  <Button
                    danger
                    onClick={async () => {
                      await handleDeleteConfig(config);
                      setSettingsOpen(false);
                    }}
                  >
                    删除
                  </Button>
                )}
              </div>
              <Space>
                <CancelBtn />
                <OkBtn />
              </Space>
            </div>
          );
        }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="模型名称" rules={[{ required: true }]}>
            <Input placeholder="如：DeepSeek、OpenAI" />
          </Form.Item>
          <Form.Item name="apiEndpoint" label="API 端点" rules={[{ required: true }]}>
            <Input placeholder="https://api.deepseek.com" />
          </Form.Item>
          <Form.Item name="apiKey" label="API Key" rules={[{ required: true, message: '请输入 API Key' }]}>
            <Input.Password id="apiKeyInput" placeholder="请输入 API Key" />
          </Form.Item>
          <Form.Item name="modelName" label="模型标识" rules={[{ required: true }]}>
            <Input placeholder="如：deepseek-chat、gpt-4" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ModelSelector;
