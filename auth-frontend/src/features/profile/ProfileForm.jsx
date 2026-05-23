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
  Typography,
} from "antd";

import {
  SaveOutlined,
  UserOutlined,
  CameraOutlined,
  MailOutlined,
  EnvironmentOutlined,
  IdcardOutlined,
} from "@ant-design/icons";

import dayjs from "dayjs";

import { useAuthStore, authActions } from "../../store/authStore";
import { useNotifications } from "../../store/notificationStore";

import { uploadAvatar } from "../../services/uploadApi";

import { API_ORIGIN } from "../../config/apiConfig";

import { getCodeList } from "country-list";

import ProfileAvatar from "../../components/profile/ProfileAvatar";

const { Text, Title } = Typography;

const genderOptions = [
  {
    label: "Male",
    value: "male",
  },
  {
    label: "Female",
    value: "female",
  },
  {
    label: "Other",
    value: "other",
  },
];

const resolveAvatarUrl = (profileImage) => {
  if (!profileImage) return null;

  if (/^https?:\/\//i.test(profileImage)) {
    return profileImage;
  }

  return `${API_ORIGIN}${
    profileImage.startsWith("/") ? "" : "/"
  }${profileImage}`;
};

export default function SharedProfileForm({
  title,
  description,
  submitLabel = "Save",
  loading = false,
  initialValues = {},
  onSubmit,
}) {
  const [form] = Form.useForm();

  const user = useAuthStore((s) => s.user);

  const { showSuccess, showError } =
    useNotifications();

  const [avatarUploading, setAvatarUploading] =
    useState(false);

  const [avatarImageFailed, setAvatarImageFailed] =
    useState(false);

  const fileInputRef = useRef(null);

  const countryOptions = useMemo(() => {
    const countries = Object.entries(getCodeList());

    return countries
      .map(([, name]) => ({
        label: name,
        value: name,
      }))
      .sort((a, b) =>
        a.label.localeCompare(b.label)
      );
  }, []);

  useEffect(() => {
    form.setFieldsValue({
      username:
        initialValues?.username ||
        user?.username,

      dateOfBirth:
        initialValues?.dateOfBirth ||
        user?.dateOfBirth
          ? dayjs(
              initialValues?.dateOfBirth ||
                user?.dateOfBirth
            )
          : null,

      country:
        initialValues?.country ||
        user?.country,

      gender:
        initialValues?.gender ||
        user?.gender,
    });
  }, [user]);

  const handleAvatarChange = async (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) return;

    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!validTypes.includes(file.type)) {
      showError(
        "Only JPG, PNG and WebP images are allowed"
      );

      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showError(
        "Image must be smaller than 2MB"
      );

      return;
    }

    try {
      setAvatarUploading(true);

      const formData = new FormData();

      formData.append("avatar", file);

      const response =
        await uploadAvatar(formData);

      const imageUrl =
        resolveAvatarUrl(
          response?.profileImage ??
            response?.data
              ?.profileImage ??
            response?.data?.data
              ?.profileImage
        );

      authActions.updateProfileImage(
        imageUrl
      );

      showSuccess(
        "Profile picture updated successfully"
      );

      setAvatarImageFailed(false);
    } catch (error) {
      showError(
        error?.response?.data?.message ||
          "Avatar upload failed"
      );
    } finally {
      setAvatarUploading(false);

      event.target.value = "";
    }
  };

  const handleFinish = async (
    values
  ) => {
    const payload = {
      username: values.username,

      dateOfBirth:
        values.dateOfBirth?.format(
          "YYYY-MM-DD"
        ),

      country: values.country,

      gender: values.gender,
    };

    await onSubmit?.(payload);
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-page-header">
        <Title
          level={2}
          className="dashboard-page-title"
        >
          {title}
        </Title>

        <Text className="dashboard-page-desc block">
          {description}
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
                style={{
                  cursor: "pointer",
                }}
                className="hover:opacity-90 transition-opacity !border-4 !border-slate-50 shadow-md"
                onClick={() =>
                  fileInputRef.current?.click()
                }
                onImageError={() =>
                  setAvatarImageFailed(true)
                }
              />
            </Spin>

            <button
              type="button"
              className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center"
              onClick={() =>
                fileInputRef.current?.click()
              }
            >
              <CameraOutlined />
            </button>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              ref={fileInputRef}
              onChange={
                handleAvatarChange
              }
            />
          </div>

          <Title
            level={4}
            className="!mt-4 !mb-0"
          >
            {user?.username || "User"}
          </Title>

          <Text className="text-slate-500 flex items-center gap-2">
            <MailOutlined />

            {user?.email}
          </Text>

          {avatarImageFailed && (
            <Text
              type="warning"
              className="!text-xs !mt-2"
            >
              Avatar unavailable.
            </Text>
          )}
        </div>

        <Spin spinning={loading}>
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            onFinish={handleFinish}
          >
            <Form.Item
              label="Username"
              name="username"
              rules={[
                {
                  required: true,
                  message:
                    "Username is required",
                },
              ]}
            >
              <Input
                prefix={
                  <UserOutlined />
                }
                size="large"
                placeholder="Enter your full name"
              />
            </Form.Item>

            <Form.Item
              label="Date of Birth"
              name="dateOfBirth"
            >
              <DatePicker
                className="w-full"
                size="large"
                disabledDate={(current) =>
                  current &&
                  current >
                    dayjs().endOf(
                      "day"
                    )
                }
              />
            </Form.Item>

            <Form.Item
              label="Country"
              name="country"
            >
              <Select
                options={
                  countryOptions
                }
                showSearch
                size="large"
                suffixIcon={
                  <EnvironmentOutlined />
                }
                filterOption={(
                  input,
                  option
                ) =>
                  option.label
                    .toLowerCase()
                    .includes(
                      input.toLowerCase()
                    )
                }
              />
            </Form.Item>

            <Form.Item
              label="Gender"
              name="gender"
            >
              <Radio.Group
                options={
                  genderOptions
                }
              />
            </Form.Item>

            <Form.Item className="!mb-0">
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                icon={<SaveOutlined />}
                size="large"
                className="!rounded-lg"
              >
                {submitLabel}
              </Button>
            </Form.Item>
          </Form>
        </Spin>
      </Card>
    </div>
  );
}