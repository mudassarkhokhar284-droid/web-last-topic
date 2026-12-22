import { useState, useEffect } from "react";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [users, setUsers] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // --- NEW STATES FOR KEYBOARD EDITING ---
  const [editingId, setEditingId] = useState(null); // Tracks which user is being edited
  const [editName, setEditName] = useState("");     // Tracks what you are typing

  // 1. LOGIN (Topic 21)
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setToken(data.token);
        localStorage.setItem("token", data.token); // Save token in browser
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Server error");
    }
  };

  // 2. FETCH DATA (Topic 22)
  const fetchUsers = async () => {
    const res = await fetch("http://localhost:5000/users", {
      headers: { Authorization: `Bearer ${token}` }, // <--- Sending the Token!
    });
    
    if (res.status === 403 || res.status === 401) {
      handleLogout(); // If token expired, log out
      return;
    }
    const data = await res.json();
    setUsers(data);
  };

  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  // 3. CREATE USER (Helper)
  const addUser = async () => {
    await fetch("http://localhost:5000/users", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: "New User", role: "student" }),
    });
    fetchUsers();
  };

  // 4. UPDATE USER (Topic 23 - Now takes the newName)
  const updateUser = async (id, newName) => {
    await fetch(`http://localhost:5000/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: newName }),
    });
    
    setEditingId(null); // Stop editing mode after saving
    fetchUsers();       // Refresh the list
  };

  // 5. DELETE USER (Topic 23)
  const deleteUser = async (id) => {
    await fetch(`http://localhost:5000/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchUsers();
  };

  const handleLogout = () => {
    setToken("");
    localStorage.removeItem("token");
  };

  // --- UI RENDERING ---
  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      
      {/* If no token, show Login screen */}
      {!token ? (
        <div>
          <h2>Admin Login</h2>
          {error && <p style={{ color: "red" }}>{error}</p>}
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", width: "250px" }}>
            <input placeholder="admin@test.com" onChange={(e) => setEmail(e.target.value)} style={{ margin: "5px 0", padding: "8px" }} />
            <input type="password" placeholder="123456" onChange={(e) => setPassword(e.target.value)} style={{ margin: "5px 0", padding: "8px" }} />
            <button type="submit" style={{ padding: "10px", marginTop: "10px" }}>Login</button>
          </form>
        </div>
      ) : (
        /* If token exists, show Dashboard */
        <div>
          <h2>Secret Admin Dashboard</h2>
          <button onClick={handleLogout} style={{ marginBottom: "20px", padding: "5px 10px" }}>Logout</button>
          
          <div style={{ marginBottom: "20px" }}>
            <button onClick={addUser} style={{ padding: "10px", backgroundColor: "green", color: "white", border: "none" }}>+ Add New User</button>
          </div>

          <ul style={{ listStyle: "none", padding: 0 }}>
            {users.map((user) => (
              <li key={user._id} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "10px", display: "flex", justifyContent: "space-between", width: "450px", alignItems: "center" }}>
                
                {/* KEYBOARD EDITING LOGIC */}
                {editingId === user._id ? (
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") updateUser(user._id, editName); // Keyboard Enter!
                      if (e.key === "Escape") setEditingId(null); // Escape to cancel
                    }}
                    autoFocus // Automatically puts the cursor in the box
                    style={{ padding: "5px", width: "150px" }}
                  />
                ) : (
                  <span><strong>{user.name}</strong> ({user.role})</span>
                )}

                <div>
                  {editingId === user._id ? (
                    <>
                      <button onClick={() => updateUser(user._id, editName)} style={{ marginRight: "5px", backgroundColor: "green", color: "white", border: "none", padding: "5px" }}>Save</button>
                      <button onClick={() => setEditingId(null)} style={{ padding: "5px" }}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => {
                          setEditingId(user._id); // Turn on edit mode
                          setEditName(user.name); // Put current name in the box
                        }} 
                        style={{ marginRight: "5px", padding: "5px" }}
                      >
                        Edit
                      </button>
                      <button onClick={() => deleteUser(user._id)} style={{ backgroundColor: "red", color: "white", border: "none", padding: "5px" }}>Delete</button>
                    </>
                  )}
                </div>

              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;