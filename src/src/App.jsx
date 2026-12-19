import { useEffect, useState } from "react";
import {
  Activity,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Flame,
  LayoutDashboard,
  ListTodo,
  Moon,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  Pause,
  Zap
} from "lucide-react";

const STORAGE_KEY = "focusforge-v1";

const initialTasks = [
  { id: 1, title: "Review today's priorities", category: "Personal", done: true },
  { id: 2, title: "Complete mathematics revision", category: "Study", done: false },
  { id: 3, title: "Read for 20 minutes", category: "Learning", done: false }
];

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadData();

  const [tasks, setTasks] = useState(saved?.tasks ?? initialTasks);
  const [sessions, setSessions] = useState(saved?.sessions ?? 0);
  const [focusSeconds, setFocusSeconds] = useState(saved?.focusSeconds ?? 0);
  const [newTask, setNewTask] = useState("");
  const [category, setCategory] = useState("Study");
  const [mode, setMode] = useState("focus");
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [page, setPage] = useState("Overview");

  const completed = tasks.filter(task => task.done).length;
  const total = tasks.length;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  const modes = {
    focus: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
  };

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ tasks, sessions, focusSeconds })
    );
  }, [tasks, sessions, focusSeconds]);

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setSeconds(current => {
        if (current <= 1) {
          setRunning(false);

          if (mode === "focus") {
            setSessions(s => s + 1);
            setFocusSeconds(s => s + 25 * 60);
          }

          return modes[mode];
        }

        return current - 1;
      });

      if (mode === "focus") {
        setFocusSeconds(s => s + 1);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [running, mode]);

  function changeMode(nextMode) {
    setRunning(false);
    setMode(nextMode);
    setSeconds(modes[nextMode]);
  }

  function addTask(e) {
    e.preventDefault();

    if (!newTask.trim()) return;

    setTasks(current => [
      ...current,
      {
        id: Date.now(),
        title: newTask.trim(),
        category,
        done: false
      }
    ]);

    setNewTask("");
  }

  function toggleTask(id) {
    setTasks(current =>
      current.map(task =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  }

  function deleteTask(id) {
    setTasks(current => current.filter(task => task.id !== id));
  }

  function resetTimer() {
    setRunning(false);
    setSeconds(modes[mode]);
  }

  function formatTime(value) {
    const minutes = Math.floor(value / 60);
    const secs = value % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  const focusProgress =
    ((modes[mode] - seconds) / modes[mode]) * 100;

  const hours = Math.floor(focusSeconds / 3600);
  const minutes = Math.floor((focusSeconds % 3600) / 60);

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Tasks", icon: ListTodo },
    { name: "Focus Timer", icon: Clock3 }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Zap size={22} /></div>
          <span>Focus<span className="brand-accent">Forge</span></span>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${page === item.name ? "active" : ""}`}
                onClick={() => setPage(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Sparkles size={20} />
            <strong>Stay consistent.</strong>
            <p>Small steps lead to big achievements.</p>
          </div>

          <div className="profile">
            <div className="avatar">F</div>
            <div>
              <strong>FocusForge User</strong>
              <small>Personal workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">YOUR PRODUCTIVITY SPACE</span>
            <h1>{page}</h1>
          </div>

          <div className="topbar-right">
            <span className="date-label">
              <Activity size={16} /> Your progress matters
            </span>
            <div className="top-avatar">F</div>
          </div>
        </header>

        {page === "Overview" && (
          <>
            <section className="welcome">
              <div>
                <div className="welcome-tag"><Sparkles size={14} /> YOUR DAILY RESET</div>
                <h2>Make today <span>count.</span></h2>
                <p>Focus on what matters. Progress follows.</p>
              </div>
              <div className="welcome-decoration">
                <Target size={85} strokeWidth={1} />
              </div>
            </section>

            <section className="stats-grid">
              <StatCard
                icon={CheckCircle2}
                label="Tasks completed"
                value={`${completed}/${total}`}
                detail={`${progress}% of your tasks`}
                color="purple"
              />
              <StatCard
                icon={Clock3}
                label="Focus time"
                value={`${hours}h ${minutes}m`}
                detail="Total tracked time"
                color="blue"
              />
              <StatCard
                icon={Flame}
                label="Focus sessions"
                value={sessions}
                detail="Completed sessions"
                color="orange"
              />
            </section>

            <section className="dashboard-grid">
              <div className="panel tasks-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Today's tasks</h3>
                    <p>Keep moving forward, one task at a time.</p>
                  </div>
                  <button className="small-action" onClick={() => setPage("My Tasks")}>
                    View all →
                  </button>
                </div>

                <TaskList
                  tasks={tasks.slice(0, 5)}
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                />

                <form className="add-task" onSubmit={addTask}>
                  <input
                    value={newTask}
                    onChange={e => setNewTask(e.target.value)}
                    placeholder="Add a new task..."
                    aria-label="New task title"
                  />
                  <button type="submit" aria-label="Add task"><Plus size={19} /></button>
                </form>
              </div>

              <TimerCard
                mode={mode}
                seconds={seconds}
                running={running}
                progress={focusProgress}
                formatTime={formatTime}
                changeMode={changeMode}
                setRunning={setRunning}
                resetTimer={resetTimer}
              />
            </section>

            <section className="panel progress-panel">
              <div className="panel-heading">
                <div>
                  <h3>Daily progress</h3>
                  <p>Every completed task is a step forward.</p>
                </div>
                <strong className="progress-number">{progress}%</strong>
              </div>

              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>

              <div className="progress-footer">
                <span>{completed} completed</span>
                <span>{total - completed} remaining</span>
              </div>
            </section>
          </>
        )}

        {page === "My Tasks" && (
          <section className="panel full-panel">
            <div className="panel-heading">
              <div>
                <h3>Task manager</h3>
                <p>Organize your priorities and get things done.</p>
              </div>
              <span className="task-count">{total} tasks</span>
            </div>

            <form className="task-form" onSubmit={addTask}>
              <input
                value={newTask}
                onChange={e => setNewTask(e.target.value)}
                placeholder="What needs to get done?"
                aria-label="Task title"
              />
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                aria-label="Task category"
              >
                <option>Study</option>
                <option>Work</option>
                <option>Personal</option>
                <option>Learning</option>
              </select>
              <button type="submit" className="primary-button">
                <Plus size={17} /> Add task
              </button>
            </form>

            <TaskList
              tasks={tasks}
              onToggle={toggleTask}
              onDelete={deleteTask}
            />
          </section>
        )}

        {page === "Focus Timer" && (
          <div className="timer-page">
            <TimerCard
              mode={mode}
              seconds={seconds}
              running={running}
              progress={focusProgress}
              formatTime={formatTime}
              changeMode={changeMode}
              setRunning={setRunning}
              resetTimer={resetTimer}
              large
            />
            <div className="panel timer-tip">
              <Sparkles size={21} />
              <div>
                <h3>One thing at a time.</h3>
                <p>Choose a task, remove distractions and give it your full attention.</p>
              </div>
            </div>
          </div>
        )}

        <footer className="footer">
          <span>FOCUSFORGE © {new Date().getFullYear()}</span>
          <span>Built for progress, not perfection.</span>
        </footer>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, detail, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}><Icon size={21} /></div>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-detail">{detail}</span>
    </div>
  );
}

function TaskList({ tasks, onToggle, onDelete }) {
  if (!tasks.length) {
    return <div className="empty-state">No tasks yet. Add one to get started!</div>;
  }

  return (
    <div className="task-list">
      {tasks.map(task => (
        <div className={`task-row ${task.done ? "completed" : ""}`} key={task.id}>
          <button
            className="check-button"
            onClick={() => onToggle(task.id)}
            aria-label={task.done ? "Mark task incomplete" : "Complete task"}
          >
            {task.done ? <CheckCircle2 size={21} /> : <Circle size={21} />}
          </button>

          <div className="task-info">
            <strong>{task.title}</strong>
            <span>{task.category}</span>
          </div>

          <button
            className="delete-button"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete ${task.title}`}
          >
            <Trash2 size={17} />
          </button>
        </div>
      ))}
    </div>
  );
}

function TimerCard({
  mode,
  seconds,
  running,
  progress,
  formatTime,
  changeMode,
  setRunning,
  resetTimer,
  large = false
}) {
  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className={`panel timer-card ${large ? "large-timer" : ""}`}>
      <div className="panel-heading">
        <div>
          <h3>Focus session</h3>
          <p>Make time for what matters.</p>
        </div>
        <Clock3 size={20} className="muted-icon" />
      </div>

      <div className="timer-tabs">
        <button className={mode === "focus" ? "selected" : ""} onClick={() => changeMode("focus")}>Focus</button>
        <button className={mode === "short" ? "selected" : ""} onClick={() => changeMode("short")}>Short break</button>
        <button className={mode === "long" ? "selected" : ""} onClick={() => changeMode("long")}>Long break</button>
      </div>

      <div className="timer-circle">
        <svg viewBox="0 0 180 180">
          <circle cx="90" cy="90" r={radius} className="timer-bg" />
          <circle
            cx="90"
            cy="90"
            r={radius}
            className="timer-progress"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="timer-display">
          <strong>{formatTime(seconds)}</strong>
          <span>{running ? "STAY FOCUSED" : "READY WHEN YOU ARE"}</span>
        </div>
      </div>

      <div className="timer-controls">
        <button className="reset-button" onClick={resetTimer} aria-label="Reset timer">
          <RotateCcw size={19} />
        </button>
        <button className="start-button" onClick={() => setRunning(!running)}>
          {running ? <Pause size={19} /> : <Play size={19} />}
          {running ? "Pause" : "Start focus"}
        </button>
      </div>

      <div className="timer-caption">
        <Zap size={14} /> Small steps. Big results.
      </div>
    </div>
  );
}
