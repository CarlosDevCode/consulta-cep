const form = document.getElementById('form-cep');
const inputCep = document.getElementById('cep');
const btnConsultar = document.getElementById('btn-consultar');
const loading = document.getElementById('loading');
const erroBox = document.getElementById('erro');
const resultado = document.getElementById('resultado');

const campos = {
  cep: document.getElementById('res-cep'),
  logradouro: document.getElementById('res-logradouro'),
  bairro: document.getElementById('res-bairro'),
  cidade: document.getElementById('res-cidade'),
  estado: document.getElementById('res-estado'),
};

function mostrarErro(mensagem) {
  erroBox.textContent = mensagem;
  erroBox.classList.remove('hidden');
}

function limparTela() {
  erroBox.textContent = '';
  erroBox.classList.add('hidden');
  resultado.classList.add('hidden');
  Object.values(campos).forEach((el) => (el.textContent = ''));
}

function preencherCard(dados) {
  campos.cep.textContent = dados.cep || '-';
  campos.logradouro.textContent = dados.logradouro || '-';
  campos.bairro.textContent = dados.bairro || '-';
  campos.cidade.textContent = dados.cidade || '-';
  campos.estado.textContent = dados.estado || '-';
  resultado.classList.remove('hidden');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  limparTela();

  const cepDigitado = inputCep.value.trim();

  // Campo vazio: impede a requisição no front-end
  if (!cepDigitado) {
    mostrarErro('Por favor, preencha o CEP antes de consultar.');
    inputCep.focus();
    return;
  }

  loading.classList.remove('hidden');
  btnConsultar.disabled = true;

  try {
    const response = await fetch('/api/cep/' + encodeURIComponent(cepDigitado));
    const dados = await response.json();

    if (response.ok) {
      preencherCard(dados);
    } else {
      mostrarErro(dados.erro || 'Não foi possível consultar o CEP.');
    }
  } catch (err) {
    mostrarErro('Falha de comunicação com o servidor. Tente novamente.');
  } finally {
    loading.classList.add('hidden');
    btnConsultar.disabled = false;
  }
});
