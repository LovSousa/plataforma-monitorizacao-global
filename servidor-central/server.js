const express = require('express');
const axios = require('axios');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors()); // Essencial para o Frontend conseguir aceder
app.use(express.json());

// 1. Ligar à Base de Dados MongoDB (Local)
mongoose.connect('mongodb://127.0.0.1:27017/plataformaMonitorizacao')
    .then(() => console.log('Ligado ao MongoDB com sucesso!'))
    .catch(err => console.error('Erro ao ligar ao MongoDB:', err.message));

// 2. Definir a estrutura (Schema) de como os dados serão guardados
const HistoricoSchema = new mongoose.Schema({
    cidade: String,
    pais: String,
    dados_consolidados: Object,
    data_pesquisa: { type: Date, default: Date.now }
});
const Historico = mongoose.model('Historico', HistoricoSchema);

// 3. Recebe País e Cidade ao mesmo tempo
app.get('/api/monitor/:countryCode/:city', async (req, res) => {
    const { countryCode, city } = req.params;

    if (countryCode === 'favicon.ico') return res.status(204).end();

    try {
        console.log(`\n--- A orquestrar pesquisa: ${city}, ${countryCode} ---`);

        // CONCORRÊNCIA E GESTÃO DE FALHAS:
        const resultados = await Promise.allSettled([
            axios.get(`http://localhost:3001/weather/${city}`),
            axios.get(`http://localhost:3002/finance-news/${countryCode}`)
        ]);

        const [respostaTempo, respostaNoticias] = resultados;

        // Se um microserviço falhar ou for abaixo, o outro continua a entregar dados
        const dadosTempo = respostaTempo.status === 'fulfilled' 
            ? respostaTempo.value.data 
            : { erro: 'Meteorologia temporariamente indisponível.' };

        const dadosNoticias = respostaNoticias.status === 'fulfilled' 
            ? respostaNoticias.value.data 
            : { erro: 'Notícias/Finanças temporariamente indisponíveis.' };

        const pacoteFinal = {
            tempo: dadosTempo,
            financas_noticias: dadosNoticias
        };

        // 4. Persistência: Gravar o resultado no MongoDB
        const novoRegisto = new Historico({
            cidade: city,
            pais: countryCode,
            dados_consolidados: pacoteFinal
        });
        await novoRegisto.save();
        
        console.log('Histórico gravado na base de dados.');

        // 5. Entregar tudo ao utilizador
        res.json(pacoteFinal);

    } catch (error) {
        console.error('Erro crítico central:', error.message);
        res.status(500).json({ erro: 'O Servidor Central sofreu uma falha.' });
    }
});

// Rota para ler o histórico e as estatísticas
app.get('/api/historico', async (req, res) => {
    try {
        const totalPesquisas = await Historico.countDocuments();
        const ultimasPesquisas = await Historico.find().sort({ data_pesquisa: -1 }).limit(5);
        
        res.json({
            total: totalPesquisas,
            pesquisas: ultimasPesquisas
        });
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao carregar histórico.' });
    }
});
// Arrancar na porta 3000
app.listen(3000, () => {
    console.log('🚀 Servidor Central a correr na porta 3000');
});