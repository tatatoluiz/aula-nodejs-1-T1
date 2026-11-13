// Somente os DAOs importam este cliente. O navegador usa a API Express.
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const { createClient } = require('@supabase/supabase-js');

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
    throw new Error('Preencha SUPABASE_URL e SUPABASE_SECRET_KEY no .env ou no ambiente do servidor');
}

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: {
        persistSession: false, autoRefreshToken: false, detectSessionInUrl: false
    }
});

// npm run test-supabase → confere se a conexão e a tabela musicas respondem
async function testSupabase() {
    const { data, error } = await supabase
        .from('musicas')
        .select('id, nome, artista:artistas(id, nome)');

    if (error) {
        console.error('Falha no Supabase:', error.message);
        process.exitCode = 1;
        return;
    }
    console.table(data.map((m) => ({ id: m.id, nome: m.nome, artista: m.artista.nome })));
}

// Só executa o teste quando o arquivo é chamado direto (node DAO/supabaseClient.js)
if (require.main === module) {
    testSupabase();
}

module.exports = supabase;
