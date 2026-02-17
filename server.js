const WebSocket = require('ws');
const net = require('net');
const http = require('http');

const port = process.env.PORT || 8080;

const server = http.createServer((req, res) => {
    res.writeHead(200);
    res.end("Tunnel Provider Active");
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
    let remoteSocket = new net.Socket();

    ws.on('message', (data) => {
        if (remoteSocket.writable) {
            remoteSocket.write(data);
        } else {
            remoteSocket.connect(443, '8.8.8.8', () => {
                remoteSocket.write(data);
            });
        }
    });

    remoteSocket.on('data', (data) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(data);
        }
    });

    remoteSocket.on('close', () => ws.close());
    ws.on('close', () => remoteSocket.destroy());
    ws.on('error', () => remoteSocket.destroy());
    remoteSocket.on('error', () => ws.close());
});

server.listen(port, () => {
    console.log(`Server listening on ${port}`);
});
