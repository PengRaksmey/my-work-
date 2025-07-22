import React, { useState, useEffect } from "react";
import {
  Card,
  Avatar,
  Button,
  Form,
  Input,
  Upload,
  message,
  Typography,
  Space,
  Tag,
  Tabs,
  Badge,
  Tooltip,
  Alert,
} from "antd";
import {
  EditOutlined,
  UploadOutlined,
  UserOutlined,
  SaveOutlined,
  KeyOutlined,
  PhoneOutlined,
  CrownOutlined,
  SafetyOutlined,
  CheckCircleOutlined,
  CameraOutlined,
  LockOutlined,
} from "@ant-design/icons";
import { useAuth } from "../../contexts/AuthContext";
import {
  getProfile,
  updateProfile,
  resetProfilePassword,
} from "../../api/profileServices";
import { config } from "../../utils/config";

const { Title, Text } = Typography;
const { TabPane } = Tabs;

interface ProfileData {
  id: number;
  fullname: string;
  username: string;
  email: string;
  phone: string;
  gender: boolean;
  avatar: string | null;
  is_active: boolean;
  roles: Array<{ name: string; label: string }>;
  permissions: string[];
}

const ProfilePage: React.FC = () => {
  const { auth, setAuth } = useAuth();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("1");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [fileList, setFileList] = useState<any[]>([]);
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await getProfile();
      setProfileData(response);
      setAuth(response);
      form.setFieldsValue({
        fullname: response.fullname,
        phone: response.phone,
      });
    } catch (error) {
      console.error("Failed to fetch profile:", error);
      message.error("Failed to fetch profile data");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (values: any) => {
    try {
      setSaving(true);
      const formData = new FormData();
      
      formData.append("id", auth.id!.toString());
      formData.append("fullname", values.fullname);
      formData.append("phone", values.phone);

      if (fileList.length > 0 && fileList[0].originFileObj) {
        formData.append("avatar", fileList[0].originFileObj);
      }

      const response = await updateProfile(formData);
      const updatedUser = response.data.user;
      setProfileData(updatedUser);
      setAuth({ ...auth, ...updatedUser });
      setIsEditingProfile(false);
      setFileList([]);
      message.success("Profile updated successfully!");
    } catch (error) {
      console.error("Failed to update profile:", error);
      message.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (values: any) => {
    try {
      setSaving(true);
      await resetProfilePassword(auth.id!, values.newPassword);
      setIsChangingPassword(false);
      passwordForm.resetFields();
      message.success("Password changed successfully!");
    } catch (error) {
      console.error("Failed to change password:", error);
      message.error("Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  const beforeUpload = (file: File) => {
    const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
    if (!isJpgOrPng) {
      message.error("You can only upload JPG/PNG files!");
      return false;
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error("Image must be smaller than 5MB!");
      return false;
    }
    return false;
  };

  const handleUploadChange = (info: any) => {
    setFileList(info.fileList.slice(-1));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <Text className="text-lg">Loading your profile...</Text>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Alert
          message="Profile Not Found"
          description="Unable to load profile data. Please try refreshing the page."
          type="error"
          showIcon
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6 mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl border border-blue-100">
          <div className="relative">
            <Avatar
              size={100}
              src={
                profileData.avatar
                  ? config.avatar_path + profileData.avatar
                  : undefined
              }
              icon={<UserOutlined />}
              className="ring-4 ring-white shadow-lg"
            />
            <Badge
              status={profileData.is_active ? "success" : "error"}
              className="absolute -bottom-1 -right-1"
            />
            {!isEditingProfile && (
              <Button
                type="primary"
                shape="circle"
                icon={<CameraOutlined />}
                size="small"
                className="absolute -bottom-2 -right-2 shadow-lg"
                onClick={() => setIsEditingProfile(true)}
              />
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <Title level={2} className="!mb-1 !text-2xl">
                  {profileData.fullname}
                </Title>
                <Text className="text-lg opacity-70">@{profileData.username}</Text>
              </div>
              <div className="flex items-center gap-3">
                <Badge
                  status={profileData.is_active ? "success" : "error"}
                  text={profileData.is_active ? "Active" : "Inactive"}
                  className="text-base"
                />
                {profileData.roles && profileData.roles.length > 0 && (
                  <Tag color="blue" className="text-sm px-3 py-1 rounded-full">
                    {profileData.roles[0].label}
                  </Tag>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 max-w-md">
              <div className="text-center bg-white rounded-xl p-3 shadow-sm">
                <Text className="block text-xl font-bold text-blue-600 mb-1">
                  {profileData.roles?.length || 0}
                </Text>
                <Text type="secondary" className="text-sm">Roles</Text>
              </div>
              <div className="text-center bg-white rounded-xl p-3 shadow-sm">
                <Text className="block text-xl font-bold text-blue-600 mb-1">
                  {profileData.permissions?.length || 0}
                </Text>
                <Text type="secondary" className="text-sm">Permissions</Text>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-3xl shadow-sm border">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            size="large"
            className="px-6"
            tabBarStyle={{ 
              marginBottom: "0", 
              borderBottom: "1px solid #f0f0f0",
              paddingTop: "24px"
            }}
          >
            {/* General Tab */}
            <TabPane
              tab={
                <span className="flex items-center gap-2">
                  <UserOutlined />
                  General
                </span>
              }
              key="1"
            >
              <div className="p-6">
                {isEditingProfile ? (
                  <div className="max-w-4xl">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <EditOutlined className="text-blue-600" />
                      </div>
                      <Title level={4} className="!mb-0">Edit Profile</Title>
                    </div>
                    
                    <Form
                      form={form}
                      layout="vertical"
                      onFinish={handleProfileUpdate}
                      size="large"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <Form.Item
                          name="fullname"
                          label="Full Name"
                          rules={[{ required: true, message: "Full name is required" }]}
                        >
                          <Input 
                            placeholder="Enter your full name" 
                            className="rounded-lg"
                          />
                        </Form.Item>
                        <Form.Item
                          name="phone"
                          label="Phone Number"
                          rules={[{ required: true, message: "Phone number is required" }]}
                        >
                          <Input 
                            placeholder="Enter your phone number" 
                            className="rounded-lg"
                          />
                        </Form.Item>
                      </div>

                      <Form.Item label="Profile Picture" className="mb-6">
                        <Upload
                          beforeUpload={beforeUpload}
                          onChange={handleUploadChange}
                          fileList={fileList}
                          maxCount={1}
                          listType="picture-card"
                          className="avatar-uploader"
                        >
                          {fileList.length < 1 && (
                            <div className="text-center p-4">
                              <UploadOutlined className="text-2xl mb-2 text-gray-400" />
                              <div className="text-sm text-gray-500">Upload Photo</div>
                            </div>
                          )}
                        </Upload>
                      </Form.Item>

                      <Space size="large">
                        <Button
                          type="primary"
                          htmlType="submit"
                          icon={<SaveOutlined />}
                          loading={saving}
                          size="large"
                          className="px-8 rounded-lg"
                        >
                          Save Changes
                        </Button>
                        <Button
                          onClick={() => {
                            setIsEditingProfile(false);
                            setFileList([]);
                            form.setFieldsValue({
                              fullname: profileData.fullname,
                              phone: profileData.phone,
                            });
                          }}
                          size="large"
                          className="px-8 rounded-lg"
                        >
                          Cancel
                        </Button>
                      </Space>
                    </Form>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <UserOutlined className="text-blue-600" />
                        </div>
                        <Title level={4} className="!mb-0">Personal Information</Title>
                      </div>
                      <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => setIsEditingProfile(true)}
                        className="rounded-lg"
                        ghost
                      >
                        Edit Profile
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="bg-gray-50 p-4 rounded-xl">
                          <Text type="secondary" className="block text-sm mb-1">Full Name</Text>
                          <Text className="text-lg font-medium">{profileData.fullname}</Text>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl">
                          <Text type="secondary" className="block text-sm mb-1">Phone Number</Text>
                          <Text className="text-lg font-medium">{profileData.phone}</Text>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="bg-gray-50 p-4 rounded-xl">
                          <Text type="secondary" className="block text-sm mb-1">Username</Text>
                          <Text className="text-lg font-medium">{profileData.username}</Text>
                          <Text type="secondary" className="text-xs mt-1">Cannot be changed</Text>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl">
                          <Text type="secondary" className="block text-sm mb-1">Email Address</Text>
                          <Text className="text-lg font-medium">{profileData.email}</Text>
                          <Text type="secondary" className="text-xs mt-1">Contact admin to change</Text>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </TabPane>

            {/* Security Tab */}
            <TabPane
              tab={
                <span className="flex items-center gap-2">
                  <LockOutlined />
                  Security
                </span>
              }
              key="2"
            >
              <div className="p-6">
                {isChangingPassword ? (
                  <div className="max-w-lg">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <KeyOutlined className="text-red-600" />
                      </div>
                      <Title level={4} className="!mb-0">Change Password</Title>
                    </div>

                    <Form
                      form={passwordForm}
                      layout="vertical"
                      onFinish={handlePasswordChange}
                      size="large"
                    >
                      <Form.Item
                        name="newPassword"
                        label="New Password"
                        rules={[
                          { required: true, message: "Please enter new password" },
                          { min: 8, message: "Password must be at least 8 characters" },
                        ]}
                      >
                        <Input.Password 
                          placeholder="Enter new password" 
                          className="rounded-lg"
                        />
                      </Form.Item>

                      <Form.Item
                        name="confirmPassword"
                        label="Confirm Password"
                        dependencies={["newPassword"]}
                        rules={[
                          { required: true, message: "Please confirm your password" },
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              if (!value || getFieldValue("newPassword") === value) {
                                return Promise.resolve();
                              }
                              return Promise.reject(new Error("Passwords do not match!"));
                            },
                          }),
                        ]}
                      >
                        <Input.Password 
                          placeholder="Confirm new password" 
                          className="rounded-lg"
                        />
                      </Form.Item>

                      <Space size="large">
                        <Button
                          type="primary"
                          htmlType="submit"
                          icon={<SaveOutlined />}
                          loading={saving}
                          size="large"
                          className="px-8 rounded-lg"
                        >
                          Update Password
                        </Button>
                        <Button
                          onClick={() => {
                            setIsChangingPassword(false);
                            passwordForm.resetFields();
                          }}
                          size="large"
                          className="px-8 rounded-lg"
                        >
                          Cancel
                        </Button>
                      </Space>
                    </Form>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                          <LockOutlined className="text-red-600" />
                        </div>
                        <Title level={4} className="!mb-0">Password & Security</Title>
                      </div>
                      <Button
                        type="primary"
                        icon={<KeyOutlined />}
                        onClick={() => setIsChangingPassword(true)}
                        className="rounded-lg"
                        ghost
                      >
                        Change Password
                      </Button>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-gray-50 p-6 rounded-xl">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <Text className="text-lg font-medium block">Current Password</Text>
                            <Text type="secondary" className="text-sm">Last changed 30 days ago</Text>
                          </div>
                          <Text type="secondary" className="text-2xl font-mono">••••••••</Text>
                        </div>
                      </div>

                      <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                        <Title level={5} className="!mb-4 text-blue-800">Security Tips</Title>
                        <div className="space-y-2 text-sm text-blue-700">
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                            <span>Use at least 8 characters with mixed case</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                            <span>Include numbers and special characters</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                            <span>Avoid using common passwords</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                            <span>Consider using a password manager</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </TabPane>

            {/* Permissions Tab */}
            <TabPane
              tab={
                <span className="flex items-center gap-2">
                  <SafetyOutlined />
                  Permissions
                </span>
              }
              key="3"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <SafetyOutlined className="text-green-600" />
                  </div>
                  <Title level={4} className="!mb-0">Access & Permissions</Title>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  {/* User Roles */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <Title level={5} className="!mb-4">User Roles</Title>
                    <div className="space-y-3">
                      {profileData.roles && profileData.roles.length > 0 ? (
                        profileData.roles.map((role, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <CrownOutlined className="text-blue-600" />
                              </div>
                              <div>
                                <Text className="font-medium block">{role.label}</Text>
                                <Text type="secondary" className="text-xs">{role.name}</Text>
                              </div>
                            </div>
                            <Tag color="blue" className="rounded-full">Active</Tag>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8">
                          <Text type="secondary">No roles assigned</Text>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Account Status */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <Title level={5} className="!mb-4">Account Status</Title>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <CheckCircleOutlined className="text-green-600" />
                          </div>
                          <div>
                            <Text className="font-medium block">Status</Text>
                            <Text type="secondary" className="text-xs">Account is active</Text>
                          </div>
                        </div>
                        <Badge status="success" text="Active" />
                      </div>

                      <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <SafetyOutlined className="text-blue-600" />
                          </div>
                          <div>
                            <Text className="font-medium block">Permissions</Text>
                            <Text type="secondary" className="text-xs">Total access rights</Text>
                          </div>
                        </div>
                        <Badge 
                          count={profileData.permissions?.length || 0} 
                          showZero 
                          className="bg-blue-500" 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed Permissions */}
                {profileData.permissions && profileData.permissions.length > 0 && (
                  <div className="bg-gray-50 rounded-xl p-6">
                    <Title level={5} className="!mb-4">All Permissions</Title>
                    <div className="max-h-48 overflow-y-auto">
                      <div className="flex flex-wrap gap-2">
                        {profileData.permissions.map((permission, index) => (
                          <Tag
                            key={index}
                            color="green"
                            className="mb-2 rounded-full text-xs px-3 py-1"
                          >
                            {permission}
                          </Tag>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </TabPane>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;