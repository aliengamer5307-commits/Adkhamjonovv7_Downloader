const { getAllUserIds } = require('./database');

const pendingBroadcast = new Set();

function isAdminUser(userId, adminId) {
  return Number(userId) === Number(adminId);
}

async function handleMessage(bot, msg, context = {}) {
  const userId = Number(msg.from?.id);
  const chatId = msg.chat.id;
  const adminId = Number(context.adminId  process.env.ADMIN_ID  9291097655);
  const text = (msg.text || '').trim();

  if (!isAdminUser(userId, adminId)) {
    if (text === '📢 Xabar yuborish' || text === '📊 Statistika') {
      await bot.sendMessage(chatId, '⛔ Bu bo\'lim faqat administrator uchun.');
      return true;
    }
    return false;
  }

  if (text === '📢 Xabar yuborish') {
    pendingBroadcast.add(userId);
    await bot.sendMessage(
      chatId,
      '✍️ Barcha foydalanuvchilarga yuboriladigan xabar matnini yozing.\n\nBekor qilish uchun /cancel deb yozing.',
      { parse_mode: 'Markdown' }
    );
    return true;
  }

  if (pendingBroadcast.has(userId) && text === '/cancel') {
    pendingBroadcast.delete(userId);
    await bot.sendMessage(chatId, '❌ Xabar yuborish bekor qilindi.');
    return true;
  }

  if (pendingBroadcast.has(userId)) {
    pendingBroadcast.delete(userId);

    const recipients = new Set([
      ...getAllUserIds(),
      ...(context.usersSet ? Array.from(context.usersSet) : []),
    ]);

    if (recipients.size === 0) {
      await bot.sendMessage(chatId, 'ℹ️ Hozircha foydalanuvchilar ro\'yxati bo\'sh.');
      return true;
    }

    const statusMsg = await bot.sendMessage(
      chatId,
      📤 Xabar *${recipients.size}* ta foydalanuvchiga yuborilmoqda...,
      { parse_mode: 'Markdown' }
    );

    let sent = 0;
    let failed = 0;

    for (const targetId of recipients) {
      try {
        await bot.sendMessage(targetId, text);
        sent += 1;
      } catch (_) {
        failed += 1;
      }
    }

    await bot.editMessageText(
      ✅ *Xabar yuborish yakunlandi!*\n\n📨 Yetkazildi: *${sent}*\n⚠️ Yuborilmadi: *${failed}*,
      {
        chat_id: chatId,
        message_id: statusMsg.message_id,
        parse_mode: 'Markdown',
      }
    );
    return true;
  }

  return false;
}

module.exports = {
  handleMessage,
  isAdminUser,
};
