import { useEffect, useState } from "react";
import { getUsers } from "../../api/userService";
import { Alert, Avatar, Image, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { config } from "../../utils/config";
import { UserOutlined } from "@ant-design/icons";

type UserType = {
  id: number;
  fullname: string;
  username: string;
  email: string;
  password: string;
  phone: string;
  avatar: string;
  is_active: boolean;
};

const UsersPage = () => {
  const [users, setUsers] = useState<{
    total: number;
    list: UserType[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    list: [],
    loading: true,
    visible: false,
  });

  const [globalError, setGlobalError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const fetchUsers = async () => {
    try {
      const response = await getUsers();

      setUsers((prev) => ({
        ...prev,
        total: response.total,
        list: response.data.list,
        loading: false,
      }));
    } catch (err: any) {
      if (err.message) {
        setGlobalError(err.message);
      }
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const columns: ColumnsType<UserType> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: UserType, __: UserType, index: number) =>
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
      render: (roles: string[]) => (
        <>
          {roles.map((role) => {
            let color = "volcano"; // default color

            if (role === "super_admin") {
              color = "geekblue";
            } else if (role === "admin") {
              color = "green";
            }

            return (
              <Tag color={color} key={role}>
                {role.toUpperCase()}
              </Tag>
            );
          })}
        </>
      ),
    },
    {
      key: "phone",
      title: "Phone number",
      dataIndex: "phone",
    },
    {
      key: "gender",
      title: "Gender",
      dataIndex: "gender",
      render: (value) => (value == 0 ? "Male" : "Female"),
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
  ];

  return (
    <div>
      {globalError && (
        <Alert type="error" message={globalError} showIcon className="mb-4" />
      )}

      <h1 className="font-bold">Users: {users.total}</h1>

      <Table<UserType>
        loading={users.loading}
        dataSource={users.list}
        columns={columns}
        rowKey={(record) => record.id}
        scroll={{ x: "max-content" }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: users.total,
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
          },
        }}
      />
    </div>
  );
};

export default UsersPage;
