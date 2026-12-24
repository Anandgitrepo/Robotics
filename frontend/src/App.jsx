import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Papers from "./pages/Papers";
import Chat from "./pages/Chat";
import Compare from "./pages/Compare";

import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";

function App() {
  return (
    <BrowserRouter>

      <div className="flex h-screen overflow-hidden bg-slate-50">

        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">

          <Navbar />

          <main className="min-h-0 flex-1 overflow-y-auto">
            <Routes>

              <Route
                path="/"
                element={<Dashboard />}
              />

              <Route
                path="/papers"
                element={<Papers />}
              />

              <Route
                path="/chat"
                element={<Chat />}
              />

              <Route
                path="/compare"
                element={<Compare />}
              />

            </Routes>
          </main>

        </div>

      </div>

    </BrowserRouter>
  );
}

export default App;