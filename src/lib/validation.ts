export const createCommentSchema = {
  validate: (data: any) => {
    if (!data.content || data.content.length < 1 || data.content.length > 500) {
      return { isValid: false, errors: ['Comment is required and must be 1-500 characters'] };
    }
    return { isValid: true, errors: [] };
  }
};

export const createReviewSchema = {
  validate: (data: any) => {
    if (!data.rating || data.rating < 1 || data.rating > 5) {
      return { isValid: false, errors: ['Rating is required and must be 1-5'] };
    }
    if (data.comment && data.comment.length > 1000) {
      return { isValid: false, errors: ['Comment must be less than 1000 characters'] };
    }
    return { isValid: true, errors: [] };
  }
};

export const sanitizeInput = (input: string) => {
  // TODO: Implement input sanitization
  return input;
};

export const validateData = (data: any, schema: any) => {
  const result = schema.validate(data);
  return {
    success: result.isValid,
    data: result.isValid ? data : null,
    errors: result.errors,
  };
};