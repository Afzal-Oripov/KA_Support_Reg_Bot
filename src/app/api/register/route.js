import { NextResponse } from "next/server";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

const TEACHERS = {
  ozod: {
    name: "Mr. Ozod",
    start: "09:00",
    end: "14:00",
    chatId: process.env.OZOD_CHAT_ID,
  },
  jahongir: {
    name: "Mr. Jahongir",
    start: "14:00",
    end: "20:00",
    chatId: process.env.JAHONGIR_CHAT_ID,
  },
};

function isTimeInRange(time, start, end) {
  return time >= start && time <= end;
}

async function sendTelegramMessage(chatId, message) {
  if (!chatId) return { ok: false, description: 'Missing chatId' };

  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: message }),
      signal: AbortSignal.timeout(10000),
    });

    return await response.json();
  } catch (error) {
    console.error(`Telegram request failed for chat ${chatId}:`, error);
    return { ok: false, description: error.message };
  }
}

export async function POST(request) {
  try {
    const { fullName, teacher, date, time, info, phone } =
      await request.json();

    if (!fullName || !teacher || !date || !time || !info || !phone) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    const t = TEACHERS[teacher];

    if (!t) {
      return NextResponse.json(
        { error: "Invalid teacher." },
        { status: 400 }
      );
    }

    if (!isTimeInRange(time, t.start, t.end)) {
      return NextResponse.json(
        {
          error: `${t.name} is only available between ${t.start} and ${t.end}.`,
        },
        { status: 400 }
      );
    }

    const message =
      `📌 *New Support Request*\n\n` +
      `👤 Name: ${fullName}\n` +
      `👨‍🏫 Teacher: ${t.name}\n` +
      `📅 Date: ${date}\n` +
      `⏰ Time: ${time}\n` +
      `📞 Phone: ${phone}\n` +
      `📝 Info: ${info}`;

    const [teacherResult, adminResult] = await Promise.all([
      sendTelegramMessage(t.chatId, message),
      sendTelegramMessage(process.env.ADMIN_CHAT_ID, message),
    ]);

    console.log('Teacher result:', teacherResult);
    console.log('Admin result:', adminResult);

    if (!teacherResult.ok) {
      console.error('Teacher error:', teacherResult);
    }

    if (!adminResult.ok) {
      console.error('Admin error:', adminResult);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Server error." },
      { status: 500 }
    );
  }
}