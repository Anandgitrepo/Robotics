import { useEffect, useState } from "react";
import {
  getPapers,
  getPaperStatistics,
  searchPapers,
  updatePaper,
  deletePaper,
  getPaperFileUrl,
  summarizePaper,
} from "../services/api";
import UploadPaper from "../components/papers/UploadPaper";

function Papers() {
  const [papers, setPapers] = useState([]);

  const [statistics, setStatistics] = useState({
    total_papers: 0,
    total_pages: 0,
    total_chunks: 0,
  });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  const [summary, setSummary] = useState("");
const [summaryPaper, setSummaryPaper] = useState(null);
const [summaryLoading, setSummaryLoading] = useState(false);
const [summaryError, setSummaryError] = useState("");

  const loadPapers = async (searchValue = search) => {
    try {
      setLoading(true);
      setError("");

      const data = searchValue.trim()
        ? await searchPapers(searchValue)
        : await getPapers();

      setPapers(data.papers);
    } catch (err) {
      console.error(err);
      setError("Unable to load papers.");
    } finally {
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const data = await getPaperStatistics();
      setStatistics(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadPapers();
    loadStatistics();
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();
    await loadPapers(search);
  };

  const clearSearch = async () => {
    setSearch("");
    await loadPapers("");
  };

  const handleDelete = async (paperId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this paper?"
    );

    if (!confirmed) return;

    try {
      await deletePaper(paperId);
      await loadPapers();
      await loadStatistics();
    } catch (err) {
      console.error(err);
      setError("Unable to delete paper.");
    }
  };

  const startEditing = (paper) => {
    setEditingId(paper.id);
    setEditingTitle(paper.title);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  const handleUpdate = async (paperId) => {
    if (!editingTitle.trim()) return;

    try {
      await updatePaper(paperId, editingTitle.trim());

      setEditingId(null);
      setEditingTitle("");

      await loadPapers();
    } catch (err) {
      console.error(err);
      setError("Unable to update paper.");
    }
  };

  const handleGenerateSummary = async (paper) => {
  try {
    setSummaryLoading(true);
    setSummaryError("");
    setSummary("");
    setSummaryPaper(paper);

    const data = await summarizePaper(paper.id);

    setSummary(data.summary);
  } catch (err) {
    console.error(err);

    if (err.response?.data?.detail) {
      setSummaryError(err.response.data.detail);
    } else {
      setSummaryError("Unable to generate paper summary.");
    }
  } finally {
    setSummaryLoading(false);
  }
};

  return (
    <div className="min-h-full bg-slate-50 px-5 py-8 text-slate-900 md:px-8">

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-lg">
              📚
            </div>

            <span className="text-sm font-medium text-indigo-600">
              Research Library
            </span>

          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Research Papers
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Manage your research papers and prepare them for
            AI-powered analysis.
          </p>
        </div>
        <div className="mb-8">
  <UploadPaper
    onUploadSuccess={() => {
      loadPapers();
      loadStatistics();
    }}
  />
</div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

          {/* Papers */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Total Papers
                </p>

                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {statistics.total_papers}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-lg">
                📄
              </div>

            </div>

            <p className="mt-3 text-xs text-slate-400">
              Documents in your library
            </p>

          </div>


          {/* Pages */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Total Pages
                </p>

                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {statistics.total_pages}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-lg">
                📑
              </div>

            </div>

            <p className="mt-3 text-xs text-slate-400">
              Extracted document pages
            </p>

          </div>


          {/* Chunks */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Text Chunks
                </p>

                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {statistics.total_chunks}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-lg">
                🧩
              </div>

            </div>

            <p className="mt-3 text-xs text-slate-400">
              Ready for AI processing
            </p>

          </div>

        </div>


        {/* Search */}
        <div className="mb-7 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-2 sm:flex-row"
          >

            <div className="relative flex-1">

              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                🔍
              </span>

              <input
                type="text"
                placeholder="Search by paper title or filename..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />

            </div>

            <button
              type="submit"
              className="h-11 rounded-lg bg-indigo-600 px-6 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              Search
            </button>

            {search && (
              <button
                type="button"
                onClick={clearSearch}
                className="h-11 rounded-lg border border-slate-200 px-5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Clear
              </button>
            )}

          </form>

        </div>


        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}


        {/* Section Header */}
        <div className="mb-4 flex items-end justify-between">

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Your Papers
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {papers.length} paper{papers.length !== 1 ? "s" : ""} displayed
            </p>
          </div>

        </div>


        {/* Loading */}
        {loading ? (

          <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

            <div className="mx-auto mb-4 h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />

            <p className="text-sm text-slate-500">
              Loading your papers...
            </p>

          </div>

        ) : papers.length === 0 ? (

          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-2xl">
              📄
            </div>

            <h3 className="font-medium text-slate-800">
              No papers found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try another search or upload a research paper.
            </p>

          </div>

        ) : (

          /* Paper List */
          <div className="space-y-3">

            {papers.map((paper) => (

              <div
                key={paper.id}
                className="rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300 hover:shadow-md"
              >

                <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">

                  {/* Paper Information */}
                  <div className="flex min-w-0 gap-4">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xl">
                      📄
                    </div>

                    <div className="min-w-0 flex-1">

                      {editingId === paper.id ? (

                        <div className="flex flex-col gap-2 sm:flex-row">

                          <input
                            value={editingTitle}
                            onChange={(event) =>
                              setEditingTitle(
                                event.target.value
                              )
                            }
                            autoFocus
                            className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />

                          <button
                            onClick={() =>
                              handleUpdate(paper.id)
                            }
                            className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
                          >
                            Save
                          </button>

                          <button
                            onClick={cancelEditing}
                            className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>

                        </div>

                      ) : (

                        <>
                          <h3 className="truncate font-medium text-slate-900">
                            {paper.title}
                          </h3>

                          <p className="mt-1 truncate text-sm text-slate-500">
                            {paper.filename}
                          </p>
                        </>

                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">

                        <span>
                          {paper.pages ?? 0} pages
                        </span>

                        <span>
                          {paper.chunks ?? 0} chunks
                        </span>

                        <span>
                          Paper #{paper.id}
                        </span>

                      </div>

                    </div>

                  </div>


                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">

                    <a
                      href={getPaperFileUrl(paper.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      View PDF
                    </a>

                    {editingId !== paper.id && (
                      <button
                        onClick={() =>
                          startEditing(paper)
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                      >
                        Rename
                      </button>
                    )}

                    <button
                      onClick={() =>
                        handleDelete(paper.id)
                      }
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-red-500 transition hover:border-red-200 hover:bg-red-50"
                    >
                      Delete
                    </button>

                    <button
  type="button"
  onClick={() => handleGenerateSummary(paper)}
  disabled={summaryLoading}
  className="rounded-lg bg-violet-100 px-3 py-2 text-xs font-bold text-violet-700 transition hover:bg-violet-200 disabled:cursor-not-allowed disabled:opacity-50"
>
  ✨ Summary
</button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}
        

            {/* Your paper list ends here */}


      {/* AI Summary Result */}
      {(summaryLoading || summary || summaryError) && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-md">

          <div className="flex items-center gap-3 border-b border-violet-200 bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-5">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg">
              🤖
            </div>

            <div>
              <h2 className="font-bold text-white">
                AI Paper Summary
              </h2>

              <p className="text-xs text-blue-100">
                Generated by the Summary Agent
              </p>
            </div>

          </div>

          <div className="p-6">

            {summaryPaper && (
              <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50 p-4">

                <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
                  Research Paper
                </p>

                <p className="mt-1 text-sm font-bold text-slate-800">
                  {summaryPaper.title}
                </p>

              </div>
            )}

            {summaryLoading && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">

                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

                <p className="text-sm font-medium text-slate-600">
                  AI is generating the summary...
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  This may take some time because the LLM is running locally.
                </p>

              </div>
            )}

            {summaryError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
                {summaryError}
              </div>
            )}

            {summary && !summaryLoading && (
              <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm leading-7 text-slate-700">
                {summary}
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  </div>
);
}

export default Papers;