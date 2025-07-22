// import { useEffect, useState } from "react";
// import {
//   Alert,
//   Button,
//   Descriptions,
//   Form,
//   Input,
//   message,
//   Modal,
//   Select,
//   Skeleton,
//   Table,
// } from "antd";
// import type { ColumnsType } from "antd/es/table";
// import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
// import { mapApiErrorsToForm } from "../../api/mapApiErrors";
// import {
//   destroyPermission,
//   getPermissions,
//   showPermission,
//   storePermission,
//   updatePermission,
// } from "../../api/permissionServices";

// type Permissions = {
//   id: number;
//   module: string;
//   name: string;
//   label: string;
//   description: string;
//   is_active: boolean;
//   guard_name: string;
// };

// interface PermissionFormValues {
//   module: string;
//   name: string;
//   label: string;
//   description: string;
//   is_active: boolean;
//   guard_name: string;
// }

// const PermissionsPage = () => {
//   const [permissions, setPermissions] = useState<{
//     total: number;
//     list: Permissions[];
//     loading: boolean;
//     visible: boolean;
//   }>({
//     total: 0,
//     list: [],
//     loading: true,
//     visible: false,
//   });
//   const [viewingPermission, setViewingPermission] = useState<{
//     permission: Permissions | null;
//     loading: boolean;
//     visible: boolean;
//   }>({
//     permission: null,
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

//   const fetchPermissions = async () => {
//     try {
//       const response = await getPermissions();

//       setPermissions((prev) => ({
//         ...prev,
//         total: response.total,
//         list: response.data.list,
//         loading: false,
//       }));
//     } catch (err: any) {
//       if (err.message) {
//         setGlobalError(err.message);
//       }
//       setPermissions((prev) => ({ ...prev, loading: true }));
//     }
//   };

//   useEffect(() => {
//     fetchPermissions();
//   }, []);

//   // Create or Edit Modal
//   const [messageApi, messageContextHolder] = message.useMessage();
//   const [modalApi, modalContextHolder] = Modal.useModal();
//   const onFinish = async (values: PermissionFormValues) => {
//     try {
//       const response = editingId
//         ? await updatePermission(editingId, values)
//         : await storePermission(values);

//       messageApi.success(response.message);
//       onCloseModal();
//       fetchPermissions();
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
//     setPermissions((prev) => ({
//       ...prev,
//       visible: false,
//     }));
//   };

//   // View Modal
//   const onViewPermission = async (permission: Permissions) => {
//     setViewingPermission({
//       permission: null,
//       loading: true,
//       visible: true,
//     });
//     try {
//       const response = await showPermission(permission.id);
//       setViewingPermission({
//         permission: response.data.permission,
//         loading: false,
//         visible: true,
//       });
//     } catch (err: any) {
//       messageApi.error(err.message || "Failed to load details");
//       setViewingPermission({
//         permission: null,
//         loading: false,
//         visible: true,
//       });
//     }
//   };

//   const columns: ColumnsType<Permissions> = [
//     {
//       title: "№",
//       dataIndex: "no",
//       key: "no",
//       render: (_: Permissions, __: Permissions, index: number) =>
//         (pagination.current - 1) * pagination.pageSize + index + 1,
//     },
//     {
//       key: "module",
//       title: "Module",
//       dataIndex: "module",
//       className: "capitalize",
//     },
//     { key: "label", title: "Permission Label", dataIndex: "label" },
//     {
//       key: "description",
//       title: "Description",
//       dataIndex: "description",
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
//               setPermissions((prev) => ({
//                 ...prev,
//                 visible: true,
//               }));
//               form.setFieldsValue({
//                 module: value.module,
//                 label: value.label,
//                 description: value.description,
//               });
//             }}
//           >
//             <EditOutlined />
//           </Button>
//           <Button
//             type="default"
//             onClick={() => {
//               onViewPermission(value);
//             }}
//           >
//             <EyeOutlined />
//           </Button>
//           <Button
//             type="primary"
//             danger
//             onClick={() => {
//               modalApi.confirm({
//                 title: "Are you sure you want to delete this permission?",
//                 content: `${value.name}`,
//                 okText: "Yes, Delete",
//                 okType: "danger",
//                 cancelText: "Cancel",
//                 onOk: async () => {
//                   try {
//                     const response = await destroyPermission(value.id);
//                     fetchPermissions();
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
//             <h1 className="font-bold">Permissions: {permissions.total}</h1>
//           )}
//         </div>
//         <Button
//           type="primary"
//           onClick={() => {
//             setEditingId(null);
//             setPermissions((prev) => ({
//               ...prev,
//               visible: true,
//             }));
//           }}
//         >
//           New
//         </Button>
//       </div>

//       {/* Table */}
//       <Table<Permissions>
//         loading={permissions.loading}
//         dataSource={permissions.list}
//         columns={columns}
//         rowKey={(record) => record.id}
//         scroll={{ x: "max-content" }}
//         pagination={{
//           current: pagination.current,
//           pageSize: pagination.pageSize,
//           total: permissions.total,
//           onChange: (page, pageSize) => {
//             setPagination({ current: page, pageSize });
//           },
//         }}
//       />

//       {/* Modal */}
//       <Modal
//         title={editingId ? "Update Permission" : "Create Permission"}
//         open={permissions.visible}
//         onCancel={onCloseModal}
//         maskClosable={false}
//         footer={null}
//       >
//         <Form
//           layout="vertical"
//           onFinish={onFinish}
//           form={form}
//           onValuesChange={(changed) => {
//             // Clear error for changed field(s)
//             Object.keys(changed).forEach((field) => {
//               const fieldError = form.getFieldError(field);
//               if (fieldError && fieldError.length > 0) {
//                 form.setFields([{ name: field, errors: [] }]);
//               }
//             });
//           }}
//         >
//           <Form.Item
//             label="Module"
//             name="module"
//             rules={[
//               {
//                 required: true,
//                 message: "Please select a module!",
//               },
//             ]}
//           >
//             <Select
//               placeholder="Select a Module"
//               className="w-full"
//               allowClear
//               options={[
//                 { value: "users", label: "Users" },
//                 { value: "roles", label: "Roles" },
//                 { value: "regions", label: "Regions" },
//               ]}
//             />
//           </Form.Item>
//           <Form.Item
//             label="Permission Label (ex. Create Users)"
//             name="label"
//             rules={[
//               {
//                 required: true,
//                 message: "Please Enter Permission Label!",
//               },
//             ]}
//           >
//             <Input placeholder="Enter Permission Label" />
//           </Form.Item>
//           <Form.Item label="Description" name="description">
//             <Input.TextArea placeholder="Description" />
//           </Form.Item>

//           <Form.Item>
//             <div className="flex justify-end gap-x-2">
//               <Button type="primary" htmlType="submit">
//                 {editingId ? "Update" : "Submit"}
//               </Button>
//               <Button onClick={onCloseModal}>Cancel</Button>
//             </div>
//           </Form.Item>
//         </Form>
//       </Modal>

//       {/* View Modal */}
//       <Modal
//         title="View Permission"
//         open={viewingPermission.visible}
//         onCancel={() =>
//           setViewingPermission({
//             permission: null,
//             loading: false,
//             visible: false,
//           })
//         }
//         footer={
//           <Button
//             onClick={() =>
//               setViewingPermission((prev) => ({
//                 ...prev,
//                 visible: false,
//               }))
//             }
//           >
//             Close
//           </Button>
//         }
//       >
//         {viewingPermission.loading ? (
//           <div style={{ textAlign: "center", padding: "24px" }}>
//             <Skeleton />
//           </div>
//         ) : viewingPermission.permission ? (
//           <Descriptions column={1} bordered>
//             <Descriptions.Item label="ID">
//               {viewingPermission.permission?.id}
//             </Descriptions.Item>
//             <Descriptions.Item label="Name">
//               {viewingPermission.permission?.name}
//             </Descriptions.Item>
//             <Descriptions.Item label="Description">
//               {viewingPermission.permission?.description}
//             </Descriptions.Item>
//           </Descriptions>
//         ) : (
//           <Alert type="error" message="No data found." />
//         )}
//       </Modal>
//     </div>
//   );
// };

// export default PermissionsPage;

import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Descriptions,
  Form,
  Input,
  message,
  Modal,
  Select,
  Skeleton,
  Table,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
import { mapApiErrorsToForm } from "../../api/mapApiErrors";
import {
  destroyPermission,
  getPermissions,
  showPermission,
  storePermission,
  updatePermission,
} from "../../api/permissionServices";
import { useAuth } from "../../contexts/AuthContext";
import { hasPermission } from "../../utils/authorization";
import { motion } from "framer-motion";

interface Permission {
  id: number;
  module: string;
  name: string;
  label: string;
  description: string;
  is_active: boolean;
  guard_name: string;
}

interface PermissionFormValue {
  module: string;
  name: string;
  label: string;
  description: string;
  is_active: boolean;
  guard_name: string;
}

const PermissionsPage = () => {
  const [permission, setPermission] = useState<{
    total: number;
    list: Permission[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    list: [],
    loading: true,
    visible: false,
  });
  const [viewingPermission, setViewingPermission] = useState<{
    permission: Permission | null;
    loading: boolean;
    visible: boolean;
  }>({
    permission: null,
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
  const { auth } = useAuth();
  const authPermissions = auth?.permissions || [];

  const fetchPermissions = async () => {
    try {
      const response = await getPermissions();

      setPermission((prev) => ({
        ...prev,
        total: response.total,
        list: response.data.list,
        loading: false,
      }));
    } catch (err: any) {
      if (err.message) {
        setGlobalError(err.message);
      }
      setPermission((prev) => ({ ...prev, loading: true }));
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  // Create or Edit Modal
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const onFinish = async (values: PermissionFormValue) => {
    try {
      const response = editingId
        ? await updatePermission(editingId, values)
        : await storePermission(values);

      messageApi.success(response.message);
      onCloseModal();
      fetchPermissions();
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
    setPermission((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  // View Modal
  const onViewPermission = async (permission: Permission) => {
    setViewingPermission({
      permission: null,
      loading: true,
      visible: true,
    });
    try {
      const response = await showPermission(permission.id);
      setViewingPermission({
        permission: response.data.permission,
        loading: false,
        visible: true,
      });
    } catch (err: any) {
      messageApi.error(err.message || "Failed to load details");
      setViewingPermission({
        permission: null,
        loading: false,
        visible: true,
      });
    }
  };

  const columns: ColumnsType<Permission> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: Permission, __: Permission, index: number) =>
        (pagination.current - 1) * pagination.pageSize + index + 1,
    },
    {
      key: "module",
      title: "Module",
      dataIndex: "module",
      className: "capitalize",
    },
    { key: "label", title: "Permission Label", dataIndex: "label" },
    {
      key: "description",
      title: "Description",
      dataIndex: "description",
    },
    {
      key: "action",
      title: "Action",
      dataIndex: "action",
      render: (_, value) => (
        <div className="flex gap-x-2">
          {hasPermission(authPermissions, "edit-permission") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(value.id);
                setPermission((prev) => ({
                  ...prev,
                  visible: true,
                }));
                form.setFieldsValue({
                  module: value.module,
                  label: value.label,
                  description: value.description,
                });
              }}
            >
              <EditOutlined />
            </Button>
          )}
          {hasPermission(authPermissions, "view-permission") && (
            <Button
              type="default"
              onClick={() => {
                onViewPermission(value);
              }}
            >
              <EyeOutlined />
            </Button>
          )}
          {hasPermission(authPermissions, "delete-permission") && (
            <Button
              type="primary"
              danger
              onClick={() => {
                modalApi.confirm({
                  title: "Are you sure you want to delete this permission?",
                  content: `${value.name}`,
                  okText: "Yes, Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  onOk: async () => {
                    try {
                      const response = await destroyPermission(value.id);
                      fetchPermissions();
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
    <motion.div
      initial={{ opacity: 0, x: 0 }}
      animate={{ opacity: 1, x: 20 }}
      transition={{ delay: 0.3 }}
      className="pr-8"
    >
      {messageContextHolder}
      {modalContextHolder}
      <div className="flex justify-between items-center mb-4">
        <div>
          {globalError ? (
            <Alert type="error" message={globalError} showIcon />
          ) : (
            <h1 className="font-bold">Permissions: {permission.total}</h1>
          )}
        </div>
        {/* {hasPermission(authPermissions, "create-permission") && ( */}
        <Button
          type="primary"
          onClick={() => {
            setEditingId(null);
            setPermission((prev) => ({
              ...prev,
              visible: true,
            }));
          }}
        >
          New
        </Button>
      </div>

      {/* Table */}
      <Table<Permission>
        loading={permission.loading}
        dataSource={permission.list}
        columns={columns}
        rowKey={(record) => record.id}
        scroll={{ x: "max-content" }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: permission.total,
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
          },
        }}
      />

      {/* Modal */}
      <Modal
        title={editingId ? "Update Permission" : "Create Permission"}
        open={permission.visible}
        onCancel={onCloseModal}
        maskClosable={false}
        footer={null}
      >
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
            label="Module"
            name="module"
            rules={[
              {
                required: true,
                message: "Please select a module!",
              },
            ]}
          >
            <Select
              placeholder="Select a Module"
              className="w-full"
              allowClear
              options={[
                { value: "users", label: "Users" },
                { value: "roles", label: "Roles" },
                { value: "permissions", label: "Permissions" },
                { value: "schools", label: "Schools" },
                { value: "regions", label: "Regions" },
                { value: "provinces", label: "Provinces" },
                { value: "districts", label: "Districts" },
                { value: "communes", label: "Communes" },
                { value: "clusters", label: "Clusters" },
                { value: "project-types", label: "Project Types" },
              ]}
            />
          </Form.Item>
          <Form.Item
            label="Permission Label (ex. Create Users)"
            name="label"
            rules={[
              {
                required: true,
                message: "Please Enter Permission Label!",
              },
            ]}
          >
            <Input placeholder="Enter Permission Label" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea placeholder="Description" />
          </Form.Item>

          <Form.Item>
            <div className="flex justify-end gap-x-2">
              <Button type="primary" htmlType="submit">
                {editingId ? "Update" : "Submit"}
              </Button>
              <Button onClick={onCloseModal}>Cancel</Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title="View Permission"
        open={viewingPermission.visible}
        onCancel={() =>
          setViewingPermission({
            permission: null,
            loading: false,
            visible: false,
          })
        }
        footer={
          <Button
            onClick={() =>
              setViewingPermission((prev) => ({
                ...prev,
                visible: false,
              }))
            }
          >
            Close
          </Button>
        }
      >
        {viewingPermission.loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Skeleton />
          </div>
        ) : viewingPermission.permission ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="ID">
              {viewingPermission.permission?.id}
            </Descriptions.Item>
            <Descriptions.Item label="Name">
              {viewingPermission.permission?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {viewingPermission.permission?.description}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Alert type="error" message="No data found." />
        )}
      </Modal>
    </motion.div>
  );
};

export default PermissionsPage;
