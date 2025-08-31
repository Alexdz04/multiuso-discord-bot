module.exports = {
    name: 'checkuser',
    description: "Obtiene el estado actual de un usuario especifico",
    async execute(message, args, list, timeList, time) { 
        const mentionedUser = message.mentions.users.first();
        if (!mentionedUser) {
            return message.channel.send("menciona a un usuario para buscar. Ejemplo: `checkuser @usuario`");
        }
        
        try {
            
            const member = await message.guild.members.fetch(mentionedUser.id);
            const statusMap = {
                online: '🟢 En linea',
                idle: '🟠 Idle',
                dnd: '🔴 No molestar',
                offline: '⚪ Invisible o desconectado'
            };
            
            const status = member.presence?.status || 'offline';
            const statusText = statusMap[status];
            const displayName = member.nickname || member.user.username;

            message.channel.send(`El estado actual de **${displayName}** es: **${statusText}**`);
            
        } catch (error) {
             console.error("Error al buscar miembro para checkuser:", error);
             message.channel.send("No se encontro a ese usuario en este servidor !");
        }
    }
}