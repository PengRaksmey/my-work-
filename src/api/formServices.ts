import api from "./api";

export interface FormOption {
  id?: number;
  question_id?: number;
  option_text: string;
  value: string;
  sort_order: number;
}

export interface Question {
  id?: number;
  question_group_id?: number;
  question_text: string;
  description?: string;
  answer_type:
    | "text"
    | "textarea"
    | "number"
    | "select_one"
    | "radio"
    | "select_multiple";
  is_required: boolean;
  sort_order: number;
  options?: FormOption[];
}

export interface QuestionGroup {
  id?: number;
  parent_id?: number;
  form_id?: number;
  title: string;
  description?: string;
  sort_order: number;
  children?: QuestionGroup[];
  questions?: Question[];
}

export interface FormData {
  id?: number;
  title: string;
  description?: string;
  create_by: number;
  creator?: {
    id: number;
    name: string;
    email: string;
  };
  question_groups?: QuestionGroup[];
  created_at?: string;
  updated_at?: string;
}

export interface FormStructureResponse {
  message: string;
  data: {
    form: FormData;
  };
}

export interface FormsResponse {
  total: number;
  message: string;
  data: {
    list: FormData[];
    pagination: {
      total: number;
      per_page: number;
      current_page: number;
      last_page: number;
    };
  };
}

export interface FormResponse {
  message: string;
  data: {
    form: FormData;
  };
}

export interface QuestionGroupResponse {
  message: string;
  data: {
    question_group: QuestionGroup;
  };
}

export interface QuestionResponse {
  message: string;
  data: {
    question: Question;
  };
}

export interface QuestionOptionResponse {
  message: string;
  data: {
    question_option: FormOption;
  };
}

// Form Services
export const formServices = {
  // Get all forms
  getForms: async (params?: {
    search?: string;
    per_page?: number;
    page?: number;
  }) => {
    const response = await api.get<FormsResponse>("/forms", { params });
    return response.data;
  },

  // Get single form
  getForm: async (id: number) => {
    const response = await api.get<FormResponse>(`/forms/${id}`);
    return response.data;
  },

  // Get form structure with nested data
  getFormStructure: async (id: number) => {
    const response = await api.get<FormStructureResponse>(
      `/forms/${id}/structure`
    );
    return response.data;
  },

  // Create form
  createForm: async (data: Partial<FormData>) => {
    const response = await api.post<FormResponse>("/forms", data);
    return response.data;
  },

  // Update form
  updateForm: async (id: number, data: Partial<FormData>) => {
    const response = await api.put<FormResponse>(`/forms/${id}`, data);
    return response.data;
  },

  // Delete form
  deleteForm: async (id: number) => {
    const response = await api.delete(`/forms/${id}`);
    return response.data;
  },
};

// Question Group Services
export const questionGroupServices = {
  // Create question group
  createQuestionGroup: async (data: Partial<QuestionGroup>) => {
    const response = await api.post<QuestionGroupResponse>(
      "/question-groups",
      data
    );
    return response.data;
  },

  // Update question group
  updateQuestionGroup: async (id: number, data: Partial<QuestionGroup>) => {
    const response = await api.put<QuestionGroupResponse>(
      `/question-groups/${id}`,
      data
    );
    return response.data;
  },

  // Delete question group
  deleteQuestionGroup: async (id: number) => {
    const response = await api.delete(`/question-groups/${id}`);
    return response.data;
  },
};

// Question Services
export const questionServices = {
  // Create question
  createQuestion: async (data: Partial<Question>) => {
    const response = await api.post<QuestionResponse>("/questions", data);
    return response.data;
  },

  // Update question
  updateQuestion: async (id: number, data: Partial<Question>) => {
    const response = await api.put<QuestionResponse>(`/questions/${id}`, data);
    return response.data;
  },

  // Delete question
  deleteQuestion: async (id: number) => {
    const response = await api.delete(`/questions/${id}`);
    return response.data;
  },
};

// Question Option Services
export const questionOptionServices = {
  // Create question option
  createQuestionOption: async (data: Partial<FormOption>) => {
    const response = await api.post<QuestionOptionResponse>(
      "/question-options",
      data
    );
    return response.data;
  },

  // Update question option
  updateQuestionOption: async (id: number, data: Partial<FormOption>) => {
    const response = await api.put<QuestionOptionResponse>(
      `/question-options/${id}`,
      data
    );
    return response.data;
  },

  // Delete question option
  deleteQuestionOption: async (id: number) => {
    const response = await api.delete(`/question-options/${id}`);
    return response.data;
  },
};
