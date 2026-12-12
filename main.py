
import os
import time
import requests

TOKEN = os.environ["BOT_TOKEN"]
BASE = f"https://botapi.rubika.ir/v3/{TOKEN}"

def api(method, data=None):
    response = requests.post(
        f"{BASE}/{method}",
        json=data or {},
        timeout=40
    )
    response.raise_for_status()
    return response.json()

def send(chat_id, text):
    return api("sendMessage", {
        "chat_id": chat_id,
        "text": text
    })

def main():
    print("DoggyBot started!")
    offset = ""

    while True:
        try:
            result = api("getUpdates", {
                "offset_id": offset,
                "limit": 20
            })

            if result.get("status") != "OK":
                print("API error:", result)
                time.sleep(5)
                continue

            data = result.get("data", {})
            for update in data.get("updates", []):
                message = update.get("new_message", {})
                chat_id = message.get("chat_id")
                text = message.get("text", "").strip()

                if not chat_id:
                    continue

                if text == "/start":
                    send(
                        chat_id,
                        "سلام! 🐶 من DoggyBot هستم!\n"
                        "به دنیای سرگرمی خوش اومدی ❤️\n"
                        "برای دیدن دستورات /help رو بزن."
                    )
                elif text == "/help":
                    send(
                        chat_id,
                        "🐾 دستورات DoggyBot:\n"
                        "/start - شروع\n"
                        "/help - راهنما\n"
                        "/profile - پروفایل\n"
                        "/joke - جوک"
                    )
                elif text == "/profile":
                    send(chat_id, "🐶 پروفایل تو به‌زودی آماده می‌شه!")
                elif text == "/joke":
                    send(chat_id, "چرا سگ به مدرسه رفت؟ چون می‌خواست باهوش‌تر بشه! 😂")

            offset = data.get("next_offset_id", offset)

        except Exception as error:
            print("Error:", error)
            time.sleep(5)

if __name__ == "__main__":
    main()

