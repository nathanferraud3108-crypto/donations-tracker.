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
  const value = Number(amount);

  if (!donor || !recipient || !Number.isFinite(value) || value < 5) {
    return res.sendStatus(400);
  }

  let channelId;

  if (value <= 999) {
    channelId = process.env.CHANNEL_ID_1;
  } else if (value <= 9999) {
    channelId = process.env.CHANNEL_ID_2;
  } else {
    channelId = process.env.CHANNEL_ID_3;
  }

  try {
    const channel = await client.channels.fetch(channelId);

    if (!channel || !channel.isTextBased()) {
      return res.sendStatus(500);
    }

    const embed = new EmbedBuilder()
      .setTitle("💸 New Donation!")
      .addFields(
        { name: "Donor", value: String(donor), inline: true },
        { name: "Recipient", value: String(recipient), inline: true },
        { name: "Amount", value: `${value} Robux`, inline: true }
      )
      .setColor(0x00b2ff)
      .setTimestamp();

    await channel.send({ embeds: [embed] });
    res.sendStatus(200);
  } catch (error) {
    console.error(error);
    res.sendStatus(500);
  }
});

client.once("ready", () => console.log("Donations Tracker online!"));

client.login(process.env.DISCORD_TOKEN);

app.listen(process.env.PORT || 3000);
