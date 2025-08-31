module.exports = {
    name: 'lastseen',
    description: "Muestra todos los usuarios que estan actualmente desconectados",
    async execute(message, list, timeList) { 
        try {
           
            const members = await message.guild.members.fetch();
            
            let offlineList = [];
            
            members.forEach(member => {
                
                if (!member.presence || member.presence.status === "offline") {
                    const displayName = member.nickname || member.user.username;
                    offlineList.push(`⚪ - ${displayName}`);
                }
            });

            message.channel.send("Estos son los usuarios que estan desconectados actualmente:");

            if (offlineList.length > 0) {
                
                message.channel.send("```\n" + offlineList.join('\n') + "\n```");
            } else {
                message.channel.send("Parece que todo el mundo esta en linea!");
            }
        } catch (error) {
            console.error("Error en el comando lastseen:", error);
            message.channel.send("Hubo un error al intentar obtener la lista de miembros");
        }
    }
}