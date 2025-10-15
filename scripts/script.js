import {dictionary, targetWords} from './data/dictionary.js';

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;

const targetWord = targetWords[Math.floor(Math.random() * targetWords.length)];

const board = document.querySelector('.js-board');
const allTiles = Array.from(board.querySelectorAll('.js-tile'));

const guessGrid = [];
for(let i = 0; i < allTiles.length; i += WORD_LENGTH){
  guessGrid.push(allTiles.slice(i, i + WORD_LENGTH));
}

let currentRowIndex = 0;
let currentTileIndex = 0;

function startInteraction(){
  document.addEventListener('click', handleMouseClick);
  document.addEventListener('keydown', handleKeyPress);
}startInteraction();

function stopInteraction(){
  document.removeEventListener('click', handleMouseClick);
  document.removeEventListener('keydown', handleKeyPress);
}

function handleMouseClick(eve){
  if (eve.target.matches('[data-key]'))
    addLetter(eve.target.dataset.key);
  else if (eve.target.matches('[data-enter]'))
    submitGuess();
  else if (eve.target.closest('[data-delete]'))
    deleteLetter();
}

function handleKeyPress(eve){
  const key = eve.key;
  if (key.match(/^[a-zA-Z]$/))
    addLetter(key.toUpperCase());
  else if (key === "Backspace" || key === "Delete")
    deleteLetter();
  else if (key === "Enter")
    submitGuess();
}

function addLetter(letter){
  if(currentTileIndex >= WORD_LENGTH) return;

  const tile = guessGrid[currentRowIndex][currentTileIndex];
  tile.textContent = letter;
  tile.dataset.state = 'active';
  currentTileIndex += 1;
}

function deleteLetter(){
  if(currentTileIndex <= 0) return;

  currentTileIndex -= 1;
  const tile = guessGrid[currentRowIndex][currentTileIndex];
  tile.textContent = '';
  delete tile.dataset.state;
}

function submitGuess(){
  
}