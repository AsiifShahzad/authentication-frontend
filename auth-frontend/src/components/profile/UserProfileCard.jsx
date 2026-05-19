import { Avatar, Typography, Space } from "antd";
import { UserOutlined } from "@ant-design/icons";

const { Text } = Typography;

export default function UserProfileCard({ user, size = "large" }) {
  const avatarSize = size === "large" ? 48 : 32;
  const nameSize = size === "large" ? 15 : 13;
  const emailSize = size === "large" ? 12 : 11;

  return (
    <Space size={size === "large" ? 12 : 8} align="center">
      <Avatar
        size={avatarSize}
        icon={<UserOutlined />}
        style={{ backgroundColor: "#1890ff" }}
      />
      <div>
        <div>
          <Text
            strong
            className="block !text-text-main"
            style={{ fontSize: nameSize }}
          >
            {user?.username || "User"}
          </Text>
        </div>
        {size === "large" && (
          <Text
            type="secondary"
            className="!text-[12px]"
          >
            {user?.email || "user@example.com"}
          </Text>
        )}
      </div>
    </Space>
  );
}
