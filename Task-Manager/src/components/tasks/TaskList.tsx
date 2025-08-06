import { TaskWithDerivedStatus } from '../../types/task';
import TaskCard from './TaskCard';

interface TaskListProps {
  tasks: TaskWithDerivedStatus[];
  loading: boolean;
  currentUserEmail: string;
  currentUserId: string;
  onEdit: (task: TaskWithDerivedStatus) => void;
  onDelete: (taskId: string) => void;
  onToggleComplete: (taskId: string, currentCompleted: boolean) => void;
}

export default function TaskList({
  tasks,
  loading,
  currentUserEmail,
  currentUserId,
  onEdit,
  onDelete,
  onToggleComplete,
}: TaskListProps) {
  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, index) => (
          <div
            key={index}
            className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-lg animate-pulse"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-lg mb-3 w-3/4"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-lg w-1/2"></div>
              </div>
              <div className="flex gap-2">
                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
              </div>
            </div>
            <div className="flex gap-3 mb-4">
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-24"></div>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20"></div>
            </div>
            <div className="flex justify-between">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-lg w-32"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-lg w-40"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-full flex items-center justify-center mb-6">
          <svg
            className="w-12 h-12 text-gray-400 dark:text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          No tasks found
        </h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
          No tasks match your current filters. Try adjusting your search criteria or create a new task to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          currentUserEmail={currentUserEmail}
          currentUserId={currentUserId}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleComplete={onToggleComplete}
        />
      ))}
    </div>
  );
}
