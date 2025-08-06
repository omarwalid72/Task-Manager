<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use App\Models\Task;
use App\Models\User;
use PDO;

class TaskController extends Controller
{
    public function __construct()
    {
        // Handle CORS for all methods
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
    }

    // GET /api/tasks
    public function index(Request $request)
    {
        $userEmail = Auth::user()->email;
        $pdo = DB::connection()->getPdo();
        $stmt = $pdo->prepare('SELECT * FROM tasks WHERE assignee_email = :assignee_email');
        $stmt->execute(['assignee_email' => $userEmail]);
        $tasks = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return response()->json($tasks);
    }

    // POST /api/tasks
public function store(Request $request)
{
    $userId = Auth::id();

    // Validate request
    $validator = Validator::make($request->all(), [
        'title' => 'required|string',
        'assignee_email' => 'required|email',
        'description' => 'nullable|string',
        'due_date' => 'required|date',
        'priority' => 'nullable|in:low,medium,high',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    try {
        // Get PDO instance from Laravel
        $pdo = DB::connection()->getPdo();

        // Check if user with the given email exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$request->assignee_email]);
        $assignee = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$assignee) {
            return response()->json(['error' => 'No user found with that email address'], 422);
        }

        // Insert the task
        $stmt = $pdo->prepare("
            INSERT INTO tasks (creator_id, assignee_email, title, description, due_date, priority, is_completed, created_at, updated_at)
            VALUES (:creator_id, :assignee_email, :title, :description, :due_date, :priority, :is_completed, :created_at, :updated_at)
        ");

        $now = now(); 

        $stmt->execute([
            ':creator_id'     => $userId,
            ':assignee_email' => $request->assignee_email,
            ':title'          => $request->title,
            ':description'    => $request->description ?? null,
            ':due_date'       => $request->due_date,
            ':priority'       => $request->priority ?? null,
            ':is_completed'   => 0,
            ':created_at'     => $now,
            ':updated_at'     => $now,
        ]);

        // Get the last inserted task ID
        $taskId = $pdo->lastInsertId();

        // Optional: fetch the inserted task
        $stmt = $pdo->prepare("SELECT * FROM tasks WHERE id = ?");
        $stmt->execute([$taskId]);
        $task = $stmt->fetch(PDO::FETCH_ASSOC);

        return response()->json([
            'message' => 'Task created',
            'task' => $task
        ], 201);

    } catch (\Exception $e) {
        return response()->json([
            'error' => 'Task creation failed',
            'details' => $e->getMessage()
        ], 500);
    }
}


    // GET /api/dashboard
    public function dashboard(Request $request)
    {
        $userEmail = Auth::user()->email;
        $filter = $request->query('filter');
        $priority = $request->query('priority');
        $pdo = DB::connection()->getPdo();
        $sql = 'SELECT * FROM tasks WHERE assignee_email = ?';
        $params = [$userEmail];
        if ($priority) {
            $sql .= ' AND priority = ?';
            $params[] = $priority;
        }
        $sql .= ' ORDER BY due_date ASC';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $tasks = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $today = date('Y-m-d');
        foreach ($tasks as &$task) {
            if ($task['is_completed']) {
                $task['status'] = 'Done';
            } elseif ($task['due_date'] < $today) {
                $task['status'] = 'Missed/Late';
            } elseif ($task['due_date'] == $today) {
                $task['status'] = 'Due Today';
            } else {
                $task['status'] = 'Upcoming';
            }
        }
        if ($filter) {
            $tasks = array_filter($tasks, function($task) use ($filter) {
                return $task['status'] === $filter;
            });
        }
        return response()->json(array_values($tasks));
    }

    // PUT /api/tasks/{id}
    public function update(Request $request, $id)
    {
        $userEmail = Auth::user()->email;
        $data = $request->validate([
            'title' => 'sometimes|string',
            'description' => 'sometimes|string',
            'due_date' => 'sometimes|date',
            'priority' => 'sometimes|in:low,medium,high',
            'is_completed' => 'sometimes|boolean',
        ]);
        $pdo = DB::connection()->getPdo();
        $fields = [];
        $values = [];
        foreach ($data as $key => $value) {
            $fields[] = "$key = ?";
            $values[] = $value;
        }
        $values[] = $id;
        $values[] = $userEmail;
        $sql = 'UPDATE tasks SET ' . implode(', ', $fields) . ', updated_at = NOW() WHERE id = ? AND assignee_email = ?';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($values);
        return response()->json(['message' => 'Task updated']);
    }

    // DELETE /api/tasks/{id}
    public function destroy($id)
    {
        $userEmail = Auth::user()->email;
        $userId = Auth::id();
        $pdo = DB::connection()->getPdo();
        // Allow delete if user is assignee (by email) or creator
        $stmt = $pdo->prepare('DELETE FROM tasks WHERE id = ? AND (assignee_email = ? OR creator_id = ?)');
        $stmt->execute([$id, $userEmail, $userId]);
        return response()->json(['message' => 'Task deleted']);
    }

    // POST /api/tasks/assign
    public function assign(Request $request)
    {
        $request->validate([
            'task_id' => 'required|integer',
            'assignee_email' => 'required|email|exists:users,email',
        ]);
        $taskId = $request->task_id;
        $assigneeEmail = $request->assignee_email;
        $userId = Auth::id();
        $assignee = User::where('email', $assigneeEmail)->first();
        if (!$assignee) {
            return response()->json(['error' => 'Assignee email not found'], 422);
        }
        $pdo = DB::connection()->getPdo();
        // Only creator can reassign
        $stmt = $pdo->prepare('UPDATE tasks SET assignee_email = ? WHERE id = ? AND creator_id = ?');
        $stmt->execute([$assigneeEmail, $taskId, $userId]);
        return response()->json(['message' => 'Task assigned']);
    }
}
