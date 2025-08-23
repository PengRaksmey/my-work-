import api from "./api";

// Types for Survey API
export interface Survey {
  id: number;
  title: string;
  description?: string;
  slug: string;
  status: 'draft' | 'active' | 'closed' | 'archived';
  is_public: boolean;
  created_by: number;
  creator?: {
    id: number;
    name: string;
    email: string;
  };
  sections?: SurveySection[];
  fields?: SurveyField[];
  created_at: string;
  updated_at: string;
}

export interface SurveySection {
  id: number;
  survey_id: number;
  parent_id?: number;
  title: string;
  description?: string;
  sort_order: number;
  is_required: boolean;
  is_active: boolean;
  children?: SurveySection[];
  fields?: SurveyField[];
  created_at: string;
  updated_at: string;
}

export interface SurveyField {
  id: number;
  survey_id: number;
  section_id?: number;
  field_key: string;
  label: string;
  type: 'text' | 'textarea' | 'email' | 'number' | 'select' | 'radio' | 'checkbox' | 'date' | 'file';
  is_required: boolean;
  sort_order: number;
  options?: FieldOption[];
  section?: SurveySection;
  created_at: string;
  updated_at: string;
}

export interface FieldOption {
  id: number;
  field_id: number;
  option_key: string;
  label: string;
  value: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SurveyResponse {
  id: number;
  survey_id: number;
  respondent_id?: number;
  school_id: number;
  status: 'in_progress' | 'completed';
  completed_at?: string;
  respondent?: {
    id: number;
    name: string;
    email: string;
  };
  school?: {
    id: number;
    name: string;
    school_id: string;
  };
  values?: ResponseValue[];
  created_at: string;
  updated_at: string;
}

export interface ResponseValue {
  id: number;
  response_id: number;
  field_id: number;
  option_id?: number;
  value: string;
  field?: SurveyField;
  option?: FieldOption;
  created_at: string;
  updated_at: string;
}

export interface SurveyAnalytics {
  total_responses: number;
  completed_responses: number;
  completion_rate: number;
  today_responses: number;
  week_responses: number;
  school_stats: Array<{
    school: {
      id: number;
      name: string;
    };
    total_responses: number;
    completed_responses: number;
    completion_rate: number;
  }>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

// Survey CRUD Operations
export const getSurveys = async (params?: {
  page?: number;
  per_page?: number;
  status?: string;
  search?: string;
}) => {
  let url = '/surveys';
  const queryParams = new URLSearchParams();
  
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
  if (params?.status) queryParams.append('status', params.status);
  if (params?.search) queryParams.append('search', params.search);
  
  if (queryParams.toString()) {
    url += `?${queryParams.toString()}`;
  }
  
  const response = await api.get(url);
  return response.data;
};

export const getSurvey = async (surveyId: number) => {
  const response = await api.get(`/surveys/${surveyId}`);
  return response.data;
};

export const createSurvey = async (data: {
  title: string;
  description?: string;
  is_public?: boolean;
}) => {
  const response = await api.post('/surveys', data);
  return response.data;
};

export const updateSurvey = async (surveyId: number, data: {
  title?: string;
  description?: string;
  is_public?: boolean;
}) => {
  const response = await api.put(`/surveys/${surveyId}`, data);
  return response.data;
};

export const deleteSurvey = async (surveyId: number) => {
  const response = await api.delete(`/surveys/${surveyId}`);
  return response.data;
};

// Survey Status Management
export const publishSurvey = async (surveyId: number) => {
  const response = await api.post(`/surveys/${surveyId}/publish`);
  return response.data;
};

export const pauseSurvey = async (surveyId: number) => {
  const response = await api.post(`/surveys/${surveyId}/pause`);
  return response.data;
};

export const closeSurvey = async (surveyId: number) => {
  const response = await api.post(`/surveys/${surveyId}/close`);
  return response.data;
};

export const archiveSurvey = async (surveyId: number) => {
  const response = await api.post(`/surveys/${surveyId}/archive`);
  return response.data;
};

export const duplicateSurvey = async (surveyId: number) => {
  const response = await api.post(`/surveys/${surveyId}/duplicate`);
  return response.data;
};

// Survey Structure Management
export const getSurveyStructure = async (surveyId: number) => {
  const response = await api.get(`/surveys/${surveyId}/structure`);
  return response.data;
};

export const updateSurveyStructure = async (surveyId: number, data: Record<string, unknown>) => {
  const response = await api.post(`/surveys/${surveyId}/structure`, data);
  return response.data;
};

// Survey Sections Management
export const getSurveySections = async (surveyId: number) => {
  const response = await api.get(`/surveys/${surveyId}/sections`);
  return response.data;
};

export const getSurveySection = async (surveyId: number, sectionId: number) => {
  const response = await api.get(`/surveys/${surveyId}/sections/${sectionId}`);
  return response.data;
};

export const createSurveySection = async (surveyId: number, data: {
  parent_id?: number;
  title: string;
  description?: string;
  sort_order?: number;
  is_required?: boolean;
}) => {
  const response = await api.post(`/surveys/${surveyId}/sections`, data);
  return response.data;
};

export const updateSurveySection = async (surveyId: number, sectionId: number, data: {
  title?: string;
  description?: string;
  sort_order?: number;
  is_required?: boolean;
  is_active?: boolean;
}) => {
  const response = await api.put(`/surveys/${surveyId}/sections/${sectionId}`, data);
  return response.data;
};

export const deleteSurveySection = async (surveyId: number, sectionId: number) => {
  const response = await api.delete(`/surveys/${surveyId}/sections/${sectionId}`);
  return response.data;
};

export const reorderSurveySections = async (surveyId: number, sections: Array<{
  id: number;
  sort_order: number;
}>) => {
  const response = await api.post(`/surveys/${surveyId}/sections/reorder`, { sections });
  return response.data;
};

// Survey Fields Management
export const getSurveyFields = async (surveyId: number) => {
  const response = await api.get(`/surveys/${surveyId}/fields`);
  return response.data;
};

export const getSurveyField = async (surveyId: number, fieldId: number) => {
  const response = await api.get(`/surveys/${surveyId}/fields/${fieldId}`);
  return response.data;
};

export const createSurveyField = async (surveyId: number, data: {
  section_id?: number;
  label: string;
  type: 'text' | 'textarea' | 'email' | 'number' | 'select' | 'radio' | 'checkbox' | 'date' | 'file';
  is_required?: boolean;
  sort_order?: number;
}) => {
  const response = await api.post(`/surveys/${surveyId}/fields`, data);
  return response.data;
};

export const updateSurveyField = async (surveyId: number, fieldId: number, data: {
  label?: string;
  type?: 'text' | 'textarea' | 'email' | 'number' | 'select' | 'radio' | 'checkbox' | 'date' | 'file';
  is_required?: boolean;
  sort_order?: number;
}) => {
  const response = await api.put(`/surveys/${surveyId}/fields/${fieldId}`, data);
  return response.data;
};

export const deleteSurveyField = async (surveyId: number, fieldId: number) => {
  const response = await api.delete(`/surveys/${surveyId}/fields/${fieldId}`);
  return response.data;
};

export const reorderSurveyFields = async (surveyId: number, fields: Array<{
  id: number;
  sort_order: number;
}>) => {
  const response = await api.post(`/surveys/${surveyId}/fields/reorder`, { fields });
  return response.data;
};

// Field Options Management
export const addFieldOption = async (fieldId: number, data: {
  option_key: string;
  label: string;
  value?: string;
  sort_order?: number;
}) => {
  const response = await api.post(`/surveys/fields/${fieldId}/options`, data);
  return response.data;
};

export const updateFieldOption = async (fieldId: number, optionId: number, data: {
  label?: string;
  value?: string;
  sort_order?: number;
  is_active?: boolean;
}) => {
  const response = await api.put(`/surveys/fields/${fieldId}/options/${optionId}`, data);
  return response.data;
};

export const deleteFieldOption = async (fieldId: number, optionId: number) => {
  const response = await api.delete(`/surveys/fields/${fieldId}/options/${optionId}`);
  return response.data;
};

// Survey Responses Management
export const getSurveyResponses = async (surveyId: number, params?: {
  page?: number;
  per_page?: number;
  status?: string;
  school_id?: number;
  date_from?: string;
  date_to?: string;
}) => {
  let url = `/surveys/${surveyId}/responses`;
  const queryParams = new URLSearchParams();
  
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
  if (params?.status) queryParams.append('status', params.status);
  if (params?.school_id) queryParams.append('school_id', params.school_id.toString());
  if (params?.date_from) queryParams.append('date_from', params.date_from);
  if (params?.date_to) queryParams.append('date_to', params.date_to);
  
  if (queryParams.toString()) {
    url += `?${queryParams.toString()}`;
  }
  
  const response = await api.get(url);
  return response.data;
};

export const getSurveyResponse = async (surveyId: number, responseId: number) => {
  const response = await api.get(`/surveys/${surveyId}/responses/${responseId}`);
  return response.data;
};

export const createSurveyResponse = async (surveyId: number, data: {
  school_id: number;
  responses: Record<string, unknown>;
}) => {
  const response = await api.post(`/surveys/${surveyId}/responses`, data);
  return response.data;
};

export const updateSurveyResponse = async (surveyId: number, responseId: number, data: {
  responses: Record<string, unknown>;
}) => {
  const response = await api.put(`/surveys/${surveyId}/responses/${responseId}`, data);
  return response.data;
};

export const deleteSurveyResponse = async (surveyId: number, responseId: number) => {
  const response = await api.delete(`/surveys/${surveyId}/responses/${responseId}`);
  return response.data;
};

// Survey Submission (for respondents)
export const submitSurvey = async (surveyId: number, data: {
  school_id: number;
  responses: Record<string, unknown>;
}) => {
  const response = await api.post(`/surveys/${surveyId}/submit`, data);
  return response.data;
};

export const saveProgressSurvey = async (surveyId: number, data: {
  response_id?: number;
  school_id: number;
  responses: Record<string, unknown>;
}) => {
  const response = await api.post(`/surveys/${surveyId}/save-progress`, data);
  return response.data;
};

// School-specific Responses
export const getSchoolResponses = async (surveyId: number, schoolId: number) => {
  const response = await api.get(`/surveys/${surveyId}/schools/${schoolId}/responses`);
  return response.data;
};

// Survey Analytics
export const getSurveyAnalytics = async (surveyId: number) => {
  const response = await api.get(`/surveys/${surveyId}/analytics`);
  return response.data;
};

export const getSurveyResponseAnalytics = async (surveyId: number, params?: {
  days?: number;
}) => {
  let url = `/surveys/${surveyId}/analytics/responses`;
  if (params?.days) {
    url += `?days=${params.days}`;
  }
  const response = await api.get(url);
  return response.data;
};

export const getSurveyFieldAnalytics = async (surveyId: number) => {
  const response = await api.get(`/surveys/${surveyId}/analytics/fields`);
  return response.data;
};

export const getSurveySchoolAnalytics = async (surveyId: number) => {
  const response = await api.get(`/surveys/${surveyId}/analytics/schools`);
  return response.data;
};

export const getSchoolSpecificAnalytics = async (surveyId: number, schoolId: number) => {
  const response = await api.get(`/surveys/${surveyId}/schools/${schoolId}/analytics`);
  return response.data;
};

export const exportSurveyData = async (surveyId: number, params?: {
  format?: 'csv' | 'xlsx' | 'json';
  school_id?: number;
}) => {
  let url = `/surveys/${surveyId}/analytics/export`;
  const queryParams = new URLSearchParams();
  
  if (params?.format) queryParams.append('format', params.format);
  if (params?.school_id) queryParams.append('school_id', params.school_id.toString());
  
  if (queryParams.toString()) {
    url += `?${queryParams.toString()}`;
  }
  
  const response = await api.get(url);
  return response.data;
};

// Public Survey Access (for public surveys)
export const getPublicSurvey = async (slug: string) => {
  const response = await api.get(`/public/surveys/${slug}`);
  return response.data;
};

export const submitPublicSurvey = async (slug: string, data: {
  school_id: number;
  responses: Record<string, unknown>;
}) => {
  const response = await api.post(`/public/surveys/${slug}/submit`, data);
  return response.data;
};

export const savePublicSurveyProgress = async (slug: string, data: {
  response_id?: number;
  school_id: number;
  responses: Record<string, unknown>;
}) => {
  const response = await api.post(`/public/surveys/${slug}/save-progress`, data);
  return response.data;
};

// FormBuilder-specific endpoints
export const getFormStructure = async (surveyId: number) => {
  const response = await api.get(`/surveys/${surveyId}/form-structure`);
  return response.data;
};

export const saveFormStructure = async (surveyId: number, data: {
  title?: string;
  description?: string;
  form_fields: Array<{
    id?: string;
    type: string;
    label: string;
    description?: string;
    placeholder?: string;
    required?: boolean;
    multiple?: boolean;
    validation?: Record<string, unknown>;
    conditionalLogic?: Record<string, unknown>;
    settings?: Record<string, unknown>;
    defaultValue?: string;
    helpText?: string;
    minLength?: number;
    maxLength?: number;
    minValue?: number;
    maxValue?: number;
    pattern?: string;
    options?: Array<{
      id?: string;
      label: string;
      value: string;
      description?: string;
      isDefault?: boolean;
      conditionalLogic?: Record<string, unknown>;
      metadata?: Record<string, unknown>;
    }>;
  }>;
}) => {
  const response = await api.post(`/surveys/${surveyId}/form-structure`, data);
  return response.data;
};