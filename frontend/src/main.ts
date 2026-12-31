import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import 'vue-sonner/style.css'
import './style.css'

const app = createApp(App)

app.use(createPinia())

app.mount('#app')
