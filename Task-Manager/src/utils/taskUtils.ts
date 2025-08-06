import { Task, TaskWithDerivedStatus, DerivedTaskStatus } from '../types/task';

/**
 * Calculate derived status based on due date and completion status
 */
export const calculateDerivedStatus = (task: Task): DerivedTaskStatus => {
  if (task.is_completed) {
    return 'completed';
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const dueDate = new Date(task.due_date);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate < today) {
    return 'overdue';
  } else if (dueDate.getTime() === today.getTime()) {
    return 'due-today';
  } else {
    return 'upcoming';
  }
};

/**
 * Calculate days until due date (negative if overdue)
 */
export const calculateDaysUntilDue = (dueDate: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  const diffTime = due.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

/**
 * Enhance task with derived status and days calculation
 */
export const enhanceTaskWithDerivedData = (task: Task): TaskWithDerivedStatus => {
  return {
    ...task,
    derivedStatus: calculateDerivedStatus(task),
    daysUntilDue: calculateDaysUntilDue(task.due_date),
  };
};

/**
 * Format date for display
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Format date relative to today
 */
export const formatRelativeDate = (dateString: string): string => {
  const daysUntilDue = calculateDaysUntilDue(dateString);
  
  if (daysUntilDue === 0) {
    return 'Today';
  } else if (daysUntilDue === 1) {
    return 'Tomorrow';
  } else if (daysUntilDue === -1) {
    return 'Yesterday';
  } else if (daysUntilDue > 1) {
    return `In ${daysUntilDue} days`;
  } else {
    return `${Math.abs(daysUntilDue)} days ago`;
  }
};

/**
 * Get priority color classes
 */
export const getPriorityColor = (priority: Task['priority']): string => {
  switch (priority) {
    case 'high':
      return 'text-red-600 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-900/20 dark:border-red-800';
    case 'medium':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:text-yellow-400 dark:bg-yellow-900/20 dark:border-yellow-800';
    case 'low':
      return 'text-green-600 bg-green-50 border-green-200 dark:text-green-400 dark:bg-green-900/20 dark:border-green-800';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200 dark:text-gray-400 dark:bg-gray-900/20 dark:border-gray-800';
  }
};

/**
 * Get status color classes
 */
export const getStatusColor = (derivedStatus: DerivedTaskStatus): string => {
  switch (derivedStatus) {
    case 'completed':
      return 'text-green-600 bg-green-50 border-green-200 dark:text-green-400 dark:bg-green-900/20 dark:border-green-800';
    case 'due-today':
      return 'text-blue-600 bg-blue-50 border-blue-200 dark:text-blue-400 dark:bg-blue-900/20 dark:border-blue-800';
    case 'overdue':
      return 'text-red-600 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-900/20 dark:border-red-800';
    case 'upcoming':
      return 'text-gray-600 bg-gray-50 border-gray-200 dark:text-gray-400 dark:bg-gray-900/20 dark:border-gray-800';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200 dark:text-gray-400 dark:bg-gray-900/20 dark:border-gray-800';
  }
};
