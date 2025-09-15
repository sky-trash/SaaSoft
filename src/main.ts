import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
import Tooltip from 'primevue/tooltip'

import 'primevue/resources/themes/aura-light-green/theme.css'
import 'primevue/resources/primevue.min.css'
import 'primeicons/primeicons.css'
import 'primeflex/primeflex.css'

import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import Password from 'primevue/password'
import Chip from 'primevue/chip'
import ConfirmDialog from 'primevue/confirmdialog'

import App from './App.vue'
import './assets/main.css'
import { piniaPersistPlugin } from './piniaPlugins/persist'

const app = createApp(App)
const pinia = createPinia()

pinia.use(piniaPersistPlugin)

app.use(pinia)
app.use(PrimeVue)
app.use(ConfirmationService)

app.directive('tooltip', Tooltip)

app.component('InputText', InputText)
app.component('Dropdown', Dropdown)
app.component('Button', Button)
app.component('Password', Password)
app.component('Chip', Chip)
app.component('ConfirmDialog', ConfirmDialog)

app.mount('#app')