export const applyBackendFormErrors = (form, fieldErrors) => {
  if (!form || !fieldErrors || typeof fieldErrors !== "object") {
    return;
  }

  const formErrors = Object.entries(fieldErrors).map(([fieldName, value]) => ({
    name: fieldName,
    errors: Array.isArray(value) ? value : [String(value)],
  }));

  form.setFields(formErrors);
};