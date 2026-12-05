const fs = require('fs');
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const config = require('./config');
const panelCommand = require('./commands/panel');
const policjaCommand = require('./commands/policja');
const robloxbanCommand = require('./commands/robloxban');
const roleplayCommand = require('./commands/roleplay');
const aktywnoscCheckCommand = require('./commands/aktywnosccheck');
const { routeInteraction } = require('./interactions');
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
});
const commands = new Collection();
commands.set(panelCommand.data.name, panelCommand);
commands.set(policjaCommand.data.name, policjaCommand);
commands.set(robloxbanCommand.data.name, robloxbanCommand);
commands.set(roleplayCommand.data.name, roleplayCommand);
commands.set(aktywnoscCheckCommand.data.name, aktywnoscCheckCommand);
client.once('ready', () => {
  console.log(`Zalogowano jako ${client.user.tag} — ${config.serverName}`);
  const registryExists = fs.existsSync(config.registryPath);
  console.log(`Rejestr danych: ${config.registryPath} (plik ${registryExists ? 'ISTNIEJE' : 'NIE istnieje'})`);
});
client.on('interactionCreate', (interaction) => routeInteraction(interaction, commands));
client.login(config.discordToken);
