export const mapApiErrorsToForm = (fieldErrors: Record<string, any>) => {
  return Object.entries(fieldErrors).map(([name, meta]: any) => ({
    name,
    errors: [meta.help],
  }));
};
