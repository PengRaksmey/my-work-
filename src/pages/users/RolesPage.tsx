// // import { useEffect, useState } from "react";
// // import {
// //   Alert,
// //   Button,
// //   Checkbox,
// //   Descriptions,
// //   Form,
// //   Input,
// //   message,
// //   Modal,
// //   Skeleton,
// //   Table,
// //   Tag,
// //   Tooltip,
// // } from "antd";
// // import type { ColumnsType } from "antd/es/table";
// // import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
// // import { mapApiErrorsToForm } from "../../api/mapApiErrors";
// // import {
// //   destroyRole,
// //   getRoles,
// //   showRole,
// //   storeRole,
// //   updateRole,
// // } from "../../api/roleServices";

// // type Roles = {
// //   id: number;
// //   name: string;
// //   label: string;
// //   description: string;
// //   is_active: boolean;
// //   guard_name: string;
// //   permissions: Permissions[];
// // };

// // type Permissions = {
// //   id: number;
// //   module: string;
// //   name: string;
// //   label: string;
// //   description: string;
// //   is_active: boolean;
// //   guard_name: string;
// // };

// // interface RoleFormValues {
// //   name: string;
// //   label: string;
// //   description: string;
// //   is_active: boolean;
// //   guard_name: string;
// //   permissions: string[];
// // }

// // const RolesPage = () => {
// //   const [roles, setRoles] = useState<{
// //     total: number;
// //     roles: Roles[];
// //     permissions: Record<string, Permissions[]>;
// //     loading: boolean;
// //     visible: boolean;
// //   }>({
// //     total: 0,
// //     roles: [],
// //     permissions: {},
// //     loading: true,
// //     visible: false,
// //   });
// //   const [viewingRole, setViewingRole] = useState<{
// //     role: Roles | null;
// //     loading: boolean;
// //     visible: boolean;
// //   }>({
// //     role: null,
// //     loading: false,
// //     visible: false,
// //   });
// //   const [globalError, setGlobalError] = useState<string | null>(null);
// //   const [pagination, setPagination] = useState({
// //     current: 1,
// //     pageSize: 10,
// //   });
// //   const [editingId, setEditingId] = useState<number | null>(null);
// //   const [form] = Form.useForm();

// //   const fetchRoles = async () => {
// //     try {
// //       const response = await getRoles();

// //       setRoles((prev) => ({
// //         ...prev,
// //         total: response.total,
// //         roles: response.data.roles,
// //         permissions: response.data.permissions,
// //         loading: false,
// //       }));
// //     } catch (err: any) {
// //       if (err.message) {
// //         setGlobalError(err.message);
// //       }
// //       setRoles((prev) => ({ ...prev, loading: true }));
// //     }
// //   };

// //   useEffect(() => {
// //     fetchRoles();
// //   }, []);

// //   // Create or Edit Modal
// //   const [messageApi, messageContextHolder] = message.useMessage();
// //   const [modalApi, modalContextHolder] = Modal.useModal();
// //   const onFinish = async (values: RoleFormValues) => {
// //     // console.log(values);
// //     // return;
// //     try {
// //       const response = editingId
// //         ? await updateRole(editingId, values)
// //         : await storeRole(values);
// //       messageApi.success(response.message);
// //       onCloseModal();
// //       fetchRoles();
// //     } catch (err: any) {
// //       if (err.message) {
// //         messageApi.error(err.message);
// //       }
// //       if (err.fieldErrors) {
// //         form.setFields(mapApiErrorsToForm(err.fieldErrors));
// //       }
// //     }
// //   };

// //   const onCloseModal = () => {
// //     form.resetFields();
// //     setEditingId(null);
// //     setRoles((prev) => ({
// //       ...prev,
// //       visible: false,
// //     }));
// //   };

// //   // View Modal
// //   const onViewRole = async (role: Roles) => {
// //     setViewingRole({
// //       role: null,
// //       loading: true,
// //       visible: true,
// //     });
// //     try {
// //       const response = await showRole(role.id);
// //       setViewingRole({
// //         role: response.data.role,
// //         loading: false,
// //         visible: true,
// //       });
// //     } catch (err: any) {
// //       messageApi.error(err.message || "Failed to load details");
// //       setViewingRole({
// //         role: null,
// //         loading: false,
// //         visible: true,
// //       });
// //     }
// //   };

// //   const columns: ColumnsType<Roles> = [
// //     {
// //       title: "№",
// //       dataIndex: "no",
// //       key: "no",
// //       render: (_: Roles, __: Roles, index: number) =>
// //         (pagination.current - 1) * pagination.pageSize + index + 1,
// //     },

// //     { key: "label", title: "Role Label", dataIndex: "label" },
// //     {
// //       key: "description",
// //       title: "Description",
// //       dataIndex: "description",
// //     },
// //     {
// //       key: "permissions",
// //       title: "Permissions",
// //       dataIndex: "permissions",
// //       render: (permissions: Permissions[]) => {
// //         const permissionsByModule = (permissions || []).reduce(
// //           (acc: Record<string, string[]>, permission) => {
// //             if (!acc[permission.module]) {
// //               acc[permission.module] = [];
// //             }
// //             acc[permission.module].push(permission.label || permission.name);
// //             return acc;
// //           },
// //           {}
// //         );

// //         return (
// //           <div className="flex flex-wrap gap-2 capitalize">
// //             {Object.entries(permissionsByModule).map(([module, labels]) => (
// //               <Tooltip
// //                 key={module}
// //                 title={labels.join(", ")}
// //                 placement="top"
// //                 trigger={"click"}
// //                 color="gold"
// //               >
// //                 <Tag color="blue">
// //                   {module}: {labels.length}
// //                 </Tag>
// //               </Tooltip>
// //             ))}
// //           </div>
// //         );
// //       },
// //     },
// //     {
// //       key: "action",
// //       title: "Action",
// //       dataIndex: "action",
// //       render: (_, value) => (
// //         <div className="flex gap-x-2">
// //           <Button
// //             type="primary"
// //             onClick={() => {
// //               setEditingId(value.id);
// //               setRoles((prev) => ({
// //                 ...prev,
// //                 visible: true,
// //               }));
// //               form.setFieldsValue({
// //                 label: value.label,
// //                 description: value.description,
// //                 permissions: value.permissions
// //                   ? value.permissions.map((p) => p.name)
// //                   : [],
// //               });
// //             }}
// //           >
// //             <EditOutlined />
// //           </Button>
// //           <Button
// //             type="default"
// //             onClick={() => {
// //               onViewRole(value);
// //             }}
// //           >
// //             <EyeOutlined />
// //           </Button>
// //           <Button
// //             type="primary"
// //             danger
// //             onClick={() => {
// //               modalApi.confirm({
// //                 title: "Are you sure you want to delete this role?",
// //                 content: `${value.name}`,
// //                 okText: "Yes, Delete",
// //                 okType: "danger",
// //                 cancelText: "Cancel",
// //                 onOk: async () => {
// //                   try {
// //                     const response = await destroyRole(value.id);
// //                     fetchRoles();
// //                     messageApi.success({
// //                       content: response.message || "Deleted successfully",
// //                     });
// //                   } catch (err: any) {
// //                     messageApi.error({
// //                       content: err.message || "Failed to delete",
// //                     });
// //                   }
// //                 },
// //               });
// //             }}
// //           >
// //             <DeleteOutlined />
// //           </Button>
// //         </div>
// //       ),
// //     },
// //   ];

// //   return (
// //     <div>
// //       {messageContextHolder}
// //       {modalContextHolder}
// //       <div className="flex justify-between items-center mb-4">
// //         <div>
// //           {globalError ? (
// //             <Alert type="error" message={globalError} showIcon />
// //           ) : (
// //             <h1 className="font-bold">Roles: {roles.total}</h1>
// //           )}
// //         </div>
// //         <Button
// //           type="primary"
// //           onClick={() => {
// //             setEditingId(null);
// //             setRoles((prev) => ({
// //               ...prev,
// //               visible: true,
// //             }));
// //           }}
// //         >
// //           New
// //         </Button>
// //       </div>

// //       {/* Table */}
// //       <Table<Roles>
// //         loading={roles.loading}
// //         dataSource={roles.roles}
// //         columns={columns}
// //         rowKey={(record) => record.id}
// //         scroll={{ x: "max-content" }}
// //         pagination={{
// //           current: pagination.current,
// //           pageSize: pagination.pageSize,
// //           total: roles.total,
// //           onChange: (page, pageSize) => {
// //             setPagination({ current: page, pageSize });
// //           },
// //         }}
// //       />

// //       {/* Modal */}
// //       <Modal
// //         title={editingId ? "Update Role" : "Create Role"}
// //         open={roles.visible}
// //         onCancel={onCloseModal}
// //         maskClosable={false}
// //         footer={null}
// //       >
// //         <Form
// //           layout="vertical"
// //           onFinish={onFinish}
// //           form={form}
// //           onValuesChange={(changed) => {
// //             // Clear error for changed field(s)
// //             Object.keys(changed).forEach((field) => {
// //               const fieldError = form.getFieldError(field);
// //               if (fieldError && fieldError.length > 0) {
// //                 form.setFields([{ name: field, errors: [] }]);
// //               }
// //             });
// //           }}
// //         >
// //           <Form.Item
// //             label="Role Label (ex. Super Admin)"
// //             name="label"
// //             rules={[{ required: true, message: "Please input role label!" }]}
// //           >
// //             <Input placeholder="Enter Role Label" />
// //           </Form.Item>
// //           <Form.Item label="Description" name="description">
// //             <Input.TextArea placeholder="Description" />
// //           </Form.Item>

// //           <Form.Item label="Permissions" name="permissions">
// //             <Checkbox.Group className="flex flex-col gap-3">
// //               {Object.entries(roles.permissions).map(
// //                 ([module, permissions]) => (
// //                   <div key={module}>
// //                     <div className="font-semibold mb-1 capitalize">
// //                       {module}
// //                     </div>
// //                     <div className="flex flex-wrap gap-4">
// //                       {permissions.map((permission) => (
// //                         <Checkbox
// //                           key={permission.name}
// //                           value={permission.name}
// //                           name="permissions"
// //                           id={`permissions-${permission.name}`}
// //                           className="flex items-center space-x-1"
// //                         >
// //                           {permission.label}
// //                         </Checkbox>
// //                       ))}
// //                     </div>
// //                   </div>
// //                 )
// //               )}
// //             </Checkbox.Group>
// //           </Form.Item>

// //           <Form.Item>
// //             <div className="flex justify-end gap-x-2">
// //               <Button type="primary" htmlType="submit">
// //                 {editingId ? "Update" : "Submit"}
// //               </Button>
// //               <Button onClick={onCloseModal}>Cancel</Button>
// //             </div>
// //           </Form.Item>
// //         </Form>
// //       </Modal>

// //       {/* View Modal */}
// //       <Modal
// //         title="View Role"
// //         open={viewingRole.visible}
// //         onCancel={() =>
// //           setViewingRole({
// //             role: null,
// //             loading: false,
// //             visible: false,
// //           })
// //         }
// //         footer={
// //           <Button
// //             onClick={() =>
// //               setViewingRole((prev) => ({
// //                 ...prev,
// //                 visible: false,
// //               }))
// //             }
// //           >
// //             Close
// //           </Button>
// //         }
// //       >
// //         {viewingRole.loading ? (
// //           <div style={{ textAlign: "center", padding: "24px" }}>
// //             <Skeleton />
// //           </div>
// //         ) : viewingRole.role ? (
// //           <Descriptions column={1} bordered>
// //             <Descriptions.Item label="ID">
// //               {viewingRole.role?.id}
// //             </Descriptions.Item>
// //             <Descriptions.Item label="Name">
// //               {viewingRole.role?.name}
// //             </Descriptions.Item>
// //             <Descriptions.Item label="Description">
// //               {viewingRole.role?.description}
// //             </Descriptions.Item>
// //           </Descriptions>
// //         ) : (
// //           <Alert type="error" message="No data found." />
// //         )}
// //       </Modal>
// //     </div>
// //   );
// // };

// // export default RolesPage;

// import { useEffect, useState } from "react";
// import {
//   Alert,
//   Button,
//   Checkbox,
//   Descriptions,
//   Form,
//   Input,
//   message,
//   Modal,
//   Skeleton,
//   Table,
//   Tag,
//   Tooltip,
// } from "antd";
// import type { ColumnsType } from "antd/es/table";
// import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
// import { mapApiErrorsToForm } from "../../api/mapApiErrors";
// import {
//   destroyRole,
//   getRoles,
//   showRole,
//   storeRole,
//   updateRole,
// } from "../../api/roleServices";

// type Roles = {
//   id: number;
//   name: string;
//   label: string;
//   description: string;
//   is_active: boolean;
//   guard_name: string;
//   permissions: Permissions[];
// };

// type Permissions = {
//   id: number;
//   module: string;
//   name: string;
//   label: string;
//   description: string;
//   is_active: boolean;
//   guard_name: string;
// };

// interface RoleFormValues {
//   name: string;
//   label: string;
//   description: string;
//   is_active: boolean;
//   guard_name: string;
//   permissions: string[];
// }

// const RolesPage = () => {
//   const [roles, setRoles] = useState<{
//     total: number;
//     roles: Roles[];
//     permissions: Record<string, Permissions[]>;
//     loading: boolean;
//     visible: boolean;
//   }>({
//     total: 0,
//     roles: [],
//     permissions: {},
//     loading: true,
//     visible: false,
//   });
//   const [viewingRole, setViewingRole] = useState<{
//     role: Roles | null;
//     permissions: Record<string, Permissions[]>;
//     loading: boolean;
//     visible: boolean;
//   }>({
//     role: null,
//     permissions: {},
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
//   const [checkedPermissions, setCheckedPermissions] = useState<string[]>([]);

//   const fetchRoles = async () => {
//     try {
//       const response = await getRoles();

//       setRoles((prev) => ({
//         ...prev,
//         total: response.total,
//         roles: response.data.roles,
//         permissions: response.data.permissions,
//         loading: false,
//       }));
//     } catch (err: any) {
//       if (err.message) {
//         setGlobalError(err.message);
//       }
//       setRoles((prev) => ({ ...prev, loading: true }));
//     }
//   };

//   useEffect(() => {
//     fetchRoles();
//   }, []);

//   // Create or Edit Modal
//   const [messageApi, messageContextHolder] = message.useMessage();
//   const [modalApi, modalContextHolder] = Modal.useModal();
//   const onFinish = async (values: RoleFormValues) => {
//     // console.log(values);
//     // return;
//     try {
//       const submitData = {
//         ...values,
//         permissions: checkedPermissions,
//       };
//       const response = editingId
//         ? await updateRole(editingId, submitData)
//         : await storeRole(submitData);
//       messageApi.success(response.message);
//       onCloseModal();
//       fetchRoles();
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
//     setCheckedPermissions([]);
//     setRoles((prev) => ({
//       ...prev,
//       visible: false,
//     }));
//   };

//   // View Modal
//   const onViewRole = async (role: Roles) => {
//     setViewingRole({
//       role: null,
//       permissions: {},
//       loading: true,
//       visible: true,
//     });
//     try {
//       const response = await showRole(role.id);
//       setViewingRole({
//         role: response.data.role,
//         permissions: response.data.permissions,
//         loading: false,
//         visible: true,
//       });
//     } catch (err: any) {
//       messageApi.error(err.message || "Failed to load details");
//       setViewingRole({
//         role: null,
//         permissions: {},
//         loading: false,
//         visible: true,
//       });
//     }
//   };

//   const columns: ColumnsType<Roles> = [
//     {
//       title: "№",
//       dataIndex: "no",
//       key: "no",
//       render: (_: Roles, __: Roles, index: number) =>
//         (pagination.current - 1) * pagination.pageSize + index + 1,
//     },

//     { key: "label", title: "Role Label", dataIndex: "label" },
//     {
//       key: "description",
//       title: "Description",
//       dataIndex: "description",
//     },
//     {
//       key: "permissions",
//       title: "Permissions",
//       dataIndex: "permissions",
//       render: (permissions: Permissions[]) => {
//         const permissionsByModule = (permissions || []).reduce(
//           (acc: Record<string, string[]>, permission) => {
//             if (!acc[permission.module]) {
//               acc[permission.module] = [];
//             }
//             acc[permission.module].push(permission.label || permission.name);
//             return acc;
//           },
//           {}
//         );

//         return (
//           <div className="flex flex-wrap gap-2 capitalize">
//             {Object.entries(permissionsByModule).map(([module, labels]) => (
//               <Tooltip
//                 key={module}
//                 title={labels.join(", ")}
//                 placement="top"
//                 trigger={"click"}
//                 color="gold"
//               >
//                 <Tag color="blue">
//                   {module}: {labels.length}
//                 </Tag>
//               </Tooltip>
//             ))}
//           </div>
//         );
//       },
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
//               setRoles((prev) => ({
//                 ...prev,
//                 visible: true,
//               }));
//               setCheckedPermissions(
//                 value.permissions ? value.permissions.map((p) => p.name) : []
//               );
//               form.setFieldsValue({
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
//               onViewRole(value);
//             }}
//           >
//             <EyeOutlined />
//           </Button>
//           <Button
//             type="primary"
//             danger
//             onClick={() => {
//               modalApi.confirm({
//                 title: "Are you sure you want to delete this role?",
//                 content: `${value.name}`,
//                 okText: "Yes, Delete",
//                 okType: "danger",
//                 cancelText: "Cancel",
//                 onOk: async () => {
//                   try {
//                     const response = await destroyRole(value.id);
//                     fetchRoles();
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
//             <h1 className="font-bold">Roles: {roles.total}</h1>
//           )}
//         </div>
//         <Button
//           type="primary"
//           onClick={() => {
//             setEditingId(null);
//             setRoles((prev) => ({
//               ...prev,
//               visible: true,
//             }));
//           }}
//         >
//           New
//         </Button>
//       </div>

//       {/* Table */}
//       <Table<Roles>
//         loading={roles.loading}
//         dataSource={roles.roles}
//         columns={columns}
//         rowKey={(record) => record.id}
//         scroll={{ x: "max-content" }}
//         pagination={{
//           current: pagination.current,
//           pageSize: pagination.pageSize,
//           total: roles.total,
//           onChange: (page, pageSize) => {
//             setPagination({ current: page, pageSize });
//           },
//         }}
//       />

//       {/* Modal */}
//       <Modal
//         title={editingId ? "Update Role" : "Create Role"}
//         open={roles.visible}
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
//             label="Role Label (ex. Super Admin)"
//             name="label"
//             rules={[{ required: true, message: "Please input role label!" }]}
//           >
//             <Input placeholder="Enter Role Label" />
//           </Form.Item>
//           <Form.Item label="Description" name="description">
//             <Input.TextArea placeholder="Description" />
//           </Form.Item>

//           {/* Permissions as grouped standalone checkboxes */}
//           <div className="flex flex-col gap-3">
//             <span>Permissions</span>
//             {Object.entries(roles.permissions).map(([module, permissions]) => (
//               <div key={module} className="mb-4">
//                 <div className="font-semibold mb-2 capitalize">{module}</div>
//                 <div className="flex flex-wrap gap-4">
//                   {permissions.map((permission) => (
//                     <Checkbox
//                       key={permission.name}
//                       value={permission.name}
//                       id={`permission-${permission.name}`}
//                       checked={checkedPermissions.includes(permission.name)}
//                       onChange={(e) =>
//                         setCheckedPermissions((prev) =>
//                           e.target.checked
//                             ? [...prev, permission.name]
//                             : prev.filter((name) => name !== permission.name)
//                         )
//                       }
//                       className="flex items-center gap-2"
//                     >
//                       {permission.label}
//                     </Checkbox>
//                   ))}
//                 </div>
//               </div>
//             ))}
//           </div>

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
//         title="View Role"
//         open={viewingRole.visible}
//         onCancel={() =>
//           setViewingRole({
//             role: null,
//             permissions: {},
//             loading: false,
//             visible: false,
//           })
//         }
//         footer={
//           <Button
//             onClick={() =>
//               setViewingRole((prev) => ({
//                 ...prev,
//                 visible: false,
//               }))
//             }
//           >
//             Close
//           </Button>
//         }
//       >
//         {viewingRole.loading ? (
//           <div style={{ textAlign: "center", padding: "24px" }}>
//             <Skeleton />
//           </div>
//         ) : viewingRole.role ? (
//           <Descriptions column={1} bordered>
//             <Descriptions.Item label="ID">
//               {viewingRole.role?.id}
//             </Descriptions.Item>
//             <Descriptions.Item label="Name">
//               {viewingRole.role?.name}
//             </Descriptions.Item>
//             <Descriptions.Item label="Description">
//               {viewingRole.role?.description}
//             </Descriptions.Item>
//             <Descriptions.Item label="Permissions">
//               <div className="flex flex-col gap-2">
//                 {viewingRole.role?.permissions &&
//                 viewingRole.role.permissions.length > 0 ? (
//                   Object.entries(
//                     viewingRole.role.permissions.reduce<
//                       Record<string, Permissions[]>
//                     >((acc, permission) => {
//                       if (!acc[permission.module]) acc[permission.module] = [];
//                       acc[permission.module].push(permission);
//                       return acc;
//                     }, {})
//                   ).map(([module, permissions]) => (
//                     // <div key={module} className="mb-1">
//                     //   <span className="capitalize">{module}:</span>
//                     //   {permissions.map((permission) => (
//                     //     <Tag key={permission.id} color="blue">
//                     //       {permission.label || permission.name}
//                     //     </Tag>
//                     //   ))}
//                     // </div>
//                     <div key={module} className="permission-module mb-2">
//                       <div className="module-header mb-1">
//                         <span className="font-medium capitalize">
//                           {module.replace(/_/g, " ")}:
//                         </span>
//                       </div>
//                       <div className="permission-tags flex flex-wrap gap-2">
//                         {permissions.map((permission) => (
//                           <Tag
//                             key={permission.id}
//                             color="blue"
//                             className="permission-tag flex items-center gap-1"
//                           >
//                             {permission.label || permission.name}
//                           </Tag>
//                         ))}
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <span>No permissions</span>
//                 )}
//               </div>
//             </Descriptions.Item>
//           </Descriptions>
//         ) : (
//           <Alert type="error" message="No data found." />
//         )}
//       </Modal>
//     </div>
//   );
// };

// export default RolesPage;

// import { useEffect, useState } from "react";
// import {
//   Alert,
//   Button,
//   Checkbox,
//   Descriptions,
//   Form,
//   Input,
//   message,
//   Modal,
//   Skeleton,
//   Table,
//   Tag,
//   Tooltip,
// } from "antd";
// import type { ColumnsType } from "antd/es/table";
// import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
// import { mapApiErrorsToForm } from "../../api/mapApiErrors";
// import {
//   destroyRole,
//   getRoles,
//   showRole,
//   storeRole,
//   updateRole,
// } from "../../api/roleServices";

// type Roles = {
//   id: number;
//   name: string;
//   label: string;
//   description: string;
//   is_active: boolean;
//   guard_name: string;
//   permissions: Permissions[];
// };

// type Permissions = {
//   id: number;
//   module: string;
//   name: string;
//   label: string;
//   description: string;
//   is_active: boolean;
//   guard_name: string;
// };

// interface RoleFormValues {
//   name: string;
//   label: string;
//   description: string;
//   is_active: boolean;
//   guard_name: string;
//   permissions: string[];
// }

// const RolesPage = () => {
//   const [roles, setRoles] = useState<{
//     total: number;
//     roles: Roles[];
//     permissions: Record<string, Permissions[]>;
//     loading: boolean;
//     visible: boolean;
//   }>({
//     total: 0,
//     roles: [],
//     permissions: {},
//     loading: true,
//     visible: false,
//   });
//   const [viewingRole, setViewingRole] = useState<{
//     role: Roles | null;
//     loading: boolean;
//     visible: boolean;
//   }>({
//     role: null,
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

//   const fetchRoles = async () => {
//     try {
//       const response = await getRoles();

//       setRoles((prev) => ({
//         ...prev,
//         total: response.total,
//         roles: response.data.roles,
//         permissions: response.data.permissions,
//         loading: false,
//       }));
//     } catch (err: any) {
//       if (err.message) {
//         setGlobalError(err.message);
//       }
//       setRoles((prev) => ({ ...prev, loading: true }));
//     }
//   };

//   useEffect(() => {
//     fetchRoles();
//   }, []);

//   // Create or Edit Modal
//   const [messageApi, messageContextHolder] = message.useMessage();
//   const [modalApi, modalContextHolder] = Modal.useModal();
//   const onFinish = async (values: RoleFormValues) => {
//     // console.log(values);
//     // return;
//     try {
//       const response = editingId
//         ? await updateRole(editingId, values)
//         : await storeRole(values);
//       messageApi.success(response.message);
//       onCloseModal();
//       fetchRoles();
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
//     setRoles((prev) => ({
//       ...prev,
//       visible: false,
//     }));
//   };

//   // View Modal
//   const onViewRole = async (role: Roles) => {
//     setViewingRole({
//       role: null,
//       loading: true,
//       visible: true,
//     });
//     try {
//       const response = await showRole(role.id);
//       setViewingRole({
//         role: response.data.role,
//         loading: false,
//         visible: true,
//       });
//     } catch (err: any) {
//       messageApi.error(err.message || "Failed to load details");
//       setViewingRole({
//         role: null,
//         loading: false,
//         visible: true,
//       });
//     }
//   };

//   const columns: ColumnsType<Roles> = [
//     {
//       title: "№",
//       dataIndex: "no",
//       key: "no",
//       render: (_: Roles, __: Roles, index: number) =>
//         (pagination.current - 1) * pagination.pageSize + index + 1,
//     },

//     { key: "label", title: "Role Label", dataIndex: "label" },
//     {
//       key: "description",
//       title: "Description",
//       dataIndex: "description",
//     },
//     {
//       key: "permissions",
//       title: "Permissions",
//       dataIndex: "permissions",
//       render: (permissions: Permissions[]) => {
//         const permissionsByModule = (permissions || []).reduce(
//           (acc: Record<string, string[]>, permission) => {
//             if (!acc[permission.module]) {
//               acc[permission.module] = [];
//             }
//             acc[permission.module].push(permission.label || permission.name);
//             return acc;
//           },
//           {}
//         );

//         return (
//           <div className="flex flex-wrap gap-2 capitalize">
//             {Object.entries(permissionsByModule).map(([module, labels]) => (
//               <Tooltip
//                 key={module}
//                 title={labels.join(", ")}
//                 placement="top"
//                 trigger={"click"}
//                 color="gold"
//               >
//                 <Tag color="blue">
//                   {module}: {labels.length}
//                 </Tag>
//               </Tooltip>
//             ))}
//           </div>
//         );
//       },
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
//               setRoles((prev) => ({
//                 ...prev,
//                 visible: true,
//               }));
//               form.setFieldsValue({
//                 label: value.label,
//                 description: value.description,
//                 permissions: value.permissions
//                   ? value.permissions.map((p) => p.name)
//                   : [],
//               });
//             }}
//           >
//             <EditOutlined />
//           </Button>
//           <Button
//             type="default"
//             onClick={() => {
//               onViewRole(value);
//             }}
//           >
//             <EyeOutlined />
//           </Button>
//           <Button
//             type="primary"
//             danger
//             onClick={() => {
//               modalApi.confirm({
//                 title: "Are you sure you want to delete this role?",
//                 content: `${value.name}`,
//                 okText: "Yes, Delete",
//                 okType: "danger",
//                 cancelText: "Cancel",
//                 onOk: async () => {
//                   try {
//                     const response = await destroyRole(value.id);
//                     fetchRoles();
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
//             <h1 className="font-bold">Roles: {roles.total}</h1>
//           )}
//         </div>
//         <Button
//           type="primary"
//           onClick={() => {
//             setEditingId(null);
//             setRoles((prev) => ({
//               ...prev,
//               visible: true,
//             }));
//           }}
//         >
//           New
//         </Button>
//       </div>

//       {/* Table */}
//       <Table<Roles>
//         loading={roles.loading}
//         dataSource={roles.roles}
//         columns={columns}
//         rowKey={(record) => record.id}
//         scroll={{ x: "max-content" }}
//         pagination={{
//           current: pagination.current,
//           pageSize: pagination.pageSize,
//           total: roles.total,
//           onChange: (page, pageSize) => {
//             setPagination({ current: page, pageSize });
//           },
//         }}
//       />

//       {/* Modal */}
//       <Modal
//         title={editingId ? "Update Role" : "Create Role"}
//         open={roles.visible}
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
//             label="Role Label (ex. Super Admin)"
//             name="label"
//             rules={[{ required: true, message: "Please input role label!" }]}
//           >
//             <Input placeholder="Enter Role Label" />
//           </Form.Item>
//           <Form.Item label="Description" name="description">
//             <Input.TextArea placeholder="Description" />
//           </Form.Item>

//           <Form.Item label="Permissions" name="permissions">
//             <Checkbox.Group className="flex flex-col gap-3">
//               {Object.entries(roles.permissions).map(
//                 ([module, permissions]) => (
//                   <div key={module}>
//                     <div className="font-semibold mb-1 capitalize">
//                       {module}
//                     </div>
//                     <div className="flex flex-wrap gap-4">
//                       {permissions.map((permission) => (
//                         <Checkbox
//                           key={permission.name}
//                           value={permission.name}
//                           name="permissions"
//                           id={`permissions-${permission.name}`}
//                           className="flex items-center space-x-1"
//                         >
//                           {permission.label}
//                         </Checkbox>
//                       ))}
//                     </div>
//                   </div>
//                 )
//               )}
//             </Checkbox.Group>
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
//         title="View Role"
//         open={viewingRole.visible}
//         onCancel={() =>
//           setViewingRole({
//             role: null,
//             loading: false,
//             visible: false,
//           })
//         }
//         footer={
//           <Button
//             onClick={() =>
//               setViewingRole((prev) => ({
//                 ...prev,
//                 visible: false,
//               }))
//             }
//           >
//             Close
//           </Button>
//         }
//       >
//         {viewingRole.loading ? (
//           <div style={{ textAlign: "center", padding: "24px" }}>
//             <Skeleton />
//           </div>
//         ) : viewingRole.role ? (
//           <Descriptions column={1} bordered>
//             <Descriptions.Item label="ID">
//               {viewingRole.role?.id}
//             </Descriptions.Item>
//             <Descriptions.Item label="Name">
//               {viewingRole.role?.name}
//             </Descriptions.Item>
//             <Descriptions.Item label="Description">
//               {viewingRole.role?.description}
//             </Descriptions.Item>
//           </Descriptions>
//         ) : (
//           <Alert type="error" message="No data found." />
//         )}
//       </Modal>
//     </div>
//   );
// };

// export default RolesPage;

import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Descriptions,
  Form,
  Input,
  message,
  Modal,
  Skeleton,
  Table,
  Tag,
  Tooltip,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
import { mapApiErrorsToForm } from "../../api/mapApiErrors";
import {
  destroyRole,
  getRoles,
  showRole,
  storeRole,
  updateRole,
} from "../../api/roleServices";
import { hasPermission } from "../../utils/authorization";
import { useAuth } from "../../contexts/AuthContext";

interface Permissions {
  id: number;
  module: string;
  name: string;
  label: string;
  description: string;
  is_active: boolean;
  guard_name: string;
}
interface Roles {
  id: number;
  name: string;
  label: string;
  description: string;
  is_active: boolean;
  guard_name: string;
  permissions: Permissions[];
}

interface RoleFormValues {
  name: string;
  label: string;
  description: string;
  is_active: boolean;
  guard_name: string;
  permissions: string[];
}

const RolesPage = () => {
  const [roles, setRoles] = useState<{
    total: number;
    roles: Roles[];
    permissions: Permissions[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    roles: [],
    permissions: [],
    loading: true,
    visible: false,
  });
  const [viewingRole, setViewingRole] = useState<{
    role: Roles | null;
    permissions: Record<string, Permissions[]>;
    loading: boolean;
    visible: boolean;
  }>({
    role: null,
    permissions: {},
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
  const [checkedPermissions, setCheckedPermissions] = useState<string[]>([]);
  const { auth } = useAuth();
  const permissions = auth?.permissions || [];

  const fetchRoles = async () => {
    try {
      const response = await getRoles();
      // console.log(response.data);
      // return;

      setRoles((prev) => ({
        ...prev,
        total: response.total,
        roles: response.data.roles,
        permissions: response.data.permissions,
        loading: false,
      }));
    } catch (err: any) {
      if (err.message) {
        setGlobalError(err.message);
      }
      setRoles((prev) => ({ ...prev, loading: true }));
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // Create or Edit Modal
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const onFinish = async (values: RoleFormValues) => {
    // console.log(checkedPermissions);
    // return;
    try {
      const submitData = {
        ...values,
        permissions: checkedPermissions,
      };
      const response = editingId
        ? await updateRole(editingId, submitData)
        : await storeRole(submitData);
      messageApi.success(response.message);
      onCloseModal();
      fetchRoles();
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
    setCheckedPermissions([]);
    setRoles((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  // View Modal
  const onViewRole = async (role: Roles) => {
    setViewingRole({
      role: null,
      permissions: {},
      loading: true,
      visible: true,
    });
    try {
      const response = await showRole(role.id);
      setViewingRole({
        role: response.data.role,
        permissions: response.data.permissions,
        loading: false,
        visible: true,
      });
    } catch (err: any) {
      messageApi.error(err.message || "Failed to load details");
      setViewingRole({
        role: null,
        permissions: {},
        loading: false,
        visible: true,
      });
    }
  };

  const columns: ColumnsType<Roles> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: Roles, __: Roles, index: number) =>
        (pagination.current - 1) * pagination.pageSize + index + 1,
    },

    { key: "label", title: "Role Label", dataIndex: "label" },
    {
      key: "description",
      title: "Description",
      dataIndex: "description",
    },
    {
      key: "permissions",
      title: "Permissions",
      dataIndex: "permissions",
      render: (permissions: Permissions[]) => {
        const permissionsByModule = (permissions || []).reduce(
          (acc: Record<string, string[]>, permission) => {
            if (!acc[permission.module]) {
              acc[permission.module] = [];
            }
            acc[permission.module].push(permission.label || permission.name);
            return acc;
          },
          {}
        );

        return (
          <div className="grid grid-cols-3 gap-2 capitalize">
            {Object.entries(permissionsByModule).map(([module, labels]) => (
              <Tooltip
                key={module}
                title={labels.join(", ")}
                placement="top"
                trigger={"click"}
                color="gold"
              >
                <Tag color="blue">
                  {module}: {labels.length}
                </Tag>
              </Tooltip>
            ))}
          </div>
        );
      },
    },
    {
      key: "action",
      title: "Action",
      dataIndex: "action",
      render: (_, value) => (
        <div className="flex gap-x-2">
          {hasPermission(permissions, "edit-role") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(value.id);
                setRoles((prev) => ({
                  ...prev,
                  visible: true,
                }));
                setCheckedPermissions(
                  value.permissions
                    ? value.permissions.map((p: Permissions) => p.name)
                    : []
                );
                form.setFieldsValue({
                  label: value.label,
                  description: value.description,
                });
              }}
            >
              <EditOutlined />
            </Button>
          )}
          {hasPermission(permissions, "view-role") && (
            <Button
              type="default"
              onClick={() => {
                onViewRole(value);
              }}
            >
              <EyeOutlined />
            </Button>
          )}
          {hasPermission(permissions, "delete-role") && (
            <Button
              type="primary"
              danger
              onClick={() => {
                modalApi.confirm({
                  title: "Are you sure you want to delete this role?",
                  content: `${value.name}`,
                  okText: "Yes, Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  onOk: async () => {
                    try {
                      const response = await destroyRole(value.id);
                      fetchRoles();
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
    <div>
      {messageContextHolder}
      {modalContextHolder}
      <div className="flex justify-between items-center mb-4">
        <div>
          {globalError ? (
            <Alert type="error" message={globalError} showIcon />
          ) : (
            <h1 className="font-bold">Roles: {roles.total}</h1>
          )}
        </div>
        {hasPermission(permissions, "create-role") && (
          <Button
            type="primary"
            onClick={() => {
              setEditingId(null);
              setRoles((prev) => ({
                ...prev,
                visible: true,
              }));
            }}
          >
            New
          </Button>
        )}
      </div>

      {/* Table */}
      <Table<Roles>
        loading={roles.loading}
        dataSource={roles.roles}
        columns={columns}
        rowKey={(record) => record.id}
        scroll={{ x: "max-content" }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: roles.total,
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
          },
        }}
      />

      {/* Modal */}
      <Modal
        title={editingId ? "Update Role" : "Create Role"}
        open={roles.visible}
        onCancel={onCloseModal}
        maskClosable={false}
        footer={null}
        width="60%"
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
            label="Role Label (ex. Super Admin)"
            name="label"
            rules={[{ required: true, message: "Please input role label!" }]}
          >
            <Input placeholder="Enter Role Label" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea placeholder="Description" />
          </Form.Item>

          {/* Permissions as grouped standalone checkboxes */}
          <Form.Item name="permissions">
            <div className="flex flex-col gap-3">
              {/* <div className="grid grid-cols-2 gap-2"> */}
              <span>
                <span className="text-red-400 text-[10px]">*</span> Choose
                Permissions
              </span>
              {Object.entries(roles.permissions).map(
                ([module, permissions]) => (
                  <div key={module} className="mb-4">
                    <div className="font-semibold mb-2 capitalize">
                      {module}
                    </div>
                    <div className="flex flex-wrap gap-4">
                      {Array.isArray(permissions) &&
                        permissions.map((permission) => (
                          <Checkbox
                            key={permission.id}
                            value={permission.name}
                            id={`permission-${permission.name}`}
                            checked={checkedPermissions.includes(
                              permission.name
                            )}
                            onChange={(e) =>
                              setCheckedPermissions((prev) =>
                                e.target.checked
                                  ? [...prev, permission.name]
                                  : prev.filter(
                                      (name) => name !== permission.name
                                    )
                              )
                            }
                            className="flex items-center gap-2"
                          >
                            {permission.label}
                          </Checkbox>
                        ))}
                    </div>
                  </div>
                )
              )}
            </div>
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
        title="View Role"
        open={viewingRole.visible}
        onCancel={() =>
          setViewingRole({
            role: null,
            permissions: {},
            loading: false,
            visible: false,
          })
        }
        footer={
          <Button
            onClick={() =>
              setViewingRole((prev) => ({
                ...prev,
                visible: false,
              }))
            }
          >
            Close
          </Button>
        }
      >
        {viewingRole.loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Skeleton />
          </div>
        ) : viewingRole.role ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="ID">
              {viewingRole.role?.id}
            </Descriptions.Item>
            <Descriptions.Item label="Name">
              {viewingRole.role?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {viewingRole.role?.description}
            </Descriptions.Item>
            <Descriptions.Item label="Permissions">
              <div className="flex flex-col gap-2">
                {viewingRole.role?.permissions &&
                viewingRole.role.permissions.length > 0 ? (
                  Object.entries(
                    viewingRole.role.permissions.reduce<
                      Record<string, Permissions[]>
                    >((acc, permission) => {
                      if (!acc[permission.module]) acc[permission.module] = [];
                      acc[permission.module].push(permission);
                      return acc;
                    }, {})
                  ).map(([module, permissions]) => (
                    // <div key={module} className="mb-1">
                    //   <span className="capitalize">{module}:</span>
                    //   {permissions.map((permission) => (
                    //     <Tag key={permission.id} color="blue">
                    //       {permission.label || permission.name}
                    //     </Tag>
                    //   ))}
                    // </div>
                    <div key={module} className="permission-module mb-2">
                      <div className="module-header mb-1">
                        <span className="font-medium capitalize">
                          {module.replace(/_/g, " ")}:
                        </span>
                      </div>
                      <div className="permission-tags flex flex-wrap gap-2">
                        {permissions.map((permission) => (
                          <Tag
                            key={permission.id}
                            color="blue"
                            className="permission-tag flex items-center gap-1"
                          >
                            {permission.label || permission.name}
                          </Tag>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <span>No permissions</span>
                )}
              </div>
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Alert type="error" message="No data found." />
        )}
      </Modal>
    </div>
  );
};

export default RolesPage;
