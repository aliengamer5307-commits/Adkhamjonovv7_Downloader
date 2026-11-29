bot.onText(/^\/stats|^Statistika$/, async (msg) => {
  try {
    if (!adminModule.isAdminUser(msg.from?.id, ADMIN_ID)) {
      await bot.sendMessage(msg.chat.id, Bu buyruq faqat administrator uchun.);
      return;
    }

    const totalUsers = Math.max(usersSet.size, db.getUsersCount());
    const uptimeMinutes = Math.floor(process.uptime() / 60);
    const statsText = [
      Bot Statistikasi:,
      ``,
      Foydalanuvchilar: ${totalUsers},
      Jami sorovlar: ${stats.totalRequests},
      Qabul qilingan havolalar: ${stats.linksProcessed},
      Ishlash vaqti: ${uptimeMinutes} daqiqa,
    ].join(\n);

    await bot.sendMessage(msg.chat.id, statsText);
  } catch (err) {
    console.error(/stats error:, err.message);
  }
});

bot.on(message, async (msg) => {
  try {
    if (!msg.text) return;
    const text = msg.text.trim();

    if (
      text.startsWith(/) ||
      [Yordam, Video yuklash, Statistika, Xabar yuborish].includes(text)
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
        Bu togri havola emas. Iltimos, https:// bilan boshlanadigan video havolasini yuboring.
      );
      return;
    }

    stats.linksProcessed += 1;
    const platform = detectPlatform(text);
    const statusMsg = await bot.sendMessage(
      msg.chat.id,
      ${platform} havolasi qabul qilindi. Yuklash moduli ulanmoqda...
    );

    setTimeout(async () => {
      try {
        await bot.editMessageText(
          ${platform} havolasi tekshirildi!\n\nHavola: ${text}\nEslatma: Haqiqiy video faylni yuborish API/downloader moduli ulanishga tayyor.,
          {
            chat_id: msg.chat.id,
            message_id: statusMsg.message_id,
          }
        );
      } catch (_) {}
    }, 800);
  } catch (err) {
    console.error(Message handler error:, err.message);
    if (msg?.chat?.id) {
      await bot
        .sendMessage(
          msg.chat.id,
          Xatolik yuz berdi. Iltimos, birozdan song qayta urinib koring.
        )
        .catch(() => {});
    }
  }
});

bot.on(polling_error, (err) => {
  console.error(Polling xatosi:, err.message);
});

process.on(unhandledRejection, (reason) => {
  console.error(Unhandled Rejection:, reason);
});

process.on(uncaughtException, (err) => {
  console.error(Uncaught Exception:, err.message);
});

console.log(${config.botName} muvaffaqiyatli ishga tushdi!);
