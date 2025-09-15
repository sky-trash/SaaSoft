<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import type { Account } from '@/stores/account'

const confirm = useConfirm()

const props = defineProps<{
  account: Account
}>()

const emit = defineEmits<{
  (e: 'update:account', value: Account): void
  (e: 'remove', id: string): void
}>()

const localAccount = ref<Account>({
  id: '',
  labelInput: '',
  labels: [],
  type: 'Local',
  login: '',
  password: '',
  errors: {}
})

const typeOptions = ref([
  { name: 'LDAP', value: 'LDAP' },
  { name: 'Локальная', value: 'Local' }
])

let isExternalUpdate = false

onMounted(() => {
  syncFromProps()
})

const syncFromProps = () => {
  if (props.account) {
    isExternalUpdate = true
    localAccount.value = {
      id: props.account.id || '',
      labelInput: props.account.labelInput || '',
      labels: props.account.labels || [],
      type: props.account.type || 'Local',
      login: props.account.login || '',
      password: props.account.password || '',
      errors: props.account.errors || {}
    }

    nextTick(() => {
      isExternalUpdate = false
    })
  }
}

watch(() => props.account, syncFromProps, { deep: true })

watch(localAccount, (newVal) => {
  if (!isExternalUpdate && newVal.id) {
    emit('update:account', { ...newVal })
  }
}, { deep: true })

const handleBlur = () => {
  if (localAccount.value.id) {
    emit('update:account', { ...localAccount.value })
  }
}

const handleChange = () => {
  if (localAccount.value.id) {
    emit('update:account', { ...localAccount.value })
  }
}

const confirmRemove = () => {
  confirm.require({
    message: 'Вы уверены, что хотите удалить эту учетную запись?',
    header: 'Подтверждение удаления',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Да',
    rejectLabel: 'Нет',
    accept: () => {
      emit('remove', props.account.id)
    }
  })
}
</script>
<template>
  <div class="account-item p-fluid grid formgrid p-3 surface-100 border-round mb-3 shadow-1">
    <div class="field col-12">
      <label :for="`label-${account.id}`">Метка <span class="text-sm text-500">(Необязательно, разделитель
          ";")</span></label>
      <InputText :id="`label-${account.id}`" v-model="localAccount.labelInput" :maxlength="50" @blur="handleBlur"
        @keydown.enter="handleBlur" placeholder="метка1; метка2; метка3" class="w-full" />
      <small class="text-500">Осталось символов: {{ 50 - localAccount.labelInput.length }}</small>
    </div>
    <div class="field col-12 md:col-6">
      <label :for="`type-${account.id}`" class="block mb-2">Тип записи <span class="text-red-500">*</span></label>
      <Dropdown :id="`type-${account.id}`" v-model="localAccount.type" :options="typeOptions" optionLabel="name"
        optionValue="value" placeholder="Выберите тип" @change="handleChange" class="w-full" />
    </div>
    <div class="field col-12 md:col-6">
      <label :for="`login-${account.id}`" class="block mb-2">Логин <span class="text-red-500">*</span></label>
      <InputText :id="`login-${account.id}`" v-model="localAccount.login" :maxlength="100" @blur="handleBlur"
        @keydown.enter="handleBlur" placeholder="user@example.com" class="w-full"
        :class="{ 'p-invalid': localAccount.errors.login }" />
      <small v-if="localAccount.errors.login" class="p-error block mt-1">{{ localAccount.errors.login }}</small>
      <small v-else class="text-500 block mt-1">Осталось символов: {{ 100 - localAccount.login.length }}</small>
    </div>
    <div v-if="localAccount.type === 'Local'" class="field col-12 md:col-10">
      <label :for="`password-${account.id}`" class="block mb-2">Пароль <span class="text-red-500">*</span></label>
      <Password :id="`password-${account.id}`" v-model="localAccount.password" :maxlength="100" @blur="handleBlur"
        @keydown.enter="handleBlur" placeholder="Введите пароль" :feedback="false" toggleMask class="w-full"
        :class="{ 'p-invalid': localAccount.errors.password }" />
      <small v-if="localAccount.errors.password" class="p-error block mt-1">{{ localAccount.errors.password }}</small>
      <small v-else class="text-500 block mt-1">Осталось символов: {{ 100 - (localAccount.password?.length || 0)
      }}</small>
    </div>
    <div class="field col-12 md:col-2 flex align-items-end justify-content-end mb-3">
      <Button icon="pi pi-trash" severity="danger" text raised :aria-label="`Удалить учетную запись ${account.id}`"
        @click="confirmRemove" v-tooltip="'Удалить учетную запись'" />
    </div>
  </div>
</template>