import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function UserList({ user, reload, onLogout }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!user) {
      setUsers([]);
      return;
    }
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/user/list", {
          headers: { Authorization: "Bearer " + token },
        });
        setUsers(res.data);
      } catch (err) {
        if (err.response && err.response.status === 401) {
          onLogout();
        }
        setUsers([]);
      }
    };
    fetchUsers();
  }, [user, reload]);

  if (!user) return <p>Please log in to view users.</p>;

  return (
    <ul className="user-list">
      {users.map((u) => (
        <li key={u._id} className="user-item">
          <Link to={"/users/" + u._id}>
            {u.first_name} {u.last_name}
          </Link>
          <span>
            <span className="badge badge-green">{u.photo_count || 0}</span>
            {/* chuyển sang danh sách comments của 1 user đang dc chọn */}
            <Link to={"/comments/" + u._id} className="badge badge-red"> 
              {u.comment_count || 0}
            </Link>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default UserList;
