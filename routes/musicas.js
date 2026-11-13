// routes/musicas.js — rotas que tocam a tabela "musicas"
const express = require('express');
const player = require('../karaoke/player');

const router = express.Router();

// GET /musicas/:id — retorna os dados da música em JSON
router.get('/:id', (req, res) => {
    const id = req.params.id;
    const dadosMusica = JSON.stringify(player.musica);
    res.statusCode = 200;
    res.send(dadosMusica);
});

// GET /musicas/:id/play — toca a música no terminal do servidor
let cont = 0;
router.get('/:id/play', async (req, res) => {
    try {
        player.play().then(() => {
            console.log(`Execucao ${cont++} terminou.`);
        });

        res.status(200).send({ msg: `Musica ${player.musica.nome} está tocando...` });

    } catch (error) {
        console.log("ERROR no play: " + error.message);
        //res.statusCode= 404; //se musica n existir
        res.statusCode = 500; //o erro é responsabilidade do servidor
        res.send({ error: "Player indisponível" });
    }
});

//put
router.put('/:id', async(req,res) =>{
    
});
//post
//delete

module.exports = router;
