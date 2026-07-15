<script setup>
import { computed, ref } from 'vue'

const messages = ref([
  { role: 'assistant', content: '안녕하세요! 무엇을 도와드릴까요?' },
])
const input = ref('')
const isLoading = ref(false)
const error = ref('')

const canSend = computed(() => input.value.trim() && !isLoading.value)

async function sendMessage() {
  const text = input.value.trim()
  if (!text) return

  messages.value.push({ role: 'user', content: text })
  input.value = ''
  isLoading.value = true
  error.value = ''

  try {
    const response = await fetch('/.netlify/functions/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: messages.value }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || '응답 생성에 실패했습니다.')
    }

    messages.value.push({ role: 'assistant', content: data.reply })
  } catch (err) {
    error.value = err.message
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="chat-shell">
    <section class="chat-card">
      <header class="chat-header">
        <div>
          <p class="eyebrow">Netlify Functions + OpenAI</p>
          <h1>Vue 3 챗봇</h1>
        </div>
      </header>

      <div class="messages">
        <article v-for="(message, index) in messages" :key="index" :class="['bubble', message.role]">
          <p>{{ message.content }}</p>
        </article>

        <article v-if="isLoading" class="bubble assistant loading">
          <p>답변을 생성하고 있습니다...</p>
        </article>
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <form class="composer" @submit.prevent="sendMessage">
        <input
          v-model="input"
          type="text"
          placeholder="메시지를 입력하세요"
          autocomplete="off"
          :disabled="isLoading"
          @keydown.enter.prevent="sendMessage"
        />
        <button type="submit" :disabled="!canSend">보내기</button>
      </form>
    </section>
  </main>
</template>
