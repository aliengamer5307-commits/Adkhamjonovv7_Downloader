bot.onText(/^📥 Video yuklash$/, async (msg) => {
  try {
    await trackUser(msg);
    await bot.sendMessage(
      msg.chat.id,
      '🔗 Yuklamoqchi bo\'lgan video havolasini yuboring (masalan: https://youtube.com/shorts/...).',
      { parse_mode: 'Markdown' }
    );
  } catch (err) {
    console.error('Download prompt error:', err.message);
  }
});

bot.onText(/^\/stats|^📊 Statistika$/, async (msg) => {
  try {
    if (!adminModule.isAdminUser(msg.from?.id, ADMIN_ID)) {
      await bot.sendMessage(msg.chat.id, '⛔ Bu buyruq faqat administrator uchun.');
      return;
    }

    const totalUsers = Math.max(usersSet.size, db.getUsersCount());
    const uptimeMinutes = Math.floor(process.uptime() / 60);
    const statsText = [
      '📊 *Bot Statistikasi:*',
      '',
      👥 Foydalanuvchilar: *${totalUsers}*,
      📩 Jami so'rovlar: *${stats.totalRequests}*,
      🔗 Qabul qilingan havolalar: *${stats.linksProcessed}*,
      ⏱ Ishlash vaqti: *${uptimeMinutes} daqiqa*,
    ].join('\n');

    await bot.sendMessage(msg.chat.id, statsText, { parse_mode: 'Markdown' });
  } catch (err) {
    console.error('/stats error:', err.message);
  }
});

bot.on('message', async (msg) => {
  try {
    if (!msg.text) return;
    const text = msg.text.trim();

    if (
      text.startsWith('/') ||
      ['ℹ️ Yordam', '📥 Video yuklash', '📊 Statistika', '📢 Xabar yuborish'].includes(text)
    ) {
      return;
    }

    await trackUser(msg);
    stats.totalRequests += 1;

    const handledByAdmin = await adminModule.handleMessage(bot, msg, {
      usersSet,
      adminId: ADMIN_ID,
    });
    if (handledByAdmin) return;

    if (!isValidUrl(text)) {
      await bot.sendMessage(
        msg.chat.id,
        '⚠️ Bu to\'g\'ri havola emas. Iltimos, https:// bilan boshlanadigan video havolasini yuboring.',
        { parse_mode: 'Markdown' }
      );
      return;
    }

    stats.linksProcessed += 1;
    const platform = detectPlatform(text);
    const statusMsg = await bot.sendMessage(
      msg.chat.id,
      ⏳ *${platform}* havolasi qabul qilindi. Yuklash moduli ulanmoqda...,
      { parse_mode: 'Markdown' }
    );

    setTimeout(async () => {
      try {
        await bot.editMessageText(
          ✅ *${platform}* havolasi tekshirildi!\n\n🔗 Havola: ${text}\n🛠 *Eslatma:* Haqiqiy video faylni yuborish API/downloader moduli ulanishga tayyor.,
          {
            chat_id: msg.chat.id,
            message_id: statusMsg.message_id,
            parse_mode: 'Markdown',
          }
        );
      } catch (_) {}
    }, 800);
  } catch (err) {
    console.error('Message handler error:', err.message);
    if (msg?.chat?.id) {
      await bot.sendMessage(
        msg.chat.id,
        '❌ Xatolik yuz berdi. Iltimos, birozdan so\'ng qayta urinib ko\'ring.'
      ).catch(() => {});
    }
  }
});

bot.on('polling_error', (err) => {
  console.error('⚠️ Polling xatosi:', err.message);
});

process.on('unhandledRejection', (reason) => {
  console.error('⚠️ Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('⚠️ Uncaught Exception:', err.message);
});

console.log(🚀 ${config.botName} muvaffaqiyatli ishga tushdi!);
