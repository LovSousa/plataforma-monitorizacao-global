import { useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [city, setCity] = useState('Porto')
  const [countryCode, setCountryCode] = useState('pt')
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)
  
  // Estado para o histórico
  const [historico, setHistorico] = useState(null)

  const pesquisar = async (e) => {
    e.preventDefault();
    setLoading(true); setErro(''); setDados(null);

    try {
      const resposta = await axios.get(`http://localhost:3000/api/monitor/${countryCode}/${city}`);
      setDados(resposta.data);
    } catch (err) {
      setErro('Falha ao contactar o Servidor Central. Verifica se os serviços estão a correr.');
    } finally {
      setLoading(false);
    }
  }

  const carregarHistorico = async () => {
    try {
      const resposta = await axios.get('http://localhost:3000/api/historico');
      setHistorico(resposta.data);
    } catch (err) {
      console.error("Erro real:", err.message);
    }
  }

  return (
    <div className="app-container">
      <h1 className="header-title">Monitorização Global</h1>
      
      <form onSubmit={pesquisar} className="search-section">
        <div className="input-wrapper">
          <label>Sigla do País (ex: pt, us)</label>
          <input 
            type="text" 
            className="standard-input"
            value={countryCode} 
            onChange={(e) => setCountryCode(e.target.value)} 
          />
        </div>
        <div className="input-wrapper">
          <label>Cidade</label>
          <input 
            type="text" 
            className="standard-input"
            value={city} 
            onChange={(e) => setCity(e.target.value)} 
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
          <button type="submit" className="btn-search" disabled={loading}>
            {loading ? 'A processar...' : 'Pesquisar'}
          </button>
          <button type="button" onClick={carregarHistorico} className="btn-search" style={{ backgroundColor: '#64748b' }}>
            Estatísticas
          </button>
        </div>
      </form>

      {erro && <div className="error-banner"><strong>Erro:</strong> {erro}</div>}

      {dados && (
        <div className="cards-grid">
          <div className="info-card">
            <h3>⛅ Meteorologia em {city}</h3>
            {dados.tempo.erro ? (
              <p className="error-banner">{dados.tempo.erro}</p>
            ) : (
              <>
                <div className="highlight-value">{Math.round(dados.tempo.temperatura)}°C</div>
                <p className="text-sub">Estado: <strong>{dados.tempo.estado_tempo}</strong></p>
                <p className="text-sub">País: {dados.tempo.pais}</p>
              </>
            )}
          </div>

          <div className="info-card">
            <h3>📰 Finanças e Notícias ({countryCode.toUpperCase()})</h3>
            {dados.financas_noticias.erro ? (
              <p className="error-banner">{dados.financas_noticias.erro}</p>
            ) : (
              <>
                <div className="highlight-value" style={{ fontSize: '1.8rem' }}>
                  1 {dados.financas_noticias.moeda_local} = {dados.financas_noticias.taxa_para_euro} EUR
                </div>
                <h4 style={{ marginTop: '24px', marginBottom: '8px' }}>Últimas Notícias</h4>
                <ul className="news-list">
                  {dados.financas_noticias.noticias_destaque.length > 0 ? 
                    dados.financas_noticias.noticias_destaque.map((n, i) => <li key={i}>{n}</li>) : 
                    <li>Sem notícias de destaque no momento.</li>}
                </ul>
              </>
            )}
          </div>
        </div>
      )}

      {/* Painel de Estatísticas */}
      {historico && (
        <div className="info-card" style={{ marginTop: '24px' }}>
          <h3>📊 Estatísticas do Sistema</h3>
          <p className="text-sub" style={{ fontSize: '1.1rem', marginBottom: '16px' }}>
            Total de pesquisas efetuadas: <strong style={{ color: 'var(--text-main)' }}>{historico.total}</strong>
          </p>
          <h4 style={{ marginBottom: '12px' }}>Últimas 5 consultas:</h4>
          <ul className="news-list" style={{ marginTop: '0' }}>
            {historico.pesquisas.map((p, index) => (
              <li key={index}>
                {new Date(p.data_pesquisa).toLocaleString()} - <strong>{p.cidade}</strong> ({p.pais.toUpperCase()})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default App