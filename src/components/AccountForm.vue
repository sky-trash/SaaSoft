<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAccountStore } from '@/stores/account'
import AccountItem from './AccountItem.vue'

const accountStore = useAccountStore()
const { accounts } = storeToRefs(accountStore)
const { addAccount, removeAccount, updateAccount } = accountStore

const addNewAccount = () => {
  addAccount()
}

const handleUpdateAccount = (accountId: string, updatedAccount: Account) => {
  if (updatedAccount && updatedAccount.id) {
    updateAccount(updatedAccount)
  }
}

const handleRemoveAccount = (accountId: string) => {
  removeAccount(accountId)
}
</script>

<template>
  <div class="account-form">
    <div class="flex align-items-center justify-content-between mb-4">
      <h2>Управление учетными записями</h2>
      <Button icon="pi pi-plus" label="Добавить" @click="addNewAccount" />
    </div>
    <p class="text-sm text-color-secondary mb-4">
      <i class="pi pi-info-circle"></i> В поле "Метка" вводите текстовые метки, разделяя их знаком точка с запятой (;).
    </p>
    <div v-if="accounts.length > 0">
      <AccountItem v-for="account in accounts" :key="account.id" :account="account"
        @update:account="handleUpdateAccount(account.id, $event)" @remove="handleRemoveAccount" />
    </div>
    <div v-else class="text-center p-6 border-2 border-dashed surface-border border-round surface-0">
      <i class="pi pi-inbox text-4xl text-400 mb-3"></i>
      <p class="text-900 font-medium text-xl mb-2">Список учетных записей пуст</p>
      <p class="text-600 mb-4">Нажмите "Добавить", чтобы создать первую учетную запись.</p>
      <Button icon="pi pi-plus" label="Добавить учетную запись" @click="addNewAccount" />
    </div>
  </div>
</template>