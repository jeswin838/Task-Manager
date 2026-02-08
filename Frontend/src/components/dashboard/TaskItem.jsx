export default function TaskItem({ task }) {
  return (
    <div className="bg-white p-3 rounded shadow mb-2">
      <p className="font-medium">{task.title}</p>
      <p className="text-xs text-gray-400">
        {task.type} • {task.priority}
      </p>
    </div>
  )
}
