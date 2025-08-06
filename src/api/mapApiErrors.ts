export const mapApiErrorsToForm = (fieldErrors: Record<string, any>) => {
  return Object.entries(fieldErrors).map(([name, meta]: any) => ({
    name,
    errors: [meta.help],
  }));
};

export const mapApiErrors = (error: any) => {
  if (error.response) {
    // Server responded with error status
    const { data, status } = error.response;
    
    switch (status) {
      case 400:
        return new Error(data.message || 'Bad request');
      case 401:
        return new Error('Unauthorized - please login again');
      case 403:
        return new Error('Access denied');
      case 404:
        return new Error('Resource not found');
      case 422:
        if (data.errors) {
          const errorMessages = Object.values(data.errors).flat();
          return new Error(errorMessages.join(', '));
        }
        return new Error(data.message || 'Validation error');
      case 500:
        return new Error('Server error - please try again later');
      default:
        return new Error(data.message || 'An error occurred');
    }
  } else if (error.request) {
    // Request was made but no response received
    return new Error('Network error - please check your connection');
  } else {
    // Something else happened
    return new Error(error.message || 'An unexpected error occurred');
  }
};
