const Hapi = require('@hapi/hapi');
const mysql = require('mysql2/promise');

const init = async () => {
    const server = Hapi.server({ 
        port: 3001, 
        host: '0.0.0.0',
        // --- AQUÍ ACTIVAMOS EL CORS ---
        routes: {
            cors: {
                origin: ['*'], // Permite que el frontend (8080) se conecte
                additionalHeaders: ['cache-control', 'x-requested-with']
            }
        }
    });

    // Conexión a BD
    const db = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: 'root', 
        password: 'root', 
        database: 'prueba_db'
    });

    // Endpoint: Generar Token (Ruta corregida para tu frontend)
    server.route({
        method: 'GET',
        path: '/api/security/token', // Coincide con lo que pide tu Angular
        handler: async (request, h) => {
            try {
                const token = Math.floor(10000000 + Math.random() * 90000000).toString();
                await db.execute('INSERT INTO tokens (token) VALUES (?)', [token]);
                return { token };
            } catch (err) {
                console.error(err);
                return h.response({ error: 'Error en DB' }).code(500);
            }
        }
    });

    // Endpoint: Validar Token
    server.route({
        method: 'POST',
        path: '/api/security/validate',
        handler: async (request, h) => {
            const { token } = request.payload;
            const [rows] = await db.execute('SELECT * FROM tokens WHERE token = ?', [token]);
            return { isValid: rows.length > 0 };
        }
    });

    await server.start();
    console.log('Security Service running on %s', server.info.uri);
};

process.on('unhandledRejection', (err) => { console.log(err); process.exit(1); });
init();