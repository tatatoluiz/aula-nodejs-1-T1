// routes/partes.js — rotas que tocam a tabela "partes"
// Montado em /musicas/:id/partes. O mergeParams deixa o :id da música
// visível aqui dentro (req.params.id).
const express = require('express');
const player = require('../karaoke/player');
const { Parte } = require('../karaoke/parte');

const router = express.Router({ mergeParams: true });

// GET /musicas/:id/partes/:parte — retorna uma parte pelo índice
router.get('/:parte', (req, res) => {
    const parteIndex = Number(req.params.parte);
    if (Number.isNaN(parteIndex) || parteIndex < 0 || parteIndex >= player.musica.partes.length) {
        return res.status(404).json({ msg: "Parte nao existe!" });
    }

    const dadosParte = player.musica.partes[parteIndex];
    res.status(200).json(dadosParte);
});

// POST /musicas/:id/partes — adiciona uma parte à música
router.post('/', (req, res) => {
    const { letra, tempoEspera, tag } = req.body;
    console.log(`meu-header: ${req.headers["meu-header"]}`);

    if (!letra || !tempoEspera || !tag) {
        return res.status(400).json({ erro: 'Campos obrigatórios: letra, tempoEspera, tag' });
    }

    const tempo = Number(tempoEspera);
    if (Number.isNaN(tempo) || tempo <= 0) {
        return res.status(400).json({ erro: 'tempoEspera deve ser um número maior que zero' });
    }

    const parteAdd = new Parte(letra, tempo, tag);

    try {
        player.musica.addParte(parteAdd);
        res.status(201).json({ parteAdd });

    } catch (error) {
        return res.status(400).json({ erro: error.message });
    }
});

module.exports = router;
