package mth.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mth.models.Users;
import mth.services.UsersService;
@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/authservice")
public class UsersController {

	@Autowired
	UsersService US;
	
	@CrossOrigin(origins = "*")
	
	@PostMapping("/signup")
	public Object signup(@RequestBody Users U)
	{
		return US.signup(U);
	}
	
	@PostMapping("/signin")
	public Object signin(@RequestBody Map<String, Object> data)
	{
		return US.signin(data);
	}
	
	@GetMapping("/uinfo")
	public Object uinfo(@RequestHeader("Token") String token)
	{
		return US.uinfo(token);
	}

	@GetMapping("/roles")
	public Object roles()
	{
		return US.roles();
	}

	@PostMapping("/roles")
	public Object addRole(@RequestBody Map<String, Object> data)
	{
		return US.addRole(data);
	}

	@GetMapping("/menus")
	public Object menus()
	{
		return US.menus();
	}

	@PostMapping("/menus")
	public Object addMenu(@RequestBody Map<String, Object> data)
	{
		return US.addMenu(data);
	}

	@GetMapping("/rolemapping/{role}")
	public Object roleMappings(@PathVariable Long role)
	{
		return US.roleMappings(role);
	}

	@PostMapping("/rolemapping")
	public Object saveRoleMappings(@RequestBody Map<String, Object> data)
	{
		return US.saveRoleMappings(data);
	}
	
	
	@GetMapping("/test")
	public String testMethod()
	{
		return "Welcome I'm fine";
	}
}
