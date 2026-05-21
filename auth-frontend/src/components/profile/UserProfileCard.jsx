import { Typography, Space } from "antd";
import ProfileAvatar from "./ProfileAvatar";

const { Text } = Typography;

export default function UserProfileCard({ user, size = "large" }) {
  const avatarSize = size === "large" ? 48 : 36;
  const nameSize = size === "large" ? 15 : 14;
  const emailSize = size === "large" ? 12 : 11;

  return (
    <Space size={size === "large" ? 12 : 10} align="center">
      <ProfileAvatar
        user={user}
        size={avatarSize}
        className="!border-2 !border-white shadow-sm"
      />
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
