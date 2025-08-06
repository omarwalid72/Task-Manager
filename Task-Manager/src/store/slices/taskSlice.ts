import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Task, TaskFilter, TaskSort, TaskStats } from "../../types/task";
import { enhanceTaskWithDerivedData } from "../../utils/taskUtils";
import apiClient from "../../services/apiClient";
import { AxiosError } from "axios";

// Helper function to extract error message from axios error
const getErrorMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    return (
      error.response?.data?.message || error.message || "An error occurred"
    );
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An unknown error occurred";
};

interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  filter: TaskFilter;
  sortBy: TaskSort;
  searchQuery: string;
  selectedPriority: Task["priority"] | "all";
}

const initialState: TaskState = {
  tasks: [],
  loading: false,
  error: null,
  filter: "all",
  sortBy: "due-date-asc",
  searchQuery: "",
  selectedPriority: "all",
};

// Helper function to convert task data for Laravel API
const convertTaskForApi = (task: Partial<Task>): Record<string, unknown> => {
  const apiTask: Record<string, unknown> = { ...task };

  // Convert boolean is_completed to integer for Laravel
  if ("is_completed" in task && typeof task.is_completed === "boolean") {
    apiTask.is_completed = task.is_completed ? 1 : 0;
  }

  return apiTask;
};

// API calls
export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async (userEmail: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get<Task[] | { data: Task[] }>("/tasks");
      const allTasks: Task[] = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      // Filter tasks to show only relevant ones for the current user
      const userTasks = allTasks.filter((task) => {
        // Show tasks where user is assignee
        if (task.assignee_email === userEmail) return true;

        // Show tasks where user is creator (creator_id could be email or numeric ID)
        if (task.creator_id === userEmail) return true;

        // Check if there's a creator_email field (in case the API returns it)
        if (
          "creator_email" in task &&
          (task as Task & { creator_email?: string }).creator_email ===
            userEmail
        )
          return true;

        return false;
      });
      return userTasks;
    } catch (error: unknown) {
      console.error("API Error Details:", error);
      if (error instanceof AxiosError) {
        console.error("Axios Error Response:", error.response);
        console.error("Axios Error Request:", error.request);
        console.error("Axios Error Config:", error.config);
      }
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateTask = createAsyncThunk(
  "tasks/updateTask",
  async (
    { taskId, updates }: { taskId: string; updates: Partial<Task> },
    { rejectWithValue }
  ) => {
    try {
      // Convert boolean to integer for Laravel backend
      const apiUpdates = convertTaskForApi(updates);

      const response = await apiClient.put<Task>(
        `/tasks/${taskId}`,
        apiUpdates
      );
      return { taskId, updates: response.data };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteTask = createAsyncThunk(
  "tasks/deleteTask",
  async (taskId: string, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/tasks/${taskId}`);
      return taskId;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const toggleTaskCompletion = createAsyncThunk(
  "tasks/toggleTaskCompletion",
  async (
    { taskId, currentCompleted }: { taskId: string; currentCompleted: boolean },
    { rejectWithValue }
  ) => {
    try {
      const updates = {
        is_completed: !currentCompleted ? 1 : 0, // Convert boolean to integer for Laravel
      };

      const response = await apiClient.put<Task>(`/tasks/${taskId}`, updates);
      return { taskId, updates: response.data };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const createTask = createAsyncThunk(
  "tasks/createTask",
  async (
    taskData: Omit<Task, "id" | "created_at" | "updated_at">,
    { rejectWithValue }
  ) => {
    try {
      // Convert boolean to integer for Laravel backend
      const apiTaskData = convertTaskForApi(taskData);

      const response = await apiClient.post<Task>("/tasks", apiTaskData);
      return response.data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setFilter: (state, action: PayloadAction<TaskFilter>) => {
      state.filter = action.payload;
    },
    setSortBy: (state, action: PayloadAction<TaskSort>) => {
      state.sortBy = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedPriority: (
      state,
      action: PayloadAction<Task["priority"] | "all">
    ) => {
      state.selectedPriority = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch tasks
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) ||
          action.error.message ||
          "Failed to fetch tasks";
      })
      // Update task
      .addCase(updateTask.fulfilled, (state, action) => {
        const { taskId, updates } = action.payload;
        const taskIndex = state.tasks.findIndex((task) => task.id === taskId);
        if (taskIndex !== -1) {
          state.tasks[taskIndex] = { ...state.tasks[taskIndex], ...updates };
        }
      })
      // Delete task
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((task) => task.id !== action.payload);
      })
      // Toggle task completion
      .addCase(toggleTaskCompletion.fulfilled, (state, action) => {
        const { taskId, updates } = action.payload;
        const taskIndex = state.tasks.findIndex((task) => task.id === taskId);
        if (taskIndex !== -1) {
          state.tasks[taskIndex] = { ...state.tasks[taskIndex], ...updates };
        }
      })
      // Create task
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
      })
      // Handle errors for all async operations
      .addCase(updateTask.rejected, (state, action) => {
        state.error = (action.payload as string) || "Failed to update task";
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.error = (action.payload as string) || "Failed to delete task";
      })
      .addCase(toggleTaskCompletion.rejected, (state, action) => {
        state.error =
          (action.payload as string) || "Failed to toggle task completion";
      })
      .addCase(createTask.rejected, (state, action) => {
        state.error = (action.payload as string) || "Failed to create task";
      });
  },
});

export const {
  setFilter,
  setSortBy,
  setSearchQuery,
  setSelectedPriority,
  clearError,
} = taskSlice.actions;

// Selectors
export const selectAllTasks = (state: { tasks: TaskState }) =>
  state.tasks.tasks;
export const selectTasksLoading = (state: { tasks: TaskState }) =>
  state.tasks.loading;
export const selectTasksError = (state: { tasks: TaskState }) =>
  state.tasks.error;
export const selectTaskFilter = (state: { tasks: TaskState }) =>
  state.tasks.filter;
export const selectTaskSort = (state: { tasks: TaskState }) =>
  state.tasks.sortBy;
export const selectSearchQuery = (state: { tasks: TaskState }) =>
  state.tasks.searchQuery;
export const selectSelectedPriority = (state: { tasks: TaskState }) =>
  state.tasks.selectedPriority;

// Enhanced selectors with filtering and sorting
export const selectFilteredAndSortedTasks = (state: { tasks: TaskState }) => {
  const { tasks, filter, sortBy, searchQuery, selectedPriority } = state.tasks;

  // Enhance tasks with derived data
  let enhancedTasks = tasks.map(enhanceTaskWithDerivedData);

  // Apply filters
  enhancedTasks = enhancedTasks.filter((task) => {
    // Filter by derived status
    if (filter !== "all") {
      switch (filter) {
        case "due-today":
          if (task.derivedStatus !== "due-today") return false;
          break;
        case "overdue":
          if (task.derivedStatus !== "overdue") return false;
          break;
        case "completed":
          if (task.derivedStatus !== "completed") return false;
          break;
        case "pending":
          if (task.derivedStatus === "completed") return false;
          break;
      }
    }

    // Filter by priority
    if (selectedPriority !== "all" && task.priority !== selectedPriority) {
      return false;
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchesTitle = task.title.toLowerCase().includes(query);
      const matchesDescription =
        task.description?.toLowerCase().includes(query) || false;
      if (!matchesTitle && !matchesDescription) return false;
    }

    return true;
  });

  // Apply sorting
  enhancedTasks.sort((a, b) => {
    switch (sortBy) {
      case "due-date-asc":
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      case "due-date-desc":
        return new Date(b.due_date).getTime() - new Date(a.due_date).getTime();
      case "priority": {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      case "created-date":
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      default:
        return 0;
    }
  });

  return enhancedTasks;
};

// Task statistics selector
export const selectTaskStats = (state: { tasks: TaskState }): TaskStats => {
  const tasks = state.tasks.tasks.map(enhanceTaskWithDerivedData);

  return {
    total: tasks.length,
    completed: tasks.filter((task) => task.derivedStatus === "completed")
      .length,
    overdue: tasks.filter((task) => task.derivedStatus === "overdue").length,
    dueToday: tasks.filter((task) => task.derivedStatus === "due-today").length,
    pending: tasks.filter((task) => task.derivedStatus !== "completed").length,
  };
};

export default taskSlice.reducer;
