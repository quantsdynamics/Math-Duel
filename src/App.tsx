import { useState, useEffect, ReactNode } from 'react';
import { Flame, Droplet, Heart, Play, RotateCcw, Timer, Swords, Trophy, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateQuestion, MathQuestion, Difficulty } from './lib/mathQuestions';

type Player = {
  id: number;
  hp: number;
  maxHp: number;
  name: string;
  color: string;
  icon: ReactNode;
};

const DIFFICULTY_SETTINGS = {
  easy: { time: 20, label: 'Easy' },
  medium: { time: 15, label: 'Medium' },
  hard: { time: 10, label: 'Hard' },
};

export default function App() {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [player1, setPlayer1] = useState<Player>({ id: 1, hp: 100, maxHp: 100, name: 'Red Wizard', color: 'bg-red-500', icon: <Flame className="w-16 h-16 text-red-500" /> });
  const [player2, setPlayer2] = useState<Player>({ id: 2, hp: 100, maxHp: 100, name: 'Blue Wizard', color: 'bg-blue-500', icon: <Droplet className="w-16 h-16 text-blue-500" /> });
  
  const [turn, setTurn] = useState<1 | 2>(1);
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [message, setMessage] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(15);
  
  const [animating, setAnimating] = useState<'p1Attack' | 'p2Attack' | 'p1Damage' | 'p2Damage' | null>(null);

  const [logoError, setLogoError] = useState(false);

  const startGame = () => {
    setPlayer1({ ...player1, hp: 100 });
    setPlayer2({ ...player2, hp: 100 });
    setTurn(1);
    setGameState('playing');
    setQuestion(generateQuestion(difficulty));
    setTimeLeft(DIFFICULTY_SETTINGS[difficulty].time);
    setMessage('');
  };

  // Timer Effect
  useEffect(() => {
    if (gameState !== 'playing' || animating || message) return;
    
    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, gameState, animating, message]);

  const processTurnResult = (isCorrect: boolean, isTimeout = false) => {
    if (isCorrect) {
      // Attack opponent
      setAnimating(turn === 1 ? 'p1Attack' : 'p2Attack');
      setMessage(`Correct! ${turn === 1 ? 'Red' : 'Blue'} Wizard casts a spell!`);
      
      setTimeout(() => {
        if (turn === 1) {
          setPlayer2(prev => ({ ...prev, hp: Math.max(0, prev.hp - 10) }));
          setAnimating('p2Damage');
        } else {
          setPlayer1(prev => ({ ...prev, hp: Math.max(0, prev.hp - 10) }));
          setAnimating('p1Damage');
        }
        
        setTimeout(() => setAnimating(null), 500);
      }, 800);
    } else {
      // Spell backfires
      setAnimating(turn === 1 ? 'p1Damage' : 'p2Damage');
      if (isTimeout) {
        setMessage(`Time's up! The spell backfired!`);
      } else {
        setMessage(`Wrong! The answer was ${question?.answer}. Spell backfired!`);
      }
      
      setTimeout(() => {
        if (turn === 1) {
          setPlayer1(prev => ({ ...prev, hp: Math.max(0, prev.hp - 15) }));
        } else {
          setPlayer2(prev => ({ ...prev, hp: Math.max(0, prev.hp - 15) }));
        }
        setAnimating(null);
      }, 500);
    }
  };

  const handleAnswer = (selected: string) => {
    if (!question || animating || message) return;
    const isCorrect = selected === question.answer;
    processTurnResult(isCorrect);
  };

  const handleTimeout = () => {
    processTurnResult(false, true);
  };

  // Handle Turn Progression
  useEffect(() => {
    if (gameState !== 'playing' || animating) return;

    if (player1.hp === 0 || player2.hp === 0) {
      setGameState('gameover');
      return;
    }

    if (message) {
      const t = setTimeout(() => {
        setTurn(turn === 1 ? 2 : 1);
        setQuestion(generateQuestion(difficulty));
        setTimeLeft(DIFFICULTY_SETTINGS[difficulty].time);
        setMessage('');
      }, 2000);
      return () => clearTimeout(t);
    }
  }, [player1.hp, player2.hp, animating, message, turn, gameState, difficulty]);

  if (gameState === 'start') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-4">
        {/* Tournament Badge placeholder for uploaded logo */}
        <div className="mb-8 w-48 h-48 rounded-full overflow-hidden border-4 border-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.3)] flex items-center justify-center bg-white">
          {!logoError ? (
            <img 
              src="/logo.png" 
              alt="Tournament Badge" 
              className="w-full h-full object-cover"
              onError={() => setLogoError(true)}
            />
          ) : (
            <div className="text-slate-800 text-center p-4 font-bold">Upload logo.png to public folder</div>
          )}
        </div>

        <h1 className="text-5xl md:text-7xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 text-center">
          Math Duel: Wizard Clash
        </h1>
        <p className="text-xl mb-8 text-slate-300 max-w-2xl text-center">
          Face off in a 1v1 math battle! Answer correctly to deal 10 damage. Answer wrong or run out of time, and your spell backfires for 15 damage!
        </p>

        <div className="flex flex-col items-center gap-4 mb-12">
          <h3 className="text-xl font-bold text-slate-400">Select Difficulty</h3>
          <div className="flex gap-4">
            {(Object.keys(DIFFICULTY_SETTINGS) as Difficulty[]).map((level) => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`px-6 py-3 rounded-xl font-bold text-lg transition-all ${
                  difficulty === level 
                    ? 'bg-yellow-500 text-slate-900 scale-110 shadow-lg shadow-yellow-500/50' 
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {DIFFICULTY_SETTINGS[level].label} ({DIFFICULTY_SETTINGS[level].time}s)
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={startGame}
          className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-red-600 to-blue-600 rounded-full text-2xl font-bold hover:scale-105 transition-transform shadow-lg shadow-purple-500/30"
        >
          <Play className="w-8 h-8" /> Start Duel
        </button>
      </div>
    );
  }

  if (gameState === 'gameover') {
    const winner = player1.hp > 0 ? player1 : player2;
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-4">
        <Trophy className="w-32 h-32 mb-6 text-yellow-400" />
        <h1 className={`text-6xl font-bold mb-6 ${winner.id === 1 ? 'text-red-500' : 'text-blue-500'}`}>
          {winner.name} Wins!
        </h1>
        <p className="text-2xl mb-12 text-slate-300">
          A glorious victory in the arena of mathematics.
        </p>
        <button 
          onClick={() => setGameState('start')}
          className="flex items-center gap-2 px-8 py-4 bg-slate-800 hover:bg-slate-700 rounded-full text-xl font-bold transition-colors border border-slate-600"
        >
          <RotateCcw className="w-6 h-6" /> Main Menu
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col p-4 md:p-8 font-sans">
      
      {/* Top Bar: Timer, Turn Indicator, & Back Button */}
      <div className="flex justify-between items-center mb-8 bg-slate-900/50 p-4 rounded-2xl border border-slate-800 relative">
        <button 
          onClick={() => setGameState('start')}
          className="absolute -top-4 -left-4 bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-full border border-slate-600 transition-colors shadow-lg z-20 flex items-center gap-2 pr-4"
          title="Back to Menu"
        >
          <RotateCcw className="w-5 h-5" />
          <span className="text-sm font-bold">Menu</span>
        </button>

        <div className={`text-2xl font-bold ${turn === 1 ? 'text-red-500' : 'text-slate-500'} transition-colors ml-8 md:ml-0`}>
          {turn === 1 ? "► Red's Turn" : "Red Wizard"}
        </div>
        
        <div className="flex flex-col items-center">
          <div className={`flex items-center gap-2 text-3xl font-mono font-bold ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-yellow-400'}`}>
            <Timer className="w-8 h-8" />
            00:{timeLeft.toString().padStart(2, '0')}
          </div>
          <div className="w-32 h-2 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <motion.div 
              className={`h-full ${timeLeft <= 5 ? 'bg-red-500' : 'bg-yellow-400'}`}
              initial={{ width: '100%' }}
              animate={{ width: `${(timeLeft / DIFFICULTY_SETTINGS[difficulty].time) * 100}%` }}
              transition={{ duration: 1, ease: "linear" }}
            />
          </div>
        </div>

        <div className={`text-2xl font-bold ${turn === 2 ? 'text-blue-500' : 'text-slate-500'} transition-colors`}>
          {turn === 2 ? "Blue's Turn ◄" : "Blue Wizard"}
        </div>
      </div>

      {/* Middle: Battle Arena */}
      <div className="flex-1 flex flex-col md:flex-row items-center justify-between gap-8 relative my-8">
        
        {/* Player 1 Avatar */}
        <div className="flex flex-col items-center w-full md:w-1/3">
          <motion.div
            animate={{
              x: animating === 'p1Attack' ? [0, 100, 0] : 0,
              scale: animating === 'p1Attack' ? [1, 1.2, 1] : 1,
              rotate: animating === 'p1Damage' ? [-10, 10, -10, 10, 0] : 0,
              filter: animating === 'p1Damage' ? ['brightness(1)', 'brightness(0.5) sepia(1) hue-rotate(-50deg) saturate(5)', 'brightness(1)'] : 'brightness(1)'
            }}
            transition={{ duration: 0.5 }}
            className={`p-8 rounded-full border-4 shadow-2xl ${turn === 1 ? 'border-red-500 bg-red-500/20 shadow-red-500/50' : 'border-slate-700 bg-slate-800/50'}`}
          >
            {player1.icon}
          </motion.div>
          <div className="mt-6 w-full max-w-xs bg-slate-900 rounded-xl p-4 border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-red-400">{player1.name}</span>
              <span className="flex items-center gap-1 text-slate-300"><Heart className="w-4 h-4 text-red-500" /> {player1.hp}</span>
            </div>
            <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-red-500"
                initial={{ width: '100%' }}
                animate={{ width: `${(player1.hp / player1.maxHp) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>

        {/* Center: Question Area */}
        <div className="w-full md:w-1/3 flex flex-col items-center justify-center min-h-[300px] z-10">
          <div className="text-xl md:text-2xl font-bold text-center mb-6 h-16 flex items-center justify-center text-yellow-400 drop-shadow-md">
            {message}
          </div>
          
          <AnimatePresence mode="wait">
            {question && !message && (
              <motion.div 
                key={question.question}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className={`w-full bg-slate-800/90 backdrop-blur-sm rounded-3xl p-6 md:p-8 border-2 shadow-2xl ${turn === 1 ? 'border-red-500/50 shadow-red-500/20' : 'border-blue-500/50 shadow-blue-500/20'}`}
              >
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-900 px-3 py-1 rounded-full">
                    {DIFFICULTY_SETTINGS[difficulty].label}
                  </span>
                </div>
                <h3 className="text-3xl md:text-4xl font-bold text-center mb-8 tracking-wider">
                  {question.question}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {question.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleAnswer(opt)}
                      className={`py-4 px-2 rounded-xl text-2xl font-bold transition-all border-2 ${
                        turn === 1 
                          ? 'bg-slate-900 border-red-900/50 hover:border-red-500 hover:bg-red-500/20 text-red-100' 
                          : 'bg-slate-900 border-blue-900/50 hover:border-blue-500 hover:bg-blue-500/20 text-blue-100'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Player 2 Avatar */}
        <div className="flex flex-col items-center w-full md:w-1/3">
          <motion.div
            animate={{
              x: animating === 'p2Attack' ? [0, -100, 0] : 0,
              scale: animating === 'p2Attack' ? [1, 1.2, 1] : 1,
              rotate: animating === 'p2Damage' ? [-10, 10, -10, 10, 0] : 0,
              filter: animating === 'p2Damage' ? ['brightness(1)', 'brightness(0.5) sepia(1) hue-rotate(-50deg) saturate(5)', 'brightness(1)'] : 'brightness(1)'
            }}
            transition={{ duration: 0.5 }}
            className={`p-8 rounded-full border-4 shadow-2xl ${turn === 2 ? 'border-blue-500 bg-blue-500/20 shadow-blue-500/50' : 'border-slate-700 bg-slate-800/50'}`}
          >
            {player2.icon}
          </motion.div>
          <div className="mt-6 w-full max-w-xs bg-slate-900 rounded-xl p-4 border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-blue-400">{player2.name}</span>
              <span className="flex items-center gap-1 text-slate-300"><Heart className="w-4 h-4 text-blue-500" /> {player2.hp}</span>
            </div>
            <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-blue-500"
                initial={{ width: '100%' }}
                animate={{ width: `${(player2.hp / player2.maxHp) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

