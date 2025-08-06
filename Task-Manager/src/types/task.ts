export interface Task {
  id: string;
  title: string;
  description?: string;
  assignee_email: string; // matches backend
  creator_id: string; // matches backend - will be user ID
  priority: 'low' | 'medium' | 'high'; // removed urgent to match backend
  is_completed: boolean; // matches backend
  due_date: string; // matches backend snake_case
  created_at: string; // matches backend
  updated_at: string; // matches backend
}

export interface User {
  id: string;
  email: string;
  name?: string;
}

export type TaskFilter = 'all' | 'due-today' | 'overdue' | 'completed' | 'pending';

export type TaskSort = 'due-date-asc' | 'due-date-desc' | 'priority' | 'created-date';

export interface TaskStats {
  total: number;
  completed: number;
  overdue: number;
  dueToday: number;
  pending: number;
}

// Derived status based on current date and task state
export type DerivedTaskStatus = 'completed' | 'due-today' | 'overdue' | 'upcoming';

export interface TaskWithDerivedStatus extends Task {
  derivedStatus: DerivedTaskStatus;
  daysUntilDue: number; // negative if overdue
}
