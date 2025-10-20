const boardEl = document.getElementById('board');
const turnIndicator = document.getElementById('turnIndicator');
const statusEl = document.getElementById('status');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const scoreD = document.getElementById('scoreD');
const restartBtn = document.getElementById('restartBtn');
const resetScoreBtn = document.getElementById('resetScoreBtn');
const modeSelect = document.getElementById('modeSelect');
const difficultyEl = document.getElementById('difficulty');
const undoBtn = document.getElementById('undoBtn');
const aiToggle = document.getElementById('aiToggle');

let board = Array(9).fill(null);
let current = 'X';
let scores = { X: 0, O: 0, D: 0 };
let vsCPU = false;
let aiPlaysAs = 'O';
let history = [];

const winCombos = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function render() {
  boardEl.innerHTML = '';
  board.forEach((cell, i) => {
    const el = document.createElement('div');
    el.className = 'cell' + (cell ? ' disabled' : '');
    el.dataset.index = i;
    el.innerHTML = cell ? cell : '';
    el.addEventListener('click', onCellClick);
    boardEl.appendChild(el);
  });
  turnIndicator.textContent = current;
}

function onCellClick(e) {
  const i = Number(e.currentTarget.dataset.index);
  if (board[i] || checkWinner(board)) return;
  makeMove(i, current);
  if (vsCPU && !checkWinner(board) && current === aiPlaysAs) {
    setTimeout(aiMove, 300);
  }
}

function makeMove(i, sym) {
  history.push(board.slice());
  board[i] = sym;
  current = sym === 'X' ? 'O' : 'X';
  render();
  const winner = checkWinner(board);
  if (winner) handleWin(winner);
  else if (board.every(Boolean)) handleDraw();
  else statusEl.textContent = 'Playing';
}

function checkWinner(b) {
  for (const combo of winCombos) {
    const [a, b1, c] = combo;
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
  }
  return null;
}

function handleWin(winner) {
  statusEl.textContent = `${winner} wins!`;
  scores[winner]++;
  updateScores();
  highlightWinningCombo(winner); // <-- highlight the winning cells
  disableBoard();
}


function handleDraw() {
  statusEl.textContent = 'Draw';
  scores.D++;
  updateScores();
}

function disableBoard() {
  Array.from(boardEl.children).forEach(c => c.classList.add('disabled'));
}

function updateScores() {
  scoreX.textContent = scores.X;
  scoreO.textContent = scores.O;
  scoreD.textContent = scores.D;
}

function restartBoard() {
  board = Array(9).fill(null);
  history = [];
  current = 'X';
  statusEl.textContent = 'Ready';
  render();
}

function resetScores() {
  scores = { X: 0, O: 0, D: 0 };
  updateScores();
  restartBoard();
}

function aiMove() {
  const sym = aiPlaysAs;
  const opp = sym === 'X' ? 'O' : 'X';

  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      const temp = board.slice();
      temp[i] = sym;
      if (checkWinner(temp) === sym) return makeMove(i, sym);
    }
  }
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      const temp = board.slice();
      temp[i] = opp;
      if (checkWinner(temp) === opp) return makeMove(i, sym);
    }
  }
  if (!board[4]) return makeMove(4, sym);
  const corners = [0,2,6,8].filter(i => !board[i]);
  if (corners.length) return makeMove(corners[Math.floor(Math.random() * corners.length)], sym);
  const available = board.map((v,i) => v ? null : i).filter(x => x !== null);
  if (available.length) makeMove(available[Math.floor(Math.random() * available.length)], sym);
}
function highlightWinningCombo(winner) {
  for (const combo of winCombos) {
    const [a, b, c] = combo;
    if (board[a] === winner && board[b] === winner && board[c] === winner) {
      [a, b, c].forEach(i => boardEl.children[i].classList.add('highlight-win'));
    }
  }
}


function undo() {
  if (!history.length) return;
  board = history.pop();
  const xCount = board.filter(s => s === 'X').length;
  const oCount = board.filter(s => s === 'O').length;
  current = xCount > oCount ? 'O' : 'X';
  statusEl.textContent = 'Undone';
  render();
}

restartBtn.addEventListener('click', restartBoard);
resetScoreBtn.addEventListener('click', () => {
  if (confirm('Reset all scores?')) resetScores();
});
undoBtn.addEventListener('click', undo);
modeSelect.addEventListener('change', e => {
  vsCPU = e.target.value === 'pvc';
  difficultyEl.textContent = vsCPU ? 'Easy' : '-';
  restartBoard();
});
aiToggle.addEventListener('click', () => {
  if (!vsCPU) return alert('Swap sides only for CPU mode');
  aiPlaysAs = aiPlaysAs === 'O' ? 'X' : 'O';
  restartBoard();
});

document.addEventListener('keydown', e => {
  if (e.key === 'r') restartBoard();
  if (e.key === 'u') undo();
});

render();
