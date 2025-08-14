import React, { useEffect, useState } from "react";
import { Form } from "antd";
import { useAppSettings } from "../../contexts/useAppSettings";
import StatusAlert from "./components/StatusAlert";
import SectionHeader from "./components/SectionHeader";
import StaffFieldPair from "./components/StaffFieldPair";
import LoadingPanel from "./components/LoadingPanel";
import { TeacherService } from "../../api/TeacherService";

interface StaffData {
  [key: string]: number;
}

export interface FieldDef {
  label: string;
  total: string;
  female: string;
  typeId: number;
}

export interface ExistingTeacher {
  id: number;
  total_teacher: number;
  female_teacher: number;
  type_id: number;
}

const TeacherInformation: React.FC = () => {
  const [form] = Form.useForm();
  const [fieldDefs, setFieldDefs] = useState<FieldDef[]>([]);
  const [existingMap, setExistingMap] = useState<{ [key: number]: ExistingTeacher }>({});
  const [dataExists, setDataExists] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { resolvedTheme } = useAppSettings();

  const fontStyles = {
    fontFamily: "'Kantumruy Pro', sans-serif",
    sizes: { base: "18px", title: "32px", subtitle: "20px", loading: "16px" },
  } as const;

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Check if data exists
        const exists = await TeacherService.checkDataExists();
        setDataExists(exists);

        // Fetch teacher types
        const defs = await TeacherService.fetchTeacherTypes();
        setFieldDefs(defs);

        // Fetch existing teachers
        const teachers = await TeacherService.fetchTeachers();
        const exMap: { [key: number]: ExistingTeacher } = {};
        const formValues: StaffData = {};

        defs.forEach((def) => {
          const teacherFound = teachers.find((t) => t.type_id === def.typeId);
          if (teacherFound) {
            exMap[def.typeId] = teacherFound;
          }

          formValues[def.total] = teacherFound?.total_teacher || 0;
          formValues[def.female] = teacherFound?.female_teacher || 0;
        });

        setExistingMap(exMap);
        form.setFieldsValue(formValues);
      } catch (err: any) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [form]);

  const onFinish = async (values: StaffData) => {
    setLoading(true);
    setError(null);
    try {
      const payload = fieldDefs.map(({ typeId, total, female }) => ({
        type_id: typeId,
        total_teacher: values[total] ?? 0,
        female_teacher: values[female] ?? 0,
      }));

      if (!dataExists) {
        await TeacherService.createTeachers(payload);
        setDataExists(true);
      } else {
        await Promise.all(
          payload.map((p) => {
            const existing = existingMap[p.type_id];
            if (!existing) return; // skip if no existing record
            return TeacherService.updateTeacher(existing.id, {
              total_teacher: p.total_teacher,
              female_teacher: p.female_teacher,
            });
          })
        );
      }

      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && fieldDefs.length === 0) {
    return (
      <LoadingPanel
        resolvedTheme={resolvedTheme}
        fontFamily={fontStyles.fontFamily}
        fontSizePx={fontStyles.sizes.loading}
      />
    );
  }

  return (
    <>
      <SectionHeader
        title="ព័ត៌មានបុគ្គលិកគ្រូបង្រៀន"
        subtitle="បញ្ចូលនិងគ្រប់គ្រងទិន្នន័យគ្រូបង្រៀនរបស់សាលា"
        resolvedTheme={resolvedTheme}
        titleSizePx={fontStyles.sizes.title}
        subtitleSizePx={fontStyles.sizes.subtitle}
        fontFamily={fontStyles.fontFamily}
      />

      {submitSuccess && (
        <StatusAlert
          type="success"
          message="រក្សាទុកទិន្នន័យបានជោគជ័យ!"
          onClose={() => setSubmitSuccess(false)}
          resolvedTheme={resolvedTheme}
          fontFamily={fontStyles.fontFamily}
          fontSizePx={fontStyles.sizes.base}
        />
      )}

      {error && (
        <StatusAlert
          type="error"
          message={error}
          onClose={() => setError(null)}
          resolvedTheme={resolvedTheme}
          fontFamily={fontStyles.fontFamily}
          fontSizePx={fontStyles.sizes.base}
        />
      )}

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <div className="space-y-4">
          {fieldDefs.map(({ label, total, female, typeId }) => (
            <StaffFieldPair
              key={typeId}
              label={label}
              totalName={total}
              femaleName={female}
              form={form}
              resolvedTheme={resolvedTheme === "dark" ? "dark" : "light"}
            />
          ))}
        </div>

        <div className="flex justify-center mt-6">
          <button
            type="submit"
            disabled={loading}
            className={`flex items-center px-6 py-3 rounded-lg font-semibold ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : resolvedTheme === "dark"
                ? "bg-blue-600 hover:bg-blue-500"
                : "bg-blue-500 hover:bg-blue-600"
            } text-white transition-colors duration-200`}
            style={{ fontFamily: fontStyles.fontFamily, fontSize: fontStyles.sizes.base }}
          >
            {loading ? "កំពុងរក្សាទុក..." : "រក្សាទុកទិន្នន័យ"}
          </button>
        </div>
      </Form>
    </>
  );
};

export default TeacherInformation;
