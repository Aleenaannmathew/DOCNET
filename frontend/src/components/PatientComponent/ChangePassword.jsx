import React, { useState } from 'react';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, User, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { userAxios } from '../../axios/UserAxios';
import Navbar from './Navbar';
import Footer from './Footer';
import PatientSidebar from './SideBar';

// Validation schema using Yup
const passwordChangeSchema = Yup.object().shape({
  oldPassword: Yup.string()
    .required('Current password is required')
    .min(1, 'Current password is required'),
  
  newPassword: Yup.string()
    .required('New password is required')
    .min(8, 'Password must be at least 8 characters long')
    .test('different-from-old', 'New password must be different from current password', function(value) {
      const { oldPassword } = this.parent;
      return value !== oldPassword;
    }),
  
  confirmPassword: Yup.string()
    .required('Please confirm your new password')
    .oneOf([Yup.ref('newPassword')], 'Passwords do not match')
});

const ChangePass = () => {
  const [showPassword, setShowPassword] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('Change Password');
  
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    setIsLoading(true);
    setError('');
    setMessage('');
    
    try {
      const response = await userAxios.post('/change-password/', {
        old_password: values.oldPassword,
        new_password: values.newPassword
      });
      
      if (response.data.success) {
        toast.success('Password changed successfully!');
        setTimeout(() => {
          navigate('/user-profile');
        }, 2000);
      } else {
        throw new Error(response.data.message || 'Failed to change password');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to change password';
      
      if (error.response?.data?.field) {
        setFieldError(error.response.data.field, errorMessage);
      } else {
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
      setSubmitting(false);
    }
  };

  const getProfileImageUrl = () => {
    if (user?.profile_image) return user.profile_image;
    return `https://ui-avatars.com/api/?name=${user?.username?.charAt(0) || 'U'}&background=random&color=fff&size=128`;
  };

  // Custom Field Component for Password Input
  const PasswordField = ({ name, label, placeholder, showPassword, onToggleVisibility, ...props }) => (
    <Field name={name}>
      {({ field, meta }) => (
        <div>
          <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-2">
            {label}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              {...field}
              {...props}
              id={name}
              type={showPassword ? "text" : "password"}
              placeholder={placeholder}
              className={`block w-full pl-10 pr-10 py-3 border-2 ${
                meta.touched && meta.error 
                  ? 'border-red-300 focus:ring-2 focus:ring-red-500 focus:border-red-500' 
                  : 'border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
              } rounded-xl focus:outline-none transition-all duration-200`}
            />
            <button
              type="button"
              onClick={() => onToggleVisibility(name)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-600 focus:outline-none"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          <ErrorMessage name={name} component="p" className="mt-2 text-sm text-red-600" />
        </div>
      )}
    </Field>
  );

  if (!user) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="text-white" size={32} />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Access Required</h2>
          <p className="text-gray-600 mb-6">Please log in to change your password</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        className="z-50"
      />

      <Navbar />

      {/* Hero Section */}
      <div className="pt-24 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl p-8 border border-white/20">
            <div className="flex flex-col lg:flex-row items-center justify-between">
              <div className="flex flex-col sm:flex-row items-center mb-6 lg:mb-0">
                <div className="relative mb-4 sm:mb-0 sm:mr-6">
                  {user?.profile_image ? (
                    <img
                      src={getProfileImageUrl()}
                      alt={user.username}
                      className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center border-4 border-white shadow-lg">
                      <span className="text-2xl font-bold text-white">
                        {user?.username?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>
                  )}
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                </div>
                <div className="text-center sm:text-left">
                  <h1 className="text-2xl font-bold text-gray-800 mb-1">{user.username}</h1>
                  <p className="text-gray-600 mb-2">{user.email}</p>
                  <div className="flex items-center justify-center sm:justify-start">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium capitalize">
                      {user.role}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <ShieldCheck className="text-white" size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-800">Change Password</h2>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 pb-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            <PatientSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Change Password Content */}
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <Lock className="text-white" size={20} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">Update Your Password</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Ensure your account security by updating your password regularly
                      </p>
                    </div>
                  </div>
                </div>

                {/* Form Content */}
                <div className="p-6">
                  {/* Success Message */}
                  {message && (
                    <div className="mb-6 rounded-xl bg-green-50 p-4 border-2 border-green-200">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-green-800">{message}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Error Message */}
                  {error && (
                    <div className="mb-6 rounded-xl bg-red-50 p-4 border-2 border-red-200">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <AlertCircle className="h-5 w-5 text-red-600" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-red-800">{error}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <Formik
                    initialValues={{
                      oldPassword: '',
                      newPassword: '',
                      confirmPassword: ''
                    }}
                    validationSchema={passwordChangeSchema}
                    onSubmit={handleSubmit}
                    validateOnChange={true}
                    validateOnBlur={true}
                  >
                    {({ isSubmitting, isValid, dirty }) => (
                      <Form className="space-y-6">
                        {/* Current Password */}
                        <PasswordField
                          name="oldPassword"
                          label="Current Password"
                          placeholder="Enter your current password"
                          showPassword={showPassword.oldPassword}
                          onToggleVisibility={togglePasswordVisibility}
                        />

                        {/* New Password */}
                        <div>
                          <PasswordField
                            name="newPassword"
                            label="New Password"
                            placeholder="Enter your new password"
                            showPassword={showPassword.newPassword}
                            onToggleVisibility={togglePasswordVisibility}
                          />
                          <p className="mt-2 text-xs text-gray-500 flex items-center">
                            <AlertCircle size={12} className="mr-1" />
                            Password must be at least 8 characters long
                          </p>
                        </div>

                        {/* Confirm New Password */}
                        <PasswordField
                          name="confirmPassword"
                          label="Confirm New Password"
                          placeholder="Confirm your new password"
                          showPassword={showPassword.confirmPassword}
                          onToggleVisibility={togglePasswordVisibility}
                        />

                        {/* Password Requirements */}
                        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                          <h4 className="text-sm font-semibold text-blue-900 mb-2">Password Requirements:</h4>
                          <ul className="text-xs text-blue-700 space-y-1">
                            <li className="flex items-center">
                              <CheckCircle size={12} className="mr-2" />
                              At least 8 characters long
                            </li>
                            <li className="flex items-center">
                              <CheckCircle size={12} className="mr-2" />
                              Different from your current password
                            </li>
                            <li className="flex items-center">
                              <CheckCircle size={12} className="mr-2" />
                              Passwords must match
                            </li>
                          </ul>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 pt-4">
                          <button
                            type="submit"
                            disabled={isLoading || isSubmitting || !isValid || !dirty}
                            className={`flex-1 flex justify-center items-center space-x-2 py-3 px-6 border border-transparent rounded-xl text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 transform hover:scale-105 ${
                              (isLoading || isSubmitting || !isValid || !dirty) 
                                ? 'opacity-70 cursor-not-allowed transform-none' 
                                : ''
                            }`}
                          >
                            {isLoading || isSubmitting ? (
                              <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                <span>Updating...</span>
                              </>
                            ) : (
                              <>
                                <Lock size={18} />
                                <span>Change Password</span>
                              </>
                            )}
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => navigate('/user-profile')}
                            className="flex-1 py-3 px-6 border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200"
                          >
                            Cancel
                          </button>
                        </div>
                      </Form>
                    )}
                  </Formik>

                  {/* Security Tips */}
                  <div className="mt-8 pt-6 border-t border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
                      <ShieldCheck size={16} className="mr-2 text-blue-600" />
                      Security Tips
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-2">
                      <li className="flex items-start">
                        <span className="text-blue-600 mr-2">•</span>
                        <span>Use a unique password that you don't use for other websites</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-600 mr-2">•</span>
                        <span>Consider using a password manager to generate and store strong passwords</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-600 mr-2">•</span>
                        <span>Change your password regularly to maintain account security</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-600 mr-2">•</span>
                        <span>Never share your password with anyone</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ChangePass;