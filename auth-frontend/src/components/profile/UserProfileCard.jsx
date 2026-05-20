import { Avatar, Typography, Space } from "antd";
import { UserOutlined } from "@ant-design/icons";

const { Text } = Typography;

const AVATAR_PRIMARY = "#0066CC";

export default function UserProfileCard({ user, size = "large" }) {
  const avatarSize = size === "large" ? 48 : 36;
  const nameSize = size === "large" ? 15 : 14;
  const emailSize = size === "large" ? 12 : 11;

  return (
    <Space size={size === "large" ? 12 : 10} align="center">
      <Avatar
        size={avatarSize}
        src={user?.profileImage || undefined}
        alt={user?.username ? `${user.username}'s avatar` : "User avatar"}
        style={{ backgroundColor: AVATAR_PRIMARY }}
        className="!border-2 !border-white shadow-sm"
      >
        {user?.username?.[0]?.toUpperCase() || <UserOutlined />}
      </Avatar>
      <div className="text-left min-w-0">
        <Text
          strong
          className="block !text-slate-900 truncate"
          style={{ fontSize: nameSize, lineHeight: 1.3 }}
        >
          {user?.username || "User"}
        </Text>
        <Text
          type="secondary"
          className="block truncate !text-slate-500"
          style={{ fontSize: emailSize, lineHeight: 1.4 }}
        >
          {user?.email || "user@example.com"}
        </Text>
      </div>
    </Space>
  );
}
