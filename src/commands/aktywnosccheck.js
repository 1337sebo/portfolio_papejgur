const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

function resolveEmoji(input) {
  const match = input.match(/^<a?:\w+:(\d+)>$/);
  return match ? match[1] : input;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('check')
    .setDescription('Tworzy Aktywność Check')
    .addUserOption((o) => o.setName('kto').setDescription('Kto zleca check').setRequired(true))
    .addIntegerOption((o) => o.setName('cel').setDescription('Cel reakcji (docelowa liczba)').setRequired(true))
    .addStringOption((o) => o.setName('emotka').setDescription('Emotka do reakcji, np. 💚').setRequired(true))
    .addIntegerOption((o) => o.setName('liczba_osob').setDescription('Ilość osób na Discordzie').setRequired(true))
    .addStringOption((o) => o.setName('kod_serwera').setDescription('Kod zaproszenia serwera').setRequired(true))
    .addStringOption((o) => o.setName('notatka').setDescription('Dodatkowa notatka (opcjonalnie)').setRequired(false))
    .addBooleanOption((o) => o.setName('everyone').setDescription('Czy dodać @everyone? (domyślnie tak)').setRequired(false)),

  async execute(interaction) {
    const kto = interaction.options.getUser('kto');
    const cel = interaction.options.getInteger('cel');
    const emotkaRaw = interaction.options.getString('emotka');
    const liczbaOsob = interaction.options.getInteger('liczba_osob');
    const kodSerwera = interaction.options.getString('kod_serwera');
    const notatka = interaction.options.getString('notatka') ?? 'Brak notatki';
    const pingEveryone = interaction.options.getBoolean('everyone') ?? true;

    const embed = new EmbedBuilder()
      .setTitle('Aktywność Check')
      .setColor(0x2ecc71)
      .addFields(
        { name: '👤 | Kto', value: `${kto}`, inline: false },
        { name: 'ℹ️ | Cel Reakcji', value: `${cel}`, inline: false },
        { name: '😊 | Emotka', value: emotkaRaw, inline: false },
        { name: '👥 | Ilość Osób na Discord', value: `${liczbaOsob}`, inline: false },
        { name: '🎮 | Kod serwera', value: kodSerwera, inline: false },
        { name: '📝 | Notatka', value: notatka, inline: false }
      );

    if (process.env.AKTYWNOSC_IMAGE_URL) {
      embed.setImage(process.env.AKTYWNOSC_IMAGE_URL);
    }

    const message = await interaction.reply({
      content: pingEveryone ? '@everyone' : undefined,
      embeds: [embed],
      fetchReply: true,
    });

    try {
      await message.react(resolveEmoji(emotkaRaw));
    } catch (err) {
      console.error('Nie udało się dodać reakcji:', err);
    }
  },
};
