package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import mth.models.Users;
import jakarta.transaction.Transactional;

@Repository
public interface UsersRepository extends JpaRepository<Users, Long> {
	
	@Query("select U.role from Users U where U.email=:username and U.password=:password")
	public Object validateCredentials(@Param("username") String username, @Param("password") String password);
	
	@Query("select U.id from Users U where U.email=:email")
	public Object checkByEmail(@Param("email") String email);
	
	@Query("select U from Users U where U.email=:email")
	public Object findByEmail(@Param("email") String email);
	
	@Query("select M from Menus M join Rolesmapping R on M.mid=R.mid where R.role=:role")
	public List<Object> getMenus(@Param("role") Long role);

	@Query("select R from Roles R order by R.role")
	public List<Object> getRoles();

	@Query(value = "select count(*) from roles where lower(rolename)=lower(:rolename)", nativeQuery = true)
	public Long countRoleByName(@Param("rolename") String rolename);

	@Query("select M from Menus M order by M.mid")
	public List<Object> getAllMenus();

	@Query(value = "select coalesce(max(role), 0) + 1 from roles", nativeQuery = true)
	public Long getNextRoleId();

	@Modifying
	@Transactional
	@Query(value = "insert into roles(role, rolename) values(:role, :rolename)", nativeQuery = true)
	public void addRole(@Param("role") Long role, @Param("rolename") String rolename);

	@Query(value = "select coalesce(max(mid), 0) + 1 from menus", nativeQuery = true)
	public Long getNextMenuId();

	@Modifying
	@Transactional
	@Query(value = "insert into menus(mid, menu, icon) values(:mid, :menu, :icon)", nativeQuery = true)
	public void addMenu(@Param("mid") Long mid, @Param("menu") String menu, @Param("icon") String icon);

	@Query(value = "select mid from rolesmapping where role=:role", nativeQuery = true)
	public List<Long> getMappedMenuIds(@Param("role") Long role);

	@Modifying
	@Transactional
	@Query(value = "delete from rolesmapping where role=:role", nativeQuery = true)
	public void deleteRoleMappings(@Param("role") Long role);

	@Modifying
	@Transactional
	@Query(value = "insert into rolesmapping(role, mid) values(:role, :mid)", nativeQuery = true)
	public void addRoleMapping(@Param("role") Long role, @Param("mid") Long mid);
}
