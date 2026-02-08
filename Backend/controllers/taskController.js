import Task from '../models/Task.js';

// @desc    Get all tasks for a specific project
export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignee', 'name avatar');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new task (Issue)
export const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, projectId } = req.body;
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      project: projectId,
      reporter: req.user._id
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update task status (The "Drag & Drop" update)
export const updateTaskStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (task) {
      task.status = req.body.status || task.status;
      const updatedTask = await task.save();
      res.json(updatedTask);
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};