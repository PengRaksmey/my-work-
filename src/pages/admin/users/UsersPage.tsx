// Handle permission assignment
const handlePermission = async ({ user_id, school_id, role_context }: { user_id: number; school_id: number; role_context: string }) => {
  // TODO: Call your backend API here
  // Example:
  // await assignUserPermission({ user_id, school_id, role_context });
  // For now, just log
  console.log('Assign permission:', { user_id, school_id, role_context });
};
// import { useEffect, useState } from "react";
// import {
//   Alert,
//   AutoComplete,
//   Avatar,
//   Button,
//   Col,
//   Descriptions,
//   Form,
//   Image,
//   Input,
//   message,
//   Modal,
//   Radio,
//   Row,
//   Select,
//   Skeleton,
//   Table,
//   Tabs,
//   Tag,
//   Upload,
// } from "antd";
// import type { ColumnsType } from "antd/es/table";
// import {
//   DeleteOutlined,
//   EditOutlined,
//   EyeOutlined,
//   UserOutlined,
// } from "@ant-design/icons";
// import { mapApiErrorsToForm } from "../../api/mapApiErrors";
// import { config } from "../../utils/config";
// import {
//   destroyUser,
//   getUsers,
//   showUser,
//   storeUser,
//   updateUser,
// } from "../../api/userServices";
// import type { UploadFile } from "antd/es/upload/interface";

// // type Users = {
// //   id: number;
// //   fullname: string;
// //   username: string;
// //   email: string;
// //   password: string;
// //   phone: string;
// //   avatar: string;
// //   is_active: boolean;
// //   roles: [];
// // };

// // type Roles = {
// //   id: number;
// //   name: string;
// //   label: string;
// //   description: string;
// //   is_active: boolean;
// //   guard_name: string;
// // };

// // interface UserFormValues {
// //   id: number;
// //   fullname?: string;
// //   username: string;
// //   email: string;
// //   password?: string;
// //   phone?: string;
// //   avatar: string;
// //   is_active: boolean;
// //   roles: string;
// // }

// type Users = {
//   id: number;
//   fullname?: string;
//   username: string;
//   email: string;
//   password: string; // Made optional
//   phone?: string; // Explicitly nullable
//   gender?: number; // Added based on table column
//   avatar?: string;
//   is_active: number;
//   roles: []; // Changed from [] to Roles[]
// };

// type Roles = {
//   id: number;
//   name: string;
//   label: string;
//   description: string;
//   is_active: number;
//   guard_name: string;
// };

// interface UserFormValues {
//   id?: number; // Made optional for create form
//   fullname?: string;
//   username: string;
//   email: string;
//   password: string;
//   phone?: string;
//   gender?: number;
//   avatar?: string;
//   is_active: number;
//   roles: string;
// }

// const UsersPage = () => {
//   const [users, setUsers] = useState<{
//     total: number;
//     users: Users[];
//     roles: Roles[];
//     loading: boolean;
//     visible: boolean;
//   }>({
//     total: 0,
//     users: [],
//     roles: [],
//     loading: true,
//     visible: false,
//   });
//   const [viewingUser, setViewingUser] = useState<{
//     user: Users | null;
//     loading: boolean;
//     visible: boolean;
//   }>({
//     user: null,
//     loading: false,
//     visible: false,
//   });
//   const [globalError, setGlobalError] = useState<string | null>(null);
//   const [pagination, setPagination] = useState({
//     current: 1,
//     pageSize: 10,
//   });
//   const [editingId, setEditingId] = useState<number | null>(null);
//   const [form] = Form.useForm();
//   const [fileList, setFileList] = useState<UploadFile[]>([]);

//   const fetchUsers = async () => {
//     try {
//       const response = await getUsers();
//       setUsers((prev) => ({
//         ...prev,
//         total: response.total,
//         users: response.data.users,
//         roles: response.data.roles,
//         loading: false,
//       }));
//     } catch (err: any) {
//       if (err.message) {
//         setGlobalError(err.message);
//       }
//       setUsers((prev) => ({ ...prev, loading: true }));
//     }
//   };

//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   // Create or Edit Modal
//   const [messageApi, messageContextHolder] = message.useMessage();
//   const [modalApi, modalContextHolder] = Modal.useModal();
//   const onFinish = async (values: UserFormValues) => {
//     try {
//       const formData = new FormData();
//       formData.append("fullname", values.fullname || "");
//       formData.append("username", values.username);
//       formData.append("email", values.email);
//       formData.append("password", values.password);
//       formData.append("phone", values.phone || "");
//       formData.append("gender", String(Number(values.gender)));
//       formData.append("is_active", String(Number(values.is_active)));
//       if (Array.isArray(values.roles)) {
//         values.roles.forEach((role) => formData.append("roles[]", role));
//       }
//       if (fileList.length > 0 && fileList[0].originFileObj) {
//         formData.append("avatar", fileList[0].originFileObj);
//       }
//       // Handle avatar removal
//       if (fileList.length === 0) {
//         formData.append("remove_image", "1");
//       }

//       // console.log(formData);
//       // return;

//       // Call the API
//       const response = editingId
//         ? await updateUser(editingId, formData) // For update, also send FormData
//         : await storeUser(formData);

//       messageApi.success(response.message);
//       onCloseModal();
//       fetchUsers();
//     } catch (err: any) {
//       if (err.message) {
//         messageApi.error(err.message);
//       }
//       if (err.fieldErrors) {
//         form.setFields(mapApiErrorsToForm(err.fieldErrors));
//       }
//     }
//   };

//   const onCloseModal = () => {
//     form.resetFields();
//     setEditingId(null);
//     setUsers((prev) => ({
//       ...prev,
//       visible: false,
//     }));
//     setFileList([]);
//   };

//   // View Modal
//   const onViewUser = async (user: Users) => {
//     setViewingUser({
//       user: null,
//       loading: true,
//       visible: true,
//     });
//     try {
//       const response = await showUser(user.id);
//       setViewingUser({
//         user: response.data.role,
//         loading: false,
//         visible: true,
//       });
//     } catch (err: any) {
//       messageApi.error(err.message || "Failed to load details");
//       setViewingUser({
//         user: null,
//         loading: false,
//         visible: true,
//       });
//     }
//   };

//   const columns: ColumnsType<Users> = [
//     {
//       title: "№",
//       dataIndex: "no",
//       key: "no",
//       render: (_: Users, __: Users, index: number) =>
//         (pagination.current - 1) * pagination.pageSize + index + 1,
//     },
//     {
//       title: "ID",
//       dataIndex: "id",
//       key: "id",
//     },
//     { key: "fullname", title: "Fullname", dataIndex: "fullname" },
//     {
//       key: "username",
//       title: "Username",
//       dataIndex: "username",
//     },
//     {
//       key: "email",
//       title: "Email",
//       dataIndex: "email",
//     },
//     {
//       key: "roles",
//       title: "Roles",
//       dataIndex: "roles",
//       render: (roles) =>
//         Array.isArray(roles) ? (
//           <span className="flex flex-wrap gap-2">
//             {roles.map((role) => (
//               <Tag key={role.id} color="blue">
//                 {role.label || role.name}
//               </Tag>
//             ))}
//           </span>
//         ) : (
//           <Tag color="blue">{roles?.label || roles?.name || roles}</Tag>
//         ),
//     },
//     {
//       key: "phone",
//       title: "Phone number",
//       dataIndex: "phone",
//     },
//     {
//       key: "gender",
//       title: "Gender",
//       dataIndex: "gender",
//       render: (value) => (value == 0 ? "Male" : "Female"),
//     },
//     {
//       key: "avatar",
//       title: "Avatar",
//       dataIndex: "avatar",
//       render: (value) =>
//         value ? (
//           <Image
//             src={config.avatar_path + value}
//             width={60}
//             height={60}
//             alt={value}
//             className="object-cover rounded-full"
//           />
//         ) : (
//           <Avatar size={60} icon={<UserOutlined />} />
//         ),
//     },
//     {
//       key: "updated_at",
//       title: "Update at",
//       dataIndex: "updated_at",
//     },
//     {
//       key: "is_active",
//       title: "Is Active",
//       dataIndex: "is_active",
//       render: (value: boolean) =>
//         value ? (
//           <Tag color="success">Active</Tag>
//         ) : (
//           <Tag color="error">Inactive</Tag>
//         ),
//     },
//     {
//       key: "action",
//       title: "Action",
//       dataIndex: "action",
//       render: (_, value) => (
//         <div className="flex gap-x-2">
//           <Button
//             type="primary"
//             onClick={() => {
//               setEditingId(value.id);
//               setUsers((prev) => ({
//                 ...prev,
//                 visible: true,
//               }));
//               setFileList(
//                 value.avatar
//                   ? [
//                       {
//                         uid: String(value.id),
//                         name: value.avatar,
//                         status: "done",
//                         url: config.avatar_path + value.avatar,
//                       } as UploadFile,
//                     ]
//                   : []
//               );
//               form.setFieldsValue({
//                 fullname: value.fullname,
//                 username: value.username,
//                 email: value.email,
//                 password: value.password,
//                 phone: value.phone,
//                 gender: Number(value.gender ?? 0),
//                 is_active: Number(value.is_active ?? 1),
//                 roles: (value.roles as Roles[]).map((role) => role.name),
//               });
//             }}
//           >
//             <EditOutlined />
//           </Button>
//           <Button
//             type="default"
//             onClick={() => {
//               onViewUser(value);
//             }}
//           >
//             <EyeOutlined />
//           </Button>
//           <Button
//             type="primary"
//             danger
//             onClick={() => {
//               modalApi.confirm({
//                 title: "Are you sure you want to delete this user?",
//                 content: `${value.username}`,
//                 okText: "Yes, Delete",
//                 okType: "danger",
//                 cancelText: "Cancel",
//                 onOk: async () => {
//                   try {
//                     const response = await destroyUser(value.id);
//                     fetchUsers();
//                     messageApi.success({
//                       content: response.message || "Deleted successfully",
//                     });
//                   } catch (err: any) {
//                     messageApi.error({
//                       content: err.message || "Failed to delete",
//                     });
//                   }
//                 },
//               });
//             }}
//           >
//             <DeleteOutlined />
//           </Button>
//         </div>
//       ),
//     },
//   ];

//   return (
//     <div>
//       {messageContextHolder}
//       {modalContextHolder}
//       <div className="flex justify-between items-center mb-4">
//         <div>
//           {globalError ? (
//             <Alert type="error" message={globalError} showIcon />
//           ) : (
//             <h1 className="font-bold">Users: {users.total}</h1>
//           )}
//         </div>
//         <Button
//           type="primary"
//           onClick={() => {
//             setEditingId(null);
//             setUsers((prev) => ({
//               ...prev,
//               visible: true,
//             }));
//           }}
//         >
//           New
//         </Button>
//       </div>

//       {/* Table */}
//       <Table<Users>
//         loading={users.loading}
//         dataSource={users.users}
//         columns={columns}
//         rowKey={(record) => record.id}
//         scroll={{ x: "max-content" }}
//         pagination={{
//           current: pagination.current,
//           pageSize: pagination.pageSize,
//           total: users.total,
//           onChange: (page, pageSize) => {
//             setPagination({ current: page, pageSize });
//           },
//         }}
//       />

//       {/* Modal */}
//       <Modal
//         title={editingId ? "Update User" : "Create User"}
//         open={users.visible}
//         onCancel={onCloseModal}
//         maskClosable={false}
//         footer={null}
//       >
//         <Tabs
//           defaultActiveKey="1"
//           items={[
//             {
//               key: "1",
//               label: editingId ? "Edit User" : "Create User",
//               children: (
//                 <Form
//                   layout="vertical"
//                   onFinish={onFinish}
//                   form={form}
//                   onValuesChange={(changed) => {
//                     // Clear error for changed field(s)
//                     Object.keys(changed).forEach((field) => {
//                       const fieldError = form.getFieldError(field);
//                       if (fieldError && fieldError.length > 0) {
//                         form.setFields([{ name: field, errors: [] }]);
//                       }
//                     });
//                   }}
//                 >
//                   <Form.Item label="Roles" name="roles">
//                     <Select
//                       placeholder="Select a Roles"
//                       className="w-full"
//                       allowClear
//                       mode="multiple"
//                       options={users.roles.map((role) => ({
//                         value: role.name,
//                         label: role.label,
//                       }))}
//                     />
//                   </Form.Item>
//                   <Row gutter={16}>
//                     <Col span={12}>
//                       <Form.Item label="Fullname" name="fullname">
//                         <Input placeholder="Enter Fullname" />
//                       </Form.Item>
//                     </Col>
//                     <Col span={12}>
//                       <Form.Item label="Username" name="username">
//                         <AutoComplete placeholder="Enter username" />
//                       </Form.Item>
//                     </Col>
//                   </Row>
//                   <Row gutter={16}>
//                     <Col span={!editingId ? 12 : 24}>
//                       <Form.Item label="Email" name="email">
//                         <AutoComplete placeholder="Enter email" />
//                       </Form.Item>
//                     </Col>
//                     {!editingId && (
//                       <Col span={12}>
//                         <Form.Item label="Password" name="password">
//                           <Input placeholder="Enter password" />
//                         </Form.Item>
//                       </Col>
//                     )}
//                   </Row>
//                   <Row gutter={16}>
//                     <Col span={12}>
//                       <Form.Item label="Phone Number" name="phone">
//                         <AutoComplete placeholder="Enter Phone Number" />
//                       </Form.Item>
//                     </Col>
//                     <Col span={12}>
//                       <Form.Item
//                         label="Status"
//                         name="is_active"
//                         rules={[
//                           {
//                             required: true,
//                             message: "Please select a status!",
//                           },
//                         ]}
//                         initialValue={1}
//                       >
//                         <Select
//                           placeholder="Select a status"
//                           className="w-full"
//                           allowClear
//                           options={[
//                             { value: 1, label: <span>Active</span> },
//                             { value: 0, label: <span>Inactive</span> },
//                           ]}
//                         />
//                       </Form.Item>
//                     </Col>
//                   </Row>
//                   <Row gutter={16}>
//                     <Col span={12}>
//                       <Form.Item
//                         label="Gender"
//                         name="gender"
//                         rules={[
//                           {
//                             required: true,
//                             message: "Please select your gender!",
//                           },
//                         ]}
//                         initialValue={0}
//                       >
//                         <Radio.Group
//                           options={[
//                             { value: 0, label: "Male" },
//                             { value: 1, label: "Female" },
//                           ]}
//                           // onChange={(e) => {
//                           //   // This ensures that the value in the form is always a number
//                           //   console.log(
//                           //     "Selected gender value (as number):",
//                           //     Number(e.target.value)
//                           //   );
//                           // }}
//                         />
//                         {/* <Select
//                           placeholder="Select gender"
//                           className="w-full"
//                           allowClear
//                           options={[
//                             { value: 0, label: <span>Male</span> },
//                             { value: 1, label: <span>Female</span> },
//                           ]}
//                         />*/}
//                       </Form.Item>
//                     </Col>
//                     <Col span={12}>
//                       <Form.Item label="Avatar" name="avatar">
//                         <Upload
//                           listType="picture-card"
//                           maxCount={1}
//                           fileList={fileList}
//                           onChange={(e) => {
//                             setFileList(e.fileList);
//                           }}
//                         >
//                           +
//                         </Upload>
//                       </Form.Item>
//                     </Col>
//                   </Row>

//                   <Form.Item>
//                     <div className="flex justify-end gap-x-2">
//                       <Button type="primary" htmlType="submit">
//                         {editingId ? "Update" : "Submit"}
//                       </Button>
//                       <Button onClick={onCloseModal}>Cancel</Button>
//                     </div>
//                   </Form.Item>
//                 </Form>
//               ),
//             },
//             ...(editingId
//               ? [
//                   {
//                     key: "2",
//                     label: "Reset Password",
//                     children: (
//                       <Form
//                         layout="vertical"
//                         onFinish={async (values) => {
//                           // Implement your reset password logic here
//                           // Example: await resetPassword(editingId, values.password)
//                           messageApi.success("Password reset successfully");
//                           onCloseModal();
//                         }}
//                       >
//                         <Form.Item
//                           label="New Password"
//                           name="newPassword"
//                           rules={[
//                             {
//                               required: true,
//                               message: "Please enter new password",
//                             },
//                           ]}
//                         >
//                           <Input.Password placeholder="Enter new password" />
//                         </Form.Item>
//                         <Form.Item
//                           label="Confirm Password"
//                           name="confirmPassword"
//                           dependencies={["newPassword"]}
//                           rules={[
//                             {
//                               required: true,
//                               message: "Please confirm password",
//                             },
//                             ({ getFieldValue }) => ({
//                               validator(_, value) {
//                                 if (
//                                   !value ||
//                                   getFieldValue("newPassword") === value
//                                 ) {
//                                   return Promise.resolve();
//                                 }
//                                 return Promise.reject(
//                                   new Error("Passwords do not match")
//                                 );
//                               },
//                             }),
//                           ]}
//                         >
//                           <Input.Password placeholder="Confirm new password" />
//                         </Form.Item>
//                         <Form.Item>
//                           <div className="flex justify-end gap-x-2">
//                             <Button type="primary" htmlType="submit">
//                               Reset Password
//                             </Button>
//                             <Button onClick={onCloseModal}>Cancel</Button>
//                           </div>
//                         </Form.Item>
//                       </Form>
//                     ),
//                   },
//                 ]
//               : []),
//           ]}
//         />
//       </Modal>

//       {/* View Modal */}
//       <Modal
//         title="View User"
//         open={viewingUser.visible}
//         onCancel={() =>
//           setViewingUser({
//             user: null,
//             loading: false,
//             visible: false,
//           })
//         }
//         footer={
//           <Button
//             onClick={() =>
//               setViewingUser((prev) => ({
//                 ...prev,
//                 visible: false,
//               }))
//             }
//           >
//             Close
//           </Button>
//         }
//       >
//         {viewingUser.loading ? (
//           <div style={{ textAlign: "center", padding: "24px" }}>
//             <Skeleton />
//           </div>
//         ) : viewingUser.user ? (
//           <Descriptions column={1} bordered>
//             <Descriptions.Item label="ID">
//               {viewingUser.user?.id}
//             </Descriptions.Item>
//             <Descriptions.Item label="Fullname">
//               {viewingUser.user?.fullname}
//             </Descriptions.Item>
//             <Descriptions.Item label="Username">
//               {viewingUser.user?.username}
//             </Descriptions.Item>
//           </Descriptions>
//         ) : (
//           <Alert type="error" message="No data found." />
//         )}
//       </Modal>
//     </div>
//   );
// };

// export default UsersPage;

const __awaiter =
  (this && this.__awaiter) ||
  function (thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P
        ? value
        : new P(function (resolve) {
            resolve(value);
          });
    }
    return new (P || (P = Promise))(function (resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done
          ? resolve(result.value)
          : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };

const getBase64 = (file: File) =>
  new Promise<string | ArrayBuffer | null>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });

import { useEffect, useState } from "react";
import { getAllSchool, getSchools } from "../../../api/schoolServices";
import { assignUserScope } from "../../../api/userServices";
import {
  Alert,
  Avatar,
  Button,
  Col,
  Descriptions,
  Form,
  Image,
  Input,
  message,
  Modal,
  Radio,
  Row,
  Select,
  Skeleton,
  Table,
  Tabs,
  Tag,
  Upload,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { mapApiErrorsToForm } from "../../../api/mapApiErrors";
import { config } from "../../../utils/config";
import {
  destroyUser,
  getUsers,
  resetPassword,
  showUser,
  storeUser,
  updateUser,
} from "../../../api/userServices";
import type { UploadFile } from "antd/es/upload/interface";
import { useAuth } from "../../../contexts/AuthContext";
import { hasPermission } from "../../../utils/authorization";
import { t } from "i18next";

interface Role {
  id: number;
  name: string;
  label: string;
  description: string;
  is_active: number;
  guard_name: string;
}
interface User {
  id: number;
  fullname: string;
  username: string;
  email: string;
  password: string;
  phone: string;
  gender: number;
  avatar: string;
  is_active: number;
  updated_at: string;
  roles: Role[];
}

interface UserFormValue {
  id?: number;
  fullname?: string;
  username: string;
  email: string;
  password: string;
  phone?: string;
  gender: number;
  avatar?: string;
  is_active: number;
  roles: string[];
}

const UsersPage = () => {
  const [user, setUser] = useState<{
    total: number;
    users: User[];
    roles: Role[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    users: [],
    roles: [],
    loading: true,
    visible: false,
  });
  const [viewingUser, setViewingUser] = useState<{
    user: User | null;
    loading: boolean;
    visible: boolean;
  }>({
    user: null,
    loading: false,
    visible: false,
  });
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [schoolOptions, setSchoolOptions] = useState([]);

  // Fetch schools on mount

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await getAllSchool();
        // Use response.data.schools as per backend structure
        const schoolsArr = Array.isArray(response.data?.schools)
          ? response.data.schools
          : [];
        setSchoolOptions(
          schoolsArr.map((s: any) => ({ label: s.name, value: s.id }))
        );
      } catch (error) {
        setSchoolOptions([]);
      }
    };
    fetchSchools();
  }, []);

  const handlePermission = async ({ user_id, school_id, role_context }: 
    { user_id: number; 
      school_id: number; 
      role_context: string 
    }) => {
    console.log('Assign permission:', { user_id, school_id, role_context });
    // Call backend API to assign user scope/permission
    await assignUserScope({ user_id, school_id, role_context });
  };

  const handlePreviewImage = (file) =>
    __awaiter(void 0, void 0, void 0, function* () {
      if (!file.url && !file.preview) {
        file.preview = yield getBase64(file.originFileObj);
      }
      setPreviewImage(file.url || file.preview);
      setPreviewOpen(true);
    });
  const { auth } = useAuth();
  const permissions = auth?.permissions || [];

  const fetchUsers = async () => {
    try {
      const response = await getUsers();
      setUser((prev) => ({
        ...prev,
        total: response.total,
        users: response.data.users,
        roles: response.data.roles,
        loading: false,
      }));
    } catch (err: any) {
      if (err.message) {
        setGlobalError(err.message);
      }
      setUser((prev) => ({ ...prev, loading: true }));
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Create or Edit Modal
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const onFinish = async (values: UserFormValue) => {
    try {
      const formData = new FormData();
      formData.append("fullname", values.fullname || "");
      formData.append("username", values.username);
      formData.append("email", values.email);
      if (!editingId) {
        formData.append("password", values.password);
      }
      formData.append("phone", values.phone || "");
      formData.append("gender", String(Number(values.gender)));
      formData.append("is_active", String(Number(values.is_active)));
      if (Array.isArray(values.roles)) {
        values.roles.forEach((role) => formData.append("roles[]", role));
      }
      if (fileList.length > 0 && fileList[0].originFileObj) {
        formData.append("avatar", fileList[0].originFileObj);
      }
      // Handle avatar removal
      if (fileList.length === 0) {
        formData.append("remove_image", "1");
      }

      // console.log(formData);
      // return;

      // Call the API
      const response = editingId
        ? await updateUser(editingId, formData) // For update, also send FormData
        : await storeUser(formData);

      messageApi.success(response.message);
      onCloseModal();
      fetchUsers();
    } catch (err: any) {
      if (err.message) {
        messageApi.error(err.message);
      }
      if (err.fieldErrors) {
        form.setFields(mapApiErrorsToForm(err.fieldErrors));
      }
    }
  };

  const onCloseModal = () => {
    form.resetFields();
    setEditingId(null);
    setUser((prev) => ({
      ...prev,
      visible: false,
    }));
    setFileList([]);
  };

  // View Modal
  const onViewUser = async (user: User) => {
    setViewingUser({
      user: null,
      loading: true,
      visible: true,
    });
    try {
      const response = await showUser(user.id);
      setViewingUser({
        user: response.data.user,
        loading: false,
        visible: true,
      });
    } catch (err: any) {
      messageApi.error(err.message || "Failed to load details");
      setViewingUser({
        user: null,
        loading: false,
        visible: true,
      });
    }
  };

  const columns: ColumnsType<User> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: User, __: User, index: number) =>
        (pagination.current - 1) * pagination.pageSize + index + 1,
    },
    { key: "fullname", title: "Fullname", dataIndex: "fullname" },
    {
      key: "username",
      title: "Username",
      dataIndex: "username",
    },
    {
      key: "email",
      title: "Email",
      dataIndex: "email",
    },
    {
      key: "roles",
      title: "Roles",
      dataIndex: "roles",
      render: (roles) =>
        Array.isArray(roles) ? (
          <span className="flex flex-wrap gap-2">
            {roles.map((role) => (
              <Tag key={role.id} color="blue">
                {role.label || role.name}
              </Tag>
            ))}
          </span>
        ) : (
          <Tag color="blue">{roles?.label || roles?.name || roles}</Tag>
        ),
    },
    {
      key: "avatar",
      title: "Avatar",
      dataIndex: "avatar",
      render: (value) =>
        value ? (
          <Image
            src={config.avatar_path + value}
            width={60}
            height={60}
            alt={value}
            className="object-cover rounded-full"
          />
        ) : (
          <Avatar size={60} icon={<UserOutlined />} />
        ),
    },
    {
      key: "updated_at",
      title: "Update at",
      dataIndex: "updated_at",
    },
    {
      key: "is_active",
      title: "Is Active",
      dataIndex: "is_active",
      render: (value: boolean) =>
        value ? (
          <Tag color="success">Active</Tag>
        ) : (
          <Tag color="error">Inactive</Tag>
        ),
    },
    {
      key: "action",
      title: "Action",
      dataIndex: "action",
      render: (_, value) => (
        <div className="flex gap-x-2">
          {hasPermission(permissions, "edit-user") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(value.id);
                setUser((prev) => ({
                  ...prev,
                  visible: true,
                }));
                setFileList(
                  value.avatar
                    ? [
                        {
                          uid: String(value.id),
                          name: value.avatar,
                          status: "done",
                          url: config.avatar_path + value.avatar,
                        } as UploadFile,
                      ]
                    : []
                );
                form.setFieldsValue({
                  fullname: value.fullname,
                  username: value.username,
                  email: value.email,
                  phone: value.phone,
                  gender: Number(value.gender ?? 0),
                  is_active: Number(value.is_active ?? 1),
                  roles: value.roles
                    ? value.roles.map((r: Role) => r.name)
                    : [],
                });
              }}
            >
              <EditOutlined />
            </Button>
          )}
          {hasPermission(permissions, "view-user") && (
            <Button
              type="default"
              onClick={() => {
                onViewUser(value);
              }}
            >
              <EyeOutlined />
            </Button>
          )}
          {hasPermission(permissions, "delete-user") && (
            <Button
              type="primary"
              danger
              onClick={() => {
                modalApi.confirm({
                  title: "Are you sure you want to delete this user?",
                  content: `${value.username}`,
                  okText: "Yes, Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  onOk: async () => {
                    try {
                      const response = await destroyUser(value.id);
                      fetchUsers();
                      messageApi.success({
                        content: response.message || "Deleted successfully",
                      });
                    } catch (err: any) {
                      messageApi.error({
                        content: err.message || "Failed to delete",
                      });
                    }
                  },
                });
              }}
            >
              <DeleteOutlined />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      {messageContextHolder}
      {modalContextHolder}
      <div className="flex justify-between items-center mb-4">
        <div>
          {globalError ? (
            <Alert type="error" message={globalError} showIcon />
          ) : (
            <h1 className="font-bold">Users: {user.total}</h1>
          )}
        </div>
        {hasPermission(permissions, "create-user") && (
          <Button
            type="primary"
            onClick={() => {
              setEditingId(null);
              setUser((prev) => ({
                ...prev,
                visible: true,
              }));
            }}
          >
            {t("actions.create_new")}
          </Button>
        )}
      </div>

      {/* Table */}
      <Table<User>
        loading={user.loading}
        dataSource={user.users}
        columns={columns}
        rowKey={(record) => record.id}
        scroll={{ x: "max-content" }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: user.total,
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
          },
        }}
      />

      {/* Modal */}
      <Modal
        title={editingId ? "Update User" : "Create User"}
        open={user.visible}
        onCancel={onCloseModal}
        maskClosable={false}
        footer={null}
      >
        <Tabs
          defaultActiveKey="1"
          items={[
            {
              key: "1",
              label: editingId ? "Edit User" : "Create User",
              children: (
                <Form
                  layout="vertical"
                  onFinish={onFinish}
                  form={form}
                  onValuesChange={(changed) => {
                    // Clear error for changed field(s)
                    Object.keys(changed).forEach((field) => {
                      const fieldError = form.getFieldError(field);
                      if (fieldError && fieldError.length > 0) {
                        form.setFields([{ name: field, errors: [] }]);
                      }
                    });
                  }}
                >
                  <Form.Item
                    label="Roles"
                    name="roles"
                    rules={[
                      {
                        required: true,
                        message: "Please select at least one role!",
                      },
                    ]}
                  >
                    <Select
                      placeholder="Select a Roles"
                      className="w-full"
                      allowClear
                      mode="multiple"
                      options={user.roles.map((role) => ({
                        value: role.name,
                        label: role.label,
                      }))}
                    />
                  </Form.Item>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        label="Fullname"
                        name="fullname"
                        rules={[
                          {
                            required: true,
                            message: "Please enter your fullname!",
                          },
                        ]}
                      >
                        <Input
                          placeholder="Enter Fullname"
                          autoComplete="name"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="Username"
                        name="username"
                        rules={[
                          {
                            required: true,
                            message: "Please enter your username!",
                          },
                          {
                            min: 3,
                            message: "Username must be at least 3 characters!",
                          },
                        ]}
                      >
                        <Input
                          placeholder="Enter username"
                          autoComplete="username"
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col span={!editingId ? 12 : 24}>
                      <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                          {
                            required: true,
                            message: "Please enter your email!",
                          },
                          {
                            type: "email",
                            message: "Please enter a valid email address!",
                          },
                        ]}
                      >
                        <Input placeholder="Enter email" autoComplete="email" />
                      </Form.Item>
                    </Col>
                    {!editingId && (
                      <Col span={12}>
                        <Form.Item
                          label="Password"
                          name="password"
                          rules={[
                            {
                              required: true,
                              message: "Please enter your password!",
                            },
                            {
                              min: 6,
                              message:
                                "Password must be at least 6 characters!",
                            },
                          ]}
                        >
                          <Input.Password
                            placeholder="Enter password"
                            autoComplete="new-password"
                          />
                        </Form.Item>
                      </Col>
                    )}
                  </Row>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        label="Phone Number"
                        name="phone"
                        rules={[
                          {
                            pattern: /^[0-9+\-\s()]+$/,
                            message: "Please enter a valid phone number!",
                          },
                        ]}
                      >
                        <Input
                          placeholder="Enter Phone Number"
                          autoComplete="tel"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="Status"
                        name="is_active"
                        rules={[
                          {
                            required: true,
                            message: "Please select a status!",
                          },
                        ]}
                        initialValue={1}
                      >
                        <Select
                          placeholder="Select a status"
                          className="w-full"
                          allowClear
                          options={[
                            { value: 1, label: <span>Active</span> },
                            { value: 0, label: <span>Inactive</span> },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col span={12}>
                      <span>Gender</span>
                      <Form.Item
                        name="gender"
                        rules={[
                          {
                            required: true,
                            message: "Please select your gender!",
                          },
                        ]}
                        initialValue={0}
                        //valuePropName="checked"
                      >
                        <Radio.Group
                          options={[
                            { value: 0, label: "Male" },
                            { value: 1, label: "Female" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item label="Avatar" name="avatar">
                        <Upload
                          listType="picture-card"
                          maxCount={1}
                          fileList={fileList}
                          onChange={(e) => {
                            setFileList(e.fileList);
                          }}
                          onPreview={handlePreviewImage}
                        >
                          +
                        </Upload>
                      </Form.Item>
                      {previewImage && (
                        <Image
                          wrapperStyle={{ display: "none" }}
                          preview={{
                            visible: previewOpen,
                            onVisibleChange: (visible) =>
                              setPreviewOpen(visible),
                            afterOpenChange: (visible) =>
                              !visible && setPreviewImage(""),
                          }}
                          src={previewImage}
                        />
                      )}
                    </Col>
                  </Row>

                  <Form.Item>
                    <div className="flex justify-end gap-x-2">
                      <Button type="primary" htmlType="submit">
                        {editingId ? "Update" : "Submit"}
                      </Button>
                      <Button onClick={onCloseModal}>Cancel</Button>
                    </div>
                  </Form.Item>
                </Form>
              ),
            },
            ...(editingId
              ? [
                  {
                    key: "2",
                    label: "Reset Password",
                    children: (
                      <Form
                        form={form}
                        layout="vertical"
                        onFinish={async (values) => {
                          // Implement your reset password logic here
                          // Example: await resetPassword(editingId, values.password)
                          // console.log(values.newPassword);
                          // return;
                          await resetPassword(editingId, values.newPassword);
                          messageApi.success("Password reset successfully");
                          onCloseModal();
                        }}
                      >
                        <Form.Item
                          label="New Password"
                          name="newPassword"
                          rules={[
                            {
                              required: true,
                              message: "Please enter new password",
                            },
                          ]}
                        >
                          <Input.Password
                            placeholder="Enter new password"
                            autoComplete="new-password"
                          />
                        </Form.Item>
                        <Form.Item
                          label="Confirm Password"
                          name="confirmPassword"
                          dependencies={["newPassword"]}
                          rules={[
                            {
                              required: true,
                              message: "Please confirm password",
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
                                  new Error("Passwords do not match")
                                );
                              },
                            }),
                          ]}
                        >
                          <Input.Password
                            placeholder="Confirm new password"
                            autoComplete="new-password"
                          />
                        </Form.Item>
                        <Form.Item>
                          <div className="flex justify-end gap-x-2">
                            <Button type="primary" htmlType="submit">
                              Reset Password
                            </Button>
                            <Button onClick={onCloseModal}>Cancel</Button>
                          </div>
                        </Form.Item>
                      </Form>
                    ),
                  },
                  {
                    key: "3",
                    label: "Add role",
                    children: (
                      <div style={{ padding: 10 }}>
                        <h3 className="pb-5">Assign School and Scope</h3>
                        <Form
                          layout="vertical"
                          form={form}
                          onFinish={async (values) => {
                            if (!editingId) {
                              messageApi.error("No user selected");
                              return;
                            }
                            await handlePermission({
                              user_id: editingId,
                              school_id: values.id,
                              role_context: values.scope,
                            });
                            messageApi.success("Sub role updated");
                            onCloseModal();
                          }}
                        >
                          <Form.Item label="School" name="id" rules={[{ required: true, message: "Please select a school!" }]}> 
                            <Select
                              placeholder="Select a school"
                              options={schoolOptions}
                              showSearch
                              filterOption={(input, option) => {
                                const opt = option as unknown as { label: string; value: number };
                                return (opt?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());
                              }}
                            />
                          </Form.Item>
                          <Form.Item label="Scope" name="scope" rules={[{ required: true, message: "Please select a scope!" }]}> 
                            <Radio.Group
                              options={[
                                { label: 'School', value: 'school' },
                                { label: 'District', value: 'district' },
                              ]}
                            />
                          </Form.Item>
                          <Form.Item>
                            <div className="flex justify-end gap-x-2">
                              <Button type="primary" htmlType="submit">Save</Button>
                              <Button onClick={onCloseModal}>Cancel</Button>
                            </div>
                          </Form.Item>
                        </Form>
                      </div>
                    ),
                  },
                ]
              : []),
          ]}
        />
      </Modal>

      {/* View Modal */}
      <Modal
        title="View User"
        open={viewingUser.visible}
        onCancel={() =>
          setViewingUser({
            user: null,
            loading: false,
            visible: false,
          })
        }
        footer={
          <Button
            onClick={() =>
              setViewingUser((prev) => ({
                ...prev,
                visible: false,
              }))
            }
          >
            Close
          </Button>
        }
      >
        {viewingUser.loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Skeleton />
          </div>
        ) : viewingUser.user ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Roles">
              {viewingUser.user.roles.map((r) => (
                <Tag
                  key={r.id}
                  color="blue"
                  className="permission-tag flex items-center gap-1"
                >
                  {r.label || r.name}
                </Tag>
              ))}
            </Descriptions.Item>
            <Descriptions.Item label="ID">
              {viewingUser.user.id}
            </Descriptions.Item>
            <Descriptions.Item label="Fullname">
              {viewingUser.user?.fullname}
            </Descriptions.Item>
            <Descriptions.Item label="Username">
              {viewingUser.user.username}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {viewingUser.user.email}
            </Descriptions.Item>
            <Descriptions.Item label="Phone">
              {viewingUser.user.phone}
            </Descriptions.Item>
            <Descriptions.Item label="Gender">
              {!viewingUser.user.gender ? "Male" : "Female"}
            </Descriptions.Item>
            <Descriptions.Item label="Is Active">
              {viewingUser.user.is_active ? (
                <Tag color="success">Active</Tag>
              ) : (
                <Tag color="error">Inactive</Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Updated At">
              {viewingUser.user.updated_at}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Alert type="error" message="No data found." />
        )}
      </Modal>
    </>
  );
};

export default UsersPage;
