import express from 'express';
import chalk from 'chalk';
import http from 'http';

import "./bootstrap/app.js"
import routes from "./routes/routes.js";
import initRelations from "./config/sequelize_relations.js";
import { initWebSocketServer } from "./config/websocket.js";

/** Iniciar roteador */
const app = express();

/** Criar servidor HTTP */
const server = http.createServer(app);

/** Inicializar rotas  */
app.use("/", routes);

initRelations();

const nodePort = process.env.NODE_PORT ?? 3000;

/** Escolher as portas baseado se foi inicializado com ou sem nginx */
const webPort = process.env.IS_CONTAINER ? 8080 : nodePort;

/** Inicializar WebSocket Server */
initWebSocketServer(server);

server.listen(nodePort, () => {
    console.log(chalk.green(`Servidor: http://localhost:${webPort}`));
    console.log(chalk.yellow(`Apis Swagger: http://localhost:${webPort}/docs`));
    console.log(chalk.cyan(`WebSocket: ws://localhost:${webPort}/ws`));
});