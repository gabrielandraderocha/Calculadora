const visorResultado = document.querySelector('.visor-resultado');
const visorOperacao = document.querySelector('.visor-operacao');
const botoes = document.querySelectorAll('.botao');

const simbolos = { '+': '+', '-': '−', '*': '×', '/': '÷' };

let numeroAtual = '0';
let numeroAnterior = null;
let operacao = null;
let novoNumero = false; // o próximo número digitado substitui o do visor
let aguardandoNumero = false; // acabou de escolher uma operação

function formatar(numero) {
  return String(numero).replace('.', ',');
}

function arredondar(numero) {
  // evita resultados como 0.1 + 0.2 = 0.30000000000000004
  return String(parseFloat(numero.toPrecision(12)));
}

function atualizarVisor() {
  visorResultado.innerText = formatar(numeroAtual);

  if (visorResultado.innerText.length > 12) {
    visorResultado.style.fontSize = '28px';
  } else {
    visorResultado.style.fontSize = '44px';
  }
}

function limpar() {
  numeroAtual = '0';
  numeroAnterior = null;
  operacao = null;
  novoNumero = false;
  aguardandoNumero = false;
  visorOperacao.innerText = '';
}

function mostrarErro() {
  limpar();
  numeroAtual = 'Erro';
  novoNumero = true;
}

function adicionarNumero(numero) {
  if (numeroAtual === 'Erro') limpar();

  if (novoNumero) {
    if (operacao === null) visorOperacao.innerText = '';
    numeroAtual = numero;
    novoNumero = false;
    aguardandoNumero = false;
  } else if (numeroAtual === '0') {
    numeroAtual = numero;
  } else if (numeroAtual.length < 15) {
    numeroAtual += numero;
  }
}

function adicionarVirgula() {
  if (numeroAtual === 'Erro') limpar();

  if (novoNumero) {
    if (operacao === null) visorOperacao.innerText = '';
    numeroAtual = '0.';
    novoNumero = false;
    aguardandoNumero = false;
  } else if (!numeroAtual.includes('.')) {
    numeroAtual += '.';
  }
}

function calcular() {
  if (operacao === null || numeroAtual === 'Erro') return;

  const a = numeroAnterior;
  const b = parseFloat(numeroAtual);
  let resultado;

  if (operacao === '+') resultado = a + b;
  if (operacao === '-') resultado = a - b;
  if (operacao === '*') resultado = a * b;
  if (operacao === '/') {
    if (b === 0) {
      mostrarErro();
      return;
    }
    resultado = a / b;
  }

  visorOperacao.innerText = `${formatar(a)} ${simbolos[operacao]} ${formatar(b)} =`;
  numeroAtual = arredondar(resultado);
  numeroAnterior = null;
  operacao = null;
  novoNumero = true;
  aguardandoNumero = false;
}

function escolherOperacao(novaOperacao) {
  if (numeroAtual === 'Erro') return;

  // permite fazer contas seguidas, ex: 2 + 3 + 4
  if (operacao !== null && !aguardandoNumero) {
    calcular();
    if (numeroAtual === 'Erro') return;
  }

  numeroAnterior = parseFloat(numeroAtual);
  operacao = novaOperacao;
  novoNumero = true;
  aguardandoNumero = true;
  visorOperacao.innerText = `${formatar(numeroAnterior)} ${simbolos[operacao]}`;
}

function porcentagem() {
  if (numeroAtual === 'Erro') return;

  const valor = parseFloat(numeroAtual);
  let resultado;

  // na soma e subtração, a porcentagem é do primeiro número: 200 + 10% = 220
  if (operacao === '+' || operacao === '-') {
    resultado = numeroAnterior * valor / 100;
  } else {
    resultado = valor / 100;
  }

  numeroAtual = arredondar(resultado);
  novoNumero = true;
  aguardandoNumero = false;
}

function trocarSinal() {
  if (numeroAtual === 'Erro' || numeroAtual === '0' || aguardandoNumero) return;

  if (numeroAtual.startsWith('-')) {
    numeroAtual = numeroAtual.slice(1);
  } else {
    numeroAtual = '-' + numeroAtual;
  }
}

function apagar() {
  if (numeroAtual === 'Erro') {
    limpar();
    return;
  }
  if (novoNumero) return;

  numeroAtual = numeroAtual.slice(0, -1);
  if (numeroAtual === '' || numeroAtual === '-') numeroAtual = '0';
}

function processar(valor) {
  if ('0123456789'.includes(valor)) adicionarNumero(valor);
  else if (valor === ',') adicionarVirgula();
  else if (valor in simbolos) escolherOperacao(valor);
  else if (valor === '=') calcular();
  else if (valor === '%') porcentagem();
  else if (valor === '±') trocarSinal();
  else if (valor === 'apagar') apagar();
  else if (valor === 'C') limpar();

  atualizarVisor();
}

botoes.forEach((botao) => {
  botao.addEventListener('click', () => {
    processar(botao.dataset.valor);
    botao.blur();
  });
});

// usar a calculadora pelo teclado
const teclas = {
  '.': ',',
  ',': ',',
  'Enter': '=',
  '=': '=',
  'Backspace': 'apagar',
  'Escape': 'C',
  '%': '%',
  '+': '+',
  '-': '-',
  '*': '*',
  '/': '/',
};

document.addEventListener('keydown', (event) => {
  let valor = teclas[event.key];

  if (event.key.length === 1 && event.key >= '0' && event.key <= '9') {
    valor = event.key;
  }

  if (valor) {
    event.preventDefault();
    processar(valor);
  }
});
