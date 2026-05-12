package mth.services;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Task;
import mth.repository.TaskRepository;

@Service
public class TaskService {
	@Autowired
	TaskRepository TR;

	public Object addTask(Task task) {
		Map<String, Object> response = new HashMap<>();
		try {
			if(task.getTitle() == null || task.getTitle().trim().isEmpty()) {
				response.put("code", 400);
				response.put("message", "Task title is required.");
				return response;
			}

			Task savedTask = TR.save(task);
			response.put("code", 200);
			response.put("message", "Task added successfully.");
			response.put("task", savedTask);
		}catch(Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object listTasks() {
		Map<String, Object> response = new HashMap<>();
		try {
			response.put("code", 200);
			response.put("tasks", TR.findAll());
		}catch(Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object listTasksByAssignee(Long assignedTo) {
		Map<String, Object> response = new HashMap<>();
		try {
			response.put("code", 200);
			response.put("tasks", TR.findByAssignedTo(assignedTo));
		}catch(Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object deleteTask(Long id) {
		Map<String, Object> response = new HashMap<>();
		try {
			if(!TR.existsById(id)) {
				response.put("code", 404);
				response.put("message", "Task not found.");
				return response;
			}

			TR.deleteById(id);
			response.put("code", 200);
			response.put("message", "Task deleted successfully.");
		}catch(Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object assignTask(Long id, Long assignedTo) {
		Map<String, Object> response = new HashMap<>();
		try {
			Optional<Task> taskData = TR.findById(id);
			if(taskData.isEmpty()) {
				response.put("code", 404);
				response.put("message", "Task not found.");
				return response;
			}

			Task task = taskData.get();
			task.setAssignedTo(assignedTo);
			Task savedTask = TR.save(task);
			response.put("code", 200);
			response.put("message", "Task assigned successfully.");
			response.put("task", savedTask);
		}catch(Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
}
