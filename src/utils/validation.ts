import type { Account } from "@/stores/account";

export interface ValidationErrors {
  login?: string;
  password?: string;
}

export function validateAccount(account: Account): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!account.login || !account.login.trim()) {
    errors.login = "Логин обязателен";
  } else if (account.login.length > 100) {
    errors.login = "Логин не должен превышать 100 символов";
  }

  if (account.type === "Local") {
    if (!account.password) {
      errors.password = "Пароль обязателен для локальной записи";
    } else if (account.password.length > 100) {
      errors.password = "Пароль не должен превышать 100 символов";
    }
  }

  return errors;
}

export function isAccountValid(account: Account): boolean {
  return Object.keys(validateAccount(account)).length === 0;
}
