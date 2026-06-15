const express = require('express');
const axios = require('axios');
const app = express();

const NEWS_API_KEY = '4fc5c25e47ba402391e49324fb66cb9f';

const mapaMoedas = {
    'us': 'USD', // Estados Unidos
    'pt': 'EUR', // Portugal
    'gb': 'GBP', // Reino Unido
    'jp': 'JPY', // Japão
    'ch': 'CHF', // Suíça
    'br': 'BRL', // Brasil
    'ca': 'CAD'  // Canadá
};

app.get('/finance-news/:countryCode', async (req, res) => {
    const countryCode = req.params.countryCode.toLowerCase();

    if (countryCode === 'favicon.ico') {
        return res.status(204).end();
    }

    try {
        // Se o país não estiver no dicionário, assume Euros por defeito
        const currencyCode = mapaMoedas[countryCode] || 'EUR';
        
        console.log(`\n--- Pesquisa para [${countryCode}] ---`);
        console.log(`Moeda identificada: ${currencyCode}`);

        // 2. Obter a taxa de câmbio (Moeda Local -> Euro)
        const exchangeUrl = `https://open.er-api.com/v6/latest/${currencyCode}`;
        const exchangeResponse = await axios.get(exchangeUrl);
        const rateToEur = exchangeResponse.data.rates['EUR'];

        // 3. Obter as notícias
        const newsUrl = `https://newsapi.org/v2/top-headlines?country=${countryCode}&apiKey=${NEWS_API_KEY}`;
        const newsResponse = await axios.get(newsUrl);
        
        const articles = newsResponse.data.articles || [];
        const topNews = articles.slice(0, 3).map(article => article.title);

        // 4. Devolver a resposta consolidada
        res.json({
            pais_sigla: countryCode,
            moeda_local: currencyCode,
            taxa_para_euro: rateToEur,
            noticias_destaque: topNews
        });

    } catch (error) {
        console.error(`\nErro crítico ao pesquisar [${countryCode}]:`, error.message);
        res.status(500).json({ erro: 'Falha ao comunicar com as APIs de notícias ou finanças.' });
    }
});

app.listen(3002, () => {
    console.log('✅ Micro-NewsFinance a correr perfeitamente na porta 3002');
});