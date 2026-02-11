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

const localAccount = ref({
  id: '',
  labelInput: '',
  labels: [] as { text: string }[],
  type: 'Local' as 'LDAP' | 'Local',
  login: '',
  password: '',
})

const loginTouched = ref(false)
const passwordTouched = ref(false)
const labelTouched = ref(false)

let isExternalUpdate = false

const parseLabels = (input: string): { text: string }[] => {
  if (!input || !input.trim()) return []
  return input
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .map(text => ({ text }))
}

const stringifyLabels = (labels: { text: string }[]): string => {
  if (!labels || !Array.isArray(labels)) return ''
  return labels.map(l => l.text).join('; ')
}

onMounted(() => {
  syncFromProps()
})

const syncFromProps = () => {
  if (props.account) {
    isExternalUpdate = true

    localAccount.value = {
      id: props.account.id || '',
      labelInput: props.account.labels ? stringifyLabels(props.account.labels) : '',
      labels: props.account.labels || [],
      type: props.account.type || 'Local',
      login: props.account.login || '',
      password: props.account.password || '',
    }

    nextTick(() => {
      isExternalUpdate = false
    })
  }
}

watch(() => props.account, syncFromProps, { deep: true })

const validateLogin = () => {
  loginTouched.value = true
  const isValid = localAccount.value.login.trim().length > 0 && localAccount.value.login.length <= 100

  if (!isValid) {
    localAccount.value.errors = {
      ...localAccount.value.errors,
      login: 'Обязательное поле (макс. 100 символов)'
    }
  } else {
    delete localAccount.value.errors?.login
  }

  return isValid
}

const validatePassword = () => {
  if (localAccount.value.type === 'Local') {
    passwordTouched.value = true
    const isValid = localAccount.value.password?.trim().length > 0 && localAccount.value.password?.length <= 100

    if (!isValid) {
      localAccount.value.errors = {
        ...localAccount.value.errors,
        password: 'Обязательное поле (макс. 100 символов)'
      }
    } else {
      delete localAccount.value.errors?.password
    }

    return isValid
  }
  return true
}

const validateLabel = () => {
  labelTouched.value = true
  const isValid = localAccount.value.labelInput.length <= 50

  if (!isValid) {
    localAccount.value.errors = {
      ...localAccount.value.errors,
      label: 'Максимум 50 символов'
    }
  } else {
    delete localAccount.value.errors?.label
  }

  return isValid
}

const saveAccount = () => {
  const isLoginValid = validateLogin()
  const isPasswordValid = validatePassword()

  if (localAccount.value.type === 'Local' && (!isLoginValid || !isPasswordValid)) return
  if (localAccount.value.type === 'LDAP' && !isLoginValid) return

  const labels = parseLabels(localAccount.value.labelInput)

  const updatedAccount = {
    ...localAccount.value,
    labels: labels,
    password: localAccount.value.type === 'LDAP' ? null : localAccount.value.password,
  }

  emit('update:account', updatedAccount)
}

const handleBlur = (field: string) => {
  switch (field) {
    case 'label':
      validateLabel()
      break
    case 'login':
      validateLogin()
      break
    case 'password':
      validatePassword()
      break
  }
  saveAccount()
}

const handleChange = () => {
  if (localAccount.value.type === 'LDAP') {
    localAccount.value.password = ''
    delete localAccount.value.errors?.password
    passwordTouched.value = false
  }
  saveAccount()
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
      <label :for="`label-${account.id}`">
        Метка <span class="text-sm text-500">(Необязательно, разделитель ";")</span>
      </label>
      <InputText :id="`label-${account.id}`" v-model="localAccount.labelInput" :maxlength="50"
        @blur="handleBlur('label')" @keydown.enter="handleBlur('label')" placeholder="метка1; метка2; метка3"
        class="w-full" :class="{ 'p-invalid': localAccount.errors?.label }" />
      <div class="flex justify-content-between">
        <small class="text-500">Осталось символов: {{ 50 - localAccount.labelInput.length }}</small>
        <small v-if="localAccount.errors?.label" class="p-error">{{ localAccount.errors.label }}</small>
      </div>
    </div>

    <div class="field col-12 md:col-6">
      <label :for="`type-${account.id}`" class="block mb-2">Тип записи <span class="text-red-500">*</span></label>
      <Dropdown :id="`type-${account.id}`" v-model="localAccount.type" :options="[
        { name: 'LDAP', value: 'LDAP' },
        { name: 'Локальная', value: 'Local' }
      ]" optionLabel="name" optionValue="value" placeholder="Выберите тип" @change="handleChange" class="w-full" />
    </div>

    <div class="field col-12 md:col-6">
      <label :for="`login-${account.id}`" class="block mb-2">Логин <span class="text-red-500">*</span></label>
      <InputText :id="`login-${account.id}`" v-model="localAccount.login" :maxlength="100" @blur="handleBlur('login')"
        @keydown.enter="handleBlur('login')" placeholder="user@example.com" class="w-full"
        :class="{ 'p-invalid': localAccount.errors?.login }" />
      <small v-if="localAccount.errors?.login" class="p-error block mt-1">{{ localAccount.errors.login }}</small>
      <small v-else class="text-500 block mt-1">Осталось символов: {{ 100 - localAccount.login.length }}</small>
    </div>

    <div v-if="localAccount.type === 'Local'" class="field col-12 md:col-10">
      <label :for="`password-${account.id}`" class="block mb-2">Пароль <span class="text-red-500">*</span></label>
      <Password :id="`password-${account.id}`" v-model="localAccount.password" :maxlength="100"
        @blur="handleBlur('password')" @keydown.enter="handleBlur('password')" placeholder="Введите пароль"
        :feedback="false" toggleMask class="w-full" :class="{ 'p-invalid': localAccount.errors?.password }" />
      <small v-if="localAccount.errors?.password" class="p-error block mt-1">{{ localAccount.errors.password }}</small>
      <small v-else class="text-500 block mt-1">Осталось символов: {{ 100 - (localAccount.password?.length || 0)
        }}</small>
    </div>
    <div v-else class="field col-12 md:col-10">
      <label :for="`password-${account.id}`" class="block mb-2">Пароль</label>
      <InputText :id="`password-${account.id}`" disabled value="Не требуется для LDAP" class="w-full bg-gray-100" />
    </div>

    <div class="field col-12 md:col-2 flex align-items-end justify-content-end mb-3">
      <Button icon="pi pi-trash" severity="danger" text raised :aria-label="`Удалить учетную запись ${account.id}`"
        @click="confirmRemove" v-tooltip="'Удалить учетную запись'" />
    </div>
  </div>
</template>