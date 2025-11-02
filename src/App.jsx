import React, { useState, useEffect } from "react";

// Simple single-file React app. Tailwind-ready classes used (no import required in canvas preview).
// Default export is the App component.

const SUBJECTS = [
  "Aptitude",
  "HTML",
  "CSS",
  "JavaScript",
  "React",
  "Node.js",
  "Python",
  "Java",
  "SQL",
];

// Example quiz bank. In real app fetch from server.
const QUIZ_BANK = {
  Aptitude: [
    {
      id: "apt1",
      q: "If a:b = 2:3 and b:c = 4:5, what is a:c?",
      choices: ["8:15", "2:3", "8:5", "4:15"],
      answerIndex: 0,
    },
    {
      id: "apt2",
      q: "What is the next number in series: 2, 6, 12, 20, ?",
      choices: ["30", "26", "30", "28"],
      answerIndex: 2,
    },
  ],
  JavaScript: [
    {
      id: "js1",
      q: "Which method converts JSON text to an object?",
      choices: ["JSON.stringify", "JSON.parse", "JSON.toObject", "JSON.objectify"],
      answerIndex: 1,
    },
    {
      id: "js2",
      q: "What is the output of: typeof NaN?",
      choices: ["number", "NaN", "undefined", "object"],
      answerIndex: 0,
    },
  ],
  React: [
    {
      id: "r1",
      q: "Which hook is used for side effects in functional components?",
      choices: ["useState", "useEffect", "useContext", "useMemo"],
      answerIndex: 1,
    },
  ],
  HTML: [],
  CSS: [],
  "Node.js": [],
  Python: [],
  Java: [],
  SQL: [],
};

function useLocalStorageState(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch (e) {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);
  return [state, setState];
}

export default function App() {
  // simple user store: [{username, password, name, id}]
  const [users, setUsers] = useLocalStorageState("rquiz_users", []);
  const [currentUser, setCurrentUser] = useLocalStorageState("rquiz_current_user", null);
  // leaderboards store: { subject: [{userId, name, score, timestamp, total}] }
  const [leaderboards, setLeaderboards] = useLocalStorageState("rquiz_leaderboards", {});

  const [page, setPage] = useState(currentUser ? "home" : "auth");

  // Auth form state
  const [authMode, setAuthMode] = useState("login"); // or signup
  const [form, setForm] = useState({ username: "", password: "", name: "" });

  // Quiz flow state
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // {questionId: choiceIndex}
  const [completedResult, setCompletedResult] = useState(null);

  useEffect(() => {
    if (!currentUser) setPage("auth");
  }, [currentUser]);

  function handleSignup() {
    // simple validation
    if (!form.username || !form.password || !form.name) return alert("Please fill all fields");
    if (users.some((u) => u.username === form.username)) return alert("Username taken");
    const newUser = { id: Date.now().toString(), username: form.username, password: form.password, name: form.name };
    const nu = [...users, newUser];
    setUsers(nu);
    setCurrentUser(newUser);
    setPage("home");
  }

  function handleLogin() {
    const u = users.find((x) => x.username === form.username && x.password === form.password);
    if (!u) return alert("Invalid credentials");
    setCurrentUser(u);
    setPage("home");
  }

  function logout() {
    setCurrentUser(null);
    setPage("auth");
    setForm({ username: "", password: "", name: "" });
  }

  function startQuiz(subject) {
    const bank = QUIZ_BANK[subject] || [];
    if (bank.length === 0) return alert("No quiz available for this subject yet.");
    setSelectedSubject(subject);
    setQuestions(bank);
    setAnswers({});
    setCurrentIndex(0);
    setCompletedResult(null);
    setPage("quiz");
  }

  function selectChoice(qid, choiceIdx) {
    setAnswers((s) => ({ ...s, [qid]: choiceIdx }));
  }

  function submitQuiz() {
    const total = questions.length;
    let correct = 0;
    const details = questions.map((q) => {
      const chosen = answers[q.id];
      const isCorrect = chosen === q.answerIndex;
      if (isCorrect) correct++;
      return { ...q, chosen, isCorrect };
    });
    const score = Math.round((correct / total) * 100);
    const result = { total, correct, score, details, subject: selectedSubject, timestamp: Date.now() };
    setCompletedResult(result);

    // update leaderboard
    setLeaderboards((lb) => {
      const prev = lb[selectedSubject] || [];
      const next = [...prev, { userId: currentUser.id, name: currentUser.name, score, total, timestamp: result.timestamp }];
      // sort high to low
      next.sort((a, b) => b.score - a.score || a.timestamp - b.timestamp);
      return { ...lb, [selectedSubject]: next };
    });

    setPage("review");
  }

  function gotoLeaderboard(subject) {
    setSelectedSubject(subject);
    setPage("leaderboard");
  }

  // UI pieces
  function AuthPane() {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-white p-6">
        <div className="max-w-md w-full bg-white shadow-lg rounded-2xl p-6">
          <h2 className="text-2xl font-semibold mb-4">{authMode === "login" ? "Login" : "Sign up"}</h2>
          {authMode === "signup" && (
            <input className="input mb-3" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          )}
          <input className="input mb-3" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <input className="input mb-3" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <div className="flex gap-2">
            {authMode === "login" ? (
              <button className="btn" onClick={handleLogin}>Login</button>
            ) : (
              <button className="btn" onClick={handleSignup}>Create account</button>
            )}
            <button className="btn-ghost" onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}>
              {authMode === "login" ? "Create account" : "Have an account? Login"}
            </button>
          </div>
          <div className="mt-4 text-sm text-slate-500">(This demo stores users locally in your browser.)</div>
        </div>
      </div>
    );
  }

  function HomePane() {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <header className="max-w-4xl mx-auto flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Real World Quiz App</h1>
            <div className="text-sm text-slate-600">Welcome, {currentUser.name}</div>
          </div>
          <div className="flex gap-2">
            <button className="btn" onClick={() => setPage("profile")}>Profile</button>
            <button className="btn-ghost" onClick={logout}>Logout</button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          <section className="col-span-2 bg-white p-4 rounded-2xl shadow">
            <h2 className="text-xl font-semibold mb-3">Choose Subject</h2>
            <div className="grid grid-cols-2 gap-3">
              {SUBJECTS.map((s) => (
                <div key={s} className="p-3 border rounded-lg flex flex-col justify-between">
                  <div className="font-medium">{s}</div>
                  <div className="mt-2 flex gap-2">
                    <button className="btn" onClick={() => startQuiz(s)}>Start Quiz</button>
                    <button className="btn-ghost" onClick={() => gotoLeaderboard(s)}>Leaderboard</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="bg-white p-4 rounded-2xl shadow">
            <h3 className="font-semibold mb-2">Recent Results</h3>
            <div className="space-y-2">
              {(leaderboards && Object.values(leaderboards).flat()).slice(-6).reverse().map((r, i) => (
                <div key={i} className="text-sm border rounded p-2">
                  <div className="font-medium">{r.name} — {r.score}% ({r.total} Q)</div>
                  <div className="text-xs text-slate-500">{new Date(r.timestamp).toLocaleString()}</div>
                </div>
              ))}
              {(!leaderboards || Object.values(leaderboards).flat().length === 0) && <div className="text-sm text-slate-500">No results yet.</div>}
            </div>
          </aside>
        </main>
      </div>
    );
  }

  function QuizPane() {
    const q = questions[currentIndex];
    if (!q) return <div className="p-4">No question</div>;
    return (
      <div className="min-h-screen p-6 bg-slate-50">
        <div className="max-w-3xl mx-auto bg-white p-6 rounded-2xl shadow">
          <div className="flex justify-between items-center mb-4">
            <div>
              <div className="text-sm text-slate-500">Subject: {selectedSubject}</div>
              <h2 className="text-xl font-semibold">Question {currentIndex + 1} / {questions.length}</h2>
            </div>
            <div className="text-right">
              <div className="text-sm">User: {currentUser.name}</div>
              <button className="btn-ghost mt-2" onClick={() => setPage("home")}>Exit to Home</button>
            </div>
          </div>

          <div className="mb-4">
            <div className="font-medium mb-2">{q.q}</div>
            <div className="grid gap-2">
              {q.choices.map((c, i) => {
                const chosen = answers[q.id];
                const isSelected = chosen === i;
                return (
                  <button key={i} onClick={() => selectChoice(q.id, i)} className={`text-left p-3 rounded-lg border ${isSelected ? "border-indigo-500 bg-indigo-50" : "border-slate-200"}`}>
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between">
            <div className="flex gap-2">
              <button className="btn-ghost" onClick={() => setCurrentIndex((s) => Math.max(0, s - 1))} disabled={currentIndex === 0}>Prev</button>
              <button className="btn-ghost" onClick={() => setCurrentIndex((s) => Math.min(questions.length - 1, s + 1))} disabled={currentIndex === questions.length - 1}>Next</button>
            </div>
            <div>
              <button className="btn" onClick={submitQuiz}>Submit Quiz</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function ReviewPane() {
    if (!completedResult) return <div className="p-4">No result</div>;
    return (
      <div className="min-h-screen p-6 bg-slate-50">
        <div className="max-w-4xl mx-auto bg-white p-6 rounded-2xl shadow">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold">Result: {completedResult.score}%</h2>
              <div className="text-sm text-slate-600">{completedResult.correct} / {completedResult.total} correct</div>
            </div>
            <div>
              <button className="btn" onClick={() => setPage("home")}>Back to Home</button>
            </div>
          </div>

          <div className="space-y-4">
            {completedResult.details.map((d, idx) => (
              <div key={d.id} className="p-3 border rounded">
                <div className="font-medium">Q{idx + 1}: {d.q}</div>
                <div className="mt-2 grid gap-2">
                  {d.choices.map((c, i) => {
                    const isCorrect = i === d.answerIndex;
                    const isChosen = i === d.chosen;
                    return (
                      <div key={i} className={`p-2 rounded ${isCorrect ? "bg-green-50 border-green-200" : isChosen ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-100"} border`}>
                        <div className="text-sm">{c} {isCorrect && <span className="text-xs font-semibold ml-2">(Correct)</span>} {isChosen && !isCorrect && <span className="text-xs font-semibold ml-2">(Your answer)</span>}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function LeaderboardPane() {
    const list = (leaderboards[selectedSubject] || []).slice(0, 100);
    return (
      <div className="min-h-screen p-6 bg-slate-50">
        <div className="max-w-3xl mx-auto bg-white p-6 rounded-2xl shadow">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold">Leaderboard — {selectedSubject}</h2>
              <div className="text-sm text-slate-500">Top scorers (high to low)</div>
            </div>
            <div>
              <button className="btn-ghost" onClick={() => setPage("home")}>Back</button>
            </div>
          </div>

          <ol className="space-y-2">
            {list.length === 0 && <div className="text-sm text-slate-500">No attempts yet.</div>}
            {list.map((r, i) => (
              <li key={i} className="p-3 border rounded flex justify-between items-center">
                <div>
                  <div className="font-medium">{i + 1}. {r.name}</div>
                  <div className="text-xs text-slate-500">{r.score}% — {r.total} Q — {new Date(r.timestamp).toLocaleString()}</div>
                </div>
                <div className="text-lg font-semibold">{r.score}%</div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  function ProfilePane() {
    return (
      <div className="min-h-screen p-6 bg-slate-50">
        <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold">Profile</h2>
              <div className="text-sm text-slate-500">{currentUser.name} ({currentUser.username})</div>
            </div>
            <div>
              <button className="btn-ghost" onClick={() => setPage("home")}>Back</button>
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-2">Past Attempts</h3>
            <div className="space-y-2">
              {Object.entries(leaderboards).flatMap(([sub, arr]) => arr.filter(r => r.userId === currentUser.id).map((r, i) => ({ ...r, subject: sub, id: i }))).sort((a,b)=>b.timestamp-a.timestamp).map((r,i)=> (
                <div key={i} className="p-3 border rounded">
                  <div className="font-medium">{r.subject} — {r.score}%</div>
                  <div className="text-xs text-slate-500">{new Date(r.timestamp).toLocaleString()}</div>
                </div>
              ))}
              {Object.values(leaderboards).flat().filter(r=>r.userId===currentUser.id).length===0 && <div className="text-sm text-slate-500">No attempts yet.</div>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main render routing
  return (
    <div>
      {page === "auth" && <AuthPane />}
      {page === "home" && currentUser && <HomePane />}
      {page === "quiz" && <QuizPane />}
      {page === "review" && <ReviewPane />}
      {page === "leaderboard" && <LeaderboardPane />}
      {page === "profile" && <ProfilePane />}

      {/* Tiny global styles for demo buttons (Tailwind expected in real build) */}
      <style>{`
        .input{ width:100%; padding:0.6rem; border:1px solid #e5e7eb; border-radius:0.5rem }
        .btn{ background:#4f46e5; color:white; padding:0.5rem 0.9rem; border-radius:0.5rem }
        .btn-ghost{ background:transparent; border:1px solid #e6e7f8; padding:0.45rem 0.8rem; border-radius:0.5rem }
      `}</style>
    </div>
  );
}
