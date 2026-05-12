package mth.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Users;
import mth.repository.UsersRepository;

@Service
public class UsersService {
	
	@Autowired
	UsersRepository UR;
	
	@Autowired
	JwtService JWT;
		
	public Object signup(Users U)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			Object id = UR.checkByEmail(U.getEmail());
			if(id != null)
			{				
				response.put("code", 501);
				response.put("message", "Email ID already registered");
			}
			else
			{
				U.setRole(1);		//Setting default role to the new user
				U.setStatus(1);		//Make the status of the user as active
				
				UR.save(U);			//Insert into the database table (users)
				
				response.put("code", 200);
				response.put("message", "User account has been created.");
			}
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	public Object signin(Map<String, Object> data)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			Object role = UR.validateCredentials(data.get("username").toString(), data.get("password").toString()); 	//Validate user name and password
			if(role != null)
			{
				response.put("code", 200);
				response.put("jwt", JWT.generateJWT(data.get("username"), role)); //Generate JWT token and return as response
			}
			else
			{
				response.put("code", 404);
				response.put("message", "Invalid Credentials!");
			}
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	public Object uinfo(String token)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			Map<String, Object> payload = JWT.validateJWT(token);
	        String email = (String) payload.get("username");
	        Users U = (Users) UR.findByEmail(email);
	        
	        List<Object> menuList = UR.getMenus(Long.valueOf(U.getRole()));
			
	        response.put("code", 200);
	        response.put("fullname", U.getFullname());
	        response.put("role", U.getRole());
	        response.put("menulist", menuList);
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object roles()
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			response.put("code", 200);
			response.put("roles", UR.getRoles());
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object addRole(Map<String, Object> data)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			String rolename = data.get("rolename").toString().trim();
			if(rolename.isEmpty())
			{
				response.put("code", 400);
				response.put("message", "Role name is required.");
				return response;
			}
			if(UR.countRoleByName(rolename) > 0)
			{
				response.put("code", 409);
				response.put("message", "Role already exists.");
				return response;
			}
			Long role = UR.getNextRoleId();
			UR.addRole(role, rolename);
			response.put("code", 200);
			response.put("role", role);
			response.put("rolename", rolename);
			response.put("message", "Role added successfully.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object menus()
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			response.put("code", 200);
			response.put("menus", UR.getAllMenus());
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object addMenu(Map<String, Object> data)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			String menu = data.get("menu").toString().trim();
			if(menu.isEmpty())
			{
				response.put("code", 400);
				response.put("message", "Menu name is required.");
				return response;
			}
			UR.addMenu(UR.getNextMenuId(), menu, "dashboard.png");
			response.put("code", 200);
			response.put("message", "Menu added successfully.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object roleMappings(Long role)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			response.put("code", 200);
			response.put("mids", UR.getMappedMenuIds(role));
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object saveRoleMappings(Map<String, Object> data)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			Long role = Long.valueOf(data.get("role").toString());
			List<?> mids = (List<?>) data.get("mids");
			UR.deleteRoleMappings(role);
			for(Object mid : mids)
				UR.addRoleMapping(role, Long.valueOf(mid.toString()));
			response.put("code", 200);
			response.put("message", "Role menu mapping updated successfully.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
}
