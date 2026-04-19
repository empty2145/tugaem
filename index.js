import React, { useState, useEffect } from 'react';
import { Trophy, Timer, Play, RotateCcw, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

// Исходный список вопросов (5 предоставлено, 1 добавлен для четного количества ходов)
const initialQuestions = [
  { q: "How many arms do we have?", options: ["One", "Two", "Three"], answer: "Two" },
  { q: "Which part of the body helps us see?", options: ["Eyes", "Ears", "Nose"], answer: "Eyes" },
  { q: "What do we use to run?", options: ["Legs", "Hands", "Fingers"], answer: "Legs" },
  { q: "Which body part helps us hear?", options: ["Eyes", "Ears", "Mouth"], answer: "Ears" },
  { q: "Which exercise is good for your legs?", options: ["Running", "Sleeping", "Reading"], answer: "Running" },
  { q: "What pumps blood through our body?", options: ["Brain", "Heart", "Stomach"], answer: "Heart" } // 6th question
];

// Функция для перемешивания массива (Алгоритм Фишера-Йетса)
const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function App() {
  const [gameState, setGameState] = useState('start'); // 'start', 'playing', 'end'
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentTurn, setCurrentTurn] = useState('Blue'); // 'Blue' or 'Red'
  const [scores, setScores] = useState({ Blue: 0, Red: 0 });
  const [timeLeft, setTimeLeft] = useState(10);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isTimeOut, setIsTimeOut] = useState(false);

  // Таймер
  useEffect(() => {
    if (gameState !== 'playing' || showFeedback) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, showFeedback, currentIndex]);

  const startGame = () => {
    setQuestions(shuffleArray(initialQuestions));
    setScores({ Blue: 0, Red: 0 });
    setCurrentIndex(0);
    setCurrentTurn('Blue');
    setTimeLeft(10);
    setShowFeedback(false);
    setSelectedOption(null);
    setIsTimeOut(false);
    setGameState('playing');
  };

  const handleTimeOut = () => {
    setIsTimeOut(true);
    setShowFeedback(true);
    setTimeout(() => {
      nextTurn();
    }, 2000);
  };

  const handleAnswer = (option) => {
    if (showFeedback) return;
    
    setSelectedOption(option);
    setShowFeedback(true);
    
    const isCorrect = option === questions[currentIndex].answer;
    
    if (isCorrect) {
      setScores(prev => ({ ...prev, [currentTurn]: prev[currentTurn] + 1 }));
    }

    setTimeout(() => {
      nextTurn();
    }, 2500);
  };

  const nextTurn = () => {
    if (currentIndex >= 5) {
      setGameState('end');
    } else {
      setCurrentIndex(prev => prev + 1);
      setCurrentTurn(prev => prev === 'Blue' ? 'Red' : 'Blue');
      setTimeLeft(10);
      setShowFeedback(false);
      setSelectedOption(null);
      setIsTimeOut(false);
    }
  };

  // Вычисление позиции каната (разница в очках)
  // Разница от -3 до 3. 0 = центр.
  const scoreDiff = scores.Red - scores.Blue; 
  // 50% = центр. Каждое очко смещает канат на 12%.
  const ropePosition = 50 + (scoreDiff * 12);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none">
      {/* Header / Tug of War Visual */}
      <div className="bg-white shadow-sm p-6 pb-8 border-b-4 border-slate-200 relative overflow-hidden">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-black text-center text-slate-800 mb-8 uppercase tracking-widest">
            Tug of War
          </h1>
          
          {/* Rope Container */}
          <div className="relative w-full h-16 flex items-center justify-between px-4">
            {/* Background color zones */}
            <div className="absolute inset-0 flex rounded-full overflow-hidden opacity-20">
              <div className="w-1/2 h-full bg-blue-500"></div>
              <div className="w-1/2 h-full bg-red-500"></div>
            </div>

            {/* The Rope */}
            <div className="absolute left-0 right-0 h-4 bg-[#8B4513] top-1/2 -translate-y-1/2 z-10 
                            pattern-diagonal-lines shadow-inner border-y border-[#5C2E0B]"></div>
            
            {/* The Center Flag (Marker) */}
            <div 
              className="absolute w-8 h-16 bg-green-500 z-20 top-1/2 -translate-y-1/2 shadow-lg border-2 border-white transition-all duration-1000 ease-in-out flex items-center justify-center"
              style={{ left: `${ropePosition}%`, transform: 'translate(-50%, -50%)' }}
            >
              <div className="w-1 h-full bg-black opacity-20"></div>
            </div>

            {/* Team Anchors */}
            <div className="z-20 w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg border-4 border-white">
              BLUE
            </div>
            <div className="z-20 w-16 h-16 bg-red-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg border-4 border-white">
              RED
            </div>
          </div>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 max-w-4xl w-full mx-auto p-6 flex flex-col justify-center">
        
        {/* START SCREEN */}
        {gameState === 'start' && (
          <div className="text-center bg-white p-12 rounded-2xl shadow-xl max-w-md mx-auto">
            <Trophy className="w-24 h-24 text-yellow-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-slate-800 mb-4">Body & Exercise Quiz</h2>
            <p className="text-slate-600 mb-8">
              Answer the questions correctly to pull the rope to your side. The team with the most points wins!
            </p>
            <button 
              onClick={startGame}
              className="w-full py-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-green-500/30"
            >
              <Play className="w-6 h-6" /> START GAME
            </button>
          </div>
        )}

        {/* PLAYING SCREEN */}
        {gameState === 'playing' && questions.length > 0 && (
          <div className="flex-1 flex flex-col">
            
            {/* Turn Indicator & Timer */}
            <div className="flex justify-between items-end mb-6">
              <div className={`text-2xl font-black px-6 py-2 rounded-t-xl border-b-4 ${currentTurn === 'Blue' ? 'bg-blue-100 text-blue-700 border-blue-500' : 'bg-red-100 text-red-700 border-red-500'}`}>
                {currentTurn.toUpperCase()} TEAM'S TURN
              </div>
              
              <div className={`flex items-center gap-2 text-2xl font-bold px-6 py-2 rounded-xl bg-white shadow-sm border-2 ${timeLeft <= 3 ? 'text-red-500 border-red-200 animate-pulse' : 'text-slate-700 border-slate-200'}`}>
                <Timer className="w-6 h-6" />
                00:{timeLeft.toString().padStart(2, '0')}
              </div>
            </div>

            {/* Question Card */}
            <div className={`bg-white rounded-2xl rounded-tl-none shadow-xl p-8 mb-8 border-l-8 ${currentTurn === 'Blue' ? 'border-blue-500' : 'border-red-500'}`}>
              <div className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">
                Question {currentIndex + 1} of 6
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-8">
                {questions[currentIndex].q}
              </h2>

              {/* Options */}
              <div className="grid gap-4">
                {questions[currentIndex].options.map((option, idx) => {
                  const isCorrectAnswer = option === questions[currentIndex].answer;
                  const isSelected = selectedOption === option;
                  
                  let buttonClass = "p-4 text-xl font-semibold rounded-xl border-2 text-left transition-all duration-200 ";
                  
                  if (!showFeedback) {
                    buttonClass += "bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-700";
                  } else {
                    if (isCorrectAnswer) {
                      buttonClass += "bg-green-100 border-green-500 text-green-800 scale-[1.02] shadow-md";
                    } else if (isSelected && !isCorrectAnswer) {
                      buttonClass += "bg-red-100 border-red-500 text-red-800";
                    } else {
                      buttonClass += "bg-slate-50 border-slate-200 text-slate-400 opacity-50";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={showFeedback}
                      onClick={() => handleAnswer(option)}
                      className={buttonClass}
                    >
                      <div className="flex justify-between items-center">
                        <span>{String.fromCharCode(65 + idx)}) {option}</span>
                        {showFeedback && isCorrectAnswer && <CheckCircle2 className="w-6 h-6 text-green-600" />}
                        {showFeedback && isSelected && !isCorrectAnswer && <XCircle className="w-6 h-6 text-red-600" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Timeout Message */}
              {isTimeOut && (
                <div className="mt-6 p-4 bg-orange-100 text-orange-800 rounded-xl flex items-center justify-center gap-2 font-bold animate-bounce">
                  <AlertCircle className="w-6 h-6" />
                  TIME IS UP!
                </div>
              )}
            </div>
          </div>
        )}

        {/* END SCREEN */}
        {gameState === 'end' && (
          <div className="text-center bg-white p-12 rounded-2xl shadow-xl max-w-xl mx-auto w-full">
            <Trophy className="w-32 h-32 mx-auto mb-6 text-yellow-500 drop-shadow-lg" />
            <h2 className="text-5xl font-black text-slate-800 mb-2">
              {scores.Blue > scores.Red ? <span className="text-blue-600">BLUE TEAM WINS!</span> : 
               scores.Red > scores.Blue ? <span className="text-red-600">RED TEAM WINS!</span> : 
               <span className="text-purple-600">IT'S A TIE!</span>}
            </h2>
            <p className="text-xl text-slate-500 mb-10 font-medium">Great job everyone!</p>
            
            <div className="flex justify-center gap-8 mb-10">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600 mb-1">BLUE</div>
                <div className="text-4xl font-black bg-blue-100 text-blue-800 w-20 h-20 rounded-2xl flex items-center justify-center border-4 border-blue-200">
                  {scores.Blue}
                </div>
              </div>
              <div className="text-center text-slate-300 font-black text-4xl flex items-center mt-6">
                -
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-red-600 mb-1">RED</div>
                <div className="text-4xl font-black bg-red-100 text-red-800 w-20 h-20 rounded-2xl flex items-center justify-center border-4 border-red-200">
                  {scores.Red}
                </div>
              </div>
            </div>

            <button 
              onClick={startGame}
              className="w-full py-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xl flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-6 h-6" /> PLAY AGAIN
            </button>
          </div>
        )}
      </div>

      {/* Footer Scores (Visible during gameplay) */}
      {gameState === 'playing' && (
        <div className="bg-slate-800 text-white p-4 pb-6 mt-auto">
          <div className="max-w-4xl mx-auto flex justify-between items-center px-4">
            
            {/* Blue Score */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center font-bold text-xl border-2 border-white/20 shadow-lg">
                B
              </div>
              <div>
                <div className="text-blue-300 text-sm font-bold tracking-wider">BLUE TEAM</div>
                <div className="text-3xl font-black leading-none">{scores.Blue}</div>
              </div>
            </div>

            <div className="text-slate-500 font-black text-2xl px-4">VS</div>

            {/* Red Score */}
            <div className="flex items-center gap-4 text-right">
              <div>
                <div className="text-red-300 text-sm font-bold tracking-wider">RED TEAM</div>
                <div className="text-3xl font-black leading-none">{scores.Red}</div>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center font-bold text-xl border-2 border-white/20 shadow-lg">
                R
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}