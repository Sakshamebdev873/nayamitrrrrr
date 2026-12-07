import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Confetti from 'react-confetti';
import { CheckCircle2, RotateCw, ShieldQuestion, Trophy, XCircle } from 'lucide-react';
import { EASE } from '@/constants/motion';
import { CYBER_QUIZ_QUESTIONS } from '@/data/cyberQuizQuestions';

export function AwarenessQuiz() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong' | null
  const total = CYBER_QUIZ_QUESTIONS.length;
  const done = step >= total;
  const section = CYBER_QUIZ_QUESTIONS[step];

  const handleCheckAnswer = () => {
    if (selected === section.answer) {
      setFeedback('correct');
      setTimeout(() => {
        setStep((s) => s + 1);
        setSelected(null);
        setFeedback(null);
      }, 900);
    } else {
      setFeedback('wrong');
    }
  };

  const handleRestart = () => {
    setStep(0);
    setSelected(null);
    setFeedback(null);
  };

  return (
    <div className="relative flex flex-col gap-6 rounded-2xl bg-gray-100 p-6 md:p-8">
      {/* Previously crashed when rendered: `motion` was used without being imported. */}
      {done && <Confetti numberOfPieces={220} recycle={false} className="!fixed !inset-0" />}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="m-0 flex items-center gap-2 text-xl font-bold text-gray-800">
          <ShieldQuestion className="h-6 w-6 text-blue-600" aria-hidden="true" />
          Cyber awareness quiz
        </h3>
        <span className="text-sm font-medium text-gray-600">
          {Math.min(step, total)} of {total} complete
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
        <motion.div
          className="h-full rounded-full bg-blue-600"
          animate={{ width: `${(Math.min(step, total) / total) * 100}%` }}
          transition={{ duration: 0.5, ease: EASE }}
        />
      </div>

      <AnimatePresence mode="wait">
        {done ? (
          <motion.div
            key="done"
            className="flex flex-col items-center gap-3 rounded-2xl bg-blue-600 p-8 text-center text-white"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          >
            <Trophy className="h-10 w-10" aria-hidden="true" />
            <h4 className="m-0 text-2xl font-bold">Congratulations!</h4>
            <p className="m-0">You&apos;ve completed the cyber awareness challenge.</p>
            <button
              type="button"
              onClick={handleRestart}
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-blue-700 transition-colors hover:bg-blue-50"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              Play again
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={step}
            className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <span className="text-[13px] font-semibold tracking-[0.14em] text-blue-600 uppercase">{section.title}</span>
            <p className="m-0 text-gray-700">{section.content}</p>
            <p id={`quiz-q-${step}`} className="m-0 font-semibold text-gray-800">
              {section.question}
            </p>
            <div role="radiogroup" aria-labelledby={`quiz-q-${step}`} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {section.options.map((option) => {
                const isSelected = selected === option;
                const isWrong = isSelected && feedback === 'wrong';
                const isRight = isSelected && feedback === 'correct';
                return (
                  <motion.button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setSelected(option);
                      setFeedback(null);
                    }}
                    disabled={feedback === 'correct'}
                    animate={isWrong ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                    transition={{ duration: 0.35 }}
                    className={`rounded-xl border-2 px-4 py-3 text-left text-[15px] transition-colors ${
                      isRight
                        ? 'border-green-500 bg-green-50 text-green-800'
                        : isWrong
                          ? 'border-red-400 bg-red-50 text-red-800'
                          : isSelected
                            ? 'border-blue-500 bg-blue-50 text-gray-800'
                            : 'border-gray-200 text-gray-700 hover:border-blue-200 hover:bg-blue-50/50'
                    }`}
                  >
                    {option}
                  </motion.button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleCheckAnswer}
                disabled={!selected || feedback === 'correct'}
                className="rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Check answer
              </button>
              <AnimatePresence mode="wait">
                {feedback && (
                  <motion.p
                    key={feedback}
                    role="status"
                    className={`m-0 flex items-center gap-2 font-medium ${
                      feedback === 'correct' ? 'text-green-600' : 'text-red-600'
                    }`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {feedback === 'correct' ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                    {feedback === 'correct' ? 'Correct! Next question…' : 'Not quite. Try again!'}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
