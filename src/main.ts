import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { registerGlobalErrorHandlers } from './core/error/runtimeErrorBoundary'
import { router } from './core/router'
import { i18n } from './core/i18n'
import './style.css'

const app = createApp(App)

registerGlobalErrorHandlers(app)

app.use(createPinia())
app.use(router)
app.use(i18n)

app.mount('#app')
