const express = require('express');
const axios = require('axios');
const app = express();

const OPENWEATHER_API_KEY = 'be21ea5d6f85531c24820681c16e9012';

// Quando alguém aceder a localhost:3001/weather/nome-da-cidade, este código corre
app.get('/weather/:city', async (req, res) => {
    const cityName = req.params.city;

    try {
        // 1. Pedir as coordenadas exatas da cidade à API externa
        const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${OPENWEATHER_API_KEY}`;
        const geoResponse = await axios.get(geoUrl);

        // Se a API não devolver nada, a cidade não existe
        if (geoResponse.data.length === 0) {
            return res.status(404).json({ erro: 'Cidade não encontrada' });
        }

        const lat = geoResponse.data[0].lat;
        const lon = geoResponse.data[0].lon;
        const country = geoResponse.data[0].country;

        // 2. Usar as coordenadas para pedir o tempo atual
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;
        const weatherResponse = await axios.get(weatherUrl);

        // 3. Devolver a resposta limpa e formatada ao utilizador
        res.json({
            cidade: cityName,
            pais: country,
            temperatura: weatherResponse.data.main.temp,
            estado_tempo: weatherResponse.data.weather[0].description
        });

    } catch (error) {
        console.error("Erro no serviço:", error.message);
        res.status(500).json({ erro: 'Falha ao comunicar com a API do tempo. Verifica se a tua API Key já está ativa.' });
    }
});

// Ligar este microserviço na porta 3001
app.listen(3001, () => {
    console.log('✅ Micro-GeoWeather a correr perfeitamente na porta 3001');
});