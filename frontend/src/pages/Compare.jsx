import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { comparePapers, getPapers } from "../services/api";

function Compare() {
  const [papers, setPapers] = useState([]);

  const [paperOne, setPaperOne] = useState("");
  const [paperTwo, setPaperTwo] = useState("");

  const [comparison, setComparison] = useState("");

  const [loadingPapers, setLoadingPapers] = useState(true);
  const [comparing, setComparing] = useState(false);

  const [error, setError] = useState("");

  const loadPapers = async () => {
    try {
      setLoadingPapers(true);
      setError("");

      const data = await getPapers(1, 100);

      setPapers(data.papers);

      if (data.papers.length >= 2) {
        setPaperOne(String(data.papers[0].id));
        setPaperTwo(String(data.papers[1].id));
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

  const handleCompare = async () => {
    if (!paperOne || !paperTwo) {
      setError("Please select two research papers.");
      return;
    }

    if (paperOne === paperTwo) {
      setError("Please select two different research papers.");
      return;
    }

    try {
      setComparing(true);
      setError("");
      setComparison("");

      const data = await comparePapers(
        Number(paperOne),
        Number(paperTwo)
      );

      setComparison(data.comparison);
    } catch (err) {
      console.error(err);

      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Unable to compare the research papers.");
      }
    } finally {
      setComparing(false);
    }
  };

  const paperOneData = papers.find(
    (paper) => String(paper.id) === String(paperOne)
  );

  const paperTwoData = papers.find(
    (paper) => String(paper.id) === String(paperTwo)
  );

  return (
    <div className="min-h-full bg-slate-50 px-5 py-8 text-slate-900 md:px-8">

      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">

          <div className="mb-3 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-xl text-white shadow-md">
              ⚖️
            </div>

            <span className="text-sm font-bold text-blue-600">
              AI Research Assistant
            </span>

          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Compare Research Papers
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Select two research papers and let the AI Comparison Agent
            identify their similarities and differences.
          </p>

        </div>


        {/* Paper Selection */}
        <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-md">

          <div className="grid gap-6 md:grid-cols-[1fr_auto_1fr] md:items-end">

            {/* Paper 1 */}
            <div>

              <label className="mb-2 block text-sm font-bold text-slate-700">
                Research Paper 1
              </label>

              <select
                value={paperOne}
                onChange={(event) => {
                  setPaperOne(event.target.value);
                  setComparison("");
                  setError("");
                }}
                disabled={loadingPapers || papers.length < 2}
                className="h-12 w-full rounded-xl border border-blue-200 bg-blue-50 px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
              >

                {papers.length === 0 ? (
                  <option value="">
                    No papers available
                  </option>
                ) : (
                  papers.map((paper) => (
                    <option
                      key={paper.id}
                      value={paper.id}
                    >
                      {paper.title}
                    </option>
                  ))
                )}

              </select>

              {paperOneData && (
                <div className="mt-2 flex gap-2">

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                    📄 {paperOneData.pages ?? 0} pages
                  </span>

                  <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                    🧩 {paperOneData.chunks ?? 0} chunks
                  </span>

                </div>
              )}

            </div>


            {/* VS */}
            <div className="flex justify-center">

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-violet-200 bg-violet-50 text-sm font-black text-violet-600">
                VS
              </div>

            </div>


            {/* Paper 2 */}
            <div>

              <label className="mb-2 block text-sm font-bold text-slate-700">
                Research Paper 2
              </label>

              <select
                value={paperTwo}
                onChange={(event) => {
                  setPaperTwo(event.target.value);
                  setComparison("");
                  setError("");
                }}
                disabled={loadingPapers || papers.length < 2}
                className="h-12 w-full rounded-xl border border-violet-200 bg-violet-50 px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
              >

                {papers.length === 0 ? (
                  <option value="">
                    No papers available
                  </option>
                ) : (
                  papers.map((paper) => (
                    <option
                      key={paper.id}
                      value={paper.id}
                    >
                      {paper.title}
                    </option>
                  ))
                )}

              </select>

              {paperTwoData && (
                <div className="mt-2 flex gap-2">

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                    📄 {paperTwoData.pages ?? 0} pages
                  </span>

                  <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                    🧩 {paperTwoData.chunks ?? 0} chunks
                  </span>

                </div>
              )}

            </div>

          </div>


          {/* Compare Button */}
          <div className="mt-7 flex justify-center">

            <button
              type="button"
              onClick={handleCompare}
              disabled={
                comparing ||
                loadingPapers ||
                papers.length < 2 ||
                !paperOne ||
                !paperTwo
              }
              className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-8 py-3 text-sm font-bold text-white shadow-md transition hover:from-blue-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none"
            >
              {comparing
                ? "Comparing Papers..."
                : "✨ Compare Papers"}
            </button>

          </div>

          {/* Not enough papers */}
          {!loadingPapers && papers.length < 2 && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-700">
              Upload at least two research papers to use the comparison
              feature.
            </div>
          )}

        </div>


        {/* Error */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}


        {/* Comparison Result */}
        {comparison && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-md">

            <div className="flex items-center gap-3 border-b border-violet-200 bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-5">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg">
                🤖
              </div>

              <div>
                <h2 className="font-bold text-white">
                  AI Comparison
                </h2>

                <p className="text-xs text-blue-100">
                  Generated by the Comparison Agent
                </p>
              </div>

            </div>


            <div className="p-6">

              <div className="mb-6 grid gap-4 md:grid-cols-2">

                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">

                  <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
                    Paper 1
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {paperOneData?.title}
                  </p>

                </div>


                <div className="rounded-xl border border-violet-200 bg-violet-50 p-4">

                  <p className="text-xs font-bold uppercase tracking-wide text-violet-600">
                    Paper 2
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {paperTwoData?.title}
                  </p>

                </div>

              </div>


              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm leading-7 text-slate-700">
  <ReactMarkdown
    components={{
      h1: ({ children }) => (
        <h1 className="mb-6 text-2xl font-bold text-slate-900">
          {children}
        </h1>
      ),

      h2: ({ children }) => (
        <h2 className="mb-3 mt-7 text-lg font-bold text-violet-700">
          {children}
        </h2>
      ),

      h3: ({ children }) => (
        <h3 className="mb-2 mt-5 text-base font-bold text-slate-800">
          {children}
        </h3>
      ),

      p: ({ children }) => (
        <p className="mb-4 leading-7 text-slate-700">
          {children}
        </p>
      ),

      strong: ({ children }) => (
        <strong className="font-bold text-slate-900">
          {children}
        </strong>
      ),

      ul: ({ children }) => (
        <ul className="mb-4 ml-6 list-disc space-y-2">
          {children}
        </ul>
      ),

      ol: ({ children }) => (
        <ol className="mb-4 ml-6 list-decimal space-y-2">
          {children}
        </ol>
      ),

      li: ({ children }) => (
        <li className="leading-7 text-slate-700">
          {children}
        </li>
      ),
    }}d 
  >
    {comparison}
  </ReactMarkdown>
</div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}

export default Compare;