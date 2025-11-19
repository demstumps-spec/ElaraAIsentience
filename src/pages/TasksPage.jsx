import { useState, useEffect } from 'react'
import { CheckCircle2, Circle, Plus, Trash2, Calendar, Folder, Edit2 } from 'lucide-react'
import './TasksPage.css'

export function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selectedProject, setSelectedProject] = useState(null)

  useEffect(() => {
    fetchTasks()
    fetchProjects()
  }, [])

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      if (response.ok) {
        const data = await response.json()
        setTasks(data)
      }
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
      setLoading(false)
    }
  }

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects')
      if (response.ok) {
        const data = await response.json()
        setProjects(data)
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error)
    }
  }

  const addTask = async () => {
    const title = prompt('Enter task title:')
    if (!title) return

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description: '',
          status: 'pending',
          priority: 'medium',
          project_id: selectedProject
        })
      })
      if (response.ok) {
        fetchTasks()
      }
    } catch (error) {
      console.error('Failed to add task:', error)
    }
  }

  const toggleTaskStatus = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed'
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...task,
          status: newStatus,
          completed_at: newStatus === 'completed' ? new Date().toISOString() : null
        })
      })
      fetchTasks()
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  }

  const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return
    try {
      await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' })
      fetchTasks()
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  const editTask = async (task) => {
    const title = prompt('Edit task title:', task.title)
    if (!title) return
    
    const description = prompt('Edit task description:', task.description || '')
    const priority = prompt('Priority (low/medium/high):', task.priority)
    
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...task,
          title,
          description,
          priority: priority || task.priority
        })
      })
      fetchTasks()
    } catch (error) {
      console.error('Failed to edit task:', error)
    }
  }

  const addProject = async () => {
    const name = prompt('Enter project name:')
    if (!name) return

    try {
      await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description: '', status: 'active' })
      })
      fetchProjects()
    } catch (error) {
      console.error('Failed to add project:', error)
    }
  }

  const editProject = async (project) => {
    const name = prompt('Edit project name:', project.name)
    if (!name) return

    try {
      await fetch(`/api/projects/${project.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...project, name })
      })
      fetchProjects()
    } catch (error) {
      console.error('Failed to edit project:', error)
    }
  }

  const deleteProject = async (projectId) => {
    if (!confirm('Delete this project and all its tasks?')) return
    try {
      await fetch(`/api/projects/${projectId}`, { method: 'DELETE' })
      fetchProjects()
      fetchTasks()
    } catch (error) {
      console.error('Failed to delete project:', error)
    }
  }

  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending' && task.status !== 'pending') return false
    if (filter === 'completed' && task.status !== 'completed') return false
    if (selectedProject && task.project_id !== selectedProject) return false
    return true
  })

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    completed: tasks.filter(t => t.status === 'completed').length
  }

  if (loading) {
    return <div className="tasks-page"><div className="loading">Loading tasks...</div></div>
  }

  return (
    <div className="tasks-page">
      <div className="tasks-header">
        <div>
          <CheckCircle2 className="header-icon" />
          <h1>Task Management</h1>
          <p>Organize and track your tasks and projects</p>
        </div>
        <button className="add-btn" onClick={addTask}>
          <Plus size={20} />
          Add Task
        </button>
      </div>

      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div className="tasks-controls">
        <div className="filter-tabs">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All Tasks
          </button>
          <button
            className={filter === 'pending' ? 'active' : ''}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button
            className={filter === 'completed' ? 'active' : ''}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>

        <div className="project-selector">
          <Folder size={18} />
          <select
            value={selectedProject || ''}
            onChange={(e) => setSelectedProject(e.target.value ? parseInt(e.target.value) : null)}
          >
            <option value="">All Projects</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button className="add-project-btn" onClick={addProject}>
            <Plus size={16} />
          </button>
        </div>
      </div>

      <div className="tasks-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <Circle size={48} />
            <p>No tasks found</p>
            <button onClick={addTask}>Create your first task</button>
          </div>
        ) : (
          <div className="tasks-grid">
            {filteredTasks.map(task => (
              <div key={task.id} className={`task-card ${task.status}`}>
                <div className="task-main">
                  <button
                    className="task-checkbox"
                    onClick={() => toggleTaskStatus(task)}
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 size={24} className="checked" />
                    ) : (
                      <Circle size={24} />
                    )}
                  </button>
                  <div className="task-content">
                    <h3 className={task.status === 'completed' ? 'completed-text' : ''}>
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="task-description">{task.description}</p>
                    )}
                    <div className="task-meta">
                      {task.priority && (
                        <span className={`priority ${task.priority}`}>
                          {task.priority}
                        </span>
                      )}
                      {task.due_date && (
                        <span className="due-date">
                          <Calendar size={14} />
                          {new Date(task.due_date).toLocaleDateString()}
                        </span>
                      )}
                      {task.project_id && (
                        <span className="project-tag">
                          <Folder size={14} />
                          {projects.find(p => p.id === task.project_id)?.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="task-actions">
                  <button
                    className="edit-btn"
                    onClick={() => editTask(task)}
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {projects.length > 0 && (
        <div className="projects-section">
          <h2>Projects</h2>
          <div className="projects-list">
            {projects.map(project => (
              <div key={project.id} className="project-item">
                <Folder size={18} />
                <span>{project.name}</span>
                <div className="project-actions">
                  <button onClick={() => editProject(project)}>
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => deleteProject(project.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
