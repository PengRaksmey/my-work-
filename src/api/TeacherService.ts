// services/TeacherService.ts
import axios from "axios";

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

export const TeacherService = {
  async checkDataExists(): Promise<boolean> {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("សូមចូលប្រើប្រាស់ជាមុនសិន");

    const response = await axios.get("http://localhost:8000/api/teacher", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.exists;
  },

  async fetchTeacherTypes(): Promise<FieldDef[]> {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("សូមចូលប្រើប្រាស់ជាមុនសិន");

    const response = await axios.get("http://localhost:8000/api/teachertype", {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data.data.map((type: any) => ({
      label: type.name,
      total: `total_${type.id}`,
      female: `female_${type.id}`,
      typeId: type.id,
    }));
  },

  async fetchTeachers(): Promise<ExistingTeacher[]> {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("សូមចូលប្រើប្រាស់ជាមុនសិន");

    const response = await axios.get("http://localhost:8000/api/teacher?per_page=100", {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data.data.list;
  },

  async createTeachers(payload: { type_id: number; total_teacher: number; female_teacher: number }[]) {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("សូមចូលប្រើប្រាស់ជាមុនសិន");

    await axios.post("http://localhost:8000/api/teacher", payload, {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
  },

  async updateTeacher(id: number, payload: { total_teacher: number; female_teacher: number }) {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("សូមចូលប្រើប្រាស់ជាមុនសិន");

    await axios.put(`http://localhost:8000/api/teacher/${id}`, payload, {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
  },
};
