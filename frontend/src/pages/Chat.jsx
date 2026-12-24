import { useEffect, useState } from "react";
import { askQuestion, getPapers } from "../services/api";

function Chat() {
  const [papers, setPapers] = useState([]);
  const [selectedPaper, setSelectedPaper] = useState("");

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);

  const [loadingPapers, setLoadingPapers] = useState(true);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");

  const loadPapers = async () => {
    try {
      setLoadingPapers(true);
      setError("");

      const data = await getPapers(1, 100);

      setPapers(data.papers);

      if (data.papers.length > 0) {
        setSelectedPaper(String(data.papers[0].id));
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load research papers.");
    } finally {
      setLoadingPapers(false);
    }
  };

  useEffect(() => {
    loadPapers();
  }, []);

  const handleAskQuestion = async (event) => {
    event.preventDefault();

    if (!selectedPaper) {
      setError("Please select a research paper.");
      return;
    }

    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    try {
      setAsking(true);
      setError("");

      const currentQuestion = question.trim();

      setMessages((previous) => [
        ...previous,
        {
          type: "user",
          text: currentQuestion,
        },
      ]);

      setQuestion("");

      const data = await askQuestion(
        Number(selectedPaper),
        currentQuestion
      );

      setMessages((previous) => [
        ...previous,
        {
          type: "assistant",
          text: data.answer,
        },
      ]);
    } catch (err) {
      console.error(err);

      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Unable to get an answer.");
      }
    } finally {
      setAsking(false);
    }
  };

  const selectedPaperData = papers.find(
    (paper) => String(paper.id) === String(selectedPaper)
  );

  return (
    <div className="min-h-full bg-slate-50 px-5 py-8 text-slate-900 md:px-8">

      <div className="mx-auto flex max-w-6xl flex-col">

        {/* Header */}
        <div className="mb-7">

          <div className="mb-3 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-xl text-white shadow-md">
              💬
            </div>

            <span className="text-sm font-bold text-blue-600">
              AI Research Assistant
            </span>

          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Ask Your Research Paper
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Select a research paper and ask questions about its content.
          </p>

        </div>


        {/* Paper Selection */}
        <div className="mb-6 rounded-2xl border border-blue-200 bg-white p-5 shadow-md">

          <label className="mb-2 block text-sm font-bold text-slate-700">
            Select Research Paper
          </label>

          {loadingPapers ? (

            <div className="h-11 animate-pulse rounded-xl bg-blue-50" />

          ) : papers.length === 0 ? (

            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              No research papers available. Upload a paper first.
            </div>

          ) : (

            <select
              value={selectedPaper}
              onChange={(event) => {
                setSelectedPaper(event.target.value);
                setMessages([]);
              }}
              className="h-11 w-full rounded-xl border border-blue-200 bg-blue-50 px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            >

              {papers.map((paper) => (
                <option
                  key={paper.id}
                  value={paper.id}
                >
                  {paper.title}
                </option>
              ))}

            </select>

          )}

          {selectedPaperData && (
            <div className="mt-3 flex flex-wrap gap-2">

              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                📄 {selectedPaperData.pages ?? 0} pages
              </span>

              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                🧩 {selectedPaperData.chunks ?? 0} chunks
              </span>

            </div>
          )}

        </div>


        {/* Chat Area */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">

          {/* Chat Header */}
          <div className="flex items-center gap-3 border-b border-slate-200 bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-4">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg">
              🤖
            </div>

            <div>
              <h2 className="font-bold text-white">
                Research Assistant
              </h2>

              <p className="text-xs text-blue-100">
                Ask questions about your selected paper
              </p>
            </div>

          </div>


          {/* Messages */}
          <div className="min-h-[420px] space-y-5 bg-slate-50 p-5">

            {messages.length === 0 ? (

              <div className="flex min-h-[360px] flex-col items-center justify-center text-center">

                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-3xl text-white shadow-lg">
                  🤖
                </div>

                <h3 className="text-lg font-bold text-slate-800">
                  Start a conversation
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Ask something about your research paper. For example:
                </p>

                <div className="mt-4 rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-medium text-blue-700 shadow-sm">
                  "What is the main objective of this research?"
                </div>

              </div>

            ) : (

              messages.map((message, index) => (

                <div
                  key={index}
                  className={`flex ${
                    message.type === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
                      message.type === "user"
                        ? "bg-blue-600 text-white"
                        : "border border-violet-200 bg-white text-slate-700"
                    }`}
                  >

                    {message.type === "assistant" && (
                      <div className="mb-2 text-xs font-bold text-violet-600">
                        🤖 AI Assistant
                      </div>
                    )}

                    {message.text}

                  </div>

                </div>

              ))

            )}

            {asking && (
              <div className="flex justify-start">

                <div className="rounded-2xl border border-violet-200 bg-white px-5 py-4 shadow-sm">

                  <div className="flex items-center gap-2">

                    <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500" />

                    <span className="h-2 w-2 animate-bounce rounded-full bg-violet-500 [animation-delay:150ms]" />

                    <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:300ms]" />

                  </div>

                </div>

              </div>
            )}

          </div>


          {/* Error */}
          {error && (
            <div className="border-t border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}


          {/* Question Form */}
          <form
            onSubmit={handleAskQuestion}
            className="border-t border-slate-200 bg-white p-4"
          >

            <div className="flex flex-col gap-3 sm:flex-row">

              <input
                type="text"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask a question about this paper..."
                disabled={asking || papers.length === 0}
                className="h-12 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
              />

              <button
                type="submit"
                disabled={
                  asking ||
                  !question.trim() ||
                  papers.length === 0
                }
                className="h-12 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 text-sm font-bold text-white shadow-md transition hover:from-blue-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none"
              >
                {asking ? "Thinking..." : "Ask AI →"}
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Chat;