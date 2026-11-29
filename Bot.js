const TelegramBot = require('node-telegram-bot-api');

const TOKEN = process.env.BOT_TOKEN;
const ADMIN_ID = 9291097655;

if (!TOKEN) {
    throw new Error("BOT_TOKEN topilmadi!");
}

const bot = new TelegramBot(TOKEN, { polling: true });

bot.onText(/\/start/, (msg) => {
    const id = msg.chat.id;

    bot.sendMessage(id,
        `🔥 Assalomu alaykum!

Adkhamjonovv7 Downloader botiga xush kelibsiz!

📥 Instagram, YouTube va Telegram videolarini yuklash uchun havolani yuboring.

👑 Admin: ${id === ADMIN_ID ? "Siz Super Adminsiz!" : "Foydalanuvchi"}

👇 Havolani yuboring.`
    );
});

bot.on('message', (msg) => {
    if (msg.text && !msg.text.startsWith('/')) {
        bot.sendMessage(msg.chat.id,
            "🔎 Havolangiz qabul qilindi. Yuklash tizimi sozlanmoqda..."
        );
    }
});

console.log("Adkhamjonovv7 Downloader ishga tushdi!");
