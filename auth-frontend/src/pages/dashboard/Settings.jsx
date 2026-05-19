import { useState, useEffect, useMemo } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Space,
  DatePicker,
  Select,
  Radio,
  Row,
  Col,
  Spin,
  Alert,
} from "antd";
import { SaveOutlined, ReloadOutlined, EditOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useAuthStore } from "../../store/authStore";
import { useNotificationStore } from "../../store/notificationStore";
import { updateUserProfile } from "../../services/authApi";
import { getCountries } from "country-list";

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
  { label: "Prefer not to say", value: "prefer-not-to-say" },
];

export default function Settings() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const { user, updateUser } = useAuthStore();
  const { showSuccess, showError } = useNotificationStore();

  // Memoize countries to prevent recalculation on every render
  const countryOptions = useMemo(() => {
    const countries = getCountries();
    return countries
      .getNames()
      .map((name) => ({
        label: name,
        value: name,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, []);

  // Only depend on user changes, not form object
  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        username: user?.username,
        dateOfBirth: user?.dateOfBirth ? dayjs(user.dateOfBirth) : null,
        country: user?.country || undefined,
        gender: user?.gender || undefined,
      });
    }
  }, [user?.username, user?.dateOfBirth, user?.country, user?.gender]);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      // Format date for backend
      const formattedData = {
        username: values.username,
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.format("YYYY-MM-DD")
          : null,
        country: values.country,
        gender: values.gender,
      };

      // Call API to update profile (token now auto-attached via interceptor)
      const response = await updateUserProfile(formattedData);

      // Update local store with new data
      updateUser({
        username: response.user.username,
        dateOfBirth: response.user.dateOfBirth,
        country: response.user.country,
        gender: response.user.gender,
      });

      showSuccess("Profile updated successfully!");
      setIsEditMode(false); // Exit edit mode after successful update
    } catch (error) {
      showError(
        error.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    form.setFieldsValue({
      username: user?.username,
      dateOfBirth: user?.dateOfBirth ? dayjs(user.dateOfBirth) : null,
      country: user?.country || undefined,
      gender: user?.gender || undefined,
    });
    setIsEditMode(false); // Exit edit mode when reset
  };

  const handleEdit = () => {
    setIsEditMode(true); // Enter edit mode
  };

  return (
    <div className="p-6">
      <div className="max-w-2xl">
        <Card title="Profile Settings" className="!shadow-sm !rounded-lg">
          <Spin spinning={loading}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              requiredMark={false}
            >
              {/* Username */}
              <Form.Item
                label={
                  <span className="font-semibold text-sm">Username</span>
                }
                name="username"
                rules={[
                  { required: true, message: "Username is required" },
                  {
                    min: 3,
                    message: "Username must be at least 3 characters",
                  },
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
                  placeholder="Enter your full name"
                  className="!rounded-lg"
                  size="large"
                  disabled={!isEditMode}
                />
              </Form.Item>

              {/* Date of Birth */}
              <Form.Item
                label={
                  <span className="font-semibold text-sm">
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
                  disabled={!isEditMode}
                  disabledDate={(current) =>
                    current && current > dayjs().endOf("day")
                  }
                />
              </Form.Item>

              {/* Country */}
              <Form.Item
                label={
                  <span className="font-semibold text-sm">Country</span>
                }
                name="country"
              >
                <Select
                  placeholder="Select your country"
                  options={countryOptions}
                  className="!rounded-lg"
                  size="large"
                  showSearch
                  disabled={!isEditMode}
                  filterOption={(input, option) =>
                    option.label
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                />
              </Form.Item>

              {/* Gender */}
              <Form.Item
                label={
                  <span className="font-semibold text-sm">Gender</span>
                }
                name="gender"
              >
                <Radio.Group options={genderOptions} disabled={!isEditMode} />
              </Form.Item>

              {/* Action Buttons */}
              <Form.Item>
                <Space>
                  {!isEditMode ? (
                    <Button
                      type="primary"
                      icon={<EditOutlined />}
                      onClick={handleEdit}
                      size="large"
                      className="!rounded-lg"
                    >
                      Edit Profile
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={loading}
                        icon={<SaveOutlined />}
                        size="large"
                        className="!rounded-lg"
                      >
                        Update
                      </Button>
                      <Button
                        onClick={handleReset}
                        icon={<ReloadOutlined />}
                        size="large"
                        className="!rounded-lg"
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                </Space>
              </Form.Item>
            </Form>
          </Spin>
        </Card>

        {/* Information Box */}
        <Alert
          message="Note: Your email cannot be changed"
          description="If you need to change your email, please contact support."
          type="info"
          className="!rounded-lg mt-6"
          showIcon
        />
      </div>
    </div>
  );
}
