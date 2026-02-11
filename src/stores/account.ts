import { defineStore } from "pinia";
import { ref } from "vue";
import { validateAccount } from "@/utils/validation";

export interface AccountLabel {
  text: string;
}

export interface Account {
  id: string;
  labelInput: string;
  labels: { text: string }[]; // Массив объектов для меток
  type: "LDAP" | "Local";
  login: string;
  password: string | null;
  errors: {
    login?: string;
    password?: string;
  };
}

export const useAccountStore = defineStore(
  "account",
  () => {
    const accounts = ref<Account[]>([]);

    function generateId(): string {
      return Date.now().toString() + Math.random().toString(36).substr(2, 9);
    }

    function addAccount() {
      const newAccount: Account = {
        id: generateId(),
        labelInput: "",
        labels: [],
        type: "Local",
        login: "",
        password: "",
        errors: {},
      };
      accounts.value.push(newAccount);
    }

    function removeAccount(accountId: string) {
      accounts.value = accounts.value.filter((acc) => acc.id !== accountId);
    }

    function updateAccount(updatedAccount: Account) {
      if (!updatedAccount || typeof updatedAccount !== "object") {
        console.error("Invalid account data: not an object", updatedAccount);
        return;
      }

      if (!updatedAccount.id) {
        console.error("Invalid account data: missing id", updatedAccount);
        return;
      }

      const safeAccount: Account = {
        id: updatedAccount.id,
        labelInput: updatedAccount.labelInput || "",
        labels: updatedAccount.labels || [],
        type: updatedAccount.type || "Local",
        login: updatedAccount.login || "",
        password: updatedAccount.password || "",
        errors: updatedAccount.errors || {},
      };

      safeAccount.errors = validateAccount(safeAccount);
      const isValid = Object.keys(safeAccount.errors).length === 0;

      if (!isValid) {
        const index = accounts.value.findIndex(
          (acc) => acc.id === safeAccount.id
        );
        if (index !== -1) {
          accounts.value[index] = { ...safeAccount };
        }
        return;
      }

      safeAccount.labels = (safeAccount.labelInput || "")
        .split(";")
        .map((label) => label.trim())
        .filter((label) => label !== "")
        .map((label) => ({ text: label }));

      if (safeAccount.type === "LDAP") {
        safeAccount.password = null;
      }

      const index = accounts.value.findIndex(
        (acc) => acc.id === safeAccount.id
      );
      if (index !== -1) {
        accounts.value[index] = { ...safeAccount };
      } else {
        console.error("Account not found:", safeAccount.id);
      }
    }

    function getAccountById(accountId: string): Account | undefined {
      return accounts.value.find((acc) => acc.id === accountId);
    }

    function areAllAccountsValid(): boolean {
      return accounts.value.every(
        (account) => Object.keys(validateAccount(account)).length === 0
      );
    }

    return {
      accounts,
      addAccount,
      removeAccount,
      updateAccount,
      getAccountById,
      areAllAccountsValid,
    };
  },
  {
    persist: {
      enabled: true,
      storage: localStorage,
      paths: ["accounts"],
    },
  }
);