import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { Clock, ChevronLeft, ChevronRight, CheckCircle, AlertTriangle } from 'lucide-react';

const TakeQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionIndex: selectedOptionIndex }
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeTaken, setTimeTaken] = useState(0);

  useEffect(() => {
    fetchQuiz();
  }, [id]);

  useEffect(() => {
    if (!quiz || timeLeftSeconds <= 0) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          autoSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
      setTimeTaken((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, timeLeftSeconds]);

  const fetchQuiz = async () => {
    try {
      const res = await API.get(`/quizzes/student/take/${id}`);
      if (res.data.success) {
        setQuiz(res.data.quiz);
        setTimeLeftSeconds(res.data.quiz.timerMinutes * 60);
      }
    } catch (err) {
      toast.error('Failed to load quiz');
      navigate('/student/quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (optionIndex) => {
    const originalQuestionIndex = quiz.questions[currentIndex].index;
    setSelectedAnswers({
      ...selectedAnswers,
      [originalQuestionIndex]: optionIndex
    });
  };

  const autoSubmitQuiz = () => {
    toast.success('Time expired! Submitting your answers automatically...');
    submitQuiz();
  };

  const submitQuiz = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const formattedAnswers = Object.keys(selectedAnswers).map((qIdx) => ({
      questionIndex: Number(qIdx),
      selectedOptionIndex: Number(selectedAnswers[qIdx])
    }));

    try {
      const res = await API.post('/quizzes/student/submit', {
        quizId: quiz._id,
        answers: formattedAnswers,
        timeTakenSeconds: timeTaken
      });

      if (res.data.success) {
        toast.success('Quiz submitted successfully!');
        navigate(`/student/quiz-result/${res.data.attemptId}`);
      }
    } catch (err) {
      toast.error('Failed to submit quiz');
      setIsSubmitting(false);
    }
  };

  if (loading || !quiz) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <LoadingSpinner label="Preparing Quiz Environment..." />
      </div>
    );
  }

  const currentQ = quiz.questions[currentIndex];
  const minutes = Math.floor(timeLeftSeconds / 60);
  const seconds = timeLeftSeconds % 60;
  const originalQIndex = currentQ.index;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      {/* Header Bar with Live Timer */}
      <header className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8">
        <div>
          <h1 className="text-lg font-bold text-white">{quiz.title}</h1>
          <p className="text-xs text-slate-400">Total Marks: {quiz.totalMarks}</p>
        </div>

        {/* Live Timer */}
        <div className={`px-4 py-2 rounded-2xl border font-mono font-bold text-sm flex items-center gap-2 ${
          timeLeftSeconds < 180
            ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 animate-pulse'
            : 'bg-brand-500/10 text-brand-400 border-brand-500/30'
        }`}>
          <Clock className="w-4 h-4" />
          <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
        </div>
      </header>

      {/* Main Single Question Content */}
      <main className="p-8 max-w-4xl mx-auto w-full space-y-6 flex-1 flex flex-col justify-center">
        {/* Question Palette Indicator */}
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-800/60 justify-center">
          {quiz.questions.map((q, idx) => {
            const isAnswered = selectedAnswers[q.index] !== undefined;
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-9 h-9 rounded-xl font-bold text-xs transition-all ${
                  isCurrent
                    ? 'bg-brand-600 text-white border-2 border-white scale-110 shadow-lg shadow-brand-600/40'
                    : isAnswered
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Question Display Card */}
        <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-bold rounded-full">
              Question {currentIndex + 1} of {quiz.questions.length}
            </span>
            <span className="text-xs text-slate-400 font-semibold">{currentQ.marks || 1} Mark</span>
          </div>

          <h2 className="text-lg font-bold text-white leading-relaxed">
            {currentQ.questionText}
          </h2>

          {/* Options */}
          <div className="space-y-3 pt-2">
            {currentQ.options.map((opt, optIdx) => {
              const isSelected = selectedAnswers[originalQIndex] === optIdx;
              return (
                <button
                  key={optIdx}
                  onClick={() => handleOptionSelect(optIdx)}
                  className={`w-full p-4 rounded-2xl border text-left flex items-center gap-4 transition-all ${
                    isSelected
                      ? 'bg-brand-600/20 border-brand-500 text-white font-semibold shadow-md shadow-brand-600/20'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold ${
                    isSelected ? 'bg-brand-600 border-brand-500 text-white' : 'border-slate-700 text-slate-500'
                  }`}>
                    {String.fromCharCode(65 + optIdx)}
                  </div>
                  <span className="text-sm">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="p-4 bg-slate-900 border-t border-slate-800 px-8 flex items-center justify-between">
        <button
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((prev) => prev - 1)}
          className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 font-semibold rounded-xl text-xs flex items-center gap-2 transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        {currentIndex === quiz.questions.length - 1 ? (
          <button
            onClick={submitQuiz}
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{isSubmitting ? 'Submitting...' : 'Finish & Submit Quiz'}</span>
          </button>
        ) : (
          <button
            onClick={() => setCurrentIndex((prev) => prev + 1)}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-brand-600/30 transition-all"
          >
            <span>Next Question</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </footer>
    </div>
  );
};

export default TakeQuiz;
