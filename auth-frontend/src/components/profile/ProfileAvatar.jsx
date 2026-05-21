import { useState, useEffect } from "react";
import { Avatar } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { authActions } from "../../store/authStore";
import { API_ORIGIN } from "../../config/apiConfig";

const AVATAR_PRIMARY = "#0066CC";

const resolveAvatarSrc = (profileImage) => {
  if (!profileImage) return undefined;
  if (/^https?:\/\//i.test(profileImage)) return profileImage;
  return `${API_ORIGIN}${profileImage.startsWith("/") ? "" : "/"}${profileImage}`;
};

/**
 * Avatar with initials fallback when profileImage is null or the image fails to load.
 * Clears stale profileImage in client state on load error.
 */
export default function ProfileAvatar({
  user,
  size = 48,
  className = "",
  style = {},
  alt,
  onImageError,
  syncStoreOnError = true,
  ...avatarProps
}) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [user?.profileImage]);

  const showImage = Boolean(user?.profileImage) && !imageFailed;
  const avatarSrc = showImage ? resolveAvatarSrc(user.profileImage) : undefined;

  const handleError = () => {
    setImageFailed(true);
    if (syncStoreOnError) {
      authActions.updateProfileImage(null);
    }
    onImageError?.();
    return false;
  };

  const fallback =
    user?.username?.[0]?.toUpperCase() || <UserOutlined />;

  return (
    <Avatar
      size={size}
      src={avatarSrc}
      alt={alt ?? (user?.username ? `${user.username}'s avatar` : "Profile avatar")}
      style={{ backgroundColor: AVATAR_PRIMARY, ...style }}
      className={className}
      onError={handleError}
      {...avatarProps}
    >
      {fallback}
    </Avatar>
  );
}
