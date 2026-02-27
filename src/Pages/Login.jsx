import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setToken } from "../Utils/auth";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [errors, setErrors] = useState({});

  const DUMMY_EMAIL = "quawishraza1@gmail.com";
  const DUMMY_PASSWORD = "Quawish1@";

  const validate = () => {
    let newErrors = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    if (
      formData.email &&
      formData.password &&
      (formData.email !== DUMMY_EMAIL ||
        formData.password !== DUMMY_PASSWORD)
    ) {
      newErrors.general = "Invalid email or password";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    setToken("dummy-auth-token");

    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-white to-indigo-200 px-4">

      <div className="w-full max-w-md bg-white shadow-2xl rounded-2xl p-8">

        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">
            Admin Login
          </h2>
          <p className="text-gray-500 mt-2 text-sm">
            Please login to access dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-lg border 
            ${errors.email ? "border-red-500 focus:ring-red-300" : "border-gray-300 focus:ring-indigo-300"}
            focus:outline-none focus:ring-2 transition duration-200`}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-2">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-lg border 
    ${errors.password ? "border-red-500 focus:ring-red-300" : "border-gray-300 focus:ring-indigo-300"}
    focus:outline-none focus:ring-2 transition duration-200`}
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-2">
                {errors.password}
              </p>
            )}
          </div>

          {errors.general && (
            <p className="text-red-500 text-sm text-center">
              {errors.general}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition duration-300 shadow-md hover:shadow-lg"
          >
            Login
          </button>

        </form>
      </div>
    </div>
  );
}

export default Login;
