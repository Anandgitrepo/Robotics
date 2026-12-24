import { useEffect, useState } from "react";
import { getPaperStatistics } from "../services/api";

function Dashboard() {
  const [statistics, setStatistics] = useState({
    total_papers: 0,
    total_pages: 0,
    total_chunks: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStatistics = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPaperStatistics();

      setStatistics(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatistics();
  }, []);

  return (
    <div className="min-h-full bg-slate-50 px-5 py-8 text-slate-900 md:px-8">

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">

          <div className="mb-3 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-xl text-white shadow-md">
              📊
            </div>

            <span className="text-sm font-bold text-blue-600">
              Research Workspace
            </span>

          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Overview of your research papers and AI processing activity.
          </p>

        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

          {/* Total Papers */}
          <div className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-md">

            <div className="h-1.5 bg-blue-600" />

            <div className="p-6">

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Total Papers
                  </p>

                  {loading ? (
                    <div className="mt-3 h-9 w-20 animate-pulse rounded-lg bg-blue-100" />
                  ) : (
                    <p className="mt-2 text-4xl font-bold text-blue-600">
                      {statistics.total_papers}
                    </p>
                  )}
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-2xl">
                  📚
                </div>

              </div>

              <p className="mt-4 text-xs text-slate-400">
                Research documents in your library
              </p>

            </div>

          </div>


          {/* Total Pages */}
          <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-md">

            <div className="h-1.5 bg-emerald-500" />

            <div className="p-6">

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Total Pages
                  </p>

                  {loading ? (
                    <div className="mt-3 h-9 w-20 animate-pulse rounded-lg bg-emerald-100" />
                  ) : (
                    <p className="mt-2 text-4xl font-bold text-emerald-600">
                      {statistics.total_pages}
                    </p>
                  )}
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-2xl">
                  📄
                </div>

              </div>

              <p className="mt-4 text-xs text-slate-400">
                Pages extracted from uploaded papers
              </p>

            </div>

          </div>


          {/* Total Chunks */}
          <div className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-md">

            <div className="h-1.5 bg-violet-600" />

            <div className="p-6">

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Text Chunks
                  </p>

                  {loading ? (
                    <div className="mt-3 h-9 w-20 animate-pulse rounded-lg bg-violet-100" />
                  ) : (
                    <p className="mt-2 text-4xl font-bold text-violet-600">
                      {statistics.total_chunks}
                    </p>
                  )}
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-2xl">
                  🧩
                </div>

              </div>

              <p className="mt-4 text-xs text-slate-400">
                Chunks prepared for AI processing
              </p>

            </div>

          </div>

        </div>


        {/* Research Assistant Section */}
        <div className="mt-8 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 shadow-lg">

          <div className="p-7 md:p-8">

            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

              <div className="max-w-2xl">

                <div className="mb-3 inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white">
                  ✨ AI Research Assistant
                </div>

                <h2 className="text-2xl font-bold text-white">
                  Turn your research papers into insights
                </h2>

                <p className="mt-2 text-sm leading-6 text-blue-100">
                  Upload research papers, analyze their content, compare
                  documents, and ask questions using AI-powered tools.
                </p>

              </div>

              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-4xl backdrop-blur-sm">
                🤖
              </div>

            </div>

          </div>

        </div>


        {/* Quick Actions */}
        <div className="mt-8">

          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Research Tools
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

            <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-xl">
                📚
              </div>

              <h3 className="font-bold text-slate-900">
                Research Papers
              </h3>

              <p className="mt-2 text-sm leading-5 text-slate-500">
                Upload and manage your research documents.
              </p>

            </div>


            <div className="rounded-xl border border-violet-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-xl">
                💬
              </div>

              <h3 className="font-bold text-slate-900">
                AI Chat
              </h3>

              <p className="mt-2 text-sm leading-5 text-slate-500">
                Ask questions about your research papers.
              </p>

            </div>


            <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-xl">
                ⚖️
              </div>

              <h3 className="font-bold text-slate-900">
                Compare Papers
              </h3>

              <p className="mt-2 text-sm leading-5 text-slate-500">
                Compare research papers and identify differences.
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;