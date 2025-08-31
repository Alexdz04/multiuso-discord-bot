const fs = require('fs');

module.exports = {
    name: 'lastactive',
    description: "Muestra la ultima vez que un usuario interactuo en el servidor.",
    execute(message, args, userActivity) {
        const mentionedUser = message.mentions.users.first();

        if (!mentionedUser) {
            return message.channel.send("menciona a un usuario para ver su ultima actividad. Ejemplo: `lastactive @usuario`");
        }

        const userData = userActivity[mentionedUser.id];

        if (userData && userData.lastActive) {
            const lastActiveDate = new Date(userData.lastActive);
            
       
            message.channel.send(`La ultima interaccion de **${mentionedUser.username}** en este servidor fue el: **${lastActiveDate.toLocaleString('es-ES', { timeZone: 'America/New_York' })}**`);
            
        } else {
            message.channel.send(`No tengo registros de actividad para **${mentionedUser.username}**. Es posible que no haya enviado mensajes o entrado a un canal de voz desde que empecé a registrar.`);
        }
    }
}