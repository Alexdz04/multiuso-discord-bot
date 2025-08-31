module.exports = {
    name: 'status',
    description: "Muestra el estado actual de todos los usuarios en el servidor",
    async execute(message, list, timeList) { 
        try {
            const members = await message.guild.members.fetch();
            
            let statusList = [];
            const statusMap = {
                online: '🟢',
                idle: '🟠',
                dnd: '🔴',
                offline: '⚪'
            };

            members.forEach(member => {
                const status = member.presence?.status || 'offline';
                const icon = statusMap[status];
                const displayName = member.nickname || member.user.username;
                statusList.push(`${icon} - ${displayName}`);
            });

            message.channel.send("Esta es una lista del estado actual de todos los usuarios:");

            if (statusList.length > 0) {
                 
                message.channel.send("```\n" + statusList.join('\n') + "\n```");
            } else {
                message.channel.send("No se pudo encontrar a ningun usuario");
            }
        } catch (error) {
            console.error("Error en el comando status:", error);
            message.channel.send("Hubo un error al intentar obtener la lista de miembros");
        }
    }
}