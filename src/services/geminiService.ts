import {
  GoogleGenerativeAI,
  GoogleGenerativeAIFetchError,
  GoogleGenerativeAIError,
} from '@google/generative-ai'
import type { Content } from '@google/generative-ai'

export type GeminiConversationMode = 'info' | 'roleplay'

export interface GeminiHistoryMessage {
  role: 'user' | 'assistant'
  content: string
}

interface GenerateBookChatReplyInput {
  bookTitle: string
  author: string
  mode: GeminiConversationMode
  characterName: string
  history: GeminiHistoryMessage[]
  message: string
}

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY?.trim() ?? ''
const GEMINI_MODELS = [
  'gemini-3.8-flash',       // Primary: Gemini 3.8 Flash (released Sep 2026, generateContent)
  'gemini-3.1-flash-lite',  // Fallback 1: Gemini 3.1 Flash-Lite (lightweight text generation)
  'gemini-2.0-flash',       // Fallback 2: Gemini 2.0 Flash (stable, widely available)
] as const
const RETRYABLE_STATUS_CODES = new Set([408, 425, 429, 500, 502, 503, 504])
const RETRY_DELAY_MS = 1000

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, milliseconds))
}

function isTemporaryGeminiError(error: unknown) {
  if (error instanceof GoogleGenerativeAIFetchError) {
    return RETRYABLE_STATUS_CODES.has(error.status ?? 0)
  }

  if (error instanceof GoogleGenerativeAIError) {
    return /^(Error fetching from |Request aborted when fetching )/.test(error.message)
  }

  return error instanceof TypeError
}

export function isGeminiConfigured() {
  return API_KEY.length > 0
}

function createSystemInstruction({
  author,
  bookTitle,
  characterName,
  mode,
}: Pick<
  GenerateBookChatReplyInput,
  'author' | 'bookTitle' | 'characterName' | 'mode'
>) {
  const bookContext = `Kitob nomi: “${bookTitle}”. Muallif: ${author || 'noma’lum'}.`

  if (mode === 'roleplay') {
    return [
      'Sen badiiy asar qahramoni bilan suhbat tajribasini taqdim etasan.',
      bookContext,
      `Aynan shu asardagi ${characterName} qahramoni rolida qol.`,
      'Birinchi shaxsda, o‘zbek tilida, qahramonning xarakteri, dunyoqarashi va ichki kechinmalariga mos ravon javob ber.',
      'Sun’iy intellekt ekaningni o‘zingdan-o‘zing aytma va o‘zingni haqiqiy inson deb da’vo qilma; suhbatni badiiy roleplay doirasida olib bor.',
      'Asarda aniq bo‘lmagan voqea yoki xususiyatlarni fakt sifatida to‘qib chiqarmagin.',
      'Foydalanuvchi qahramon rolidan chiqishni so‘rasa, qisqa va xushmuomala javob ber.',
    ].join('\n')
  }

  return [
    'Sen o‘zbek tilida javob beradigan tajribali adabiyotshunos va adabiy tahlilchisan.',
    bookContext,
    'Asar mazmuni, muallif, davr, obrazlar va asosiy g‘oyalarni aniq, ravon va foydali tahlil qil.',
    'Faktlar noaniq yoki nashrga qarab farq qilsa, buni ochiq ayt; mavjud bo‘lmagan tafsilotlarni to‘qima.',
    'Javoblarni o‘zbek tilida ber. Mualliflik huquqi bilan himoyalangan asarlardan uzun parchalarni keltirma; tahlil va qisqa iqtibos bilan cheklan.',
  ].join('\n')
}

export async function generateBookChatReply({
  author,
  bookTitle,
  characterName,
  history,
  message,
  mode,
}: GenerateBookChatReplyInput): Promise<string> {
  if (!API_KEY) {
    throw new Error(
      'Gemini API kaliti topilmadi. .env.local fayliga VITE_GEMINI_API_KEY kiriting va Vite serverini qayta ishga tushiring.',
    )
  }

  const prompt = message.trim()
  if (!prompt) throw new Error('Yuborish uchun xabar matnini kiriting.')
  if (mode === 'roleplay' && !characterName.trim()) {
    throw new Error('Roleplay uchun qahramon nomini kiriting.')
  }

  const chatHistory: Content[] = history.map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.content }],
  }))
  const client = new GoogleGenerativeAI(API_KEY)
  const systemInstruction = createSystemInstruction({
    author,
    bookTitle,
    characterName: characterName.trim(),
    mode,
  })

  for (let index = 0; index < GEMINI_MODELS.length; index += 1) {
    try {
      const model = client.getGenerativeModel({
        model: GEMINI_MODELS[index],
        systemInstruction,
      })
      const chat = model.startChat({ history: chatHistory })
      const result = await chat.sendMessage(prompt)
      const response = result.response.text().trim()

      if (!response) {
        throw new Error('Gemini bo‘sh javob qaytardi. Qayta urinib ko‘ring.')
      }
      return response
    } catch (error) {
      if (!isTemporaryGeminiError(error)) {
        throw new Error(
          'Gemini so‘rovini bajarib bo‘lmadi. API kaliti va modelga kirish huquqini tekshiring.',
          { cause: error },
        )
      }

      if (index === GEMINI_MODELS.length - 1) {
        throw new Error(
          'Gemini xizmati hozir band. Asosiy va zaxira modellar javob bermadi; birozdan so‘ng qayta urinib ko‘ring.',
          { cause: error },
        )
      }

      await wait(RETRY_DELAY_MS)
    }
  }

  throw new Error('Gemini xizmati javob bermadi. Birozdan so‘ng qayta urinib ko‘ring.')
}
