import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { getAuthInfo } from "../../api/authServices";
import { updateUser, resetPassword } from "../../api/userServices";

// Define the type for form values
type UserFormValue = {
  avatar?: FileList;
  fullname?: string;
  username: string;
  email: string;
  phone?: string;
  gender: number;
  is_active: boolean;
  roles: string[];
};

const ProfilePage = () => {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("personal");
  const [isEditing, setIsEditing] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormValue>();

  // Fetch user data on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        const data = await getAuthInfo();
        setUser(data);
        reset(data); // Populate form with user data
        setAvatarPreview(data.avatar || "/default-avatar.png");
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [reset]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: UserFormValue) => {
    try {
      setIsLoading(true);
      const formData = new FormData();

      // Append all form data
      if (data.avatar) formData.append("avatar", data.avatar[0]);
      formData.append("fullname", data.fullname || "");
      formData.append("username", data.username);
      formData.append("email", data.email);
      formData.append("phone", data.phone || "");
      formData.append("gender", data.gender.toString());
      formData.append("is_active", data.is_active.toString());
      data.roles.forEach((role) => formData.append("roles[]", role));

      await updateUser(user.id, formData);
      setSuccessMessage("Profile updated successfully!");
      setIsEditing(false);
      // Optionally refresh user data
      const updatedData = await getAuthInfo();
      setUser(updatedData);
    } catch (error) {
      console.error("Failed to update profile:", error);
    } finally {
      setIsLoading(false);
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  const handlePasswordReset = async (newPassword: string) => {
    try {
      setIsLoading(true);
      await resetPassword(user.id, newPassword);
      setSuccessMessage("Password updated successfully!");
      setShowPasswordForm(false);
    } catch (error) {
      console.error("Failed to reset password:", error);
    } finally {
      setIsLoading(false);
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  if (isLoading && !user) {
    return (
      <div className="flex justify-center items-center h-screen">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen">
        User not found
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="flex flex-col items-center mb-6">
            <div className="relative w-24 h-24 rounded-full overflow-hidden mb-4">
              <img
                src={avatarPreview || "/default-avatar.png"}
                alt="Profile"
                className="w-full h-full object-cover"
              />
              {isEditing && (
                <label className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center cursor-pointer">
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    {...register("avatar")}
                    onChange={handleAvatarChange}
                  />
                  <span className="text-white text-sm">Change</span>
                </label>
              )}
            </div>
            <h2 className="text-xl font-semibold">
              {user.fullname || user.username}
            </h2>
            <p className="text-gray-600">{user.email}</p>
          </div>

          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab("personal")}
              className={`w-full text-left px-4 py-2 rounded-lg ${
                activeTab === "personal"
                  ? "bg-blue-100 text-blue-700"
                  : "hover:bg-gray-100"
              }`}
            >
              Personal info
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`w-full text-left px-4 py-2 rounded-lg ${
                activeTab === "security"
                  ? "bg-blue-100 text-blue-700"
                  : "hover:bg-gray-100"
              }`}
            >
              Security
            </button>
            <button
              onClick={() => setActiveTab("privacy")}
              className={`w-full text-left px-4 py-2 rounded-lg ${
                activeTab === "privacy"
                  ? "bg-blue-100 text-blue-700"
                  : "hover:bg-gray-100"
              }`}
            >
              Privacy
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-white rounded-lg shadow-sm p-6">
          {successMessage && (
            <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
              {successMessage}
            </div>
          )}

          {activeTab === "personal" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold">Personal info</h2>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Edit
                  </button>
                ) : (
                  <div className="space-x-2">
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        reset(user);
                        setAvatarPreview(user.avatar || "/default-avatar.png");
                      }}
                      className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmit(onSubmit)}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full name
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          className="w-full px-3 py-2 border rounded"
                          {...register("fullname")}
                        />
                      ) : (
                        <p className="p-2 bg-gray-50 rounded">
                          {user.fullname || "Not set"}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Username
                      </label>
                      {isEditing ? (
                        <>
                          <input
                            type="text"
                            className="w-full px-3 py-2 border rounded"
                            {...register("username", {
                              required: "Username is required",
                            })}
                          />
                          {errors.username && (
                            <p className="text-red-500 text-sm">
                              {errors.username.message}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="p-2 bg-gray-50 rounded">
                          {user.username}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    {isEditing ? (
                      <>
                        <input
                          type="email"
                          className="w-full px-3 py-2 border rounded"
                          {...register("email", {
                            required: "Email is required",
                            pattern: {
                              value: /^\S+@\S+$/i,
                              message: "Invalid email format",
                            },
                          })}
                        />
                        {errors.email && (
                          <p className="text-red-500 text-sm">
                            {errors.email.message}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="p-2 bg-gray-50 rounded">{user.email}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          className="w-full px-3 py-2 border rounded"
                          {...register("phone")}
                        />
                      ) : (
                        <p className="p-2 bg-gray-50 rounded">
                          {user.phone || "Not set"}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Gender
                      </label>
                      {isEditing ? (
                        <select
                          className="w-full px-3 py-2 border rounded"
                          {...register("gender")}
                        >
                          <option value="0">Male</option>
                          <option value="1">Female</option>
                          <option value="2">Other</option>
                          <option value="3">Prefer not to say</option>
                        </select>
                      ) : (
                        <p className="p-2 bg-gray-50 rounded">
                          {user.gender === false ? "Male" : "Female"}
                        </p>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Roles
                      </label>
                      <div className="space-y-2">
                        {["admin", "user", "editor"].map((role) => (
                          <label
                            key={role}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              value={role}
                              {...register("roles")}
                              className="rounded"
                            />
                            <span>
                              {role.charAt(0).toUpperCase() + role.slice(1)}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>
          )}

          {activeTab === "security" && (
            <div>
              <h2 className="text-2xl font-semibold mb-6">Security</h2>

              <div className="space-y-6">
                <div className="p-4 border rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Password</h3>
                      <p className="text-sm text-gray-600">
                        You can change your password here
                      </p>
                    </div>
                    <button
                      onClick={() => setShowPasswordForm(!showPasswordForm)}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Change password
                    </button>
                  </div>

                  {showPasswordForm && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const newPassword = e.currentTarget.password.value;
                          if (newPassword) {
                            handlePasswordReset(newPassword);
                          }
                        }}
                      >
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              New password
                            </label>
                            <input
                              type="password"
                              name="password"
                              className="w-full px-3 py-2 border rounded"
                              required
                              minLength={8}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Confirm new password
                            </label>
                            <input
                              type="password"
                              name="confirmPassword"
                              className="w-full px-3 py-2 border rounded"
                              required
                              minLength={8}
                            />
                          </div>
                          <div className="flex justify-end space-x-2">
                            <button
                              type="button"
                              onClick={() => setShowPasswordForm(false)}
                              className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                              Update password
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  )}
                </div>

                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium">Two-factor authentication</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Add an extra layer of security to your account
                  </p>
                  <button className="mt-3 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
                    Set up 2FA
                  </button>
                </div>

                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium">Recent security activity</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Review your account's recent activity
                  </p>
                  <button className="mt-3 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
                    View activity
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "privacy" && (
            <div>
              <h2 className="text-2xl font-semibold mb-6">Privacy</h2>
              <div className="space-y-6">
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium">Data privacy</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Manage how we use your data to personalize your experience
                  </p>
                  <button className="mt-3 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
                    Privacy settings
                  </button>
                </div>

                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium">Account deletion</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Permanently delete your account and all associated data
                  </p>
                  <button className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
                    Delete account
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
