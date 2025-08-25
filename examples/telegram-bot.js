// Пример интеграции с Telegram Bot API
import { telegramFormat, splitHtmlForTelegram } from 'telegram-markdown-formatter';

// Имитация Telegram Bot API
class TelegramBot {
  constructor(token) {
    this.token = token;
  }

  async sendMessage(chatId, text, options = {}) {
    console.log(`Отправка в чат ${chatId}:`);
    console.log(`Текст: ${text}`);
    console.log(`Опции:`, options);
    console.log('---');
  }
}

// Использование в боте
const bot = new TelegramBot('your-bot-token');

async function handleMarkdownMessage(chatId, markdownText) {
  // Конвертируем Markdown в HTML
  const html = telegramFormat(markdownText);
  
  // Проверяем длину
  if (html.length <= 4096) {
    // Отправляем как одно сообщение
    await bot.sendMessage(chatId, html, { parse_mode: 'HTML' });
  } else {
    // Разбиваем на части
    const chunks = splitHtmlForTelegram(html);
    for (const chunk of chunks) {
      await bot.sendMessage(chatId, chunk, { parse_mode: 'HTML' });
    }
  }
}

// Пример использования
const exampleMarkdown = `
# Новости проекта

Сегодня мы выпустили **новую версию** нашего конвертера!

## Что нового:
- 🚀 TypeScript поддержка
- 📦 NPM пакет
- 🧪 Автоматические тесты
- 🔧 CLI инструмент

\`\`\`bash
npm install telegram-markdown-formatter
\`\`\`

> Это важное обновление для всех пользователей

||Секретная информация: скоро будет еще больше функций!||
`;

// Тестируем
handleMarkdownMessage(123456789, exampleMarkdown);
