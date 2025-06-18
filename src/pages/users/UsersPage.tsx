import { useEffect, useState } from "react";
import { getUsers } from "../../api/userService";
import { Alert, Table, Tag } from "antd";

const UsersPage = () => {
  const [user, setUser] = useState<{
    total: number;
    list: [];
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

      setUser((prev) => ({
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

  const columns = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (text, record, index) =>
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
    // {
    //   key: "image",
    //   title: "Image",
    //   dataIndex: "image",
    //   render: (value) =>
    //     value ? (
    //       <Image
    //         src={config.image_path + value}
    //         width={60}
    //         height={60}
    //         alt={value}
    //         className="object-cover"
    //       />
    //     ) : (
    //       <div className="w-[60px] h-[60px] bg-amber-50"></div>
    //     ),
    // },
    {
      key: "is_active",
      title: "Is Active",
      dataIndex: "is_active",
      render: (value: any) =>
        value === true ? (
          <Tag color="green">Active</Tag>
        ) : (
          <Tag color="red">Inactive</Tag>
        ),
    },
    // {
    //   key: "action",
    //   title: "Action",
    //   dataIndex: "action",
    //   render: (_, data: any) => (
    //     <div className="flex gap-x-2">
    //       <Button type="primary" onClick={() => handleBtnEdit(data)}>
    //         <EditOutlined />
    //       </Button>
    //       <Button
    //         type="primary"
    //         danger
    //         //onClick={() => handleBtnDelete(data)}
    //       >
    //         <DeleteOutlined />
    //       </Button>
    //     </div>
    //   ),
    // },
  ];

  return (
    <div>
      {globalError && (
        <Alert type="error" message={globalError} showIcon className="mb-4" />
      )}

      <h1 className="font-bold">Users: {user.total}</h1>
      <Table
        loading={user.loading}
        dataSource={user.list}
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
    </div>
  );
};

export default UsersPage;
