const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const config = require('../config');
const registry = require('../utils/registry');

const IMAGE_URL = process.env.ROLEPLAY_IMAGE_URL || null;
const PING_ROLE_ID = process.env.ROLEPLAY_PING_ROLE_ID || null;

module.exports = {
  data: new SlashCommandBuilder()
    .setName('roleplay')
    .setDescription('Rozpoczyna lub kończy sesję RP na serwerze')
    .addSubcommand((sub) =>
      sub
        .setName('start')
        .setDescription('Rozpoczyna nową sesję RP')
        .addIntegerOption((o) =>
          o.setName('w_grze').setDescription('Liczba osób w grze').setRequired(true).setMinValue(0)
        )
        .addStringOption((o) =>
          o.setName('kod').setDescription('Własny kod sesji (opcjonalnie)').setRequired(false)
        )
    )
    .addSubcommand((sub) => sub.setName('stop').setDescription('Kończy aktualną sesję RP')),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'start') {
      const wGrze = interaction.options.getInteger('w_grze');
      const customCode = interaction.options.getString('kod');
      const result = registry.startRoleplaySession(interaction.user.id, interaction.user.tag, customCode);

      if (result.alreadyActive) {
        await interaction.reply({
          content: `❌ Sesja RP już trwa — kod \`${result.session.code}\`, rozpoczęta przez <@${result.session.startedBy}>.`,
          ephemeral: true,
        });
        return;
      }

      const discordCount = interaction.guild.memberCount;

      const embed = new EmbedBuilder()
        .setColor(0x2ecc71)
        .setTitle('🟢 Roleplay')
        .setDescription(
          `Roleplay właśnie wystartował, zapraszamy wszystkich do RP! ${config.serverName}!`
        )
        .setFooter({ text: `System RP - Rozpoczęto przez ${interaction.user.username}` });
      if (IMAGE_URL) embed.setImage(IMAGE_URL);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('rp_info_discord')
          .setLabel(`Liczba osób na serwerze Discord: ${discordCount}`)
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(true),
        new ButtonBuilder()
          .setCustomId('rp_info_game')
          .setLabel(`Liczba osób w grze: ${wGrze}`)
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(true),
        new ButtonBuilder()
          .setCustomId('rp_info_code')
          .setLabel(`Kod: ${result.session.code}`)
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(true)
      );

      await interaction.reply({
        content: PING_ROLE_ID ? `<@&${PING_ROLE_ID}>` : undefined,
        embeds: [embed],
        components: [row],
      });

      try {
        const message = await interaction.fetchReply();
        await message.react('✅');
      } catch (error) {
        console.error('Nie udało się dodać reakcji do ogłoszenia RP:', error);
      }
      return;
    }

    if (subcommand === 'stop') {
      const result = registry.stopRoleplaySession(interaction.user.id, interaction.user.tag);
      if (result.notActive) {
        await interaction.reply({ content: '❌ Nie ma obecnie aktywnej sesji RP.', ephemeral: true });
        return;
      }
      const minutes = Math.round(result.durationMs / 60000);
      const embed = new EmbedBuilder()
        .setColor('#e02b2b')
        .setTitle('🛑 Sesja RP zakończona')
        .addFields(
          { name: '🔑 Kod sesji', value: `\`${result.session.code}\``, inline: true },
          { name: '🎬 Rozpoczął', value: `<@${result.session.startedBy}>`, inline: true },
          { name: '🏁 Zakończył', value: `<@${interaction.user.id}>`, inline: true },
          { name: '⏱️ Czas trwania', value: `${minutes} min`, inline: true }
        )
        .setFooter({ text: config.serverName })
        .setTimestamp();
      await interaction.reply({ embeds: [embed] });
    }
  },
};
