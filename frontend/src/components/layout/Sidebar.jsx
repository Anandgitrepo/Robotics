import { NavLink } from "react-router-dom";

function Sidebar() {
  const navigation = [
    {
      name: "Dashboard",
      path: "/",
      icon: "📊",
    },
    {
      name: "Research Papers",
      path: "/papers",
      icon: "📚",
    },
    {
      name: "AI Chat",
      path: "/chat",
      icon: "💬",
    },
    {
      name: "Compare Papers",
      path: "/compare",
      icon: "⚖️",
    },
  ];

  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">

      {/* Logo */}
      <div className="border-b border-slate-200 px-5 py-5">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-xl text-white shadow-md">
            🤖
          </div>

          <div>
            <h1 className="text-sm font-bold text-slate-900">
              Research AI
            </h1>

            <p className="text-xs text-slate-500">
              Paper Assistant
            </p>
          </div>

        </div>

      </div>


      {/* Navigation */}
      <nav className="flex-1 px-3 py-5">

        <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <div className="space-y-1">

          {navigation.map((item) => (

            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                }`
              }
            >

              {({ isActive }) => (
                <>
                  <span className="text-lg">
                    {item.icon}
                  </span>

                  <span>
                    {item.name}
                  </span>

                  {isActive && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-white" />
                  )}
                </>
              )}

            </NavLink>

          ))}

        </div>

      </nav>


      {/* Bottom Information */}
      <div className="border-t border-slate-200 p-4">

        <div className="rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 p-4">

          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-sm text-white">
            ✨
          </div>

          <p className="text-xs font-bold text-slate-800">
            AI Research Assistant
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Analyze and explore your research papers with AI.
          </p>

        </div>

      </div>

    </aside>
  );
}

export default Sidebar;