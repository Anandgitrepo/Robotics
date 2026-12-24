function Navbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 shadow-sm md:px-8">

      {/* Left */}
      <div>
        <p className="text-sm font-semibold text-slate-800">
          AI Research Paper Assistant
        </p>

        <p className="hidden text-xs text-slate-400 sm:block">
          Intelligent research workspace
        </p>
      </div>


      {/* Right */}
      <div className="flex items-center gap-3">

        <div className="hidden text-right sm:block">
          <p className="text-xs font-semibold text-slate-700">
            Researcher
          </p>

          <p className="text-[11px] text-slate-400">
            Workspace
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-violet-600 text-sm font-bold text-white shadow-md">
          R
        </div>

      </div>

    </header>
  );
}

export default Navbar;