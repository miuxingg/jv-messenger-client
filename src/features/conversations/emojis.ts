const split = (emojis: string) => emojis.split(' ')

export const emojiGroups = [
  {
    label: 'Mặt cười',
    emojis: split(
      '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😚 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 🤐 🤨 😐 😑 😶 😏 😒 🙄 😬 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 🤯 🤠 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😲 😳 🥺 😦 😨 😰 😥 😢 😭 😱 😖 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 💀 💩 🤡 👻 👽 🤖',
    ),
  },
  {
    label: 'Cử chỉ',
    emojis: split('👍 👎 👌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👋 🤚 🖐️ ✋ 👏 🙌 🤝 🙏 💪 ✊ 👊 🤛 🤜 🤏 ✍️ 💅 🤳 👀 🙈 🙉 🙊 🤷 🤦 🙋 🙇 💃 🕺'),
  },
  {
    label: 'Trái tim',
    emojis: split('❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 💋 💌 💯 💢 💥 💫 💦'),
  },
  {
    label: 'Động vật và thiên nhiên',
    emojis: split('🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦉 🦄 🐝 🦋 🐢 🐍 🐙 🐠 🐬 🐳 🌸 🌹 🌻 🌷 🌱 🍀 🌈 ☀️ 🌙 ⭐ ⚡ 🔥 ❄️ ☔'),
  },
  {
    label: 'Đồ ăn',
    emojis: split('🍎 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥥 🥑 🌽 🌶️ 🍞 🥖 🍳 🍔 🍟 🍕 🌮 🍜 🍲 🍣 🍚 🍗 🍰 🎂 🍫 🍭 🍦 🍩 🍪 ☕ 🍵 🧋 🥤 🍺 🍻 🥂 🍷'),
  },
  {
    label: 'Hoạt động và đồ vật',
    emojis: split('🎉 🎊 🎁 🎈 🏆 🥇 ⚽ 🏀 🏸 🎮 🎲 🎯 🎵 🎤 🎧 🎸 🎬 📷 📱 💻 📚 ✏️ 📌 📎 📅 ⏰ 💡 💰 🔑 🚗 🛵 🚲 ✈️ 🚀 🏠 🏖️ ✅ ❌ ❓ ❗ ⚠️ 🔔'),
  },
]
