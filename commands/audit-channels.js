const fs = require("fs");

module.exports = {
    name: "audit-channels",
    description:
        "Audita canales y crea un reporte completo de actividad de todos los miembros del server",
    async execute(message, args, userActivity) {
        const channelMentions = message.mentions.channels;
        if (channelMentions.size === 0) {
            return message.channel.send(
                "Debes mencionar al menos un canal para auditar. Ejemplo: `audit-channels #canal1 #canal2`",
            );
        }

        const targetChannels = channelMentions
            .filter(
                (c) =>
                    c.type === "text" &&
                    c
                        .permissionsFor(message.guild.me)
                        .has("READ_MESSAGE_HISTORY"),
            )
            .array();
        if (targetChannels.length === 0) {
            return message.channel.send(
                "No mencionaste ningun canal de texto valido para auditar",
            );
        }

        const sevenMonthsAgo = new Date();
        sevenMonthsAgo.setDate(sevenMonthsAgo.getDate() - 210);

        await message.channel.send(
            `**Iniciando escaneo masivo...** Este proceso puede que tarde un tiempo :'v, voy a avisar cuando termine`,
        );

        const allMembers = await message.guild.members.fetch();

        allMembers.forEach((member) => {
            const existingData = userActivity[member.id];
            if (!existingData) {
                userActivity[member.id] = {
                    lastActive: "Aun no encontrado en el chat",
                    username: member.user.username,
                };
            }
        });

        let usersUpdated = 0;
        let totalMessagesScanned = 0;
        const updatedUserIds = new Set();

        for (const channel of targetChannels) {
            let lastId;
            let keepFetching = true;
            while (keepFetching) {
                try {
                    const options = { limit: 100 };
                    if (lastId) options.before = lastId;

                    const messages = await channel.messages.fetch(options);
                    if (messages.size === 0) break;

                    for (const msg of messages.values()) {
                        if (msg.createdAt < sevenMonthsAgo) {
                            keepFetching = false;
                            break;
                        }

                        totalMessagesScanned++;
                        const existingData = userActivity[msg.author.id];
                        if (
                            !existingData ||
                            existingData.lastActive ===
                                "Aun no encontrado en el chat" ||
                            new Date(existingData.lastActive) < msg.createdAt
                        ) {
                            userActivity[msg.author.id] = {
                                lastActive: msg.createdAt.toISOString(),
                                username: msg.author.username,
                            };
                            if (!updatedUserIds.has(msg.author.id)) {
                                usersUpdated++;
                                updatedUserIds.add(msg.author.id);
                            }
                        }
                    }
                    lastId = messages.last().id;
                } catch (err) {
                    console.log(
                        `Error auditando el canal ${channel.name}: ${err.message}`,
                    );
                    break;
                }
            }
        }

        fs.writeFile(
            "./userActivity.json",
            JSON.stringify(userActivity, null, 2),
            (err) => {
                if (err)
                    console.error(
                        "Error al guardar la actividad del usuario:",
                        err,
                    );
            },
        );

        await message.channel.send(
            `**Se termino el escaneo** Se escanearon ${totalMessagesScanned} mensajes. La base de datos ahora ya tiene a todos los ${allMembers.size} miembros del server, Se encontro actividad en los ultimos 7 meses de ${usersUpdated} personas`,
        );
    },
};
