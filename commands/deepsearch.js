module.exports = {
    name: 'deepsearch',
    description: 'Busca en el historial de los ultimos 7 meses el ultimo mensaje de un usuario',
    async execute(message, args) {
        // --- 1. ANALISIS DE ARGUMENTOS (sin cambios) ---
        if (!args[0] || !message.mentions.users.first()) {
            return message.channel.send("Menciona a un usuario para iniciar una busqueda profunda. Ejemplo de como: `deepsearch @usuario`");
        }
        const mentionedUser = message.mentions.users.first();
        
        let targetChannels = [];
        const enIndex = args.indexOf('en');

        if (enIndex !== -1 && args.length > enIndex + 1) {
            const channelMentions = message.mentions.channels;
            if (channelMentions.size > 0) {
                targetChannels = channelMentions.filter(c => c.type === 'text' && c.permissionsFor(message.guild.me).has('READ_MESSAGE_HISTORY')).array();
            } else {
                 return message.channel.send("No mencionaste ningun canal valido despues de 'en'. Asegurate de usar #canal");
            }
        } else {
            targetChannels = message.guild.channels.cache.filter(c => 
                c.type === 'text' && 
                c.permissionsFor(message.guild.me).has('READ_MESSAGE_HISTORY')
            ).array();
        }

        if (targetChannels.length === 0) {
            return message.channel.send("No encontre ningun canal de texto valido para buscar");
        }
        
        const channelNames = targetChannels.map(c => c.name).join(', ');
        const searchingMsg = await message.channel.send(`B=) **Iniciando busqueda en los ultimos 7 meses para ${mentionedUser.username} en los canales: ${channelNames}...** Dame un momento`);

        // --- 2. LÓGICA DE BÚSQUEDA EN PARALELO ---
        const sevenMonthsAgo = new Date();
        sevenMonthsAgo.setDate(sevenMonthsAgo.getDate() - 210); // 7 meses = ~210 dias

        const searchPromises = targetChannels.map(channel => 
            new Promise(async (resolve) => {
                let lastMessageInChannel = null;
                try {
                    let lastId;
                    let keepFetching = true;
                    while (keepFetching) {
                        const options = { limit: 100 };
                        if (lastId) options.before = lastId;
                        
                        const messages = await channel.messages.fetch(options);
                        if (messages.size === 0) break;

                        const userMessages = messages.filter(m => m.author.id === mentionedUser.id && m.createdAt > sevenMonthsAgo);
                        if (userMessages.size > 0) {
                            const latestInBatch = userMessages.first();
                            if (!lastMessageInChannel || latestInBatch.createdAt > lastMessageInChannel.createdAt) {
                                lastMessageInChannel = latestInBatch;
                            }
                        }
                        
                        lastId = messages.last().id;
                        if (messages.last().createdAt < sevenMonthsAgo) keepFetching = false;
                    }
                } catch (err) {
                    console.log(`No se pudo buscar en el canal: ${channel.name}`);
                }
                resolve(lastMessageInChannel);
            })
        );
        
        const searchResults = await Promise.all(searchPromises);

        const lastMessage = searchResults
            .filter(msg => msg !== null)
            .sort((a, b) => b.createdAt - a.createdAt)[0];

        // --- 3. RESULTADOS (sin cambios) ---
        if (lastMessage) {
            const lastActiveDate = lastMessage.createdAt;
            await searchingMsg.edit(`✅ **Busqueda terminada** El ultimo mensaje de **${mentionedUser.username}** en los ultimos 7 meses fue el **${lastActiveDate.toLocaleString('es-ES', { timeZone: 'America/New_York' })}** en el canal #${lastMessage.channel.name}`);
        } else {
            await searchingMsg.edit(`❓ **Busqueda completada** No se encontraron ningun mensaje de **${mentionedUser.username}** en los ultimos 7 meses`);
        }
    }
};