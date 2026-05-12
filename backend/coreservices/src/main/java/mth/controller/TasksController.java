package mth.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mth.models.Task;
import mth.services.TaskService;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/taskservice")
public class TasksController {
	@Autowired
	TaskService TS;

	@PostMapping("/tasks")
	public Object addTask(@RequestBody Task task) {
		return TS.addTask(task);
	}

	@GetMapping("/tasks")
	public Object listTasks() {
		return TS.listTasks();
	}

	@GetMapping("/tasks/assigned/{assignedTo}")
	public Object listTasksByAssignee(@PathVariable Long assignedTo) {
		return TS.listTasksByAssignee(assignedTo);
	}

	@DeleteMapping("/tasks/{id}")
	public Object deleteTask(@PathVariable Long id) {
		return TS.deleteTask(id);
	}

	@PutMapping("/tasks/{id}/assign")
	public Object assignTask(@PathVariable Long id, @RequestBody Map<String, Object> data) {
		Long assignedTo = Long.valueOf(data.get("assignedTo").toString());
		return TS.assignTask(id, assignedTo);
	}
}
