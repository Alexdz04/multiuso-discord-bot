module.exports = {
    name: "help",
    description: "Muestra todos los comandos disponibles",
    execute(message) {
        let text = [];
        text.push("**`ping** - para ver si el bot esta funcionando");
        text.push(
            "**`status** - muestra el estado actual de todos en el server",
        );
        text.push(
            "**`lastseen** - muestra una lista de todos los usuarios que estan desconectados",
        );
        text.push(
            "**`checkuser @usuario** - muestra el estado actual de un usuario especifico",
        );
        text.push(
            "**`lastonline @usuario** - muestra la ultima vez que un usuario estuvo en linea en Discord, esto segun los datos guardados",
        );
        text.push(
            "**`lastactive @usuario** - muestra la ultima interaccion de un usuario en el server, esta es una respuesta mas instantanea, porque busca si esta la base de datos",
        );
        text.push(
            "**`deepsearch @usuario en #insertacanal** - busca el ultimo mensaje de un usuario en los ultimos 7 meses, es una busqueda un poco mas lenta, por si la persona no aparece con lastactive",
        );
        text.push(
            "**`audit-channels #insertacanal** - audita canales para actualizar la base de datos de actividad de todos los miembros, el proceso puede ser lento o rapido depende que tan grande sea el server",
        );

        message.channel.send(text.join("\n"));
    },
};
