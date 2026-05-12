import { useCallback, useEffect, useState } from 'react';
import { apibaseurl, callApi } from '../lib';

const RoleManager = () => {
    const [roleName, setRoleName] = useState("");
    const [menuName, setMenuName] = useState("");
    const [roles, setRoles] = useState([]);
    const [menus, setMenus] = useState([]);
    const [selectedRole, setSelectedRole] = useState("");
    const [selectedMenus, setSelectedMenus] = useState([]);
    const [saveMessage, setSaveMessage] = useState("");

    const rolesResponse = useCallback((res) => {
        if(res.code != 200){
            alert(res.message);
            return;
        }
        setRoles(res.roles);
    }, []);

    const menusResponse = useCallback((res) => {
        if(res.code != 200){
            alert(res.message);
            return;
        }
        setMenus(res.menus);
    }, []);

    const loadRoles = useCallback(() => {
        callApi("GET", apibaseurl + "/authservice/roles", null, null, rolesResponse);
    }, [rolesResponse]);

    const loadMenus = useCallback(() => {
        callApi("GET", apibaseurl + "/authservice/menus", null, null, menusResponse);
    }, [menusResponse]);

    function roleMappingResponse(res){
        if(res.code != 200){
            alert(res.message);
            return;
        }
        setSelectedMenus(Array.isArray(res.mids) ? res.mids : []);
    }

    function addRoleResponse(res){
        alert(res.message);
        if(res.code == 200){
            setRoleName("");
            setSelectedRole(String(res.role));
            setSelectedMenus([]);
            setSaveMessage("Role added in PostgreSQL.");
            loadRoles();
        }
    }

    function addMenuResponse(res){
        alert(res.message);
        if(res.code == 200){
            setMenuName("");
            loadMenus();
        }
    }

    function saveMappingResponse(res){
        if(res.code != 200){
            alert(res.message);
            return;
        }
        setSaveMessage(res.message);
        callApi("GET", apibaseurl + "/authservice/rolemapping/" + selectedRole, null, null, roleMappingResponse);
    }

    function addRole(){
        if(roleName.trim() === ""){
            alert("Enter role name.");
            return;
        }
        callApi("POST", apibaseurl + "/authservice/roles", { rolename: roleName }, null, addRoleResponse);
    }

    function addMenu(){
        if(menuName.trim() === ""){
            alert("Enter menu name.");
            return;
        }
        callApi("POST", apibaseurl + "/authservice/menus", { menu: menuName }, null, addMenuResponse);
    }

    function selectRole(role){
        setSelectedRole(role);
        setSaveMessage("");
        if(role)
            callApi("GET", apibaseurl + "/authservice/rolemapping/" + role, null, null, roleMappingResponse);
        else
            setSelectedMenus([]);
    }

    function toggleMenu(mid){
        setSelectedMenus((prev) => prev.includes(mid) ? prev.filter((id) => id !== mid) : [...prev, mid]);
    }

    function saveRoleMenus(){
        if(!selectedRole){
            alert("Select role.");
            return;
        }
        callApi("POST", apibaseurl + "/authservice/rolemapping", {
            role: selectedRole,
            mids: selectedMenus
        }, null, saveMappingResponse);
    }

    useEffect(()=>{
        loadRoles();
        loadMenus();
    }, [loadRoles, loadMenus]);

    return (
        <div className='role-manager'>
            <div className='role-panel role-input-panel'>
                <label>Roles</label>
                <input
                    type='text'
                    value={roleName}
                    onChange={(e)=>setRoleName(e.target.value)}
                    onKeyDown={(e)=>e.key === "Enter" && addRole()}
                    placeholder='Enter role name'
                />
                <button onClick={()=>addRole()}>Add Role</button>
            </div>

            <div className='role-panel roles-table-panel'>
                <label>Existing Roles</label>
                <div className='roles-table'>
                    {roles.map((role)=>(
                        <button
                            key={role.role}
                            className={selectedRole == role.role ? "selected-role" : ""}
                            onClick={()=>selectRole(String(role.role))}
                        >
                            <span>{role.role}</span>
                            <span>{role.rolename}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className='role-panel role-input-panel'>
                <label>Menu</label>
                <input
                    type='text'
                    value={menuName}
                    onChange={(e)=>setMenuName(e.target.value)}
                    onKeyDown={(e)=>e.key === "Enter" && addMenu()}
                    placeholder='Enter menu name'
                />
                <button onClick={()=>addMenu()}>Add</button>
            </div>

            <div className='role-panel role-map-panel'>
                <div className='role-selector'>
                    <label>Map Menu with Roles</label>
                    <select value={selectedRole} onChange={(e)=>selectRole(e.target.value)}>
                        <option value=''>Select Role</option>
                        {roles.map((role)=>(
                            <option key={role.role} value={role.role}>{role.rolename}</option>
                        ))}
                    </select>
                </div>

                <div className='menu-checklist'>
                    {menus.map((menu)=>(
                        <label key={menu.mid} className='menu-check'>
                            <input
                                type='checkbox'
                                checked={selectedMenus.includes(menu.mid)}
                                onChange={()=>toggleMenu(menu.mid)}
                            />
                            <span>{menu.menu}</span>
                        </label>
                    ))}
                    <button onClick={()=>saveRoleMenus()}>Save</button>
                    {saveMessage && <div className='save-message'>{saveMessage}</div>}
                </div>
            </div>
        </div>
    );
}

export default RoleManager;
