// Конфигурация пазла
const PUZZLE_CONFIG = {
    rows: 3,
    cols: 3,
    imageUrl: 'photo.jpg',
    pieces: [],
    pieceSize: 80 // Уменьшаем размер для MacBook
};

let puzzleSolved = false;
let emptyPosition = 8;

// Функция для расчета размера кусочков
function calculatePieceSize() {
    const screenWidth = window.innerWidth;
    
    if (screenWidth < 768) { // Мобильные устройства
        return 60;
    } else if (screenWidth < 1024) { // Планшеты и маленькие ноутбуки
        return 70;
    } else if (screenWidth < 1440) { // MacBook и стандартные ноутбуки
        return 80;
    } else { // Большие экраны
        return 100;
    }
}

// Инициализация пазла
function initPuzzle() {
    console.log('Инициализация пазла...');
    
    // Рассчитываем размер based на экране
    PUZZLE_CONFIG.pieceSize = calculatePieceSize();
    
    const board = document.getElementById('puzzleBoard');
    if (!board) {
        console.error('Не найден элемент puzzleBoard');
        return;
    }
    
    // Устанавливаем размер доски
    board.style.width = `${PUZZLE_CONFIG.cols * PUZZLE_CONFIG.pieceSize}px`;
    board.style.height = `${PUZZLE_CONFIG.rows * PUZZLE_CONFIG.pieceSize}px`;
    
    board.innerHTML = '';
    puzzleSolved = false;
    PUZZLE_CONFIG.pieces = [];
    
    // Создаем кусочки пазла
    for (let i = 0; i < PUZZLE_CONFIG.rows * PUZZLE_CONFIG.cols; i++) {
        const piece = document.createElement('div');
        piece.className = 'puzzle-piece';
        piece.dataset.index = i;
        
        // Устанавливаем размер кусочка
        piece.style.width = `${PUZZLE_CONFIG.pieceSize}px`;
        piece.style.height = `${PUZZLE_CONFIG.pieceSize}px`;
        
        if (i === emptyPosition) {
            // Пустой кусочек
            piece.classList.add('empty');
            piece.innerHTML = '<span>?</span>';
            piece.dataset.empty = 'true';
        } else {
            // Обычный кусочек с фоном
            const row = Math.floor(i / PUZZLE_CONFIG.cols);
            const col = i % PUZZLE_CONFIG.cols;
            
            piece.style.backgroundImage = `url(${PUZZLE_CONFIG.imageUrl})`;
            piece.style.backgroundSize = `${PUZZLE_CONFIG.cols * PUZZLE_CONFIG.pieceSize}px ${PUZZLE_CONFIG.rows * PUZZLE_CONFIG.pieceSize}px`;
            piece.style.backgroundPosition = `-${col * PUZZLE_CONFIG.pieceSize}px -${row * PUZZLE_CONFIG.pieceSize}px`;
            
            piece.addEventListener('click', () => movePiece(i));
        }
        
        board.appendChild(piece);
        PUZZLE_CONFIG.pieces.push(piece);
    }
    
    console.log('Пазл инициализирован с размером кусочков:', PUZZLE_CONFIG.pieceSize);
}

// Перемещение кусочка (остается без изменений)
function movePiece(pieceIndex) {
    if (puzzleSolved || pieceIndex === emptyPosition) return;
    
    const pieceRow = Math.floor(pieceIndex / PUZZLE_CONFIG.cols);
    const pieceCol = pieceIndex % PUZZLE_CONFIG.cols;
    const emptyRow = Math.floor(emptyPosition / PUZZLE_CONFIG.cols);
    const emptyCol = emptyPosition % PUZZLE_CONFIG.cols;
    
    const isAdjacent = 
        (Math.abs(pieceRow - emptyRow) === 1 && pieceCol === emptyCol) ||
        (Math.abs(pieceCol - emptyCol) === 1 && pieceRow === emptyRow);
    
    if (isAdjacent) {
        swapPieces(pieceIndex, emptyPosition);
        emptyPosition = pieceIndex;
        checkPuzzle();
    }
}

// Обмен кусочками (остается без изменений)
function swapPieces(index1, index2) {
    const piece1 = PUZZLE_CONFIG.pieces[index1];
    const piece2 = PUZZLE_CONFIG.pieces[index2];
    
    const tempHTML = piece1.innerHTML;
    const tempBg = piece1.style.backgroundImage;
    const tempBgPos = piece1.style.backgroundPosition;
    const isEmpty = piece1.dataset.empty === 'true';
    
    piece1.innerHTML = piece2.innerHTML;
    piece1.style.backgroundImage = piece2.style.backgroundImage;
    piece1.style.backgroundPosition = piece2.style.backgroundPosition;
    piece1.dataset.empty = piece2.dataset.empty;
    
    piece2.innerHTML = tempHTML;
    piece2.style.backgroundImage = tempBg;
    piece2.style.
backgroundPosition = tempBgPos;
    piece2.dataset.empty = isEmpty;
    
    piece1.classList.toggle('empty', piece1.dataset.empty === 'true');
    piece2.classList.toggle('empty', piece2.dataset.empty === 'true');
}

// Перемешивание пазла (остается без изменений)
function shufflePuzzle() {
    if (puzzleSolved) return;
    
    for (let i = 0; i < 50; i++) {
        const emptyRow = Math.floor(emptyPosition / PUZZLE_CONFIG.cols);
        const emptyCol = emptyPosition % PUZZLE_CONFIG.cols;
        
        const possibleMoves = [];
        if (emptyRow > 0) possibleMoves.push(emptyPosition - PUZZLE_CONFIG.cols);
        if (emptyRow < PUZZLE_CONFIG.rows - 1) possibleMoves.push(emptyPosition + PUZZLE_CONFIG.cols);
        if (emptyCol > 0) possibleMoves.push(emptyPosition - 1);
        if (emptyCol < PUZZLE_CONFIG.cols - 1) possibleMoves.push(emptyPosition + 1);
        
        if (possibleMoves.length > 0) {
            const randomIndex = Math.floor(Math.random() * possibleMoves.length);
            const moveTo = possibleMoves[randomIndex];
            swapPieces(moveTo, emptyPosition);
            emptyPosition = moveTo;
        }
    }
    
    document.getElementById('puzzleMessage').textContent = '';
}

// Проверка пазла (остается без изменений)
function checkPuzzle() {
    if (puzzleSolved) return;
    
    let isCorrect = true;
    for (let i = 0; i < PUZZLE_CONFIG.pieces.length; i++) {
        if (i !== emptyPosition) {
            const piece = PUZZLE_CONFIG.pieces[i];
            const correctRow = Math.floor(i / PUZZLE_CONFIG.cols);
            const correctCol = i % PUZZLE_CONFIG.cols;
            const currentBgPos = piece.style.backgroundPosition;
            const correctBgPos = `-${correctCol * PUZZLE_CONFIG.pieceSize}px -${correctRow * PUZZLE_CONFIG.pieceSize}px`;
            
            if (currentBgPos !== correctBgPos) {
                isCorrect = false;
                break;
            }
        }
    }
    
    const messageElement = document.getElementById('puzzleMessage');
    if (isCorrect) {
        messageElement.textContent = '🎉 Пазл собран правильно! Доступ открыт!';
        messageElement.className = 'message success';
        puzzleSolved = true;
        
        setTimeout(() => {
            document.getElementById('хобби').style.display = 'block';
            document.getElementById('хобби').scrollIntoView({ behavior: 'smooth' });
        }, 1000);
    }
}

// Сброс пазла
function resetPuzzle() {
    document.getElementById('хобби').style.display = 'none';
    emptyPosition = 8;
    initPuzzle();
    shufflePuzzle();
}

// Прокрутка наверх
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Обработчик изменения размера окна
function handleResize() {
    if (!puzzleSolved) {
        const newSize = calculatePieceSize();
        if (newSize !== PUZZLE_CONFIG.pieceSize) {
            initPuzzle();
            shufflePuzzle();
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Документ загружен, запускаем пазл...');
    
    // Слушаем изменение размера окна
    window.addEventListener('resize', handleResize);
    
    setTimeout(() => {
        initPuzzle();
        shufflePuzzle();
    }, 100);
});

// Глобальные функции
window.shufflePuzzle = shufflePuzzle;
window.checkPuzzle = checkPuzzle;
window.resetPuzzle = resetPuzzle;
window.scrollToTop = scrollToTop;
