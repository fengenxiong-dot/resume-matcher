import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Button, Select, Space, Divider, message } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import type { Profile } from '../../../shared/types';
import { useProfileStore } from '../../store/profileStore';

const { TextArea } = Input;

interface Props {
  open: boolean;
  editingProfile: Profile | null;
  onClose: () => void;
}

const ProfileEditor: React.FC<Props> = ({ open, editingProfile, onClose }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const { saveProfile } = useProfileStore();

  useEffect(() => {
    if (open) {
      if (editingProfile) {
        form.setFieldsValue({
          name: editingProfile.name,
          content: editingProfile.content,
          keywords: editingProfile.keywords || [],
          minWorkYears: editingProfile.minWorkYears,
          educationLevel: editingProfile.educationLevel || 'none',
          schoolTierRequired: editingProfile.schoolTierRequired || 'none',
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, editingProfile, form]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const profile: Profile = {
        id: editingProfile?.id || `custom-${Date.now()}`,
        name: values.name.trim(),
        content: values.content.trim(),
        isBuiltIn: false,
        createdAt: editingProfile?.createdAt || Date.now(),
        keywords: values.keywords || [],
        minWorkYears: values.minWorkYears,
        educationLevel: values.educationLevel || 'none',
        schoolTierRequired: values.schoolTierRequired || 'none',
      };

      await saveProfile(profile);
      message.success(editingProfile ? '画像已更新' : '画像已创建');
      onClose();
    } catch {
      // form validation error
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={editingProfile ? '编辑角色' : '新建角色'}
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button key="save" type="primary" loading={saving} onClick={handleSave}>
          保存
        </Button>,
      ]}
      width={620}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }} initialValues={{ keywords: [] }}>
        <Form.Item
          name="name"
          label="角色名称"
          rules={[{ required: true, message: '请输入角色名称' }]}
        >
          <Input placeholder="如：软件工程师、营销总监" maxLength={50} />
        </Form.Item>
        <Form.Item
          name="content"
          label="画像内容"
          rules={[{ required: true, message: '请输入画像内容' }]}
        >
          <TextArea
            rows={6}
            placeholder="请输入该角色的画像描述，如岗位职责、任职要求、技能要求等..."
          />
        </Form.Item>

        <Divider style={{ margin: '12px 0', fontSize: 13, color: '#888' }}>
          结构化筛选条件（选填）
        </Divider>

        {/* 必备关键词 */}
        <Form.List name="keywords">
          {(fields, { add, remove }) => (
            <>
              <div style={{ marginBottom: 4, fontSize: 14, color: 'rgba(0,0,0,0.88)' }}>必备关键词</div>
              {fields.map(({ key, name, ...rest }) => (
                <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                  <Form.Item
                    {...rest}
                    name={[name, 'word']}
                    rules={[{ required: true, message: '请输入关键词' }]}
                    style={{ marginBottom: 0 }}
                  >
                    <Input placeholder="关键词" style={{ width: 160 }} />
                  </Form.Item>
                  <Form.Item
                    {...rest}
                    name={[name, 'weight']}
                    rules={[{ required: true }]}
                    initialValue="required"
                    style={{ marginBottom: 0 }}
                  >
                    <Select style={{ width: 90 }}>
                      <Select.Option value="required">必备</Select.Option>
                      <Select.Option value="bonus">加分</Select.Option>
                    </Select>
                  </Form.Item>
                  <Form.Item {...rest} name={[name, 'experienceYears']} style={{ marginBottom: 0 }}>
                    <InputNumber placeholder="年限" min={0} style={{ width: 72 }} />
                  </Form.Item>
                  <Button type="text" danger icon={<DeleteOutlined />} onClick={() => remove(name)} />
                </Space>
              ))}
              <Button
                type="dashed"
                onClick={() => add({ weight: 'required' })}
                block
                icon={<PlusOutlined />}
                size="small"
                style={{ marginBottom: 16 }}
              >
                添加关键词
              </Button>
            </>
          )}
        </Form.List>

        {/* 硬性条件 */}
        <Space wrap style={{ display: 'flex', gap: 16 }}>
          <Form.Item name="minWorkYears" label="最低工作年限" style={{ marginBottom: 0 }}>
            <InputNumber min={0} step={0.5} placeholder="不限制" addonAfter="年" style={{ width: 150 }} />
          </Form.Item>
          <Form.Item name="educationLevel" label="学历要求" style={{ marginBottom: 0 }}>
            <Select placeholder="不限制" allowClear style={{ width: 150 }}>
              <Select.Option value="college">大专及以上</Select.Option>
              <Select.Option value="bachelor">本科及以上</Select.Option>
              <Select.Option value="master">硕士及以上</Select.Option>
              <Select.Option value="phd">博士</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="schoolTierRequired" label="院校层级要求" style={{ marginBottom: 0 }}>
            <Select placeholder="不限制" allowClear style={{ width: 160 }}>
              <Select.Option value="985">985</Select.Option>
              <Select.Option value="211">211 及以上</Select.Option>
              <Select.Option value="double_first_class">双一流及以上</Select.Option>
            </Select>
          </Form.Item>
        </Space>
      </Form>
    </Modal>
  );
};

export default ProfileEditor;
