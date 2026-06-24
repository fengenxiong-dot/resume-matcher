import React, { useState } from 'react';
import { List, Button, Popconfirm, message, Empty, Checkbox } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, UserOutlined } from '@ant-design/icons';
import { useProfileStore } from '../../store/profileStore';
import type { Profile } from '../../../shared/types';
import ProfileEditor from './ProfileEditor';

const ProfileList: React.FC = () => {
  const { profiles, selectedProfile, selectProfile, deleteProfile, batchDeleteProfiles } = useProfileStore();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [batchDeleting, setBatchDeleting] = useState(false);

  const handleAdd = () => {
    setEditingProfile(null);
    setEditorOpen(true);
  };

  const handleEdit = (profile: Profile, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingProfile(profile);
    setEditorOpen(true);
  };

  const handleDelete = async (profile: Profile) => {
    await deleteProfile(profile.id);
    setCheckedIds((prev) => prev.filter((id) => id !== profile.id));
    message.success('已删除');
  };

  const handleBatchDelete = async () => {
    setBatchDeleting(true);
    await batchDeleteProfiles(checkedIds);
    setCheckedIds([]);
    setBatchDeleting(false);
    message.success(`已删除 ${checkedIds.length} 个画像`);
  };

  const handleCheck = (id: string, checked: boolean) => {
    setCheckedIds((prev) =>
      checked ? [...prev, id] : prev.filter((i) => i !== id),
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setCheckedIds(checked ? profiles.map((p) => p.id) : []);
  };

  const allChecked = profiles.length > 0 && checkedIds.length === profiles.length;
  const indeterminate = checkedIds.length > 0 && checkedIds.length < profiles.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {profiles.length === 0 ? (
          <Empty description="暂无角色" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <>
            {/* 全选栏 */}
            <div style={{ padding: '4px 12px 8px', borderBottom: '1px solid #f0f0f0', marginBottom: 4 }}>
              <Checkbox
                checked={allChecked}
                indeterminate={indeterminate}
                onChange={(e) => handleSelectAll(e.target.checked)}
              >
                全选
              </Checkbox>
            </div>

            <List
              dataSource={profiles}
              renderItem={(item) => {
                const isSelected = selectedProfile?.id === item.id;
                const isChecked = checkedIds.includes(item.id);
                return (
                  <List.Item
                    style={{
                      cursor: 'pointer',
                      padding: '4px 12px',
                      borderRadius: 6,
                      marginBottom: 4,
                      backgroundColor: isSelected ? '#e6f4ff' : 'transparent',
                      border: isSelected ? '1px solid #1677ff' : '1px solid transparent',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 4 }}>
                      <Checkbox
                        checked={isChecked}
                        onChange={(e) => handleCheck(item.id, e.target.checked)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <span
                        style={{ flex: 1 }}
                        onClick={() => selectProfile(item)}
                      >
                        <UserOutlined style={{ marginRight: 8, color: isSelected ? '#1677ff' : '#999' }} />
                        {item.name}
                      </span>
                      <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={(e) => handleEdit(item, e)}
                      />
                      <Popconfirm
                        title="确定删除此角色？"
                        onConfirm={(e) => {
                          e?.stopPropagation();
                          handleDelete(item);
                        }}
                        onCancel={(e) => e?.stopPropagation()}
                      >
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Popconfirm>
                    </div>
                  </List.Item>
                );
              }}
            />
          </>
        )}
      </div>

      {/* 底部操作区 */}
      {checkedIds.length > 0 && (
        <div style={{ padding: '8px 12px', borderTop: '1px solid #f0f0f0' }}>
          <Popconfirm
            title={`确定删除选中的 ${checkedIds.length} 个画像？`}
            onConfirm={handleBatchDelete}
          >
            <Button
              danger
              block
              loading={batchDeleting}
            >
              批量删除（{checkedIds.length}）
            </Button>
          </Popconfirm>
        </div>
      )}

      <div style={{ padding: '8px 12px', borderTop: checkedIds.length > 0 ? 'none' : '1px solid #f0f0f0' }}>
        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          block
        >
          添加角色
        </Button>
      </div>

      <ProfileEditor
        open={editorOpen}
        editingProfile={editingProfile}
        onClose={() => setEditorOpen(false)}
      />
    </div>
  );
};

export default ProfileList;
