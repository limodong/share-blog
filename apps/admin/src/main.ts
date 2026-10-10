import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'

import App from './App.vue'
import router from './router'
import { configureApi } from '@blog/shared'
import './styles/index.css'

// 接入真实后端时，把 VITE_API_BASE_URL 配上即可；当前默认走本地数据层
configureApi({ baseUrl: import.meta.env.VITE_API_BASE_URL ?? '' })

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Antd)

app.mount('#app')
