const express = require('express');

const router = express.Router();

const TIMEOUT_MS = 5000;

// GET /api/cep/:cep
router.get('/api/cep/:cep', async (req, res) => {
  // 1. Sanitização e validação
  const cep = String(req.params.cep || '').replace(/\D/g, '');

  if (cep.length !== 8) {
    return res
      .status(400)
      .json({ erro: 'CEP inválido. Informe um CEP com 8 dígitos numéricos.' });
  }

  // 2. Timeout de 5 segundos com AbortController
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`ViaCEP respondeu com status ${response.status}`);
    }

    const dados = await response.json();

    // 3. CEP inexistente: ViaCEP responde 200 com { "erro": "true" }
    if (dados.erro === true || dados.erro === 'true') {
      return res
        .status(404)
        .json({ erro: 'CEP não encontrado na base de dados.' });
    }

    // 4. Filtragem dos campos
    return res.status(200).json({
      cep: dados.cep,
      logradouro: dados.logradouro,
      bairro: dados.bairro,
      cidade: dados.localidade,
      estado: dados.uf,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(504).json({
        erro: 'Tempo limite excedido ao consultar o serviço de CEP. Tente novamente.',
      });
    }

    console.error('Erro ao consultar ViaCEP:', err.message);
    return res.status(500).json({
      erro: 'Erro interno ao consultar o CEP. Tente novamente mais tarde.',
    });
  } finally {
    clearTimeout(timer);
  }
});

module.exports = router;
