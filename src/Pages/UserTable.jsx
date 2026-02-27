import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getUsers, addUser, updateUser, deleteUser, } from "../Services/userService";
import { removeToken } from "../Utils/auth";


const UserTable = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [adding, setAdding] = useState(false)
  const [editForm, setEditForm] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [cityFilter, setCityFilter] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    removeToken();
    navigate("/");
  };


  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getUsers();
        setUsers(data);
        setFilteredUsers(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const filtered = users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCity =
        cityFilter === "" ||
        user.address.city.toLowerCase() === cityFilter.toLowerCase();

      return matchesSearch && matchesCity;
    });

    setFilteredUsers(filtered);
    setCurrentPage(1);
  }, [searchTerm, cityFilter, users]);


  const handleSort = useCallback(
    (key) => {
      const direction =
        sortConfig.key === key && sortConfig.direction === "asc"
          ? "desc"
          : "asc";

      setSortConfig({ key, direction });

      const sorted = [...filteredUsers].sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];

        if (aVal < bVal) return direction === "asc" ? -1 : 1;
        if (aVal > bVal) return direction === "asc" ? 1 : -1;
        return 0;
      });

      setFilteredUsers(sorted);
    },
    [filteredUsers, sortConfig]
  );

  const indexOfLastUser = currentPage * itemsPerPage;
  const indexOfFirstUser = indexOfLastUser - itemsPerPage;
  const currentUsers = filteredUsers.slice(
    indexOfFirstUser,
    indexOfLastUser
  );
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const handleEdit = (user) => {
    setEditingId(user.id);
    setEditForm(user);
    setAdding(false)
  };
  const handleAdd = () => {
    setAdding(true);
    setEditingId(null);
    setEditForm({
      name: "",
      username: "",
      email: "",
      phone: "",
      address: {
        city: ""
      }
    });
  };


  const handleEditChange = (e) => {
    const { name, value } = e.target;

    if (name === "city") {
      setEditForm({
        ...editForm,
        address: {
          ...editForm.address,
          city: value
        }
      });
    } else {
      setEditForm({
        ...editForm,
        [name]: value
      });
    }
  };


  const handleSave = async () => {
    try {
      if (adding) {
        const newUser = {
          ...editForm,
          id: users.length
            ? Math.max(...users.map((u) => u.id)) + 1
            : 1,
        };

        const savedUser = await addUser(newUser);

        setUsers((prev) => [...prev, savedUser]);

        setAdding(false);
        setEditForm({});
        return;
      }

      if (!editingId) return;

      const updatedUser = await updateUser(editingId, editForm);

      setUsers((prevUsers) =>
        prevUsers.map((u) =>
          u.id === editingId ? updatedUser : u
        )
      );

      setEditingId(null);
      setEditForm({});
    } catch (error) {
      console.error(error);
      alert("Operation failed");
    }
  };
  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?"))
      return;

    try {
      await deleteUser(id);
      setUsers((prevUsers) =>
        prevUsers.filter((u) => u.id !== id)
      );
    } catch (error) {
      console.error(error);
      alert("Delete failed");
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-lg">
        Loading users...
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">

        {/* Left Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 text-center sm:text-left">
            Users Management
          </h1>
          <div className="flex gap-3">
            <button
              onClick={handleAdd}
              className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors w-full sm:w-auto"
            >
              Add +
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors w-full sm:w-auto"
            >
              Logout
            </button>
          </div>

        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">

          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg w-full sm:w-48"
          >
            <option value="">All Cities</option>
            {[...new Set(users.map((u) => u.address.city))].map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

        </div>

      </div>


      <div className="overflow-x-auto shadow-xl rounded-xl border border-gray-200">
        <table className="w-full bg-white">
          <thead className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <tr>
              {["id", "name", "username", "city", "email", "phone"].map(
                (key) => (
                  <th
                    key={key}
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-blue-100 transition-colors p-2 rounded-tl-lg"
                    onClick={() => handleSort(key)}
                  >
                    {key}
                    {sortConfig.key === key && (
                      <span className="ml-1">
                        {sortConfig.direction === "asc"
                          ? "↑"
                          : "↓"}
                      </span>
                    )}
                  </th>
                )
              )}
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {adding && (
              <tr className="bg-green-50">
                <td>New</td>

                <td>
                  <input
                    name="name"
                    value={editForm.name || ""}
                    onChange={handleEditChange}
                    className="w-40 px-3 py-2 border rounded-lg"
                  />
                </td>

                <td>
                  <input
                    name="username"
                    value={editForm.username || ""}
                    onChange={handleEditChange}
                    className="w-40 px-3 py-2 border rounded-lg"
                  />
                </td>

                <td>
                  <input
                    name="city"
                    value={editForm.address?.city || ""}
                    onChange={handleEditChange}
                    className="w-40 px-3 py-2 border rounded-lg"
                  />
                </td>

                <td>
                  <input
                    name="email"
                    value={editForm.email || ""}
                    onChange={handleEditChange}
                    className="w-48 px-3 py-2 border rounded-lg"
                  />
                </td>

                <td>
                  <input
                    name="phone"
                    value={editForm.phone || ""}
                    onChange={handleEditChange}
                    className="w-48 px-3 py-2 border rounded-lg"
                  />
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium space-x-2">
                  <button
                    onClick={handleSave}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setAdding(false)}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </td>
              </tr>
            )}
            {currentUsers.map((user) => (
              <tr
                key={user.id}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {user.id}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === user.id ? (
                    <input
                      name="name"
                      value={editForm.name || ""}
                      onChange={handleEditChange}
                      className="w-48 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <span className="font-medium text-gray-900">
                      {user.name}
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === user.id ? (
                    <input
                      name="username"
                      value={editForm.username || ""}
                      onChange={handleEditChange}
                      className="w-48 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <span className="font-medium text-gray-900">
                      {user.username}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === user.id ? (
                    <input
                      name="city"
                      value={editForm.address.city || ""}
                      onChange={handleEditChange}
                      className="w-48 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <span className="font-medium text-gray-900">
                      {user.address.city}
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === user.id ? (
                    <input
                      name="email"
                      value={editForm.email || ""}
                      onChange={handleEditChange}
                      className="w-48 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <span className="font-medium text-gray-900">
                      {user.email}
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === user.id ? (
                    <input
                      name="phone"
                      value={editForm.phone || ""}
                      onChange={handleEditChange}
                      className="w-48 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <span className="font-medium text-gray-900">
                      {user.phone}
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium space-x-2">
                  {editingId === user.id ? (
                    <>
                      <button
                        onClick={handleSave}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancel}
                        className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => navigate(`/users/${user.id}`)}
                        className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ml-2"
                      >
                        View
                      </button>

                      <button
                        onClick={() => handleEdit(user)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ml-2"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mt-8">
        <select
          value={itemsPerPage}
          onChange={handleItemsPerPageChange}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        >
          {[5, 10, 20, 50].map((size) => (
            <option key={size} value={size}>
              {size} per page
            </option>
          ))}
        </select>

        <div className="flex items-center gap-3">
          <button
            onClick={() =>
              setCurrentPage(
                currentPage > 1 ? currentPage - 1 : 1
              )
            }
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-lg bg-blue-500 text-white disabled:bg-gray-300"
          >
            Prev
          </button>

          <button
            onClick={() =>
              setCurrentPage(
                currentPage < totalPages
                  ? currentPage + 1
                  : totalPages
              )
            }
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-lg bg-blue-500 text-white disabled:bg-gray-300"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserTable;
