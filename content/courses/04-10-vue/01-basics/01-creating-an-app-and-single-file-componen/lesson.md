---
title: Creating an app and Single-File Components
slug: creating-an-app-and-single-file-components
grade: Basic
priority: High
---

```bash
npm create vue@latest shop        # choose TypeScript, Router, Pinia, Vitest, ESLint
cd shop && npm install && npm run dev
```

```vue
<!-- src/components/OrderCard.vue -->
<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ order: { id: number; customer: string; total: number; status: string } }>();
const emit = defineEmits<{ select: [id: number] }>();
const isBig = computed(() => props.order.total > 10000);
</script>

<template>
  <div class="card" :class="{ big: isBig, paid: order.status === 'paid' }" @click="emit('select', order.id)">
    <h3>#{{ order.id }}: {{ order.customer }}</h3>
    <p>{{ order.total.toLocaleString("en-IN", { style: "currency", currency: "INR" }) }}</p>
  </div>
</template>

<style scoped>
.card { padding: 1rem; border: 1px solid #ddd; }
.big { border-color: gold; }
</style>
```

```ts
// src/main.ts
import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";

createApp(App).use(createPinia()).use(router).mount("#app");
```

`<style scoped>` adds a data attribute so styles apply only to this component; `:deep()` reaches into children; CSS modules via `<style module>`.
