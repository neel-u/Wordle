import {dictionary, targetWords} from './data/dictionary.js';

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;

const targetWord = targetWords[Math.floor(Math.random() * targetWords.length)];

const board = document.querySelector('.js-board');
const keyboard = document.querySelector('.js-keyboard');
const messageContainer = document.querySelector('.js-message-container');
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
    addLetter(key.toLowerCase());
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
  if(currentTileIndex !== WORD_LENGTH){
    showMessage('Not enough letters');
    shakeTiles(guessGrid[currentRowIndex]);
    return;
  }

  const currentGuess = guessGrid[currentRowIndex].map(tile => tile.textContent).join('');

  if(!dictionary.includes(currentGuess)){
    showMessage('Not in word list');
    shakeTiles(guessGrid[currentRowIndex]);
    return;
  }
  checkGuess(currentGuess);
}

function checkGuess(guess){
  const targetLetters = targetWord.split('');
  const currentTiles = guessGrid[currentRowIndex];

  for(let i = 0; i < WORD_LENGTH; i++){
    if(guess[i] === targetLetters[i]){
      currentTiles[i].dataset.state = 'correct';
      updateKeyboard(guess[i], 'correct');
      targetLetters[i] = null;
    }
  }

  for(let i = 0; i < WORD_LENGTH; i++){
    if(currentTiles[i].dataset.state !== 'correct'){
      if(targetLetters.includes(guess[i])){
        currentTiles[i].dataset.state = 'present';
        updateKeyboard(guess[i], 'present');
        targetLetters[targetLetters.indexOf(guess[i])] = null;
      }else{
        currentTiles[i].dataset.state = 'absent';
        updateKeyboard(guess[i], 'absent');
      }
    }
  }

  if(guess === targetWord){
    showMessage('Awesome');
    stopInteraction();
    return;
  }

  currentRowIndex += 1;
  currentTileIndex = 0;

  if (currentRowIndex >= MAX_GUESSES) {
    showMessage(targetWord, Infinity);
    stopInteraction();
  }
}

function updateKeyboard(key, state){
  const keyElement = keyboard.querySelector(`[data-key='${key}']`);

  const currentState = keyElement.classList;
  if(currentState.contains('correct')) return;
  if(currentState.contains('present') && state === 'absent') return;

  keyElement.classList.remove('present', 'absent');
  keyElement.classList.add(state);
}

function showMessage(message, duration = 1000){
  const messageElement = document.createElement('div');
  messageElement.textContent = message;
  messageElement.classList.add('message');
  messageContainer.prepend(messageElement);

  if(duration === Infinity) return;

  setTimeout(() => {
    messageElement.classList.add('hide');
    messageElement.addEventListener('transitionend', () => {
      messageElement.remove();
    });
  }, duration);
}

function shakeTiles(tiles){
  tiles.forEach((tile) => {
    tile.classList.add('shake');
    tile.addEventListener('animationend', () => {
      tile.classList.remove('shake');
    }, {once: true});
  });
}