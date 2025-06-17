import { useEffect, useState } from "react";
import { getUserInfo } from "../../api/userService";

const OverviewPage = () => {
  const [user, setUser] = useState<{ username?: string; email?: string }>({});

  useEffect(() => {
    async function fetchUser() {
      const data = await getUserInfo();
      setUser(data);
    }
    fetchUser();
  }, []);

  return (
    <div>
      <p>username: {user.username || ""}</p>
      <p>email: {user.email || ""}</p>
    </div>
  );
};

export default OverviewPage;
