import api from "./api";

export interface FieldOption {
  id?: number;
  field_id?: number;
  option_text: string;
  option_value: string;
  sort_order: number;
}

export interface SurveyField {
  id?: number;
  survey_id?: number;
  section_id?: number;
  field_label: string;
  field_type: 'text' | 'textarea' | 'number' | 'select' | 'radio' | 'checkbox' | 'date' | 'email' | 'tel';
  placeholder?: string;
  is_required: boolean;
  sort_order: number;
  validation_rules?: object;
  field_options?: FieldOption[];
}

export interface SurveySection {
  id?: number;
  survey_id?: number;
  title: string;
  description?: string;
  sort_order: number;
  fields?: SurveyField[];
}

export interface Survey {
  id?: number;
  title: string;
  description?: string;
  status: 'draft' | 'published' | 'paused' | 'closed' | 'archived';
  slug?: string;
  is_public: boolean;
  start_date?: string;
  end_date?: string;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
  sections?: SurveySection[];
  creator?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface SurveyResponse {
  id?: number;
  survey_id: number;
  respondent_name?: string;
  respondent_email?: string;
  school_id?: number;
  status: 'draft' | 'submitted';
  submitted_at?: string;
  response_values?: ResponseValue[];
}

export interface ResponseValue {
  id?: number;
  response_id: number;
  field_id: number;
  field_value: string;
}

export interface SurveysResponse {
  total: number;
  message: string;
  data: {
    list: Survey[];
    pagination: {
      total: number;
      per_page: number;
      current_page: number;
      last_page: number;
    };
  };
}

export interface SurveyDetailResponse {
  message: string;
  data: {
    survey: Survey;
  };
}

export interface SurveyStructureResponse {
  message: string;
  data: {
    survey: Survey;
  };
}

export interface SurveyResponsesResponse {
  total: number;
  message: string;
  data: {
    responses: SurveyResponse[];
    pagination: {
      total: number;
      per_page: number;
      current_page: number;
      last_page: number;
    };
  };
}

export interface SurveyAnalyticsResponse {
  message: string;
  data: {
    overview: {
      total_responses: number;
      completion_rate: number;
      avg_completion_time: number;
      response_trend: Array<{ date: string; count: number }>;
    };
    field_analytics: Array<{
      field_id: number;
      field_label: string;
      field_type: string;
      response_count: number;
      values: Array<{ value: string; count: number; percentage: number }>;
    }>;
  };
}

// Survey Services
export const surveyServices = {
  // Get all surveys
  getSurveys: async (params?: {
    search?: string;
    status?: string;
    per_page?: number;
    page?: number;
  }) => {
    const response = await api.get<SurveysResponse>("/surveys", { params });
    return response.data;
  },

  // Get single survey
  getSurvey: async (id: number) => {
    const response = await api.get<SurveyDetailResponse>(`/surveys/${id}`);
    return response.data;
  },

  // Get survey structure with nested data
  getSurveyStructure: async (id: number) => {
    const response = await api.get<SurveyStructureResponse>(`/surveys/${id}/structure`);
    return response.data;
  },

  // Create survey
  createSurvey: async (data: Partial<Survey>) => {
    const response = await api.post<SurveyDetailResponse>("/surveys", data);
    return response.data;
  },

  // Update survey
  updateSurvey: async (id: number, data: Partial<Survey>) => {
    const response = await api.put<SurveyDetailResponse>(`/surveys/${id}`, data);
    return response.data;
  },

  // Delete survey
  deleteSurvey: async (id: number) => {
    const response = await api.delete(`/surveys/${id}`);
    return response.data;
  },

  // Survey status management
  publishSurvey: async (id: number) => {
    const response = await api.post<SurveyDetailResponse>(`/surveys/${id}/publish`);
    return response.data;
  },

  pauseSurvey: async (id: number) => {
    const response = await api.post<SurveyDetailResponse>(`/surveys/${id}/pause`);
    return response.data;
  },

  closeSurvey: async (id: number) => {
    const response = await api.post<SurveyDetailResponse>(`/surveys/${id}/close`);
    return response.data;
  },

  archiveSurvey: async (id: number) => {
    const response = await api.post<SurveyDetailResponse>(`/surveys/${id}/archive`);
    return response.data;
  },

  duplicateSurvey: async (id: number) => {
    const response = await api.post<SurveyDetailResponse>(`/surveys/${id}/duplicate`);
    return response.data;
  },

  // Update survey structure
  updateSurveyStructure: async (id: number, data: { sections: SurveySection[] }) => {
    const response = await api.post<SurveyDetailResponse>(`/surveys/${id}/structure`, data);
    return response.data;
  },
};

// Survey Section Services
export const surveySectionServices = {
  // Get sections for a survey
  getSections: async (surveyId: number) => {
    const response = await api.get(`/surveys/${surveyId}/sections`);
    return response.data;
  },

  // Create section
  createSection: async (surveyId: number, data: Partial<SurveySection>) => {
    const response = await api.post(`/surveys/${surveyId}/sections`, data);
    return response.data;
  },

  // Update section
  updateSection: async (surveyId: number, sectionId: number, data: Partial<SurveySection>) => {
    const response = await api.put(`/surveys/${surveyId}/sections/${sectionId}`, data);
    return response.data;
  },

  // Delete section
  deleteSection: async (surveyId: number, sectionId: number) => {
    const response = await api.delete(`/surveys/${surveyId}/sections/${sectionId}`);
    return response.data;
  },

  // Reorder sections
  reorderSections: async (surveyId: number, sectionsOrder: Array<{ id: number; sort_order: number }>) => {
    const response = await api.post(`/surveys/${surveyId}/sections/reorder`, { sections: sectionsOrder });
    return response.data;
  },
};

// Survey Field Services
export const surveyFieldServices = {
  // Get fields for a survey
  getFields: async (surveyId: number) => {
    const response = await api.get(`/surveys/${surveyId}/fields`);
    return response.data;
  },

  // Create field
  createField: async (surveyId: number, data: Partial<SurveyField>) => {
    const response = await api.post(`/surveys/${surveyId}/fields`, data);
    return response.data;
  },

  // Update field
  updateField: async (surveyId: number, fieldId: number, data: Partial<SurveyField>) => {
    const response = await api.put(`/surveys/${surveyId}/fields/${fieldId}`, data);
    return response.data;
  },

  // Delete field
  deleteField: async (surveyId: number, fieldId: number) => {
    const response = await api.delete(`/surveys/${surveyId}/fields/${fieldId}`);
    return response.data;
  },

  // Reorder fields
  reorderFields: async (surveyId: number, fieldsOrder: Array<{ id: number; sort_order: number }>) => {
    const response = await api.post(`/surveys/${surveyId}/fields/reorder`, { fields: fieldsOrder });
    return response.data;
  },

  // Field options management
  addFieldOption: async (fieldId: number, data: Partial<FieldOption>) => {
    const response = await api.post(`/surveys/fields/${fieldId}/options`, data);
    return response.data;
  },

  updateFieldOption: async (fieldId: number, optionId: number, data: Partial<FieldOption>) => {
    const response = await api.put(`/surveys/fields/${fieldId}/options/${optionId}`, data);
    return response.data;
  },

  deleteFieldOption: async (fieldId: number, optionId: number) => {
    const response = await api.delete(`/surveys/fields/${fieldId}/options/${optionId}`);
    return response.data;
  },
};

// Survey Response Services
export const surveyResponseServices = {
  // Get responses for a survey
  getResponses: async (surveyId: number, params?: {
    status?: string;
    school_id?: number;
    per_page?: number;
    page?: number;
  }) => {
    const response = await api.get<SurveyResponsesResponse>(`/surveys/${surveyId}/responses`, { params });
    return response.data;
  },

  // Get single response
  getResponse: async (surveyId: number, responseId: number) => {
    const response = await api.get(`/surveys/${surveyId}/responses/${responseId}`);
    return response.data;
  },

  // Create response
  createResponse: async (surveyId: number, data: Partial<SurveyResponse>) => {
    const response = await api.post(`/surveys/${surveyId}/responses`, data);
    return response.data;
  },

  // Update response
  updateResponse: async (surveyId: number, responseId: number, data: Partial<SurveyResponse>) => {
    const response = await api.put(`/surveys/${surveyId}/responses/${responseId}`, data);
    return response.data;
  },

  // Delete response
  deleteResponse: async (surveyId: number, responseId: number) => {
    const response = await api.delete(`/surveys/${surveyId}/responses/${responseId}`);
    return response.data;
  },

  // Submit response (public endpoint)
  submitResponse: async (surveyId: number, data: {
    respondent_name?: string;
    respondent_email?: string;
    school_id?: number;
    response_values: Array<{ field_id: number; field_value: string }>;
  }) => {
    const response = await api.post(`/surveys/${surveyId}/submit`, data);
    return response.data;
  },

  // Save progress (public endpoint)
  saveProgress: async (surveyId: number, data: {
    respondent_name?: string;
    respondent_email?: string;
    school_id?: number;
    response_values: Array<{ field_id: number; field_value: string }>;
  }) => {
    const response = await api.post(`/surveys/${surveyId}/save-progress`, data);
    return response.data;
  },

  // Get school responses
  getSchoolResponses: async (surveyId: number, schoolId: number, params?: {
    per_page?: number;
    page?: number;
  }) => {
    const response = await api.get(`/surveys/${surveyId}/schools/${schoolId}/responses`, { params });
    return response.data;
  },
};

// Survey Analytics Services
export const surveyAnalyticsServices = {
  // Get survey overview analytics
  getOverview: async (surveyId: number) => {
    const response = await api.get<SurveyAnalyticsResponse>(`/surveys/${surveyId}/analytics`);
    return response.data;
  },

  // Get response analytics
  getResponseAnalytics: async (surveyId: number) => {
    const response = await api.get(`/surveys/${surveyId}/analytics/responses`);
    return response.data;
  },

  // Get field analytics
  getFieldAnalytics: async (surveyId: number) => {
    const response = await api.get(`/surveys/${surveyId}/analytics/fields`);
    return response.data;
  },

  // Get school analytics
  getSchoolAnalytics: async (surveyId: number) => {
    const response = await api.get(`/surveys/${surveyId}/analytics/schools`);
    return response.data;
  },

  // Get school-specific analytics
  getSchoolSpecificAnalytics: async (surveyId: number, schoolId: number) => {
    const response = await api.get(`/surveys/${surveyId}/schools/${schoolId}/analytics`);
    return response.data;
  },

  // Export analytics
  exportAnalytics: async (surveyId: number, format: 'csv' | 'xlsx' = 'csv') => {
    const response = await api.get(`/surveys/${surveyId}/analytics/export`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },
};

// Public Survey Services (for respondents)
export const publicSurveyServices = {
  // Get public survey by slug
  getPublicSurvey: async (slug: string) => {
    const response = await api.get(`/public/surveys/${slug}`);
    return response.data;
  },

  // Submit public response
  submitPublicResponse: async (slug: string, data: {
    respondent_name?: string;
    respondent_email?: string;
    school_id?: number;
    response_values: Array<{ field_id: number; field_value: string }>;
  }) => {
    const response = await api.post(`/public/surveys/${slug}/submit`, data);
    return response.data;
  },

  // Save public progress
  savePublicProgress: async (slug: string, data: {
    respondent_name?: string;
    respondent_email?: string;
    school_id?: number;
    response_values: Array<{ field_id: number; field_value: string }>;
  }) => {
    const response = await api.post(`/public/surveys/${slug}/save-progress`, data);
    return response.data;
  },
};