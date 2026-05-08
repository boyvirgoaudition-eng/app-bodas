const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para leer datos de formularios
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Configuración de la base de datos
const dbConfig = {
    host: 'localhost',
    user: 'u708484156_bodas_user',
    password: 'Happyl@nd1998',
    database: 'u708484156_bodas_db',
    waitForConnections: true,
    connectionLimit: 10
};

// Simulación de "base de datos" en memoria (para pruebas)
let invitados = [
    { id: 1, nombre: "Juan Perez", pases: 2, estado: "pendiente" },
    { id: 2, nombre: "Maria Garcia", pases: 1, estado: "pendiente" }
];

// Ruta principal - Dashboard de los novios
app.get('/', (req, res) => {
    let html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Demo Bodas - Dashboard</title>
        <style>
            body { font-family: Arial; max-width: 800px; margin: 50px auto; padding: 20px; }
            .card { border: 1px solid #ddd; padding: 15px; margin: 10px 0; border-radius: 8px; }
            .aceptado { background-color: #d4edda; color: #155724; }
            .pendiente { background-color: #f8d7da; color: #721c24; }
            button { background-color: #007bff; color: white; padding: 10px; border: none; cursor: pointer; border-radius: 5px; }
            form { margin: 20px 0; padding: 20px; background: #f9f9f9; border-radius: 8px; }
            input { padding: 8px; margin: 5px; }
        </style>
    </head>
    <body>
        <h1>🎉 Panel de Novios - Demo</h1>
        <p>✅ <strong>Probando Node.js en Hostinger Business</strong> - Todo funciona correctamente</p>
        
        <h2>📋 Lista de Invitados</h2>
        <div id="lista">
            ${invitados.map(g => `
                <div class="card ${g.estado === 'aceptado' ? 'aceptado' : 'pendiente'}" id="guest-${g.id}">
                    <strong>${g.nombre}</strong> - ${g.pases} pase(s)
                    <span>Estado: <strong>${g.estado}</strong></span>
                    <br>
                    <a href="/invitacion/${g.id}">🔗 Link de invitacion</a>
                </div>
            `).join('')}
        </div>
        
        <h2>➕ Agregar Nuevo Invitado</h2>
        <form action="/agregar" method="POST">
            <input type="text" name="nombre" placeholder="Nombre" required>
            <input type="number" name="pases" placeholder="Pases" value="1">
            <button type="submit">Agregar</button>
        </form>
        
        <hr>
        <p><small>Demo para probar Hostinger Business | El estado se actualiza en tiempo real</small></p>
        
        <script>
            // Actualizar el estado cada 5 segundos
            setInterval(async () => {
                const response = await fetch('/api/estados');
                const estados = await response.json();
                estados.forEach(guest => {
                    const card = document.querySelector('#guest-' + guest.id);
                    if (card) {
                        const estadoSpan = card.querySelector('span strong');
                        if (estadoSpan && estadoSpan.innerText !== guest.estado) {
                            estadoSpan.innerText = guest.estado;
                            card.className = 'card ' + (guest.estado === 'aceptado' ? 'aceptado' : 'pendiente');
                        }
                    }
                });
            }, 5000);
        </script>
    </body>
    </html>
    `;
    res.send(html);
});

// Ruta para agregar invitado
app.post('/agregar', (req, res) => {
    const nuevoId = invitados.length + 1;
    invitados.push({
        id: nuevoId,
        nombre: req.body.nombre,
        pases: parseInt(req.body.pases) || 1,
        estado: "pendiente"
    });
    res.redirect('/');
});

// API para obtener estados (para el tiempo real)
app.get('/api/estados', (req, res) => {
    const estados = invitados.map(g => ({ id: g.id, estado: g.estado }));
    res.json(estados);
});

// Página pública de invitación
app.get('/invitacion/:id', (req, res) => {
    const invitado = invitados.find(g => g.id == req.params.id);
    if (!invitado) {
        return res.status(404).send('Invitación no encontrada');
    }
    
    const invitacionHtml = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Invitación de Boda</title>
        <style>
            body { font-family: 'Georgia', serif; text-align: center; padding: 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; margin: 0; }
            .invitacion { background: white; max-width: 600px; margin: auto; padding: 40px; border-radius: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); }
            button { background: #28a745; color: white; padding: 15px 40px; font-size: 18px; border: none; border-radius: 50px; cursor: pointer; margin-top: 30px; }
            button:disabled { opacity: 0.5; cursor: not-allowed; }
            .confirmado { background: #d4edda; padding: 15px; border-radius: 10px; margin-top: 20px; color: #155724; }
            h1 { color: #764ba2; }
            .seccion { margin: 30px 0; padding: 15px; background: #f9f9f9; border-radius: 10px; }
        </style>
    </head>
    <body>
        <div class="invitacion">
            <h1>🎊 Hola ${invitado.nombre} 🎊</h1>
            <p>Estás invitado a nuestra boda</p>
            
            <div class="seccion">
                <h3>📍 Lugar de la Ceremonia</h3>
                <p>Iglesia San Francisco - 6:00 PM</p>
            </div>
            
            <div class="seccion">
                <h3>🎉 Lugar de la Celebración</h3>
                <p>Salón Jardín Real - 8:00 PM</p>
            </div>
            
            <div class="seccion">
                <h3>🎟️ Tus Pases</h3>
                <p>Tienes <strong>${invitado.pases}</strong> pase(s)</p>
            </div>
            
            <div id="mensaje"></div>
            <button id="btnConfirmar" onclick="confirmarInvitacion()">✅ Aceptar invitación</button>
        </div>
        
        <script>
            async function confirmarInvitacion() {
                const response = await fetch('/api/confirmar/${invitado.id}', { method: 'POST' });
                const data = await response.json();
                if (data.success) {
                    document.getElementById('mensaje').innerHTML = '<div class="confirmado">🎉 ¡Gracias por confirmar tu asistencia! Nos alegra mucho que nos acompañe. 🎉</div>';
                    document.getElementById('btnConfirmar').disabled = true;
                } else if (data.alreadyConfirmed) {
                    document.getElementById('mensaje').innerHTML = '<div class="confirmado">✅ Ya habías confirmado tu asistencia. ¡Te esperamos!</div>';
                    document.getElementById('btnConfirmar').disabled = true;
                }
            }
        </script>
    </body>
    </html>
    `;
    res.send(invitacionHtml);
});

// API para confirmar invitación
app.post('/api/confirmar/:id', (req, res) => {
    const invitado = invitados.find(g => g.id == req.params.id);
    if (!invitado) {
        return res.json({ success: false, error: 'Invitado no encontrado' });
    }
    if (invitado.estado === 'aceptado') {
        return res.json({ success: false, alreadyConfirmed: true });
    }
    invitado.estado = 'aceptado';
    res.json({ success: true });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`✅ Servidor demo corriendo en http://localhost:${PORT}`);
    console.log(`📋 Para probar el dashboard: http://localhost:${PORT}`);
});
