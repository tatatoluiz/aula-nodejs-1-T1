// DAO/MusicaSupabaseDAO.js
// Mesmos métodos do MusicaDAO em memória. O que mudou:
//   1. todos são async (o banco está na nuvem, a resposta demora);
//   2. os dados vêm das tabelas artistas, musicas e partes, não de um array.
const { Musica } = require('../karaoke/musica');
const { Parte } = require('../karaoke/parte');
const supabase = require('./supabaseClient');

// "artista:artistas(id, nome)" = siga a chave estrangeira artista_id até a
// tabela artistas e traga id e nome com o apelido "artista".
const COLUNAS_MUSICA = 'id, nome, artista:artistas(id, nome)';

class MusicaSupabaseDAO {

    // Linha do banco → objeto Musica. artista fica como objeto { id, nome }
    _paraMusica(linha) {
        const musica = new Musica(linha.nome, linha.artista);
        musica.id = linha.id;
        return musica;
    }

    // Linha da tabela partes (snake_case) → objeto Parte (camelCase)
    _paraParte(linha) {
        return new Parte(linha.letra, linha.tempo_espera, linha.tag);
    }

    // A rota recebe o artista como TEXTO: se ainda não existe, é criado
    async _buscarOuCriarArtista(nome) {
        const { data: existente, error } = await supabase
            .from('artistas')
            .select('id, nome')
            .eq('nome', nome)
            .maybeSingle(); // 1 linha → objeto; 0 linhas → null

        if (error) throw new Error('Erro ao buscar artista: ' + error.message);
        if (existente) return existente;

        const { data: novo, error: erroInsert } = await supabase
            .from('artistas')
            .insert({ nome: nome })
            .select('id, nome') // sem o select, o insert não devolve a linha criada
            .single();

        if (erroInsert) throw new Error('Erro ao inserir artista: ' + erroInsert.message);
        return novo;
    }

    // Retorna todas as músicas, sem as partes (só a quantidade de cada uma)
    async listarTodas() {
        const { data, error } = await supabase
            .from('musicas')
            .select(COLUNAS_MUSICA + ', partes(count)') // o banco conta as partes
            .order('id');

        if (error) throw new Error('Erro ao listar músicas: ' + error.message);

        return data.map((linha) => {
            const musica = this._paraMusica(linha);
            musica.totalPartes = linha.partes[0].count;
            return musica;
        });
    }

    // Busca uma música pelo ID, com artista e partes, ou null se não existir
    async buscarPorId(id) {
        const { data, error } = await supabase
            .from('musicas')
            .select(COLUNAS_MUSICA)
            .eq('id', id)
            .maybeSingle();

        if (error) throw new Error('Erro ao buscar música: ' + error.message);
        if (!data) return null;

        const musica = this._paraMusica(data);

        // As partes ficam em outra tabela, na ordem em que devem ser cantadas
        const { data: partes, error: erroPartes } = await supabase
            .from('partes')
            .select('letra, tempo_espera, tag')
            .eq('musica_id', id)
            .order('ordem');

        if (erroPartes) throw new Error('Erro ao listar partes: ' + erroPartes.message);

        partes.forEach((linha) => musica.addParte(this._paraParte(linha)));
        return musica;
    }

    // Insere uma nova música e retorna o objeto criado (com o ID gerado pelo banco)
    async inserir(nome, nomeArtista) {
        const artista = await this._buscarOuCriarArtista(nomeArtista);

        const { data, error } = await supabase
            .from('musicas')
            .insert({ nome: nome, artista_id: artista.id })
            .select(COLUNAS_MUSICA)
            .single();

        if (error) throw new Error('Erro ao inserir música: ' + error.message);
        return this._paraMusica(data);
    }

    // Atualiza nome e artista de uma música existente (o ID não muda)
    async atualizar(id, nome, nomeArtista) {
        const artista = await this._buscarOuCriarArtista(nomeArtista);

        const { data, error } = await supabase
            .from('musicas')
            .update({ nome: nome, artista_id: artista.id })
            .eq('id', id)
            .select('id')
            .maybeSingle(); // nenhuma linha atualizada → id não existe

        if (error) throw new Error('Erro ao atualizar música: ' + error.message);
        if (!data) return null;

        return this.buscarPorId(id);
    }

    // Remove uma música pelo ID e retorna a música removida (ou null)
    async remover(id) {
        const musica = await this.buscarPorId(id);
        if (!musica) return null;

        // As partes somem junto: "on delete cascade" na tabela partes
        const { error } = await supabase
            .from('musicas')
            .delete()
            .eq('id', id);

        if (error) throw new Error('Erro ao remover música: ' + error.message);
        return musica;
    }
}

// Exporta uma INSTÂNCIA única (Singleton)
module.exports = new MusicaSupabaseDAO();
