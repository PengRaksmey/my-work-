import {
  DesktopOutlined,
  LockOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Form,
  Input,
  Flex,
  Row,
  Col,
  Card,
  Typography,
  message,
  Dropdown,
  Space,
} from "antd";
import { loginUser } from "../../api/authServices";
import { useNavigate } from "react-router-dom";
import { mapApiErrorsToForm } from "../../api/mapApiErrors";
import { useAppSettings } from "../../contexts/useAppSettings";
import logoImage from "../../assets/logo.png";
import { useTranslation } from "react-i18next";
import "../../index.css";

const { Title, Text } = Typography;
interface LoginFormValue {
  login: string;
  password: string;
  remember?: boolean;
}

const LoginPage: React.FC = () => {
  const { theme, resolvedTheme, lang, setTheme, setLang } = useAppSettings();
  const { t } = useTranslation();

  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [messageApi, messageContextHolder] = message.useMessage();
  const onFinish = async (values: LoginFormValue) => {
    try {
      await loginUser(values);
      navigate("/");
    } catch (err: any) {
      if (err.message) {
        messageApi.error(err.message);
      }
      if (err.fieldErrors) {
        form.setFields(mapApiErrorsToForm(err.fieldErrors));
      }
    }
  };

  return (
    <div className="min-h-screen">
      {messageContextHolder}
      <Row className="min-h-screen">
        {/* Left Panel - Branding */}
        <Col xs={0} md={12} lg={14} xl={16}>
          <div
            className="h-full flex flex-col justify-center items-center px-8 py-12 dot-background"
            style={
              {
                minHeight: "100vh",
                backgroundColor:
                  resolvedTheme === "dark" ? "#1e40af" : "#3b82f6",
                "--dot-color":
                  resolvedTheme === "dark"
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(255,255,255,0.3)",
                position: "relative",
              } as React.CSSProperties
            }
          >
            <div
              className="text-center mx-auto"
              style={{ position: "relative", zIndex: 2 }}
            >
              {/* Logo Section */}
              <div className="mb-12">
                <div className="relative inline-block">
                  <img
                    src={logoImage}
                    alt="Logo"
                    className="mx-auto"
                    style={{
                      width: "250px",
                      height: "250px",
                      filter: "drop-shadow(0 8px 32px rgba(0,0,0,0.2))",
                      borderRadius: "20px",
                      background: "rgba(255,255,255,0.1)",
                      padding: "20px",
                      backdropFilter: "blur(10px)",
                    }}
                  />
                </div>
              </div>

              {/* Header Section */}
              <div className="space-y-6">
                <div>
                  <Title
                    level={1}
                    className="mb-4 font-bold leading-tight"
                    style={{
                      fontSize: "2.8rem",
                      lineHeight: "1.2",
                      textShadow: "0 2px 4px rgba(0,0,0,0.3)",
                      marginBottom: "16px",
                      color: "white",
                    }}
                  >
                    {t("auth.login.system_title")}
                  </Title>
                </div>
              </div>
            </div>
          </div>
        </Col>

        {/* Right Panel - Login Form */}
        <Col xs={24} md={12} lg={10} xl={8}>
          <div
            className="h-full flex flex-col justify-center p-8"
            style={{
              backgroundColor: resolvedTheme === "dark" ? "#141414" : "#ffffff",
            }}
          >
            {/* Modern Settings Controls */}
            <div className="flex justify-end mb-8 gap-x-4">
              {/* Theme Switcher */}
              <div className="flex items-center">
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: "light",
                        label: (
                          <Space>
                            <SunOutlined />
                            <span>Light</span>
                          </Space>
                        ),
                        onClick: () => setTheme("light"),
                      },
                      {
                        key: "dark",
                        label: (
                          <Space>
                            <MoonOutlined />
                            <span>Dark</span>
                          </Space>
                        ),
                        onClick: () => setTheme("dark"),
                      },
                      {
                        key: "auto",
                        label: (
                          <Space>
                            <DesktopOutlined />
                            <span>Auto</span>
                          </Space>
                        ),
                        onClick: () => setTheme("auto"),
                      },
                    ],
                    selectedKeys: [theme],
                  }}
                  trigger={["click"]}
                  placement="bottomLeft"
                >
                  <Button
                    size="large"
                    style={{
                      backgroundColor:
                        resolvedTheme === "dark"
                          ? "rgba(255,255,255,0.1)"
                          : "rgba(0,0,0,0.05)",
                      border: "1px solid",
                      borderColor:
                        resolvedTheme === "dark"
                          ? "rgba(255,255,255,0.2)"
                          : "rgba(0,0,0,0.1)",
                      borderRadius: "12px",
                      color: resolvedTheme === "dark" ? "#fff" : "#000",
                      minWidth: "100px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Space>
                      {theme === "light" && <SunOutlined />}
                      {theme === "dark" && <MoonOutlined />}
                      {theme === "auto" && <DesktopOutlined />}
                      <span>
                        {theme === "light" && "Light"}
                        {theme === "dark" && "Dark"}
                        {theme === "auto" && "Auto"}
                      </span>
                    </Space>
                  </Button>
                </Dropdown>
              </div>

              {/* Language Selector */}
              <div className="flex items-center">
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: "km",
                        label: (
                          <Space>
                            <span>ខ្មែរ</span>
                          </Space>
                        ),
                        onClick: () => setLang("km"),
                      },
                      {
                        key: "en",
                        label: (
                          <Space>
                            <span>English</span>
                          </Space>
                        ),
                        onClick: () => setLang("en"),
                      },
                    ],
                    selectedKeys: [lang],
                  }}
                  trigger={["click"]}
                  placement="bottomRight"
                >
                  <Button
                    size="large"
                    icon={<GlobalOutlined />}
                    style={{
                      backgroundColor:
                        resolvedTheme === "dark"
                          ? "rgba(255,255,255,0.1)"
                          : "rgba(0,0,0,0.05)",
                      border: "1px solid",
                      borderColor:
                        resolvedTheme === "dark"
                          ? "rgba(255,255,255,0.2)"
                          : "rgba(0,0,0,0.1)",
                      borderRadius: "12px",
                      color: resolvedTheme === "dark" ? "#fff" : "#000",
                      minWidth: "120px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Space>
                      <span>{lang === "km" ? "ខ្មែរ" : "English"}</span>
                    </Space>
                  </Button>
                </Dropdown>
              </div>
            </div>

            {/* Mobile Logo */}
            <div className="text-center mb-10 md:hidden">
              <div className="mb-6">
                <img
                  src={logoImage}
                  alt="Logo"
                  className="mx-auto"
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "16px",
                    filter: "drop-shadow(0 4px 16px rgba(0,0,0,0.1))",
                    background:
                      resolvedTheme === "dark"
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(0,0,0,0.05)",
                    padding: "12px",
                  }}
                />
              </div>
              <div className="space-y-3">
                <Title
                  level={2}
                  className="mb-2 font-bold"
                  style={{
                    fontSize: "1.4rem",
                    lineHeight: "1.3",
                    marginBottom: "8px",
                  }}
                >
                  {t("auth.login.system_title")}
                </Title>
              </div>
            </div>

            {/* Login Header */}
            <div className="mb-10">
              <Title
                level={2}
                className="mb-3 font-bold"
                style={{
                  fontSize: "2rem",
                  lineHeight: "1.2",
                  marginBottom: "12px",
                }}
              >
                {t("auth.login.title")} ✨
              </Title>
              <Text
                type="secondary"
                className="text-lg"
                style={{
                  fontSize: "1.125rem",
                  lineHeight: "1.5",
                  opacity: "0.7",
                }}
              >
                {t("auth.login.subtitle")}
              </Text>
            </div>

            {/* Login Form */}
            <Card
              className="border-0 shadow-lg rounded-xl p-6"
              style={{
                backgroundColor:
                  resolvedTheme === "dark"
                    ? "rgba(255,255,255,0.05)"
                    : "#ffffff",
                border: "1px solid",
                borderColor:
                  resolvedTheme === "dark"
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(0,0,0,0.1)",
                backdropFilter: "blur(10px)",
              }}
            >
              <Form
                form={form}
                name="login"
                initialValues={{ remember: false }}
                layout="vertical"
                onFinish={onFinish}
                size="large"
              >
                <Form.Item
                  name="login"
                  label={t("auth.login.username_label")}
                  rules={[
                    {
                      required: true,
                      message: t("auth.login.username_required"),
                    },
                  ]}
                >
                  <Input
                    autoComplete="username"
                    prefix={<UserOutlined className="text-gray-400" />}
                    placeholder={t("auth.login.username_placeholder")}
                    className="rounded-lg"
                    style={{
                      borderRadius: "12px",
                      border: "1px solid",
                      borderColor:
                        resolvedTheme === "dark"
                          ? "rgba(255,255,255,0.2)"
                          : "rgba(0,0,0,0.15)",
                      backgroundColor:
                        resolvedTheme === "dark"
                          ? "rgba(255,255,255,0.05)"
                          : "#ffffff",
                    }}
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label={t("auth.login.password_label")}
                  rules={[
                    {
                      required: true,
                      message: t("auth.login.password_required"),
                    },
                  ]}
                >
                  <Input.Password
                    autoComplete="current-password"
                    prefix={<LockOutlined className="text-gray-400" />}
                    placeholder={t("auth.login.password_placeholder")}
                    className="rounded-lg"
                    style={{
                      borderRadius: "12px",
                      border: "1px solid",
                      borderColor:
                        resolvedTheme === "dark"
                          ? "rgba(255,255,255,0.2)"
                          : "rgba(0,0,0,0.15)",
                      backgroundColor:
                        resolvedTheme === "dark"
                          ? "rgba(255,255,255,0.05)"
                          : "#ffffff",
                    }}
                  />
                </Form.Item>

                <Form.Item>
                  <Flex justify="space-between" align="center">
                    <Form.Item name="remember" valuePropName="checked" noStyle>
                      <Checkbox>{t("auth.login.remember_me")}</Checkbox>
                    </Form.Item>
                    <a
                      href="#"
                      className="text-blue-600 hover:text-blue-800"
                      onClick={(e) => e.preventDefault()}
                    >
                      {t("auth.login.forgot_password")}
                    </a>
                  </Flex>
                </Form.Item>

                <Form.Item className="mb-0">
                  <Button
                    block
                    type="primary"
                    htmlType="submit"
                    className="h-12 rounded-lg font-medium text-base"
                    style={{
                      background:
                        "linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)",
                      border: "none",
                    }}
                  >
                    {t("auth.login.sign_in_button")}
                  </Button>
                </Form.Item>
              </Form>
            </Card>

            {/* Footer */}
            <div className="text-center mt-8">
              <Text type="secondary" className="text-sm">
                © {new Date().getFullYear()}{" "}
                {t("auth.login.footer_organization")}
              </Text>
              <br />
              <Text type="secondary" className="text-xs">
                {t("auth.login.footer_rights")}
              </Text>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default LoginPage;
