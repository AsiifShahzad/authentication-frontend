import { useState, useEffect, useMemo, useRef } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  DatePicker,
  Select,
  Radio,
  Spin,
  Alert,
  Typography,
} from "antd";
import {
  SaveOutlined,
  EditOutlined,
  UserOutlined,
  CameraOutlined,
  MailOutlined,
  EnvironmentOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useAuthStore, authActions } from "../../store/authStore";
import { useNotifications } from "../../store/notificationStore";
import { updateUserProfile } from "../../services/authApi";
import { uploadAvatar } from "../../services/uploadApi";
import { API_ORIGIN } from "../../config/apiConfig";
import { getCodeList } from "country-list";
import ProfileAvatar from "../../components/profile/ProfileAvatar";

const { Text, Title } = Typography;

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
];

const resolveAvatarUrl = (profileImage) => {
  if (!profileImage) return null;
  if (/^https?:\/\//i.test(profileImage)) return profileImage;
  return `${API_ORIGIN}${profileImage.startsWith("/") ? "" : "/"}${profileImage}`;
};

export default function Settings() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarImageFailed, setAvatarImageFailed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const user = useAuthStore((s) => s.user);
  const { showSuccess, showError } = useNotifications();
  const fileInputRef = useRef(null);

  const countryOptions = useMemo(() => {
    const countries = Object.entries(getCodeList());
    return countries
      .map(([, name]) => ({
        label: name,
        value: name,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, []);

  const populateForm = (userData) => {
    form.setFieldsValue({
      username: userData?.username,
      dateOfBirth: userData?.dateOfBirth ? dayjs(userData.dateOfBirth) : null,
      country: userData?.country || undefined,
      gender: userData?.gender || undefined,
    });
  };

  useEffect(() => {
    if (user && !isEditing) {
      populateForm(user);
    }
  }, [user?.username, user?.dateOfBirth, user?.country, user?.gender, isEditing]);

  useEffect(() => {
    setAvatarImageFailed(false);
  }, [user?.profileImage]);

  const showAvatarUnavailableMessage =
    !user?.profileImage || avatarImageFailed;

  const handleEdit = (event) => {
    event?.preventDefault?.();
    populateForm(user);
    setIsEditing(true);
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      showError("Only JPG, PNG and WebP images are allowed");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showError("Image must be smaller than 2MB");
      return;
    }

    try {
      setAvatarUploading(true);
      const formData = new FormData();
      formData.append("avatar", file);
      const response = await uploadAvatar(formData);
      const newImageUrl = resolveAvatarUrl(
        response?.profileImage ??
          response?.data?.profileImage ??
          response?.data?.data?.profileImage
      );
      if (newImageUrl) {
        authActions.updateProfileImage(newImageUrl);
        setAvatarImageFailed(false);
        showSuccess("Profile picture updated successfully");
      } else {
        showError("Avatar upload failed. Please try again.");
      }
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        "Avatar upload failed. Please try again.";
      showError(msg);
    } finally {
      setAvatarUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const formattedData = {
        username: values.username,
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.format("YYYY-MM-DD")
          : null,
        country: values.country,
        gender: values.gender,
      };

      const response = await updateUserProfile(formattedData);
      const updatedUser = response?.data?.data ?? response?.data;
      console.log("🔍 updatedUser extracted:", updatedUser);

      if (updatedUser) {
        authActions.updateUser({
          username: updatedUser.username,
          dateOfBirth: updatedUser.dateOfBirth,
          country: updatedUser.country,
          gender: updatedUser.gender,
          profileImage: updatedUser.profileImage ?? null,
        });
        setAvatarImageFailed(false);

        form.setFieldsValue({
          username: updatedUser.username,
          dateOfBirth: updatedUser.dateOfBirth
            ? dayjs(updatedUser.dateOfBirth)
            : null,
          country: updatedUser.country,
          gender: updatedUser.gender,
        });

        form.setFields([
          { name: "username", touched: false, errors: [] },
          { name: "dateOfBirth", touched: false, errors: [] },
          { name: "country", touched: false, errors: [] },
          { name: "gender", touched: false, errors: [] },
        ]);

        setIsEditing(false);
        showSuccess("Profile updated successfully!");
      } else {
        showError("Profile updated but failed to retrieve new data.");
      }
    } catch (error) {
      console.error("❌ Profile update error:", error.response?.status);
      console.error("❌ Error message:", error.response?.data?.message);
      console.error("❌ Full error data:", error.response?.data);

      if (
        error.response?.data?.errors &&
        Array.isArray(error.response.data.errors)
      ) {
        error.response.data.errors.forEach((err, idx) => {
          console.error(`  Error ${idx + 1}:`, JSON.stringify(err));
        });
      }

      if (error.response?.status === 401) {
        showError("Your session has expired. Please login again.");
      } else if (error.response?.status === 400) {
        const fieldError = error.response?.data?.errors?.[0];
        if (fieldError) {
          showError(
            `${fieldError.field || "Validation"}: ${fieldError.message || error.response.data.message}`
          );
        } else {
          showError(
            error.response?.data?.message ||
              "Invalid profile data. Please check your entries."
          );
        }
      } else {
        showError(
          error.response?.data?.message ||
            "Failed to update profile. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-page-header">
        <Title level={2} className="dashboard-page-title">
          Settings
        </Title>
        <Text className="dashboard-page-desc block">
          Update your profile picture and personal information.
        </Text>
      </div>

      <Card className="dashboard-card">
        <div className="flex flex-col items-center pb-6 mb-6 border-b border-slate-100">
          <div className="relative inline-block">
            <Spin spinning={avatarUploading}>
              <ProfileAvatar
                user={user}
                size={104}
                alt="Profile avatar"
                style={{ cursor: "pointer" }}
                className="hover:opacity-90 transition-opacity !border-4 !border-slate-50 shadow-md"
                onClick={() => fileInputRef.current?.click()}
                onImageError={() => setAvatarImageFailed(true)}
              />
            </Spin>
            <button
              type="button"
              aria-label="Change profile picture"
              className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-primary hover:border-primary/30 transition-colors"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarUploading}
            >
              <CameraOutlined />
            </button>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              ref={fileInputRef}
              onChange={handleAvatarChange}
            />
          </div>
          <Title level={4} className="!mt-4 !mb-0 !text-slate-900">
            {user?.username || "User"}
          </Title>
          <Text type="secondary" className="!text-slate-500 flex items-center gap-1.5 mt-1">
            <MailOutlined />
            {user?.email}
          </Text>
          {showAvatarUnavailableMessage ? (
            <Text type="warning" className="!text-xs !mt-2 !block !text-center max-w-xs">
              Photo unavailable. Click avatar to upload a new one.
            </Text>
          ) : null}
          <Text type="secondary" className="!text-xs !text-slate-400 mt-2">
            Click avatar to upload · JPG, PNG or WebP · Max 2MB
          </Text>
        </div>

        <Spin spinning={loading}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            requiredMark={false}
          >
            <Form.Item
              label={
                <span className="font-semibold text-sm text-slate-700">
                  Username
                </span>
              }
              name="username"
              rules={[
                { required: true, message: "Username is required" },
                { min: 3, message: "Username must be at least 3 characters" },
                {
                  max: 50,
                  message: "Username must not exceed 50 characters",
                },
                {
                  pattern: /^[a-zA-Z\s]*$/,
                  message: "Username can only contain letters and spaces",
                },
              ]}
            >
              <Input
                prefix={<UserOutlined className="text-slate-400" />}
                placeholder="Enter your full name"
                className="!rounded-lg"
                size="large"
                disabled={!isEditing}
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="font-semibold text-sm text-slate-700">
                  Date of Birth
                </span>
              }
              name="dateOfBirth"
              rules={[
                {
                  validator: (_, value) => {
                    if (!value) return Promise.resolve();
                    if (value.isAfter(dayjs())) {
                      return Promise.reject(
                        new Error("Date of birth cannot be in the future")
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <DatePicker
                className="w-full !rounded-lg"
                size="large"
                placeholder="Select your date of birth"
                disabled={!isEditing}
                disabledDate={(current) =>
                  current && current > dayjs().endOf("day")
                }
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="font-semibold text-sm text-slate-700">
                  Country
                </span>
              }
              name="country"
            >
              <Select
                placeholder="Select your country"
                options={countryOptions}
                className="!rounded-lg"
                size="large"
                showSearch
                disabled={!isEditing}
                suffixIcon={<EnvironmentOutlined className="text-slate-400" />}
                filterOption={(input, option) =>
                  option.label.toLowerCase().includes(input.toLowerCase())
                }
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="font-semibold text-sm text-slate-700 flex items-center gap-1.5">
                  <IdcardOutlined className="text-slate-400" />
                  Gender
                </span>
              }
              name="gender"
            >
              <Radio.Group
                options={genderOptions}
                disabled={!isEditing}
                className="!flex !flex-wrap !gap-2"
              />
            </Form.Item>

            <Form.Item className="!mb-0 !mt-2">
              <Button
                type="primary"
                htmlType={isEditing ? "submit" : "button"}
                onClick={!isEditing ? handleEdit : undefined}
                loading={loading}
                disabled={loading}
                icon={isEditing ? <SaveOutlined /> : <EditOutlined />}
                size="large"
                className="!rounded-lg"
              >
                {isEditing ? "Update Profile" : "Edit Profile"}
              </Button>
            </Form.Item>
          </Form>
        </Spin>
      </Card>

      <Alert
        title="Your email cannot be changed"
        description="If you need to change your email, please contact support."
        type="info"
        showIcon
        className="!rounded-xl mt-6 !border-slate-200"
      />
    </div>
  );
}
