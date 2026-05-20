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
  Spin,
  Alert,
} from "antd";
import { SaveOutlined, EditOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useAuthStore, authActions } from "../../store/authStore";
import { useNotifications } from "../../store/notificationStore";
import { updateUserProfile } from "../../services/authApi";
import { getCodeList } from "country-list";

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
  { label: "Prefer not to say", value: "prefer-not-to-say" },
];

export default function Settings() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const user = useAuthStore((s) => s.user);
  const { showSuccess, showError } = useNotifications();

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

  const handleEdit = () => {
    populateForm(user);
    setIsEditing(true);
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
        });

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

      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        error.response.data.errors.forEach((err, idx) => {
          console.error(`  Error ${idx + 1}:`, JSON.stringify(err));
        });
      }

      if (error.response?.status === 401) {
        showError("Your session has expired. Please login again.");
      } else if (error.response?.status === 400) {
        const fieldError = error.response?.data?.errors?.[0];
        if (fieldError) {
          showError(`${fieldError.field || "Validation"}: ${fieldError.message || error.response.data.message}`);
        } else {
          showError(error.response?.data?.message || "Invalid profile data. Please check your entries.");
        }
      } else {
        showError(error.response?.data?.message || "Failed to update profile. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    populateForm(user);
    form.setFields([
      { name: "username", touched: false, errors: [] },
      { name: "dateOfBirth", touched: false, errors: [] },
      { name: "country", touched: false, errors: [] },
      { name: "gender", touched: false, errors: [] },
    ]);
    setIsEditing(false);
  };

  return (
    <div className="p-6">
      <div className="max-w-2xl">
        <Card
          title="Profile Settings"
          className="!shadow-sm !rounded-lg"
          extra={
            !isEditing && (
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={handleEdit}
                className="!rounded-lg"
              >
                Edit Profile
              </Button>
            )
          }
        >
          <Spin spinning={loading}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              requiredMark={false}
            >
              {/* Username */}
              <Form.Item
                label={<span className="font-semibold text-sm">Username</span>}
                name="username"
                rules={[
                  { required: true, message: "Username is required" },
                  { min: 3, message: "Username must be at least 3 characters" },
                  { max: 50, message: "Username must not exceed 50 characters" },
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
                  disabled={!isEditing}
                />
              </Form.Item>

              {/* Date of Birth */}
              <Form.Item
                label={<span className="font-semibold text-sm">Date of Birth</span>}
                name="dateOfBirth"
                rules={[
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();
                      if (value.isAfter(dayjs())) {
                        return Promise.reject(new Error("Date of birth cannot be in the future"));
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

              {/* Country */}
              <Form.Item
                label={<span className="font-semibold text-sm">Country</span>}
                name="country"
              >
                <Select
                  placeholder="Select your country"
                  options={countryOptions}
                  className="!rounded-lg"
                  size="large"
                  showSearch
                  disabled={!isEditing}
                  filterOption={(input, option) =>
                    option.label.toLowerCase().includes(input.toLowerCase())
                  }
                />
              </Form.Item>

              {/* Gender */}
              <Form.Item
                label={<span className="font-semibold text-sm">Gender</span>}
                name="gender"
              >
                <Radio.Group options={genderOptions} disabled={!isEditing} />
              </Form.Item>

              {/* Action Buttons — only visible in edit mode */}
              {isEditing && (
                <Form.Item>
                  <Space>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      disabled={loading}
                      icon={<SaveOutlined />}
                      size="large"
                      className="!rounded-lg"
                    >
                      Update Profile
                    </Button>
                    <Button
                      onClick={handleCancel}
                      size="large"
                      className="!rounded-lg"
                      disabled={loading}
                    >
                      Cancel
                    </Button>
                  </Space>
                </Form.Item>
              )}
            </Form>
          </Spin>
        </Card>

        <Alert
          title="Note: Your email cannot be changed"
          description="If you need to change your email, please contact support."
          type="info"
          className="!rounded-lg mt-6"
          showIcon
        />
      </div>
    </div>
  );
}