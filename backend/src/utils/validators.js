export const validateEmail = (email) => {
  const re = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return re.test(password);
};

export const validateAgentName = (name) => {
  return name && name.trim().length >= 3 && name.trim().length <= 100;
};

export const validateCategory = (category) => {
  const validCategories = ['Content', 'Analysis', 'Development', 'Marketing', 'Other'];
  return validCategories.includes(category);
};
