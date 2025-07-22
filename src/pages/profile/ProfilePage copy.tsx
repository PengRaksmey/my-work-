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
  Row,
  Col,
  Divider,
  Tag,
  Tabs,
  Badge,
  Tooltip,
  Progress,
  Alert,
} from "antd";
import {
  EditOutlined,
  UploadOutlined,
  UserOutlined,
  SaveOutlined,
  CloseOutlined,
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
import { useAppSettings } from "../../contexts/useAppSettings";

const { Title, Text, Paragraph } = Typography;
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
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Header Section */}
        <div className="mb-12">
          <div className="text-center">
            <Title level={1} className="!mb-4">
              Profile Settings
            </Title>
            <Paragraph className="text-xl opacity-70 max-w-2xl mx-auto">
              Manage your account settings and personal information
            </Paragraph>
          </div>
        </div>

        <Row gutter={[40, 40]}>
          {/* Profile Card */}
          <Col xs={24} lg={8}>
            <Card className="text-center h-fit sticky top-8 shadow-lg rounded-2xl border-0">
              <div className="relative inline-block mb-8">
                <Avatar
                  size={140}
                  src={
                    profileData.avatar
                      ? config.avatar_path + profileData.avatar
                      : undefined
                  }
                  icon={<UserOutlined />}
                  className="shadow-xl border-4 border-white dark:border-gray-700"
                />
                <Badge
                  status={profileData.is_active ? "success" : "error"}
                  className="absolute bottom-3 right-3"
                />
                {!isEditingProfile && (
                  <Tooltip title="Edit Profile Picture">
                    <Button
                      type="primary"
                      shape="circle"
                      icon={<CameraOutlined />}
                      size="small"
                      className="absolute bottom-0 right-0 shadow-md"
                      onClick={() => setIsEditingProfile(true)}
                    />
                  </Tooltip>
                )}
              </div>

              <Title level={2} className="!mb-3 !text-2xl">
                {profileData.fullname}
              </Title>

              <Text className="text-lg opacity-70 block mb-6">
                @{profileData.username}
              </Text>

              <div className="flex justify-center items-center gap-3 mb-8">
                <Badge
                  status={profileData.is_active ? "success" : "error"}
                  text={profileData.is_active ? "Active" : "Inactive"}
                />
                {profileData.roles && profileData.roles.length > 0 && (
                  <Tag color="blue" className="rounded-full">
                    {profileData.roles[0].label}
                  </Tag>
                )}
              </div>

              <Divider className="my-8" />

              <div className="space-y-6">
                <div className="text-left">
                  <Text type="secondary" className="block text-base mb-3">
                    Profile Completion
                  </Text>
                  <Progress
                    percent={85}
                    status="active"
                    strokeColor={{
                      from: "#108ee9",
                      to: "#87d068",
                    }}
                    strokeWidth={8}
                  />
                </div>

                <div className="grid grid-cols-2 gap-6 text-center">
                  <div className="p-4 rounded-xl border">
                    <Text className="block text-xl font-bold mb-1">
                      {profileData.roles?.length || 0}
                    </Text>
                    <Text type="secondary" className="text-base">
                      Roles
                    </Text>
                  </div>
                  <div className="p-4 rounded-xl border">
                    <Text className="block text-xl font-bold mb-1">
                      {profileData.permissions?.length || 0}
                    </Text>
                    <Text type="secondary" className="text-base">
                      Permissions
                    </Text>
                  </div>
                </div>
              </div>
            </Card>
          </Col>

          {/* Main Content */}
          <Col xs={24} lg={16}>
            <Card className="shadow-lg rounded-2xl border-0">
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                size="large"
                type="card"
                className="profile-tabs"
                tabBarStyle={{ marginBottom: "32px", padding: "0 8px" }}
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
                  <div className="space-y-8">
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <Title level={3} className="!mb-0">
                          Personal Information
                        </Title>
                        {!isEditingProfile && (
                          <Button
                            type="primary"
                            icon={<EditOutlined />}
                            onClick={() => setIsEditingProfile(true)}
                            ghost
                          >
                            Edit Profile
                          </Button>
                        )}
                      </div>

                      {isEditingProfile ? (
                        <Card className="rounded-xl p-6">
                          <Form
                            form={form}
                            layout="vertical"
                            onFinish={handleProfileUpdate}
                            size="large"
                          >
                            <Row gutter={24}>
                              <Col xs={24} md={12}>
                                <Form.Item
                                  name="fullname"
                                  label="Full Name"
                                  rules={[
                                    {
                                      required: true,
                                      message: "Full name is required",
                                    },
                                  ]}
                                >
                                  <Input
                                    placeholder="Enter your full name"
                                    prefix={<UserOutlined />}
                                  />
                                </Form.Item>
                              </Col>
                              <Col xs={24} md={12}>
                                <Form.Item
                                  name="phone"
                                  label="Phone Number"
                                  rules={[
                                    {
                                      required: true,
                                      message: "Phone number is required",
                                    },
                                  ]}
                                >
                                  <Input
                                    placeholder="Enter your phone number"
                                    prefix={<PhoneOutlined />}
                                  />
                                </Form.Item>
                              </Col>
                            </Row>

                            <Form.Item label="Profile Picture">
                              <Upload
                                beforeUpload={beforeUpload}
                                onChange={handleUploadChange}
                                fileList={fileList}
                                maxCount={1}
                                listType="picture-card"
                                className="avatar-uploader"
                              >
                                {fileList.length < 1 && (
                                  <div className="text-center">
                                    <UploadOutlined className="text-2xl mb-2" />
                                    <div>Upload Photo</div>
                                  </div>
                                )}
                              </Upload>
                            </Form.Item>

                            <Form.Item className="!mb-0">
                              <Space>
                                <Button
                                  type="primary"
                                  htmlType="submit"
                                  icon={<SaveOutlined />}
                                  loading={saving}
                                  size="large"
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
                                  icon={<CloseOutlined />}
                                  size="large"
                                >
                                  Cancel
                                </Button>
                              </Space>
                            </Form.Item>
                          </Form>
                        </Card>
                      ) : (
                        <Card className="rounded-xl">
                          <Row gutter={[32, 32]}>
                            <Col xs={24} sm={12}>
                              <div className="space-y-6">
                                <div className="p-4 rounded-lg border">
                                  <Text
                                    type="secondary"
                                    className="block text-base mb-2"
                                  >
                                    Full Name
                                  </Text>
                                  <Text strong className="text-lg">
                                    {profileData.fullname}
                                  </Text>
                                </div>
                                <div className="p-4 rounded-lg border">
                                  <Text
                                    type="secondary"
                                    className="block text-base mb-2"
                                  >
                                    Phone Number
                                  </Text>
                                  <Text strong className="text-lg">
                                    {profileData.phone}
                                  </Text>
                                </div>
                              </div>
                            </Col>
                            <Col xs={24} sm={12}>
                              <div className="space-y-6">
                                <div className="p-4 rounded-lg border">
                                  <Text
                                    type="secondary"
                                    className="block text-base mb-2"
                                  >
                                    Username
                                  </Text>
                                  <Text strong className="text-lg">
                                    {profileData.username}
                                  </Text>
                                  <Text
                                    type="secondary"
                                    className="block text-sm mt-2"
                                  >
                                    Cannot be changed
                                  </Text>
                                </div>
                                <div className="p-4 rounded-lg border">
                                  <Text
                                    type="secondary"
                                    className="block text-base mb-2"
                                  >
                                    Email Address
                                  </Text>
                                  <Text strong className="text-lg">
                                    {profileData.email}
                                  </Text>
                                  <Text
                                    type="secondary"
                                    className="block text-sm mt-2"
                                  >
                                    Contact admin to change
                                  </Text>
                                </div>
                              </div>
                            </Col>
                          </Row>
                        </Card>
                      )}
                    </div>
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
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <Title level={4} className="!mb-0">
                          Password & Security
                        </Title>
                        {!isChangingPassword && (
                          <Button
                            type="primary"
                            icon={<KeyOutlined />}
                            onClick={() => setIsChangingPassword(true)}
                            ghost
                          >
                            Change Password
                          </Button>
                        )}
                      </div>

                      {isChangingPassword ? (
                        <Card className="rounded-xl p-6">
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
                                {
                                  required: true,
                                  message: "Please enter new password",
                                },
                                {
                                  min: 8,
                                  message:
                                    "Password must be at least 8 characters",
                                },
                              ]}
                            >
                              <Input.Password
                                placeholder="Enter new password"
                                prefix={<LockOutlined />}
                              />
                            </Form.Item>

                            <Form.Item
                              name="confirmPassword"
                              label="Confirm Password"
                              dependencies={["newPassword"]}
                              rules={[
                                {
                                  required: true,
                                  message: "Please confirm your password",
                                },
                                ({ getFieldValue }) => ({
                                  validator(_, value) {
                                    if (
                                      !value ||
                                      getFieldValue("newPassword") === value
                                    ) {
                                      return Promise.resolve();
                                    }
                                    return Promise.reject(
                                      new Error("Passwords do not match!")
                                    );
                                  },
                                }),
                              ]}
                            >
                              <Input.Password
                                placeholder="Confirm new password"
                                prefix={<LockOutlined />}
                              />
                            </Form.Item>

                            <Form.Item className="!mb-0">
                              <Space>
                                <Button
                                  type="primary"
                                  htmlType="submit"
                                  icon={<SaveOutlined />}
                                  loading={saving}
                                  size="large"
                                >
                                  Update Password
                                </Button>
                                <Button
                                  onClick={() => {
                                    setIsChangingPassword(false);
                                    passwordForm.resetFields();
                                  }}
                                  icon={<CloseOutlined />}
                                  size="large"
                                >
                                  Cancel
                                </Button>
                              </Space>
                            </Form.Item>
                          </Form>
                        </Card>
                      ) : (
                        <Card className="rounded-xl">
                          <div className="space-y-6">
                            <div className="flex items-center justify-between p-4 rounded-lg border">
                              <div>
                                <Text strong className="text-lg">Password</Text>
                                <br />
                                <Text type="secondary" className="text-base">
                                  Last changed: 30 days ago
                                </Text>
                              </div>
                              <Text type="secondary" className="text-xl">••••••••</Text>
                            </div>
                            <Divider className="my-6" />
                            <div className="p-4 rounded-lg border">
                              <Text strong className="block mb-4 text-lg">
                                Security Recommendations
                              </Text>
                              <ul className="space-y-2 text-sm opacity-70">
                                <li>
                                  • Use a strong password with at least 8
                                  characters
                                </li>
                                <li>
                                  • Include numbers, symbols, and mixed case
                                  letters
                                </li>
                                <li>
                                  • Don't reuse passwords from other accounts
                                </li>
                                <li>• Consider using a password manager</li>
                              </ul>
                            </div>
                          </div>
                        </Card>
                      )}
                    </div>
                  </div>
                </TabPane>

                {/* Permissions Tab */}
                <TabPane
                  tab={
                    <span className="flex items-center gap-2">Permissions</span>
                  }
                  key="3"
                >
                  <div className="space-y-6">
                    <div>
                      <Title level={4} className="!mb-4">
                        Account Access & Permissions
                      </Title>

                      <Row gutter={[32, 32]}>
                        <Col xs={24} md={12}>
                          <Card title="User Roles" className="h-full rounded-xl">
                            <div className="space-y-4">
                              {profileData.roles &&
                              profileData.roles.length > 0 ? (
                                profileData.roles.map((role, index) => (
                                  <div
                                    key={index}
                                    className="flex items-center justify-between p-4 rounded-xl border"
                                  >
                                    <div className="flex items-center gap-4">
                                      <CrownOutlined className="text-blue-500 text-lg" />
                                      <div>
                                        <Text strong className="text-lg">{role.label}</Text>
                                        <br />
                                        <Text
                                          type="secondary"
                                          className="text-sm"
                                        >
                                          {role.name}
                                        </Text>
                                      </div>
                                    </div>
                                    <Tag color="blue" className="text-sm px-3 py-1">Active</Tag>
                                  </div>
                                ))
                              ) : (
                                <div className="text-center py-8">
                                  <Text type="secondary">
                                    No roles assigned
                                  </Text>
                                </div>
                              )}
                            </div>
                          </Card>
                        </Col>

                        <Col xs={24} md={12}>
                          <Card title="Account Status" className="h-full rounded-xl">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between p-4 rounded-xl border">
                                <div className="flex items-center gap-3">
                                  <CheckCircleOutlined className="text-green-500" />
                                  <div>
                                    <Text strong>Account Status</Text>
                                    <br />
                                    <Text type="secondary" className="text-xs">
                                      Your account is active
                                    </Text>
                                  </div>
                                </div>
                                <Badge status="success" text="Active" />
                              </div>

                              <div className="flex items-center justify-between p-4 rounded-xl border">
                                <div className="flex items-center gap-3">
                                  <SafetyOutlined className="text-blue-500" />
                                  <div>
                                    <Text strong>Permissions Count</Text>
                                    <br />
                                    <Text type="secondary" className="text-xs">
                                      Total access permissions
                                    </Text>
                                  </div>
                                </div>
                                <Badge
                                  count={profileData.permissions?.length || 0}
                                  showZero
                                  color="blue"
                                />
                              </div>
                            </div>
                          </Card>
                        </Col>
                      </Row>

                      {profileData.permissions &&
                        profileData.permissions.length > 0 && (
                          <Card title="Detailed Permissions">
                            <div className="max-h-64 overflow-y-auto">
                              <div className="flex flex-wrap gap-2">
                                {profileData.permissions.map(
                                  (permission, index) => (
                                    <Tag
                                      key={index}
                                      color="green"
                                      className="text-xs mb-2"
                                    >
                                      {permission}
                                    </Tag>
                                  )
                                )}
                              </div>
                            </div>
                          </Card>
                        )}
                    </div>
                  </div>
                </TabPane>
              </Tabs>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ProfilePage;
