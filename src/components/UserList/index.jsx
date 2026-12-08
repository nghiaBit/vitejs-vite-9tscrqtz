import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserList({ user, refreshKey, onLogout }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!user) {
      setUsers([]);
      return;
    }
    const fetchData = async () => {
      try {
        const res = await fetchModel("/user/list");
        setUsers(res.data);
      } catch (err) {
        if (err.response && err.response.status === 401) {
          onLogout();
        }
        setUsers([]);
      }
    };
    fetchData();
  }, [user, refreshKey]);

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
