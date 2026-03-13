import { Home } from './components/Home';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-purple-50">
      <header className="bg-gradient-tiger shadow-lg">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-2xl">
                Trend<span className="text-tiger-yellow underline decoration-wavy decoration-2 underline-offset-8">Act</span>
              </h1>
              <p className="mt-2 text-lg text-white/90 font-medium max-w-md">
                Mastering the Future of Fashion with AI-Driven Discovery & Styling
              </p>
            </div>
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 text-white">
              <div className="text-right">
                <p className="text-[10px] uppercase font-bold tracking-widest opacity-80">Platform Status</p>
                <p className="text-xs font-black">ACTIVE AGENTS: AI-DEEP-RESEARCH</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <Home />
      </main>

      <footer className="py-12 text-center text-gray-400 text-sm">
        <p>© 2026 TrendAct AI • Advancing Agentic Coding Demo</p>
      </footer>
    </div>
  );
}

export default App;
