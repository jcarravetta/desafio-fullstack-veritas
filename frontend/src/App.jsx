import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Clock3,
  Edit3,
  KanbanSquare,
  Loader2,
  Plus,
  Trash2,
  X
} from "lucide-react";
import { api } from "./api";

const COLUMNS = [
  { id: "todo", title: "A Fazer", icon: Circle },
  { id: "in_progress", title: "Em Progresso", icon: Clock3 },
  { id: "done", title: "Concluídas", icon: CheckCircle2 }
];

const emptyForm = {
  title: "",
  description: "",
  status: "todo"
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draggedId, setDraggedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadTasks() {
    try {
      setError("");
      setLoading(true);
      const data = await api.getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  const counts = useMemo(
    () =>
      COLUMNS.reduce((acc, column) => {
        acc[column.id] = tasks.filter((task) => task.status === column.id).length;
        return acc;
      }, {}),
    [tasks]
  );

  function openCreate(status = "todo") {
    setEditingId(null);
    setForm({ ...emptyForm, status });
    setModalOpen(true);
    setError("");
  }

  function openEdit(task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status
    });
    setModalOpen(true);
    setError("");
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Informe um título para a tarefa.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        const updated = await api.updateTask(editingId, {
          ...form,
          title: form.title.trim()
        });
        setTasks((current) =>
          current.map((task) => (task.id === editingId ? updated : task))
        );
      } else {
        const created = await api.createTask({
          ...form,
          title: form.title.trim()
        });
        setTasks((current) => [...current, created]);
      }

      closeModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function moveTask(task, status) {
    if (task.status === status) return;

    const previous = tasks;
    setTasks((current) =>
      current.map((item) => (item.id === task.id ? { ...item, status } : item))
    );

    try {
      const updated = await api.updateTask(task.id, {
        title: task.title,
        description: task.description,
        status
      });
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? updated : item))
      );
    } catch (err) {
      setTasks(previous);
      setError(err.message);
    }
  }

  async function deleteTask(task) {
    const confirmed = window.confirm(
      `Deseja realmente excluir a tarefa "${task.title}"?`
    );
    if (!confirmed) return;

    try {
      setError("");
      await api.deleteTask(task.id);
      setTasks((current) => current.filter((item) => item.id !== task.id));
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDrop(status) {
    if (!draggedId) return;
    const task = tasks.find((item) => item.id === draggedId);
    if (task) moveTask(task, status);
    setDraggedId(null);
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <KanbanSquare size={24} />
          </div>
          <div>
            <h1>Veritas Kanban</h1>
            <span>Desafio Fullstack</span>
          </div>
        </div>

        <button className="primary-button" onClick={() => openCreate()}>
          <Plus size={18} />
          Nova tarefa
        </button>
      </header>

      <main className="content">
        <section className="intro">
          <div>
            <p className="eyebrow">GESTÃO DE TAREFAS</p>
            <h2>Organize seu trabalho</h2>
            <p className="subtitle">
              Crie, acompanhe e mova suas tarefas pelo fluxo de trabalho.
            </p>
          </div>
          <div className="total-card">
            <strong>{tasks.length}</strong>
            <span>tarefas</span>
          </div>
        </section>

        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Fechar erro">
              <X size={18} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading">
            <Loader2 className="spin" size={32} />
            <p>Carregando tarefas...</p>
          </div>
        ) : (
          <section className="board">
            {COLUMNS.map((column) => {
              const Icon = column.icon;
              const columnTasks = tasks.filter(
                (task) => task.status === column.id
              );

              return (
                <div
                  className="column"
                  key={column.id}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => handleDrop(column.id)}
                >
                  <div className="column-header">
                    <div className="column-title">
                      <Icon size={19} />
                      <h3>{column.title}</h3>
                      <span className="count">{counts[column.id]}</span>
                    </div>
                    <button
                      className="icon-button"
                      onClick={() => openCreate(column.id)}
                      title="Adicionar tarefa"
                    >
                      <Plus size={18} />
                    </button>
                  </div>

                  <div className="task-list">
                    {columnTasks.length === 0 ? (
                      <div className="empty-column">
                        <p>Nenhuma tarefa</p>
                        <button onClick={() => openCreate(column.id)}>
                          Adicionar tarefa
                        </button>
                      </div>
                    ) : (
                      columnTasks.map((task) => (
                        <article
                          className="task-card"
                          key={task.id}
                          draggable
                          onDragStart={() => setDraggedId(task.id)}
                          onDragEnd={() => setDraggedId(null)}
                        >
                          <div className="task-card-top">
                            <span className={`status-dot ${column.id}`} />
                            <div className="task-actions">
                              <button
                                onClick={() => openEdit(task)}
                                title="Editar"
                              >
                                <Edit3 size={16} />
                              </button>
                              <button
                                onClick={() => deleteTask(task)}
                                title="Excluir"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>

                          <h4>{task.title}</h4>
                          {task.description && <p>{task.description}</p>}

                          <div className="move-actions">
                            {COLUMNS.filter((item) => item.id !== task.status).map(
                              (target) => (
                                <button
                                  key={target.id}
                                  onClick={() => moveTask(task, target.id)}
                                >
                                  → {target.title}
                                </button>
                              )
                            )}
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={closeModal}>
          <div
            className="modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">{editingId ? "EDIÇÃO" : "NOVA TAREFA"}</p>
                <h2>{editingId ? "Editar tarefa" : "Criar tarefa"}</h2>
              </div>
              <button className="close-button" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Título *
                <input
                  autoFocus
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="Ex.: Criar tela de login"
                  maxLength={120}
                />
              </label>

              <label>
                Descrição
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Descreva os detalhes da tarefa..."
                  rows={4}
                  maxLength={500}
                />
              </label>

              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  {COLUMNS.map((column) => (
                    <option key={column.id} value={column.id}>
                      {column.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancelar
                </button>
                <button className="primary-button" type="submit" disabled={saving}>
                  {saving && <Loader2 className="spin" size={17} />}
                  {editingId ? "Salvar alterações" : "Criar tarefa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
