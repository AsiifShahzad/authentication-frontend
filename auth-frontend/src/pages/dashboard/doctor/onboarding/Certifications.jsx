import { useState } from "react";
import {
  Card, Form, Input, Button, Typography,
  Upload, Tag, Spin,
} from "antd";
import {
  PlusOutlined, DeleteOutlined,
  UploadOutlined, FilePdfOutlined,
  FileWordOutlined, CheckCircleOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { authActions, useAuthStore } from "../../../../store/authStore";
import { useNotifications } from "../../../../store/notificationStore";
import { updateDoctorCertificationsStep } from "../../../../services/doctorApi";
import { uploadCertificate } from "../../../../services/uploadApi";
import { getDoctorOnboardingPath } from "../../../../utils/routeHelpers";

const { Title, Text } = Typography;

const getFileIcon = (documentType) => {
  if (documentType === "pdf") return <FilePdfOutlined className="text-red-500" />;
  return <FileWordOutlined className="text-blue-500" />;
};

export default function DoctorOnboardingCertifications() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState(null);

  // track uploaded file info per certification index
  const [uploadedFiles, setUploadedFiles] = useState({});

  const { showSuccess, showError } = useNotifications();
  const user = useAuthStore((s) => s.user);

  const existingCertifications =
    user?.doctorProfile?.certifications?.length > 0
      ? user.doctorProfile.certifications.map((c) => ({
          name: c.name,
          issuer: c.issuer,
          year: c.year,
        }))
      : [{ name: "", issuer: "", year: "" }];

  // handle file upload for a specific certification card
  const handleFileUpload = async (file, index) => {
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      showError("Only PDF, DOC, and DOCX files are allowed");
      return false; // prevent antd default upload
    }

    if (file.size > 5 * 1024 * 1024) {
      showError("File must be smaller than 5MB");
      return false;
    }

    try {
      setUploadingIndex(index);
      const response = await uploadCertificate(file);
      const { documentUrl, documentType, originalName } = response.data;

      setUploadedFiles((prev) => ({
        ...prev,
        [index]: { documentUrl, documentType, originalName },
      }));

      showSuccess(`${originalName} uploaded successfully`);
    } catch {
      showError("Failed to upload file. Please try again.");
    } finally {
      setUploadingIndex(null);
    }

    return false; // always prevent antd auto-upload
  };

  const handleSubmit = async (values) => {
      const missingDoc = values.certifications.findIndex(
    (_, index) => !uploadedFiles[index]
  );

  if (missingDoc !== -1) {
    showError(
      `Please upload a document for Certification ${missingDoc + 1}`
    );
    return;
  }
    try {
      setLoading(true);

      const certifications = values.certifications.map((c, index) => ({
        name: c.name,
        issuer: c.issuer,
        year: Number(c.year),
        documentUrl: uploadedFiles[index]?.documentUrl || null,
        documentType: uploadedFiles[index]?.documentType || null,
      }));

      const response = await updateDoctorCertificationsStep({ certifications });
      const updatedProfile = response?.data;

      authActions.updateDoctorOnboarding({
        onboardingStatus: updatedProfile?.onboardingStatus,
        currentStep: updatedProfile?.currentStep,
        certifications: updatedProfile?.certifications,
      });

      showSuccess("Certifications saved successfully");
      navigate(getDoctorOnboardingPath("availability"));
    } catch (error) {
      showError(
        error?.response?.data?.message || "Failed to save certifications"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-page-header">
        <Title level={2} className="dashboard-page-title">
          Doctor Onboarding · Certifications
        </Title>
        <Text className="dashboard-page-desc block">
          Step 3 of 5 · Add your certifications and upload supporting documents.
        </Text>
      </div>

      <Card className="dashboard-card">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ certifications: existingCertifications }}
        >
          <Form.List name="certifications">
            {(fields, { add, remove }) => (
              <>
                {fields.map((field, index) => (
                  <div
                    key={field.key}
                    className="border border-slate-200 rounded-xl p-4 mb-4"
                  >
                    {/* card header */}
                    <div className="flex justify-between items-center mb-3">
                      <Text className="font-semibold text-sm text-slate-600">
                        Certification {index + 1}
                      </Text>
                      {fields.length > 1 && (
                        <Button
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => {
                            remove(field.name);
                            setUploadedFiles((prev) => {
                              const updated = { ...prev };
                              delete updated[index];
                              return updated;
                            });
                          }}
                          size="small"
                        />
                      )}
                    </div>

                    {/* name */}
                    <Form.Item
                      name={[field.name, "name"]}
                      label={
                        <span className="font-semibold text-sm">
                          Certification Name
                        </span>
                      }
                      rules={[
                        { required: true, message: "Please enter certification name" },
                        { min: 2, message: "Name must be at least 2 characters" },
                      ]}
                    >
                      <Input
                        placeholder="e.g. FCPS, MRCP, Board Certification"
                        className="!rounded-lg"
                        size="large"
                      />
                    </Form.Item>

                    {/* issuer */}
                    <Form.Item
                      name={[field.name, "issuer"]}
                      label={
                        <span className="font-semibold text-sm">
                          Issuing Organization
                        </span>
                      }
                      rules={[
                        { required: true, message: "Please enter issuing organization" },
                        { min: 2, message: "Issuer must be at least 2 characters" },
                      ]}
                    >
                      <Input
                        placeholder="e.g. College of Physicians and Surgeons Pakistan"
                        className="!rounded-lg"
                        size="large"
                      />
                    </Form.Item>

                    {/* year */}
                    <Form.Item
                      name={[field.name, "year"]}
                      label={
                        <span className="font-semibold text-sm">
                          Year Obtained
                        </span>
                      }
                      rules={[
                        { required: true, message: "Please enter the year" },
                        {
                          validator: (_, value) => {
                            const year = Number(value);
                            const current = new Date().getFullYear();
                            if (!value || isNaN(year))
                              return Promise.reject("Please enter a valid year");
                            if (year < 1950 || year > current + 1)
                              return Promise.reject(
                                `Year must be between 1950 and ${current + 1}`
                              );
                            return Promise.resolve();
                          },
                        },
                      ]}
                    >
                      <Input
                        placeholder="e.g. 2020"
                        className="!rounded-lg"
                        size="large"
                        maxLength={4}
                      />
                    </Form.Item>

                    {/* document upload */}
                    <div>
                      <div className="mb-2">
  <span className="text-red-500 mr-1">*</span>
  <Text className="font-semibold text-sm">
    Upload Document
  </Text>
  <span className="text-slate-400 font-normal text-sm ml-1">
    (PDF, DOC, DOCX — max 5MB)
  </span>
</div>

                      {uploadedFiles[index] ? (
                        // uploaded state
                        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                          {getFileIcon(uploadedFiles[index].documentType)}
                          <Text className="text-sm flex-1 truncate">
                            {uploadedFiles[index].originalName}
                          </Text>
                          <CheckCircleOutlined className="text-green-500" />
                          <Button
                            type="text"
                            size="small"
                            danger
                            onClick={() =>
                              setUploadedFiles((prev) => {
                                const updated = { ...prev };
                                delete updated[index];
                                return updated;
                              })
                            }
                          >
                            Remove
                          </Button>
                        </div>
                      ) : (
                        // upload button
                        <Upload
                          accept=".pdf,.doc,.docx"
                          showUploadList={false}
                          beforeUpload={(file) =>
                            handleFileUpload(file, index)
                          }
                        >
                          <Button
                            icon={
                              uploadingIndex === index ? (
                                <Spin size="small" />
                              ) : (
                                <UploadOutlined />
                              )
                            }
                            className="!rounded-lg"
                            disabled={uploadingIndex === index}
                          >
                            {uploadingIndex === index
                              ? "Uploading..."
                              : "Upload Document"}
                          </Button>
                        </Upload>
                      )}
                    </div>
                  </div>
                ))}

                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={() => add({ name: "", issuer: "", year: "" })}
                  className="!rounded-lg w-full mt-1"
                  size="large"
                >
                  Add Another Certification
                </Button>
              </>
            )}
          </Form.List>

          <div className="flex gap-3 mt-6">
            <Button
              size="large"
              className="!rounded-lg"
              onClick={() => navigate(getDoctorOnboardingPath("education"))}
              disabled={loading}
            >
              Back
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="!rounded-lg"
              loading={loading}
            >
              Save and Continue
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}