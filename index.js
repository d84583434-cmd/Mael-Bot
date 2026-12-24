const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

const warnings = new Map();

client.once('ready', () => {
  console.log(`${client.user.tag} aktif!`);
});

client.on('messageCreate', async message => {
  if (message.author.bot || !message.guild) return;

  const text = message.content.toLowerCase();

  if (text === 'sa') {
    return message.reply('Sa gençlik! Nasılsınız? 𑣲');
  }

  const badWords = ['küfür1', 'küfür2'];
  const isViolation =
    badWords.some(word => text.includes(word)) ||
    (text.includes('discord.gg/') && !message.member.permissions.has(PermissionsBitField.Flags.ManageGuild));

  if (!isViolation) return;

  await message.delete().catch(() => {});

  const count = (warnings.get(message.author.id) || 0) + 1;
  warnings.set(message.author.id, count);

  if (count === 1) {
    await message.channel.send(`Yavaş ${message.author} kimse atılmak istemiyor!! Değilmi?`);
  } else if (count >= 3) {
    const member = await message.guild.members.fetch(message.author.id);
    await member.timeout(2 * 24 * 60 * 60 * 1000, 'Tekrarlanan kural ihlali');
    warnings.set(message.author.id, 0);
    await message.channel.send(`... Atılmak istemiyorsan yapma.`);
  } else {
    await message.channel.send(`PARDON?! EĞER ATILMAK İSTEMİYORSAN DİKKAT ET ${message.author}`);
  }
});

client.login(process.env.DISCORD_TOKEN);
