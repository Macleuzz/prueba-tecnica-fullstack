const amqp = require('amqplib');
const mysql = require('mysql2/promise');

const startWorker = async () => {
    // 1. Conexión a la base de datos
    const db = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost', 
        user: 'root', 
        password: 'root', 
        database: 'prueba_db'
    });

    // 2. Conexión a RabbitMQ
    const conn = await amqp.connect(process.env.RABBIT_URL || 'amqp://localhost');
    const channel = await conn.createChannel();
    await channel.assertQueue('email_queue');

    console.log("🚀 Worker de Correo esperando mensajes...");
    
    channel.consume('email_queue', async (msg) => {
        if (msg !== null) {
            const content = JSON.parse(msg.content.toString());
            console.log("📨 Orden recibida:", content);

            // 3. Personalizar el mensaje según el bono elegido
            // Usamos el 'content.bono' que enviamos desde el clients-service
            const mensajePersonalizado = `Hola ${content.nombre}, bienvenido a LaFija. Tu beneficio [${content.bono}] ha sido activado correctamente.`;

            try {
                // 4. Guardar en la tabla correos_enviados
                await db.execute(
                    'INSERT INTO correos_enviados (destinatario, mensaje) VALUES (?, ?)', 
                    [content.email || 'simulado@correo.com', mensajePersonalizado]
                );
                
                console.log("✅ Registro guardado en la DB");
                channel.ack(msg); // Confirmamos que se procesó con éxito
            } catch (error) {
                console.error("❌ Error al guardar en DB:", error.message);
                // Si falla, no hacemos ack para que el mensaje no se pierda en la cola
            }
        }
    });
};

// Manejo de errores de conexión inicial
startWorker().catch(err => console.error("Error al iniciar Worker:", err));