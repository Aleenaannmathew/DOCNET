import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../store/authslice";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff, User, Mail, Lock, MessageCircle } from "lucide-react";
import { useState } from "react";

// ✅ Validation Schema
const validationSchema = Yup.object({
  username: Yup.string()
    .min(4, "Username must be at least 4 characters")
    .matches(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores allowed")
    .required("Username is required"),

  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),

  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .matches(/^(?=.*[a-z])/, "Must contain at least one lowercase letter")
    .matches(/^(?=.*[A-Z])/, "Must contain at least one uppercase letter")
    .matches(/^(?=.*\d)/, "Must contain at least one number")
    .matches(/^(?=.*[@$!%*?&])/, "Must contain one special character (@$!%*?&)")
    .test("not-all-numeric", "Password cannot be entirely numeric", (value) =>
      value ? !/^\d+$/.test(value) : true
    )
    .test("not-too-common", "Please choose a stronger password", (value) => {
      const commonPasswords = [
        "12345678", "123456789", "1234567890", "password", "password123",
        "11111111", "qwerty123", "abc12345", "admin123", "welcome123"
      ];
      return value ? !commonPasswords.includes(value.toLowerCase()) : true;
    })
    .required("Password is required"),

  confirm_password: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords do not match")
    .required("Please confirm your password"),
});

// Custom Field Component
const CustomField = ({ field, form, ...props }) => {
  const [showPassword, setShowPassword] = useState(false);
  const { name, type, placeholder, icon: Icon } = props;
  const isPassword = type === "password";
  
  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <Icon className="h-5 w-5 text-gray-400" />
      </div>
      <input
        {...field}
        type={isPassword && showPassword ? "text" : type}
        placeholder={placeholder}
        className="w-full pl-12 pr-12 py-4 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 pr-4 flex items-center"
        >
          {showPassword ? (
            <EyeOff className="h-5 w-5 text-gray-400 hover:text-white transition-colors" />
          ) : (
            <Eye className="h-5 w-5 text-gray-400 hover:text-white transition-colors" />
          )}
        </button>
      )}
    </div>
  );
};

function Register() {
  const dispatch = useDispatch();
  const { isLoading, error, success } = useSelector((state) => state.auth);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-repeat bg-[length:60px_60px]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>
      
      <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 items-center relative z-10">
        {/* Left Side - Form */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-2xl">
                <MessageCircle className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Welcome to ChatConnect</h1>
            <p className="text-gray-300">Create your account to get started</p>
          </div>

          <Formik
            initialValues={{
              username: "",
              email: "",
              password: "",
              confirm_password: "",
            }}
            validationSchema={validationSchema}
            onSubmit={(values, { resetForm }) => {
              dispatch(registerUser(values));
              resetForm();
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-6">
                {/* Username */}
                <div className="space-y-2">
                  <Field
                    name="username"
                    type="text"
                    placeholder="Username"
                    icon={User}
                    component={CustomField}
                  />
                  <ErrorMessage
                    name="username"
                    component="div"
                    className="text-red-400 text-sm ml-2"
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Field
                    name="email"
                    type="email"
                    placeholder="Email"
                    icon={Mail}
                    component={CustomField}
                  />
                  <ErrorMessage
                    name="email"
                    component="div"
                    className="text-red-400 text-sm ml-2"
                  />
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Field
                    name="password"
                    type="password"
                    placeholder="Password"
                    icon={Lock}
                    component={CustomField}
                  />
                  <ErrorMessage
                    name="password"
                    component="div"
                    className="text-red-400 text-sm ml-2"
                  />
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <Field
                    name="confirm_password"
                    type="password"
                    placeholder="Confirm Password"
                    icon={Lock}
                    component={CustomField}
                  />
                  <ErrorMessage
                    name="confirm_password"
                    component="div"
                    className="text-red-400 text-sm ml-2"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Registering...</span>
                    </div>
                  ) : (
                    "Register"
                  )}
                </button>

                {/* Error/Success Messages */}
                {error && (
                  <div className="text-center p-4 bg-red-500/20 border border-red-500/30 rounded-xl">
                    <p className="text-red-300">{error}</p>
                  </div>
                )}
                {success && (
                  <div className="text-center p-4 bg-green-500/20 border border-green-500/30 rounded-xl">
                    <p className="text-green-300">Registration successful!</p>
                  </div>
                )}
              </Form>
            )}
          </Formik>
        </div>

        {/* Right Side - Decorative */}
        <div className="hidden lg:flex items-center justify-center">
          <div className="relative">
            {/* Geometric Pattern */}
            <div className="w-96 h-96 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"></div>
              <div className="absolute inset-8 bg-gradient-to-br from-purple-400/30 to-pink-400/30 rounded-full"></div>
              <div className="absolute inset-16 bg-gradient-to-tl from-purple-300/40 to-pink-300/40 rounded-full"></div>
              <div className="absolute inset-24 bg-gradient-to-r from-purple-200/50 to-pink-200/50 rounded-full"></div>
              
              {/* Chat Bubbles */}
              <div className="absolute top-16 right-16 w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center transform rotate-12">
                <MessageCircle className="w-8 h-8 text-white" />
              </div>
              <div className="absolute bottom-16 left-16 w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-500 rounded-xl flex items-center justify-center transform -rotate-12">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <div className="absolute top-32 left-8 w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg transform rotate-45"></div>
              <div className="absolute bottom-32 right-8 w-6 h-6 bg-gradient-to-br from-pink-400 to-purple-400 rounded transform -rotate-45"></div>
            </div>
            
            {/* Floating Elements */}
            <div className="absolute -top-4 -left-4 w-4 h-4 bg-purple-400 rounded-full animate-pulse"></div>
            <div className="absolute -bottom-4 -right-4 w-3 h-3 bg-pink-400 rounded-full animate-pulse delay-1000"></div>
            <div className="absolute top-1/2 -left-8 w-2 h-2 bg-purple-300 rounded-full animate-pulse delay-500"></div>
            <div className="absolute top-1/4 -right-8 w-3 h-3 bg-pink-300 rounded-full animate-pulse delay-700"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;