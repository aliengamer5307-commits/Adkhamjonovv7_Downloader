const http = require('http');
const TelegramBot = require('node-telegram-bot-api');

const TOKEN = process.env.BOT_TOKEN;
const ADMIN_ID = 9291097655;
const PORT = process.env.PORT || 3000;

if (!TOKEN) {
  throw new Error('BOT_TOKEN topilmadi!');
}

// Render Web Service ochiq port kutishi uchun HTTP server
http
  .createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Adkhamjonovv7 Downloader bot is running');
  })
  .listen(PORT, () => {
    console.log(HTTP server listening on port ${PORT});
  });

const bot = new TelegramBot(TOKEN, { polling: true });

bot.onText(/\/start/, (msg) => {
  const id = msg.chat.id;
  const roleText = id === ADMIN_ID ? 'Siz Super Adminsiz!' : 'Foydalanuvchi';

  const welcomeMessage = 👋 Assalomu alaykum!

🤖 Adkhamjonovv7 Downloader botiga xush kelibsiz!

📥 Instagram, YouTube va Telegram videolarini yuklash uchun havolani yuboring.

👑 Admin: ${roleText}

👇 Havolani yuboring.;

  bot.sendMessage(id, welcomeMessage);
});

bot.on('message', (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;

  const text = msg.text.trim();
  const isUrl = /^https?:\/\//i.test(text);

  if (isUrl) {
    bot.sendMessage(
      msg.chat.id,
      '⏳ Havolangiz qabul qilindi. Yuklash tizimi sozlanmoqda...'
    );
  } else {
    bot.sendMessage(
      msg.chat.id,
      '🔗 Iltimos, Instagram, YouTube yoki Telegram video havolasini yuboring.'
    );
  }
});

bot.on('polling_error', (err) => {
  console.error('Polling error:', err.message);
});

console.log('Adkhamjonovv7 Downloader ishga tushdi!');
