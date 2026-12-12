
const TOKEN = process.env.BOT_TOKEN;

if (!TOKEN) {
  throw new Error("BOT_TOKEN تنظیم نشده است!");
}

const API = `https://botapi.rubika.ir/v3/${TOKEN}`;

const players = new Map();

async function rubika(method, data = {}) {
  const response = await fetch(`${API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    throw new Error(`Rubika API error: ${response.status}`);
  }

  return response.json();
}

function getUpdates(result) {
  const data = result?.data ?? result;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.updates)) return data.updates;
  return [];
}

async function send(chatId, text) {
  return rubika("sendMessage", {
    chat_id: chatId,
    text
  });
}

function getPlayer(id) {
  if (!players.has(id)) {
    players.set(id, {
      coins: 1000,
      xp: 0,
      level: 1,
      food: 5,
      dog: "🐶"
    });
  }

  return players.get(id);
}

async function handleUpdate(update) {
  if (update?.type !== "NewMessage") return;

  const message = update.new_message;
  if (!message?.text || !update.chat_id) return;

  const chatId = update.chat_id;
  const text = message.text.trim();
  const player = getPlayer(message.sender_id || chatId);

  if (text === "/start" || text === "شروع") {
    return send(chatId,
      "🐶 به دنیای DoggyBot خوش اومدی!\n\n" +
      "🏡 منوی بازی:\n\n" +
      "🐕 سگ من\n" +
      "🥩 غذا دادن\n" +
      "🎮 بازی کردن\n" +
      "🛍️ فروشگاه\n" +
      "👑 VIP\n" +
      "🏆 رتبه‌بندی\n\n" +
      "برای شروع بنویس: سگ من"
    );
  }

  if (text === "سگ من") {
    return send(chatId,
      `${player.dog} سگ تو\n\n` +
      `⭐ سطح: ${player.level}\n` +
      `✨ تجربه: ${player.xp}\n` +
      `🪙 سکه: ${player.coins}\n` +
      `🥩 غذا: ${player.food}`
    );
  }

  if (text === "غذا دادن") {
    if (player.food <= 0) {
      return send(chatId, "🥩 غذات تموم شده! از فروشگاه غذا بخر.");
    }

    player.food--;
    player.xp += 10;

    if (player.xp >= player.level * 50) {
      player.xp = 0;
      player.level++;
    }

    return send(chatId,
      `😋 سگت غذا خورد!\n` +
      `✨ ۱۰ تجربه گرفتی!\n` +
      `⭐ سطح: ${player.level}\n` +
      `🥩 غذای باقی‌مانده: ${player.food}`
    );
  }

  if (text === "🎮 بازی کردن" || text === "بازی کردن") {
    player.coins += 50;
    player.xp += 5;

    return send(chatId,
      `🎉 آفرین! با سگت بازی کردی.\n` +
      `🪙 ۵۰ سکه جایزه گرفتی!\n` +
      `✨ ۵ تجربه گرفتی!\n` +
      `💰 موجودی: ${player.coins}`
    );
  }

  if (text === "🛍️ فروشگاه" || text === "فروشگاه") {
    return send(chatId,
      "🛍️ فروشگاه DoggyBot\n\n" +
      "🥩 بسته غذا: ۱۰۰ سکه\n" +
      "برای خرید بنویس: خرید غذا"
    );
  }

  if (text === "خرید غذا") {
    if (player.coins < 100) {
      return send(chatId, "❌ سکه کافی نداری!");
    }

    player.coins -= 100;
    player.food += 5;

    return send(chatId,
      `✅ پنج غذا خریدی!\n` +
      `🥩 غذا: ${player.food}\n` +
      `🪙 سکه: ${player.coins}`
    );
  }

  if (text === "👑 VIP" || text === "VIP") {
    return send(chatId,
      "👑 باشگاه VIP داگی\n\n" +
      "🐕 سگ‌های ویژه\n" +
      "🎁 جایزه‌های اختصاصی\n" +
      "✨ امکانات بیشتر\n\n" +
      "به‌زودی فعال می‌شود!"
    );
  }

  if (text === "🏆 رتبه‌بندی" || text === "رتبه‌بندی") {
    return send(chatId,
      "🏆 جدول رتبه‌بندی به‌زودی فعال می‌شود!"
    );
  }

  return send(chatId,
    "🐾 دستور رو متوجه نشدم!\nبرای دیدن منو بنویس /start"
  );
}

async function main() {
  console.log("🐶 DoggyBot is starting...");

  const me = await rubika("getMe");
  console.log("Bot connection:", JSON.stringify(me));

  const seen = new Set();

  while (true) {
    try {
      const result = await rubika("getUpdates", { limit: 20 });
      const updates = getUpdates(result);

      for (const update of updates) {
        const id =
          update?.update_id ||
          update?.new_message?.message_id;

        if (id && seen.has(id)) continue;
        if (id) seen.add(id);

        await handleUpdate(update);
      }

      if (seen.size > 1000) seen.clear();

    } catch (error) {
      console.error("Bot error:", error.message);
    }

    await new Promise(resolve => setTimeout(resolve, 3000));
  }
}

main().catch(console.error);
