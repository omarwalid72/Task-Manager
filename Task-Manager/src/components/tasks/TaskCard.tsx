import { TaskWithDerivedStatus } from '../../types/task';
import {
  getPriorityColor,
  getStatusColor,
  formatRelativeDate,
  formatDate,
} from '../../utils/taskUtils';

interface TaskCardProps {
  task: TaskWithDerivedStatus;
  currentUserEmail: string;
  currentUserId: string;
  onEdit: (task: TaskWithDerivedStatus) => void;
  onDelete: (taskId: string) => void;
  onToggleComplete: (taskId: string, currentCompleted: boolean) => void;
}

export default function TaskCard({
  task,
  currentUserEmail,
  currentUserId,
  onEdit,
  onDelete,
  onToggleComplete,
}: TaskCardProps) {
  const canEdit = task?.assignee_email === currentUserEmail;
  const canDelete = task?.assignee_email === currentUserEmail || task?.creator_id === currentUserId;
  
  const priorityColors = getPriorityColor(task?.priority || 'medium');
  const statusColors = getStatusColor(task?.derivedStatus || 'upcoming');

  const handleToggleComplete = () => {
    if (task?.id) {
      onToggleComplete(task.id, task.is_completed);
    }
  };

  // Safety checks for task properties - after hooks
  if (!task || !task.id) {
    console.warn('TaskCard received invalid task:', task);
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {task.title}
              </h3>
              <div className={`w-3 h-3 rounded-full ${task.is_completed ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
            </div>
            {task.description && (
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleComplete}
              className={`p-2 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md ${
                task.is_completed 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
              title={task.is_completed ? 'Mark as Pending' : 'Mark as Complete'}
            >
              {task.is_completed ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </button>
            
            {canEdit && (
              <button
                onClick={() => onEdit(task)}
                className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl transition-all duration-200 shadow-sm hover:shadow-md hover:from-blue-600 hover:to-purple-700"
                title="Edit Task"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </button>
            )}
            
            {canDelete && (
              <button
                onClick={() => onDelete(task.id)}
                className="p-2 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl transition-all duration-200 shadow-sm hover:shadow-md hover:from-red-600 hover:to-pink-700"
                title="Delete Task"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9zM4 5a2 2 0 012-2h8a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V5zM8 8a1 1 0 012 0v2a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v2a1 1 0 11-2 0V8z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Tags and Status */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${priorityColors}`}>
            {task.priority ? (task.priority.charAt(0).toUpperCase() + task.priority.slice(1)) : 'Unknown'} Priority
          </span>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${statusColors}`}>
            {task.derivedStatus === 'due-today'
              ? 'Due Today'
              : task.derivedStatus === 'overdue'
              ? 'Overdue'
              : task.derivedStatus ? (task.derivedStatus.charAt(0).toUpperCase() + task.derivedStatus.slice(1)) : 'Unknown'}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4 text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                  clipRule="evenodd"
                />
              </svg>
              {formatRelativeDate(task.due_date)}
            </span>
            <span className="text-xs">
              Due: {formatDate(task.due_date)}
            </span>
          </div>
          
          {task.is_completed && (
            <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg">
              Completed: {formatDate(task.updated_at)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
