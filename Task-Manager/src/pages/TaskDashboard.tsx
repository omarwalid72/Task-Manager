import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { RootState } from '../store';
import {
  fetchTasks,
  updateTask,
  deleteTask,
  toggleTaskCompletion,
  createTask,
  setFilter,
  setSortBy,
  setSearchQuery,
  setSelectedPriority,
  selectFilteredAndSortedTasks,
  selectTasksLoading,
  selectTasksError,
  selectTaskFilter,
  selectTaskSort,
  selectSearchQuery,
  selectSelectedPriority,
  selectTaskStats,
} from '../store/slices/taskSlice';
import { TaskWithDerivedStatus, Task } from '../types/task';
import TaskStatsCard from '../components/tasks/TaskStatsCard';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskList from '../components/tasks/TaskList';
import TaskModal from '../components/tasks/TaskModal';

export default function TaskDashboard() {
  const dispatch = useAppDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskWithDerivedStatus | undefined>();
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error' | 'loading';
    show: boolean;
  } | null>(null);

  // Selectors
  const tasks = useAppSelector(selectFilteredAndSortedTasks);
  const loading = useAppSelector(selectTasksLoading);
  const error = useAppSelector(selectTasksError);
  const filter = useAppSelector(selectTaskFilter);
  const sortBy = useAppSelector(selectTaskSort);
  const searchQuery = useAppSelector(selectSearchQuery);
  const selectedPriority = useAppSelector(selectSelectedPriority);
  const stats = useAppSelector(selectTaskStats);
  
  // Get current user info
  const { user } = useAppSelector((state: RootState) => state.auth);
  const currentUserEmail = user?.email || 'user@example.com';
  const currentUserId = user?.email || '1'; // Using email as ID for demo

  useEffect(() => {
    // Fetch tasks when component mounts
    dispatch(fetchTasks(currentUserEmail));
  }, [dispatch, currentUserEmail]);

  // Function to show notification
  const showNotification = (message: string, type: 'success' | 'error' | 'loading' = 'success') => {
    setNotification({ message, type, show: true });
    
    // Only auto-hide success and error notifications, not loading
    if (type !== 'loading') {
      setTimeout(() => {
        setNotification(prev => prev ? { ...prev, show: false } : null);
      }, 3000);
      setTimeout(() => {
        setNotification(null);
      }, 3500);
    }
  };

  const handleEditTask = (task: TaskWithDerivedStatus) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCreateTask = () => {
    setEditingTask(undefined);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    try {
      if (editingTask) {
        // Show loading notification
        showNotification('Updating task...', 'loading');
        
        // Update existing task
        await dispatch(updateTask({
          taskId: editingTask.id,
          updates: taskData,
        })).unwrap(); // unwrap() throws if the action was rejected
        showNotification('Task updated successfully! 🎉', 'success');
      } else {
        // Show loading notification
        showNotification('Creating task...', 'loading');
        
        // Create new task
        const newTaskData: Omit<Task, 'id' | 'created_at' | 'updated_at'> = {
          title: taskData.title!,
          description: taskData.description,
          assignee_email: taskData.assignee_email!,
          creator_id: currentUserId,
          priority: taskData.priority!,
          is_completed: false, // Keep as boolean for TypeScript
          due_date: taskData.due_date!,
        };
        
        await dispatch(createTask(newTaskData)).unwrap(); // unwrap() throws if the action was rejected
        showNotification('Task created successfully! ✨', 'success');
      }
      
      // Refresh tasks to ensure we have the latest data from server
      await dispatch(fetchTasks(currentUserEmail));
    } catch (error) {
      console.error('Failed to save task:', error);
      showNotification('Failed to save task. Please try again.', 'error');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        showNotification('Deleting task...', 'loading');
        await dispatch(deleteTask(taskId)).unwrap();
        // Refresh tasks to ensure we have the latest data from server
        await dispatch(fetchTasks(currentUserEmail));
        showNotification('Task deleted successfully! 🗑️', 'success');
      } catch (error) {
        console.error('Failed to delete task:', error);
        showNotification('Failed to delete task. Please try again.', 'error');
      }
    }
  };

  const handleToggleComplete = async (taskId: string, currentCompleted: boolean) => {
    try {
      showNotification('Updating task status...', 'loading');
      await dispatch(toggleTaskCompletion({ taskId, currentCompleted })).unwrap();
      // Refresh tasks to ensure we have the latest data from server
      await dispatch(fetchTasks(currentUserEmail));
      showNotification(
        currentCompleted ? 'Task marked as pending! 🔄' : 'Task completed! ✅', 
        'success'
      );
    } catch (error) {
      console.error('Failed to toggle task completion:', error);
      showNotification('Failed to update task status. Please try again.', 'error');
    }
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
            <svg
              className="h-6 w-6 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.996-.833-2.464 0L3.348 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            Failed to load tasks
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{error}</p>
          <div className="mt-6">
            <button
              onClick={() => dispatch(fetchTasks(currentUserEmail))}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }


  return (
    <>
      {/* Centered Notification */}
      {notification && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-500 ease-in-out ${
            notification.show ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-md" />
          
          {/* Notification Content */}
          <div
            className={`relative transform transition-all duration-500 ease-out ${
              notification.show ? 'scale-100 translate-y-0' : 'scale-90 -translate-y-8'
            }`}
          >
            <div
              className={`relative overflow-hidden rounded-2xl shadow-2xl border backdrop-blur-xl ${
                notification.type === 'success'
                  ? 'bg-gradient-to-br from-green-50/95 via-green-100/90 to-emerald-50/95 border-green-200/50 text-green-900 dark:from-green-900/95 dark:via-green-800/90 dark:to-emerald-900/95 dark:border-green-700/50 dark:text-green-100'
                  : notification.type === 'error'
                  ? 'bg-gradient-to-br from-red-50/95 via-red-100/90 to-rose-50/95 border-red-200/50 text-red-900 dark:from-red-900/95 dark:via-red-800/90 dark:to-rose-900/95 dark:border-red-700/50 dark:text-red-100'
                  : 'bg-gradient-to-br from-blue-50/95 via-blue-100/90 to-indigo-50/95 border-blue-200/50 text-blue-900 dark:from-blue-900/95 dark:via-blue-800/90 dark:to-indigo-900/95 dark:border-blue-700/50 dark:text-blue-100'
              }`}
            >
              {/* Decorative background pattern */}
              <div className="absolute inset-0 opacity-20">
                <div className={`absolute -top-4 -right-4 w-24 h-24 rounded-full ${
                  notification.type === 'success' ? 'bg-green-400' : notification.type === 'error' ? 'bg-red-400' : 'bg-blue-400'
                }`} />
                <div className={`absolute -bottom-4 -left-4 w-16 h-16 rounded-full ${
                  notification.type === 'success' ? 'bg-emerald-300' : notification.type === 'error' ? 'bg-rose-300' : 'bg-indigo-300'
                }`} />
              </div>
              
              {/* Content */}
              <div className="relative p-8 min-w-[400px] max-w-lg">
                <div className="flex items-start space-x-4">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {notification.type === 'success' ? (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 dark:from-green-500 dark:to-emerald-600 flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                    ) : notification.type === 'error' ? (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-400 to-rose-500 dark:from-red-500 dark:to-rose-600 flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 dark:from-blue-500 dark:to-indigo-600 flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </div>
                    )}
                  </div>
                  
                  {/* Message */}
                  <div className="flex-1 pt-1">
                    <h3 className="text-lg font-semibold mb-1">
                      {notification.type === 'success' ? 'Success!' : notification.type === 'error' ? 'Error' : 'Processing...'}
                    </h3>
                    <p className="text-base leading-relaxed opacity-90">
                      {notification.message}
                    </p>
                  </div>
                  
                  {/* Close Button - only show for success/error */}
                  {notification.type !== 'loading' && (
                    <div className="flex-shrink-0">
                      <button
                        onClick={() => setNotification(prev => prev ? { ...prev, show: false } : null)}
                        className="inline-flex rounded-full p-2 hover:bg-black/10 dark:hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200 hover:scale-110"
                      >
                        <svg className="w-5 h-5 opacity-70 hover:opacity-100" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Task Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View tasks assigned to you or created by you
          </p>
        </div>
        <button
          onClick={handleCreateTask}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500"
        >
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Create Task
        </button>
      </div>

      {/* Stats Cards */}
      <TaskStatsCard stats={stats} />

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 dark:bg-gray-800 dark:border-gray-700">
        <TaskFilters
          filter={filter}
          sortBy={sortBy}
          searchQuery={searchQuery}
          selectedPriority={selectedPriority}
          onFilterChange={(newFilter) => dispatch(setFilter(newFilter))}
          onSortChange={(newSort) => dispatch(setSortBy(newSort))}
          onSearchChange={(query) => dispatch(setSearchQuery(query))}
          onPriorityChange={(priority) => dispatch(setSelectedPriority(priority))}
        />
      </div>

      {/* Task List */}
      <TaskList
        tasks={tasks}
        loading={loading}
        currentUserEmail={currentUserEmail}
        currentUserId={currentUserId}
        onEdit={handleEditTask}
        onDelete={handleDeleteTask}
        onToggleComplete={handleToggleComplete}
      />

      {/* Task Modal */}
      <TaskModal
        task={editingTask}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(undefined);
        }}
        onSave={handleSaveTask}
        defaultAssigneeEmail={currentUserEmail}
      />
      </div>
    </>
  );
}
