import { useState, useEffect } from "react";

const questions = [
  {
    id: 1,
    question: "What is React?",
    answers: [
      "Database",
      "JavaScript Library",
      "Programming Language",
      "Operating System"
    ],
    correct: "JavaScript Library"
  },
  {
    id: 2,
    question: "Which hook is used for state?",
    answers: [
      "useFetch",
      "useState",
      "useRoute",
      "useMemo"
    ],
    correct: "useState"
  }
];

export default function Quiz() {
   const [page, setPage] = useState(0);
   const [selectedAnswer, setSelectedAnswer] = useState('');
   const [showResult, setShowResult] = useState(false);
   const [correctQuestions, setCorrectQuestions] = useState(0);

   const next = () => {
    if(selectedAnswer === questions[page].correct) {
        setCorrectQuestions( prev => prev + 1);
    }
    if(page === questions.length - 1) { 
        setShowResult(true);
    }
    setSelectedAnswer('');
    setPage(prev => prev + 1);
   }


  return (
  <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
    <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">

      {!showResult ? (
        <>
          <div className="mb-6">
            <p className="text-sm text-gray-500">
              Question {page + 1} / {questions.length}
            </p>

            <h1 className="text-3xl font-bold mt-2">
              Quiz App
            </h1>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-6">
              {questions[page].question}
            </h2>

            <div className="flex flex-col gap-3">
              {questions[page].answers.map((answer) => (
                <label
                  key={answer}
                  className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition ${
                    selectedAnswer === answer
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="answer"
                    checked={selectedAnswer === answer}
                    onChange={() =>
                      setSelectedAnswer(answer)
                    }
                  />

                  <span>{answer}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={next}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Next Question
          </button>
        </>
      ) : (
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">
            Quiz Finished 🎉
          </h1>

          <p className="text-xl text-gray-700">
            Your Score
          </p>

          <p className="text-5xl font-bold text-green-600 mt-4">
            {correctQuestions} / {questions.length}
          </p>
        </div>
      )}
    </div>
  </div>
);
}