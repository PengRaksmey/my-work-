import React, { useState, useEffect } from "react";
import {
  Card,
  Avatar,
  Button,
  Form,
  Input,
  Upload,
  message,
  Modal,
  Typography,
  Space,
  Row,
  Col,
  Divider,
  Tag,
  Descriptions,
} from "antd";
import {
  EditOutlined,
  UploadOutlined,
  UserOutlined,
  SaveOutlined,
  CloseOutlined,
  KeyOutlined,
  MailOutlined,
  PhoneOutlined,
  UserSwitchOutlined,
  CrownOutlined,
  SafetyOutlined,
  CheckCircleOutlined,
  StopOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import { useAuth } from "../../contexts/AuthContext";
import {
  getProfile,
  updateProfile,
  resetProfilePassword,
} from "../../api/profileServices";
import { config } from "../../utils/config";
import { useAppSettings } from "../../contexts/useAppSettings";

const { Title, Text } = Typography;

// Profile Edit Form Component
const ProfileEditForm: React.FC<{
  profileData: ProfileData;
  loading: boolean;
  fileList: any[];
  onSave: (values: { fullname: string; phone: string }) => void;
  onCancel: () => void;
  onUploadChange: (info: any) => void;
  beforeUpload: (file: File) => boolean;
  isDark: boolean;
}> = ({
  profileData,
  loading,
  fileList,
  onSave,
  onCancel,
  onUploadChange,
  beforeUpload,
  isDark,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    form.setFieldsValue({
      fullname: profileData.fullname,
      phone: profileData.phone,
    });
  }, [form, profileData]);

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <EditOutlined className="text-blue-500" />
          <span>Edit Basic Information</span>
        </div>
      }
      className={`shadow-lg ${
        isDark ? "bg-gray-800 border-gray-700" : "bg-white border-0"
      }`}
    >
      <Form form={form} layout="vertical" onFinish={onSave} size="large">
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="fullname"
              label="Full Name"
              rules={[
                { required: true, message: "Please input your full name!" },
              ]}
            >
              <Input placeholder="Enter your full name" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="phone"
              label="Phone Number"
              rules={[
                { required: true, message: "Please input your phone number!" },
              ]}
            >
              <Input placeholder="Enter your phone number" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Profile Picture">
          <Upload
            beforeUpload={beforeUpload}
            onChange={onUploadChange}
            fileList={fileList}
            maxCount={1}
            listType="picture"
          >
            <Button icon={<UploadOutlined />} size="large">
              Choose New Profile Picture
            </Button>
          </Upload>
        </Form.Item>

        <Form.Item className="mb-0">
          <Space size="middle">
            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={loading}
              size="large"
            >
              Save Changes
            </Button>
            <Button onClick={onCancel} icon={<CloseOutlined />} size="large">
              Cancel
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

// Password Change Form Component
const PasswordChangeForm: React.FC<{
  loading: boolean;
  onSave: (values: { password: string; confirmPassword: string }) => void;
  onCancel: () => void;
  isDark: boolean;
}> = ({ loading, onSave, onCancel, isDark }) => {
  const [form] = Form.useForm();

  const handleFinish = (values: {
    password: string;
    confirmPassword: string;
  }) => {
    onSave(values);
    form.resetFields();
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <KeyOutlined className="text-blue-500" />
          <span>Change Password</span>
        </div>
      }
      className={`shadow-lg ${
        isDark ? "bg-gray-800 border-gray-700" : "bg-white border-0"
      }`}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} size="large">
        <Form.Item
          name="password"
          label="New Password"
          rules={[
            { required: true, message: "Please input your new password!" },
            { min: 6, message: "Password must be at least 6 characters!" },
          ]}
        >
          <Input.Password placeholder="Enter new password" />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="Confirm New Password"
          dependencies={["password"]}
          rules={[
            { required: true, message: "Please confirm your password!" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("password") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error("The two passwords do not match!")
                );
              },
            }),
          ]}
        >
          <Input.Password placeholder="Confirm new password" />
        </Form.Item>
        <Form.Item className="mb-0">
          <Space size="middle">
            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={loading}
              size="large"
            >
              Update Password
            </Button>
            <Button
              onClick={handleCancel}
              icon={<CloseOutlined />}
              size="large"
            >
              Cancel
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

interface ProfileData {
  id: number;
  fullname: string;
  username: string;
  email: string;
  phone: string;
  gender: boolean;
  avatar: string | null;
  is_active: boolean;
  roles: string[];
  permissions: string[];
}

const ProfilePage: React.FC = () => {
  const { auth, setAuth } = useAuth();
  const { resolvedTheme } = useAppSettings();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isEditingBasic, setIsEditingBasic] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<any[]>([]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await getProfile();
      setProfileData(response);
      setAuth(response);
    } catch (error) {
      console.error("Failed to fetch profile data:", error);
      message.error("Failed to fetch profile data");
    } finally {
      setLoading(false);
    }
  };

  const handleEditBasic = () => {
    setIsEditingBasic(true);
  };

  const handleCancelBasic = () => {
    setIsEditingBasic(false);
    setFileList([]);
  };

  const handleSaveBasic = async (values: {
    fullname: string;
    phone: string;
  }) => {
    try {
      setLoading(true);
      const formData = new FormData();

      formData.append("id", auth.id!.toString());
      formData.append("fullname", values.fullname);
      formData.append("phone", values.phone);

      // Add avatar if uploaded
      if (fileList.length > 0 && fileList[0].originFileObj) {
        formData.append("avatar", fileList[0].originFileObj);
      }

      const response = await updateProfile(formData);
      const updatedUser = response.data.user;
      setProfileData(updatedUser);
      setAuth({ ...auth, ...updatedUser });
      setIsEditingBasic(false);
      setFileList([]);
      message.success("Profile updated successfully");
    } catch (error) {
      console.error("Failed to update profile:", error);
      message.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (values: {
    password: string;
    confirmPassword: string;
  }) => {
    try {
      setLoading(true);
      await resetProfilePassword(auth.id!, values.password);
      setIsChangingPassword(false);
      message.success("Password changed successfully");
    } catch (error) {
      console.error("Failed to change password:", error);
      message.error("Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const beforeUpload = (file: File) => {
    const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
    if (!isJpgOrPng) {
      message.error("You can only upload JPG/PNG file!");
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error("Image must smaller than 2MB!");
      return false;
    }
    return false;
  };

  const handleUploadChange = (info: any) => {
    setFileList(info.fileList);
  };

  if (!profileData) {
    return (
      <div className={`min-h-screen flex items-center justify-center`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <Text
            className={
              resolvedTheme === "dark" ? "text-gray-300" : "text-gray-600"
            }
          >
            Loading profile...
          </Text>
        </div>
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <div className={`min-h-screen py-8 `}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-8">
          <Title
            level={2}
            className={`text-center mb-2 ${
              isDark ? "text-gray-100" : "text-gray-800"
            }`}
          >
            My Profile
          </Title>
          <div
            className={`text-center ${
              isDark ? "text-gray-300" : "text-gray-600"
            }`}
          >
            Manage your personal information
          </div>
        </div>

        <Row gutter={[24, 24]}>
          {/* Profile Summary Card */}
          <Col xs={24} lg={8}>
            <Card
              className={`text-center shadow-lg ${
                isDark ? "bg-gray-800 border-gray-700" : "bg-white border-0"
              }`}
            >
              <div className="relative inline-block mb-6">
                <Avatar
                  size={120}
                  src={
                    profileData.avatar
                      ? config.avatar_path + profileData.avatar
                      : undefined
                  }
                  icon={<UserOutlined />}
                  className={`shadow-lg ${
                    isDark
                      ? "border-4 border-gray-600"
                      : "border-4 border-white"
                  }`}
                />
              </div>

              <Title
                level={3}
                className={`mb-2 ${isDark ? "text-gray-100" : "text-gray-800"}`}
              >
                {profileData.fullname}
              </Title>
              <Text type="secondary" className="text-lg">
                @{profileData.username}
              </Text>

              <Divider className="my-6" />

              {/* Quick Actions */}
              <Space direction="vertical" size="middle" className="w-full">
                <Button
                  type="primary"
                  size="large"
                  icon={<EditOutlined />}
                  onClick={handleEditBasic}
                  disabled={isEditingBasic || isChangingPassword}
                  className="w-full"
                >
                  Edit Profile
                </Button>
                <Button
                  size="large"
                  icon={<KeyOutlined />}
                  onClick={() => setIsChangingPassword(true)}
                  disabled={isEditingBasic || isChangingPassword}
                  className="w-full"
                >
                  Change Password
                </Button>
              </Space>
            </Card>
          </Col>

          {/* Main Content */}
          <Col xs={24} lg={16}>
            <div className="space-y-6">
              {/* Editable Information Card */}
              {isEditingBasic ? (
                <ProfileEditForm
                  profileData={profileData}
                  loading={loading}
                  fileList={fileList}
                  onSave={handleSaveBasic}
                  onCancel={handleCancelBasic}
                  onUploadChange={handleUploadChange}
                  beforeUpload={beforeUpload}
                  isDark={isDark}
                />
              ) : (
                <Card
                  title={
                    <div className="flex items-center gap-2">
                      <IdcardOutlined className="text-blue-500" />
                      <span>Personal Information</span>
                    </div>
                  }
                  className={`shadow-lg ${
                    isDark ? "bg-gray-800 border-gray-700" : "bg-white border-0"
                  }`}
                >
                  <Descriptions column={1} size="large">
                    <Descriptions.Item
                      label={
                        <div className="flex items-center gap-2">
                          <UserOutlined className="text-blue-500" />
                          <span>Full Name</span>
                        </div>
                      }
                    >
                      <Text strong>{profileData.fullname}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item
                      label={
                        <div className="flex items-center gap-2">
                          <PhoneOutlined className="text-green-500" />
                          <span>Phone Number</span>
                        </div>
                      }
                    >
                      <Text strong>{profileData.phone}</Text>
                    </Descriptions.Item>
                  </Descriptions>
                </Card>
              )}

              {/* Password Change Card */}
              {isChangingPassword && (
                <PasswordChangeForm
                  loading={loading}
                  onSave={handlePasswordChange}
                  onCancel={() => setIsChangingPassword(false)}
                  isDark={isDark}
                />
              )}

              {/* Read-Only Account Information */}
              <Card
                title={
                  <div className="flex items-center gap-2">
                    <SafetyOutlined className="text-green-500" />
                    <span>Account Information</span>
                  </div>
                }
                className={`shadow-lg ${
                  isDark ? "bg-gray-800 border-gray-700" : "bg-white border-0"
                }`}
              >
                <Descriptions column={1} size="large">
                  <Descriptions.Item
                    label={
                      <div className="flex items-center gap-2">
                        <IdcardOutlined className="text-purple-500" />
                        <span>Username</span>
                      </div>
                    }
                  >
                    <Text strong>{profileData.username}</Text>
                    <Text type="secondary" className="ml-2">
                      (Cannot be changed)
                    </Text>
                  </Descriptions.Item>
                  <Descriptions.Item
                    label={
                      <div className="flex items-center gap-2">
                        <MailOutlined className="text-blue-500" />
                        <span>Email Address</span>
                      </div>
                    }
                  >
                    <Text strong>{profileData.email}</Text>
                    <Text type="secondary" className="ml-2">
                      (Contact admin to change)
                    </Text>
                  </Descriptions.Item>
                  <Descriptions.Item
                    label={
                      <div className="flex items-center gap-2">
                        <UserSwitchOutlined className="text-orange-500" />
                        <span>Gender</span>
                      </div>
                    }
                  >
                    <Text strong>{profileData.gender ? "Male" : "Female"}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item
                    label={
                      <div className="flex items-center gap-2">
                        {profileData.is_active ? (
                          <CheckCircleOutlined className="text-green-500" />
                        ) : (
                          <StopOutlined className="text-red-500" />
                        )}
                        <span>Account Status</span>
                      </div>
                    }
                  >
                    <Text strong>
                      {profileData.is_active ? "Active" : "Inactive"}
                    </Text>
                  </Descriptions.Item>
                </Descriptions>
              </Card>

              {/* Roles and Permissions */}
              <Row gutter={[16, 16]}>
                <Col xs={24} md={12}>
                  <Card
                    title={
                      <div className="flex items-center gap-2">
                        <CrownOutlined className="text-yellow-500" />
                        <span>User Roles</span>
                      </div>
                    }
                    className={`shadow-lg h-full ${
                      isDark
                        ? "bg-gray-800 border-gray-700"
                        : "bg-white border-0"
                    }`}
                  >
                    <div className="space-y-2">
                      {Array.isArray(profileData.roles) &&
                      profileData.roles.length > 0 ? (
                        profileData.roles.map((role, index) => (
                          <Tag
                            key={index}
                            color="blue"
                            className="text-sm py-1 px-3 rounded-full"
                          >
                            {role}
                          </Tag>
                        ))
                      ) : (
                        <Text type="secondary">No roles assigned</Text>
                      )}
                    </div>
                  </Card>
                </Col>

                <Col xs={24} md={12}>
                  <Card
                    title={
                      <div className="flex items-center gap-2">
                        <SafetyOutlined className="text-green-500" />
                        <span>Permissions</span>
                      </div>
                    }
                    className={`shadow-lg h-full ${
                      isDark
                        ? "bg-gray-800 border-gray-700"
                        : "bg-white border-0"
                    }`}
                  >
                    <div className="max-h-48 overflow-y-auto">
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(profileData.permissions) &&
                        profileData.permissions.length > 0 ? (
                          profileData.permissions.map((permission, index) => (
                            <Tag
                              key={index}
                              color="green"
                              className="text-xs py-1 px-2 rounded mb-1"
                            >
                              {permission}
                            </Tag>
                          ))
                        ) : (
                          <Text type="secondary">No permissions assigned</Text>
                        )}
                      </div>
                    </div>
                  </Card>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ProfilePage;
