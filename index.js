const Discord = require("discord.js");
const fs = require("fs");
const express = require("express");
const app = express();

const intents = new Discord.Intents(Discord.Intents.ALL);
const client = new Discord.Client({ ws: { intents: intents } });
client.commands = new Discord.Collection();

const prefix = "`";
const commandFiles = fs
    .readdirSync("./commands/")
    .filter((file) => file.endsWith(".js"));

const activityDBPath = "./userActivity.json";
let userActivity = {};
try {
    const data = fs.readFileSync(activityDBPath, "utf8");
    userActivity = JSON.parse(data);
} catch (err) {
    console.log("No se encontro userActivity.json, se creara uno nuevo");
}
function saveActivity() {
    fs.writeFile(
        activityDBPath,
        JSON.stringify(userActivity, null, 2),
        (err) => {
            if (err)
                console.error(
                    "Error al guardar la actividad del usuario:",
                    err,
                );
        },
    );
}

const presenceDBPath = "./userPresence.json";
let userPresence = {};
try {
    const data = fs.readFileSync(presenceDBPath, "utf8");
    userPresence = JSON.parse(data);
} catch (err) {
    console.log("No se encontro userPresence.json, se creara uno nuevo");
}
function savePresence() {
    fs.writeFile(
        presenceDBPath,
        JSON.stringify(userPresence, null, 2),
        (err) => {
            if (err)
                console.error(
                    "Error al guardar la presencia del usuario:",
                    err,
                );
        },
    );
}

for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    client.commands.set(command.name, command);
}

function fancyTime(today) {
    let year = today.getFullYear();
    let month = (today.getMonth() + 1).toString().padStart(2, "0");
    let day = today.getDate().toString().padStart(2, "0");
    let hour = today.getHours().toString().padStart(2, "0");
    let minute = today.getMinutes().toString().padStart(2, "0");
    let second = today.getSeconds().toString().padStart(2, "0");
    return `${year}-${month}-${day}   ${hour}:${minute}:${second}`;
}

client.on("ready", () => {
    let today = new Date();
    console.log("Online at " + fancyTime(today));
    console.log("--------------------------------------");
});

function updateUserActivity(user) {
    if (user.bot && user.id !== client.user.id) return;
    const now = new Date();
    userActivity[user.id] = {
        lastActive: now.toISOString(),
        username: user.username,
    };
    saveActivity();
}

client.on("presenceUpdate", (oldPresence, newPresence) => {
    const user = newPresence.user;
    if (!user) return;

    const status = newPresence.status;
    if (status !== "offline") {
        userPresence[user.id] = {
            lastOnline: new Date().toISOString(),
            username: user.username,
        };

        console.log(
            `Presencia actualizada para: ${user.username}. Estado: ${status}`,
        );
        savePresence();
    }
});

client.on("message", (message) => {
    updateUserActivity(message.author);

    if (message.author.bot || !message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).split(/ +/);
    const commandName = args.shift().toLowerCase();
    const command = client.commands.get(commandName);
    if (!command) return;

    try {
        if (["status", "lastseen", "checkuser"].includes(commandName)) {
            command.execute(message, args);
        } else if (commandName === "lastactive") {
            command.execute(message, args, userActivity);
        } else if (commandName === "deepsearch") {
            command.execute(message, args);
        } else if (commandName === "audit-channels") {
            command.execute(message, args, userActivity);
        } else if (commandName === "lastonline") {
            command.execute(message, args, userPresence);
        } else {
            command.execute(message);
        }
    } catch (error) {
        console.error(error);
        message.reply("Hubo un error al intentar ejecutar ese comando");
    }
});

client.on("voiceStateUpdate", (oldState, newState) => {
    if (!oldState.channelId && newState.channelId) {
        if (newState.member) updateUserActivity(newState.member.user);
    }
});

client.on("messageReactionAdd", (reaction, user) => {
    updateUserActivity(user);
});

client.on("interactionCreate", (interaction) => {
    updateUserActivity(interaction.user);
});

client.on("rateLimit", (rateLimitInfo) => {
    console.warn("¡ALERTA DE RATE LIMIT!");
    console.log(`- Tiempo de espera: ${rateLimitInfo.timeout}ms`);
    console.log(`- Ruta: ${rateLimitInfo.route}`);
});

app.get("/", (req, res) => {
    res.send("Bot is running!");
});

app.listen(3000, () => {
    console.log("Web server iniciado y listo para UptimeRobot");
});
// ---------------------------------------------------

client.login(process.env.TOKEN);
