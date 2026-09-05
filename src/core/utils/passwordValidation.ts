export interface PasswordValidationRuleItem {
  id: string;
  label: string;
  isValid: boolean;
}

export interface PasswordValidationResult {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
  isValid: boolean;
  rules: PasswordValidationRuleItem[];
  errorMessage: string | null;
}

/**
 * Validates a password against standard system-wide registration rules:
 * - At least 8 characters
 * - At least one uppercase letter (A-Z)
 * - At least one lowercase letter (a-z)
 * - At least one number (0-9)
 * - At least one special character (!@#$%^&*(),.?":{}|<>)
 */
export const checkPasswordRules = (password: string): PasswordValidationResult => {
  const minLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const isValid = minLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar;

  let errorMessage: string | null = null;
  if (!minLength) {
    errorMessage = 'Password must be at least 8 characters long';
  } else if (!hasUppercase) {
    errorMessage = 'Password must contain at least one uppercase letter';
  } else if (!hasLowercase) {
    errorMessage = 'Password must contain at least one lowercase letter';
  } else if (!hasNumber) {
    errorMessage = 'Password must contain at least one number';
  } else if (!hasSpecialChar) {
    errorMessage = 'Password must contain at least one special character';
  }

  const rules: PasswordValidationRuleItem[] = [
    { id: 'length', label: 'At least 8 characters', isValid: minLength },
    { id: 'uppercase', label: 'One uppercase letter (A-Z)', isValid: hasUppercase },
    { id: 'lowercase', label: 'One lowercase letter (a-z)', isValid: hasLowercase },
    { id: 'number', label: 'One number (0-9)', isValid: hasNumber },
    { id: 'special', label: 'One special character (!@#$%^&*)', isValid: hasSpecialChar },
  ];

  return {
    minLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecialChar,
    isValid,
    rules,
    errorMessage,
  };
};

export const getPasswordValidationError = (password: string): string | null => {
  return checkPasswordRules(password).errorMessage;
};
