let quizData = [];

function loadJsonData() {
    fetch("data.json")
        .then(response => {
            if (!response.ok) throw new Error("Fichier non trouvé");
            return response.json();
        })
        .then(data => {
            quizData = data;
        })
        .catch(error => {
            quizData = [];
            console.log(error ,"Aucun fichier trouvé, nouveau fichier sera créé");
        });
}
loadJsonData();


let appHeader = document.getElementById("app-header");
let appFooter = document.getElementById("app-footer");
let categoryContainer = document.getElementById("category-container");
let categoryButtons = document.querySelectorAll(".category-btn");
let questionContainer = document.getElementById("question-container");
let resultContainer = document.getElementById("result-container");
let highScoreText = document.getElementById("high-score");


let highScore = Number(localStorage.getItem("highScore")) || 0;
let timeToNextQuestion;
let countdownInterval;
let quizStartTime;
let timeLeft = 30;
let currentQuestionIndex = 0;
let score = 0;


categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        let categoryName = button.textContent;
        let shuffledCategory = quizData[categoryName].sort(() => Math.random());
        const shuffledAgain = shuffledCategory.sort(() => Math.random() - 0.5);
        showQuestion(shuffledAgain);
        quizStartTime = new Date();
    });
});


function showQuestion(category) {
    clearInterval(timeToNextQuestion);

    appHeader.style.display = "none";
    appFooter.style.display = "none";
    categoryContainer.style.display = "none";
    highScoreText.style.display = "none";

    let questionText = category[currentQuestionIndex].question;
    let options = category[currentQuestionIndex].options;
    let correctAnswer = category[currentQuestionIndex].answer;
    let lastIndex = category.length - 1;

    let questionParagraph = document.createElement("p");
    questionParagraph.textContent = questionText;

    let timerParagraph = document.createElement("p");
    timerParagraph.textContent = `${timeLeft}s`;

    let optionsWrapper = document.createElement("div");

    options.forEach(option => {
        let optionButton = document.createElement("button");
        optionButton.textContent = option;
        optionButton.className = "answer-btn";

        optionButton.addEventListener("click", () => {
            clearInterval(countdownInterval);
            clearInterval(timeToNextQuestion);
            nextButton.disabled = false;
            timeLeft = 30;
            checkAnswer(optionButton, correctAnswer);
        });

        optionsWrapper.appendChild(optionButton);
    });

    let nextButton = document.createElement("button");
    nextButton.textContent = "suivant";
    nextButton.disabled = true;

    countdownInterval = setInterval(() => {
        timeLeft--;
        timerParagraph.textContent = `${timeLeft}s`;
    }, 1000);

    timeToNextQuestion = setInterval(() => {
        clearInterval(countdownInterval);
        timeLeft = 30;
        nextButton.disabled = false;
        revealCorrectAnswer(correctAnswer);
    }, 30000);

    nextButton.addEventListener("click", () => {
        clearInterval(countdownInterval);
        timeLeft = 30;
        showNextQuestion(category, lastIndex);
    });
    questionContainer.style.display = "block"

    questionContainer.append(
        questionParagraph,
        timerParagraph,
        optionsWrapper,
        nextButton
    );
}

function showNextQuestion(category, lastIndex) {
    if (currentQuestionIndex === lastIndex) {
        clearInterval(timeToNextQuestion);

        let quizEndTime = new Date();
        let totalSeconds = Math.floor((quizEndTime - quizStartTime) / 1000);

        let timeText = document.createElement("p");
        timeText.textContent = `ton temps est  ${totalSeconds}s`;

        let scoreText = document.createElement("p");
        scoreText.textContent = `tes points sont ${score}`;

        let playAgainButton = document.createElement("button");
        playAgainButton.textContent = "joue encore";
        playAgainButton.addEventListener("click", restartQuiz);

        questionContainer.innerHTML = "";
        resultContainer.style.display = "block"
        resultContainer.append(scoreText, timeText, playAgainButton);
        return;
    }

    currentQuestionIndex++;
    questionContainer.innerHTML = "";
    showQuestion(category);
}

function disableAnswerButtons(buttons) {
    buttons.forEach(button => {
        button.disabled = true;
    });
}

function highlightCorrectAnswer(buttons, answer) {
    buttons.forEach(button => {
        if (button.textContent === answer) {
            button.style.backgroundColor = "green";
        }
    });
}

function checkAnswer(selectedButton, answer) {
    let answerButtons = document.querySelectorAll(".answer-btn");

    if (selectedButton.textContent === answer) {
        selectedButton.style.backgroundColor = "green";
        disableAnswerButtons(answerButtons);
        score++;
    } else {
        selectedButton.style.backgroundColor = "red";
        disableAnswerButtons(answerButtons);
        highlightCorrectAnswer(answerButtons, answer);
    }
}

function restartQuiz() {
    appHeader.style.display = "block";
    appFooter.style.display = "block";
    categoryContainer.style.display = "block";
    highScoreText.style.display = "block";
    questionContainer.style.display = "none"
    resultContainer.style.display = "none"
    resultContainer.innerHTML = "";

    let storedHighScore = Number(localStorage.getItem("highScore")) || 0;

    if (score > storedHighScore) {
        storedHighScore = score;
        localStorage.setItem("highScore", storedHighScore);
    }

    highScoreText.textContent = `high score is ${storedHighScore}`;
    score = 0;
    currentQuestionIndex = 0;
}

function revealCorrectAnswer(answer) {
    clearInterval(timeToNextQuestion);
    let answerButtons = document.querySelectorAll(".answer-btn");

    answerButtons.forEach(button => {
        if (button.textContent === answer) {
            button.style.backgroundColor = "green";
        }
    });

    disableAnswerButtons(answerButtons);
}

highScoreText.textContent = `high score is ${highScore}`;
