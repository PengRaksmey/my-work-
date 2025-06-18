import { useEffect, useState } from "react";
import { getUsers } from "../../api/userService";
import { Alert, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";

type User = {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
};

const UsersPage = () => {
  const [users, setUsers] = useState<{
    total: number;
    list: User[];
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

  const columns: ColumnsType<User> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: User, __: User, index: number) =>
        (pagination.current - 1) * pagination.pageSize + index + 1,
    },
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
      key: "is_active",
      title: "Is Active",
      dataIndex: "is_active",
      render: (value: boolean) =>
        value ? (
          <Tag color="green">Active</Tag>
        ) : (
          <Tag color="red">Inactive</Tag>
        ),
    },
  ];

  return (
    <div>
      {globalError && (
        <Alert type="error" message={globalError} showIcon className="mb-4" />
      )}

      <h1 className="font-bold">Users: {users.total}</h1>

      <Table<User>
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
