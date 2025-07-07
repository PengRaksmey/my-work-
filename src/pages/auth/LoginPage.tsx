import {
  DesktopOutlined,
  LockOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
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
  Divider,
  Segmented,
  Select,
  message,
} from "antd";
import { loginUser } from "../../api/authServices";
import { useNavigate } from "react-router-dom";
import { mapApiErrorsToForm } from "../../api/mapApiErrors";
import { useAppSettings } from "../../contexts/useAppSettings";

const { Title, Text } = Typography;
interface LoginFormValue {
  login: string;
  password: string;
  remember?: boolean;
}
// interface LoginPageProps {
//   onThemeChange: (theme: string) => void;
//   currentTheme: string;
//   onLangChange: (lang: string) => void;
//   currentLang: string;
// }

// const LoginPage: React.FC<LoginPageProps> = ({
//   onThemeChange,
//   currentTheme,
//   onLangChange,
//   currentLang,
// }) => {
//   interface LoginFormValue {
//     login: string;
//     password: string;
//     remember?: boolean;
//   }
//   const navigate = useNavigate();
//   const [form] = Form.useForm();

//   // const onFinish = async (values: LoginFormValue) => {
//   //   try {
//   //     await loginUser({
//   //       login: values.login,
//   //       password: values.password,
//   //     });
//   //     navigate("/"); // Redirect to home
//   //   } catch (error: any) {
//   //     const apiError = error?.response?.data;
//   //     const errorMsg =
//   //       apiError?.error || // Laravel returns this
//   //       apiError?.message || // Fallback
//   //       "An unexpected error occurred";
//   //     notification.error({
//   //       message: "Login Failed",
//   //       description: errorMsg,
//   //     });
//   //   }
//   // };
//   const [messageApi, messageContextHolder] = message.useMessage();
//   const onFinish = async (values: LoginFormValue) => {
//     try {
//       await loginUser(values);
//       navigate("/");
//     } catch (err: any) {
//       if (err.message) {
//         messageApi.error(err.message); // for <Alert />
//       }
//       if (err.fieldErrors) {
//         form.setFields(mapApiErrorsToForm(err.fieldErrors));
//       }
//     }
//   };

//   return (
//     <div
//       className="flex items-center justify-center min-h-screen"
//       style={{
//         background: currentTheme === "dark" ? "#444" : "#ddd",
//       }}
//     >
//       {messageContextHolder}
//       <Row justify="center" className="w-full px-4">
//         <Col xs={24} sm={20} md={16} lg={12} xl={10}>
//           <div className="flex items-center justify-center px-4">
//             <Card className="shadow-lg rounded-lg overflow-hidden border-0 w-full max-w-md mx-auto">
//               <div className="text-center mb-6">
//                 <div className="flex justify-end mb-10 gap-x-2">
//                   <Segmented
//                     onChange={(value) => {
//                       onThemeChange(value);
//                       localStorage.setItem("appThemeMode", value);
//                     }}
//                     defaultValue={currentTheme}
//                     options={[
//                       { value: "light", icon: <SunOutlined /> },
//                       { value: "dark", icon: <MoonOutlined /> },
//                     ]}
//                   />
//                   <Select
//                     value={currentLang}
//                     className="w-28"
//                     onChange={(value) => {
//                       onLangChange(value);
//                       localStorage.setItem("appLang", value);
//                     }}
//                     options={[
//                       { value: "kmKH", label: "🇰🇭 ខ្មែរ" },
//                       { value: "enUS", label: "🇺🇸 English" },
//                     ]}
//                   />
//                 </div>
//                 <Title level={2} className="font-semibold">
//                   ប្រព័ន្ធគ្រប់គ្រង
//                 </Title>
//                 <Text type="secondary">Management System</Text>
//               </div>

//               <Divider className="my-4" />

//               <Title level={3} className="text-center mb-1">
//                 Welcome Back
//               </Title>
//               <Text type="secondary" className="block text-center mb-8">
//                 Sign in to continue to your account
//               </Text>

//               {/* Form Input */}
//               <Form
//                 form={form}
//                 name="login"
//                 initialValues={{ remember: false }}
//                 className="w-full mx-auto"
//                 layout="vertical"
//                 onFinish={onFinish}
//                 requiredMark={true}
//               >
//                 <Form.Item
//                   name="login"
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please input your Username or Email!",
//                     },
//                   ]}
//                 >
//                   <Input
//                     prefix={<UserOutlined />}
//                     placeholder="Username or Email"
//                   />
//                 </Form.Item>
//                 <Form.Item
//                   name="password"
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please input your Password!",
//                     },
//                   ]}
//                 >
//                   <Input.Password
//                     prefix={<LockOutlined />}
//                     type="password"
//                     placeholder="Password"
//                   />
//                 </Form.Item>
//                 <Form.Item>
//                   <Flex justify="space-between" align="center">
//                     <Form.Item name="remember" valuePropName="checked" noStyle>
//                       <Checkbox>Remember me</Checkbox>
//                     </Form.Item>
//                     <a href="">Forgot password</a>
//                   </Flex>
//                 </Form.Item>

//                 <Form.Item>
//                   <Button block type="primary" htmlType="submit">
//                     Log in
//                   </Button>
//                 </Form.Item>
//               </Form>
//             </Card>
//           </div>

//           <div className="text-center mt-6">
//             <Text type="secondary" className="text-sm">
//               © {new Date().getFullYear()} Management System. All rights
//               reserved.
//             </Text>
//           </div>
//         </Col>
//       </Row>
//     </div>
//   );
// };

// export default LoginPage;

const LoginPage: React.FC = () => {
  const { theme, resolvedTheme, lang, setTheme, setLang } = useAppSettings();

  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [messageApi, messageContextHolder] = message.useMessage();
  const onFinish = async (values: LoginFormValue) => {
    try {
      await loginUser(values);
      navigate("/");
    } catch (err: any) {
      if (err.message) {
        messageApi.error(err.message); // for <Alert />
      }
      if (err.fieldErrors) {
        form.setFields(mapApiErrorsToForm(err.fieldErrors));
      }
    }
  };

  return (
    <div
      className="flex items-center justify-center min-h-screen"
      style={{
        background: resolvedTheme === "dark" ? "#444" : "#ddd",
      }}
    >
      {messageContextHolder}
      <Row justify="center" className="w-full px-4">
        <Col xs={24} sm={20} md={16} lg={12} xl={10}>
          <div className="flex items-center justify-center px-4">
            <Card className="shadow-lg rounded-lg overflow-hidden border-0 w-full max-w-md mx-auto">
              <div className="text-center mb-6">
                <div className="flex justify-end mb-10 gap-x-2">
                  <Segmented
                    onChange={(value) => {
                      setTheme(value as typeof theme);
                      //localStorage.setItem("appThemeMode", theme);
                    }}
                    defaultValue={theme}
                    options={[
                      { value: "light", icon: <SunOutlined /> },
                      { value: "dark", icon: <MoonOutlined /> },
                      { value: "auto", icon: <DesktopOutlined /> },
                    ]}
                  />
                  <Select
                    value={lang}
                    className="w-28"
                    onChange={(value) => {
                      setLang(value);
                    }}
                    options={[
                      { value: "km", label: "🇰🇭 ខ្មែរ" },
                      { value: "en", label: "🇺🇸 English" },
                    ]}
                  />
                </div>
                <Title level={2} className="font-semibold">
                  ប្រព័ន្ធគ្រប់គ្រងសាលាបឋមសិក្សាគំរូ
                </Title>
                <Text type="secondary">Management System</Text>
              </div>

              <Divider className="my-4" />

              <Title level={3} className="text-center mb-1">
                Welcome Back
              </Title>
              <Text type="secondary" className="block text-center mb-8">
                Sign in to continue to your account
              </Text>

              {/* Form Input */}
              <Form
                form={form}
                name="login"
                initialValues={{ remember: false }}
                className="w-full mx-auto"
                layout="vertical"
                onFinish={onFinish}
                requiredMark={true}
              >
                <Form.Item
                  name="login"
                  rules={[
                    {
                      required: true,
                      message: "Please input your Username or Email!",
                    },
                  ]}
                >
                  <Input
                    autoComplete="username"
                    prefix={<UserOutlined />}
                    placeholder="Username or Email"
                  />
                </Form.Item>
                <Form.Item
                  name="password"
                  rules={[
                    {
                      required: true,
                      message: "Please input your Password!",
                    },
                  ]}
                >
                  <Input.Password
                    autoComplete="current-password"
                    prefix={<LockOutlined />}
                    type="password"
                    placeholder="Password"
                  />
                </Form.Item>
                <Form.Item>
                  <Flex justify="space-between" align="center">
                    <Form.Item name="remember" valuePropName="checked" noStyle>
                      <Checkbox>Remember me</Checkbox>
                    </Form.Item>
                    <a href="">Forgot password</a>
                  </Flex>
                </Form.Item>

                <Form.Item>
                  <Button block type="primary" htmlType="submit">
                    Log in
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </div>

          <div className="text-center mt-6">
            <Text type="secondary" className="text-sm">
              ប្រព័ន្ធគ្រប់គ្រងសាលាបឋមសិក្សាគំរូ ©{new Date().getFullYear()}{" "}
              នាយកដ្ឋានបឋមសិក្សា
            </Text>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default LoginPage;
