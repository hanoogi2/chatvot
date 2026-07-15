import 'dotenv/config'
import OpenAI from 'openai'

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  }

  try {
    const { messages } = JSON.parse(event.body || '{}')

    const apiKey = process.env.OPENAI_API_KEY?.trim()

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'OPENAI_API_KEY가 설정되지 않았습니다.' }),
      }
    }

    const client = new OpenAI({ apiKey })

    const completion = await client.responses.create({
      model: 'gpt-5-mini',
      input: messages.map((m) => ({ role: m.role, content: m.content })).slice(-10),
    })

    const reply = completion.output_text || '응답을 생성하지 못했습니다.'

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reply }),
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message || '서버 오류' }),
    }
  }
}
