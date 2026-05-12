import { useCallback, useEffect, useState } from 'react';
import { imgurl, callApi, apibaseurl } from '../lib';
import './Home.css';

const sidebarItems = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard.png' },
  { key: 'mytask', label: 'My Task', icon: 'mytask.png' },
  { key: 'taskmanager', label: 'Task Manager', icon: 'taskmanager.png' },
  { key: 'usermanager', label: 'User Manager', icon: 'usermanager.png' },
  { key: 'myprofile', label: 'My Profile', icon: 'myprofile.png' }
];

const menuIconMap = {
  'Dashboard': 'dashboard.png',
  'My Task': 'mytask.png',
  'Task Manager': 'taskmanager.png',
  'User Manager': 'usermanager.png',
  'My Profile': 'myprofile.png'
};

const Home = () => {
  const [activeItem, setActiveItem] = useState('dashboard');
  const [roleName, setRoleName] = useState('');
  const [menuName, setMenuName] = useState('');
  const [roles, setRoles] = useState([]);
  const [menus, setMenus] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [menuMap, setMenuMap] = useState({});
  const [userMenus, setUserMenus] = useState([]);

  const jwtToken = localStorage.getItem('token') || '';

  const loadRoleMenus = useCallback((role) => {
    callApi('GET', apibaseurl + `/authservice/role/menus?role=${role}`, null, null, (res) => {
      if (!res || res.code !== 200) {
        alert(res?.message || 'Failed to load menu mappings for role');
        return;
      }
      let mappings = res.mappings || res.menuMappings || {};
      if (Array.isArray(mappings)) {
        mappings = mappings.reduce((acc, menu) => ({ ...acc, [menu]: true }), {});
      }
      setMenuMap(mappings);
    }, jwtToken);
  }, [jwtToken]);

  const rolesResponse = useCallback((res) => {
    if (!res || res.code !== 200) {
      alert(res?.message || 'Failed to load roles');
      return;
    }
    const fetchedRoles = Array.isArray(res.roles) ? res.roles : [];
    setRoles(fetchedRoles);
    const firstRole = String(fetchedRoles[0]?.role || '');
    setSelectedRole(firstRole);
    if (firstRole) {
      loadRoleMenus(firstRole);
    }
  }, [loadRoleMenus]);

  const menusResponse = useCallback((res) => {
    if (!res || res.code !== 200) {
      alert(res?.message || 'Failed to load menus');
      return;
    }
    const fetchedMenus = Array.isArray(res.menus) ? res.menus : [];
    setMenus(fetchedMenus);
  }, []);

  const userMenusResponse = useCallback((res) => {
    if (!res || res.code !== 200) {
      alert(res?.message || 'Failed to load user menus');
      return;
    }
    const fetchedMenus = Array.isArray(res.menus) ? res.menus : [];
    setUserMenus(fetchedMenus);
    // Set active item to the first available menu if current is not available
    if (fetchedMenus.length > 0 && !fetchedMenus.some(menu => menu.menu.toLowerCase().replace(' ', '') === activeItem)) {
      const firstMenu = fetchedMenus[0].menu.toLowerCase().replace(' ', '');
      setActiveItem(firstMenu);
    }
  }, [activeItem]);

  const loadRoles = useCallback(() => {
    callApi('GET', apibaseurl + '/authservice/roles', null, null, rolesResponse, jwtToken);
  }, [rolesResponse, jwtToken]);

  const loadMenus = useCallback(() => {
    callApi('GET', apibaseurl + '/authservice/menus', null, null, menusResponse, jwtToken);
  }, [menusResponse, jwtToken]);

  const loadUserMenus = useCallback(() => {
    callApi('GET', apibaseurl + '/authservice/user/menus', null, null, userMenusResponse, jwtToken);
  }, [userMenusResponse, jwtToken]);

  useEffect(() => {
    loadRoles();
    loadMenus();
    loadUserMenus();
  }, [loadRoles, loadMenus, loadUserMenus]);

  const addRoleResponse = useCallback((res) => {
    if (!res) {
      alert('No response from server while adding role');
      return;
    }
    alert(res.message || 'Role add response received');
    if (res.code === 200) {
      setRoleName('');
      if (res.role) {
        setSelectedRole(String(res.role));
      }
      loadRoles();
    }
  }, [loadRoles]);

  const addRole = () => {
    const trimmed = roleName.trim();
    if (!trimmed) {
      alert('Please enter a role name first.');
      return;
    }
    const duplicate = roles.some((role) => role.rolename === trimmed);
    if (duplicate) {
      alert(`Role '${trimmed}' already exists.`);
      setRoleName('');
      return;
    }
    callApi(
      'POST',
      apibaseurl + '/authservice/roles',
      { rolename: trimmed },
      null,
      addRoleResponse,
      jwtToken
    );
  };

  const addMenu = () => {
    const trimmed = menuName.trim();
    if (!trimmed) {
      alert('Please enter a menu name first.');
      return;
    }
    const duplicate = menus.some((menu) => menu.menu === trimmed);
    if (duplicate) {
      alert(`Menu '${trimmed}' already exists.`);
      setMenuName('');
      return;
    }

    callApi(
      'POST',
      apibaseurl + '/authservice/menus',
      { menu: trimmed },
      null,
      (res) => {
        if (!res || res.code !== 200) {
          alert(res?.message || 'Failed to save menu to backend');
          return;
        }
        setMenuName('');
        loadMenus();
        alert(`Menu '${trimmed}' has been added to the database.`);
      },
      jwtToken
    );
  };

  const toggleMenu = (name) => {
    const nextValue = !menuMap[name];
    setMenuMap((prev) => ({ ...prev, [name]: nextValue }));
    alert(`Menu '${name}' has been ${nextValue ? 'enabled' : 'disabled'} for role '${selectedRole}'.`);
  };

  const updateSelectedRole = (role) => {
    const requestData = {
      role
    };
    callApi(
      'POST',
      apibaseurl + '/authservice/role/update',
      requestData,
      null,
      (res) => {
        if (!res || res.code !== 200) {
          alert(res?.message || 'Failed to update role in backend');
        } else {
          alert('Role updated successfully');
        }
      },
      jwtToken
    );
  };

  const saveRoleMappingsResponse = useCallback((res) => {
    if (!res || res.code !== 200) {
      alert(res?.message || 'Failed to save menu mappings');
      return;
    }
    loadRoleMenus(selectedRole);
    loadMenus();
    alert('Menu mappings saved successfully');
  }, [loadRoleMenus, loadMenus, selectedRole]);

  const saveRoleMappings = () => {
    const enabledMenus = Object.keys(menuMap).filter(menu => menuMap[menu]);
    const requestData = {
      role: selectedRole,
      menus: enabledMenus
    };
    callApi(
      'POST',
      apibaseurl + '/authservice/role/menus',
      requestData,
      null,
      saveRoleMappingsResponse,
      jwtToken
    );
  };

  const handleRoleChange = (e) => {
    const role = e.target.value;
    setSelectedRole(role);
    updateSelectedRole(role);
    loadRoleMenus(role);
  };

  const displayMenuItems = userMenus.length > 0 
    ? userMenus.map(menu => {
        const label = menu.menu;
        const icon = menuIconMap[label] || 'dashboard.png'; // fallback to dashboard icon
        const key = label.toLowerCase().replace(/\s+/g, '');
        return { key, label, icon };
      })
    : sidebarItems;

  return (
    <div className='home'>
      <header className='home-header'>
        <div className='home-brand'>
          <img src={imgurl + 'logoico.png'} alt='Logo' />
          <div className='home-title'>Micro-Task Hub</div>
        </div>
        <div className='home-actions'>
          <span className='home-user'>elango</span>
          <img src={imgurl + 'shutdown.png'} alt='Logout' title='Logout' />
        </div>
      </header>

      <div className='home-workspace'>
        <aside className='home-menus'>
          <div className='sidebar-top'>
            <span className='sidebar-section'>Menu</span>
          </div>
          <ul>
            {displayMenuItems.map((item) => (
              <li
                key={item.key}
                className={activeItem === item.key ? 'active' : ''}
                onClick={() => setActiveItem(item.key)}
              >
                <img src={imgurl + item.icon} alt={item.label} />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
          <div className='sidebar-footer'>
            <span>Roles</span>
          </div>
        </aside>

        <main className='home-content'>
          <section className='content-box'>
            <div className='box-header'>Roles</div>
            <div className='box-row'>
              <input
                className='custom-input'
                type='text'
                placeholder='Enter role name'
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
              />
              <button className='custom-btn' type='button' onClick={addRole}>
                Add Role
              </button>
            </div>
          </section>

          <section className='content-box'>
            <div className='box-header'>Menu</div>
            <div className='box-row'>
              <input
                className='custom-input'
                type='text'
                placeholder='Enter menu name'
                value={menuName}
                onChange={(e) => setMenuName(e.target.value)}
              />
              <button className='custom-btn' type='button' onClick={addMenu}>
                Add
              </button>
            </div>
          </section>

          <section className='content-box'>
            <div className='box-header'>Map Menu with Roles</div>
            <div className='box-row map-row'>
              <select
                className='role-dropdown'
                value={selectedRole}
                onChange={handleRoleChange}
              >
                {roles.map((role) => (
                  <option key={role.role} value={role.role}>
                    {role.rolename}
                  </option>
                ))}
              </select>
            </div>
            <div className='checkbox-grid'>
              {menus.map((menu) => (
                <label className='checkbox-item' key={menu.mid}>
                  <input
                    type='checkbox'
                    checked={!!menuMap[menu.menu]}
                    onChange={() => toggleMenu(menu.menu)}
                  />
                  {menu.menu}
                </label>
              ))}
            </div>
            <button className='custom-btn map-add-btn' type='button' onClick={saveRoleMappings}>
              Add
            </button>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Home;