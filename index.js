const express = require("express");
const { Client, GatewayIntentBits, EmbedBuilder } = require("discord.js");

const app = express();
app.use(express.json());

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

app.get("/", (req, res) => {
  res.send("Donations Tracker is online!");
});

app.post("/donation", async (req, res) => {
  if (req.headers["x-webhook-secret"] !== process.env.WEBHOOK_SECRET) {
    return res.sendStatus(401);
  }

  const { donor, recipient, amount } = req.body;

  if (!donor || !recipient || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return res.sendStatus(400);
  }

  const channel = await client.channels.fetch(process.env.CHANNEL_ID);

  const embed = new EmbedBuilder()
    .setTitle("💸 New Donation!")
    .addFields(
      { name: "Donor", value: String(donor), inline: true },
      { name: "Recipient", value: String(recipient), inline: true },
      { name: "Amount", value: `${amount} Robux`, inline: true }
    )
    .setColor(0x00b2ff)
    .setTimestamp();

  await channel.send({ embeds: [embed] });
  res.sendStatus(200);
});

client.once("ready", () => console.log("Donations Tracker online!"));

client.login(process.env.DISCORD_TOKEN);

app.listen(process.env.PORT || 3000);
