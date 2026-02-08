import { FiPlus, FiMoreHorizontal } from "react-icons/fi";

const COLUMNS = ["To Do", "In Progress", "Done"];

export default function KanbanBoard({ tasks, onTaskClick, updateTaskStatus, token }) {
  
  // Logic to move a task to the next or previous column
  const handleMove = async (task, direction) => {
    const currentIndex = COLUMNS.indexOf(task.status);
    const nextIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1;
    
    if (nextIndex >= 0 && nextIndex < COLUMNS.length) {
      const newStatus = COLUMNS[nextIndex];
      // This calls the updateTicket service passed from ProjectDetails
      await updateTaskStatus(task._id, { status: newStatus }, token);
    }
  };

  return (
    <div className="flex gap-6 overflow-x-auto pb-4 min-h-[500px]">
      {COLUMNS.map((column) => (
        <div 
          key={column} 
          className="bg-slate-100/50 rounded-[2rem] p-4 min-w-[300px] flex-1 border border-slate-200/50 flex flex-col"
        >
          {/* COLUMN HEADER */}
          <div className="flex justify-between items-center mb-5 px-3">
            <h3 className="font-black text-slate-400 text-xs uppercase tracking-widest">
              {column}
            </h3>
            <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {tasks.filter((t) => t.status === column).length}
            </span>
          </div>

          {/* TASK LIST */}
          <div className="space-y-3 flex-1">
            {tasks
              .filter((t) => t.status === column)
              .map((task) => (
                <div 
                  key={task._id} 
                  className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group cursor-pointer"
                  onClick={() => onTaskClick(task)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase ${
                      task.priority === 'High' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'
                    }`}>
                      {task.priority}
                    </span>
                    <FiMoreHorizontal className="text-slate-300 opacity-0 group-hover:opacity-100 transition" />
                  </div>

                  <h4 className="font-bold text-slate-800 mb-3 leading-tight">
                    {task.title}
                  </h4>

                  <div className="flex justify-between items-center mt-4">
                    <div className="flex -space-x-2">
                      <div className="w-6 h-6 rounded-full bg-slate-800 border-2 border-white flex items-center justify-center text-[10px] font-bold text-white uppercase">
                        {task.assigneeUser?.name?.charAt(0) || "?"}
                      </div>
                    </div>
                    
                    {/* ACTION BUTTONS */}
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      {column !== "To Do" && (
                        <button 
                          onClick={() => handleMove(task, "prev")}
                          className="p-1 hover:bg-slate-100 rounded text-slate-400 text-xs font-bold"
                        >
                          ←
                        </button>
                      )}
                      {column !== "Done" && (
                        <button 
                          onClick={() => handleMove(task, "next")}
                          className="p-1 bg-blue-50 hover:bg-blue-100 rounded text-blue-600 text-xs font-bold px-2"
                        >
                          Move →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {/* ADD TASK SHORTCUT */}
          <button 
            onClick={() => onTaskClick()}
            className="mt-4 w-full py-3 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:border-slate-300 hover:text-slate-500 transition-all flex items-center justify-center gap-2 font-bold text-sm"
          >
            <FiPlus /> Add Issue
          </button>
        </div>
      ))}
    </div>
  );
}