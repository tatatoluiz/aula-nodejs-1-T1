// 1. Importar o Express
const express = require('express');

// importacao das rotas (uma por tabela)
const rotasMusicas = require('./routes/musicas');
const rotasPartes = require('./routes/partes');
 
// importacao do DAO de musicas
const musicaDAO = require('./DAO/MusicaDAO');
const { Musica } = require('./karaoke/musica');



//uso do DAO
const musica3x4 = musicaDAO.inserir('3x4', 'Engenheiros do Haway');
musicaDAO.atualizar(musica3x4.id, musica3x4.nome, 'Engenheiros do Hawaii');
console.log(JSON.stringify(musicaDAO.listarTodas()));
musicaDAO.remover(0);
console.log(JSON.stringify(musicaDAO.listarTodas()));





// 2. Criar a aplicação (a "loja")
const app = express();

// 3. Configurar middlewares (pré-processamento)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3.1 rotas public
app.use( express.static('public') );


// 4. Definir rotas (os "balcões de atendimento")
app.get('/', (req, res) => {
    res.send('Olá, cliente!');
});

/**ROTA HTTP
 *  /recurso + método HTTP
 *  /musica/1 --> GET : retorna dados da musica JSON
 *
 *  As rotas ficam em routes/, um arquivo por tabela:
 *    routes/musicas.js → /musicas
 *    routes/partes.js  → /musicas/:id/partes
 */
app.use('/musicas/:id/partes', rotasPartes);
app.use('/musicas', rotasMusicas);

const PORT = process.env.PORT || 3000;

app.listen(PORT, ()=>{ console.log(`Servidor inciado.`) });