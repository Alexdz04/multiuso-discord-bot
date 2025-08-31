module.exports = {
    name: 'lastonline',
    description: 'Muestra el estado en linea actual de un usuario, o su ultima vez en linea si esta desconectado.',
    async execute(message, args, userPresence) { 
        const mentionedUser = message.mentions.users.first();
        if (!mentionedUser) {
            return message.channel.send("menciona un usuario. Ejemplo: `lastonline @usuario`");
        }

      
        const member = await message.guild.members.fetch(mentionedUser.id).catch(() => null);

        if (member && member.presence && member.presence.status !== 'offline') {
            
            const statusMap = {
                online: '🟢 En linea',
                idle: '🟠 Ausente',
                dnd: '🔴 No molestar'
            };
            const statusText = statusMap[member.presence.status];
            message.channel.send(`**${mentionedUser.username}** esta actualmente **${statusText}**`);

        } else {
            
            
            const presenceData = userPresence[mentionedUser.id];
            if (presenceData && presenceData.lastOnline) {
                const lastOnlineDate = new Date(presenceData.lastOnline);
                message.channel.send(`**${mentionedUser.username}** esta desconectado La ultima vez que fue visto en linea fue el: **${lastOnlineDate.toLocaleString('es-ES', { timeZone: 'America/New_York' })}**`);
            } else {
                message.channel.send(`**${mentionedUser.username}** esta desconectado y no hay registros previos de su ultima vez en linea`);
            }
        }
    }
}