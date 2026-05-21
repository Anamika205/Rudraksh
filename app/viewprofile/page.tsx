"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";

export default function ViewProfilePage() {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [viewImage, setViewImage] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setProfileImage(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      const formData = new FormData();
      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("mobileno", phone);
      formData.append("gender", gender);
      if (imageFile) {
        formData.append("profileimage", imageFile);
      }
      
      const result = await api.updateProfile(token, formData);
      if (result.success) {
        setEditing(false);
      }
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      await api.logout(token);
      localStorage.removeItem("token");
      router.push("/");
    }
  };

  const handleDeleteAccount = async () => {
    if (confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      const token = localStorage.getItem("token");
      if (token) {
        await api.deleteAccount(token);
        localStorage.removeItem("token");
        router.push("/");
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      api.getProfile(token).then((data) => {
        if (data.success) {
          setFullName(data.data.fullName || "");
          setFirstName(data.data.firstName || "");
          setLastName(data.data.lastName || "");
          setGender(data.data.gender || "");
          setEmail(data.data.email || "");
          setPhone(data.data.mobileno || "");
          setProfileImage(data.data.profileimage ? `http://localhost:4000/${data.data.profileimage}` : "");
        }
      });
    }
  }, []);

  return (
    <div className="bg-[#111] min-h-screen">
      <Navbar />
      <div className="bg-[#fff2df] min-h-screen pb-16">
        <div className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
          <div className="text-gray-700 text-sm">
            <Link href="/" className="hover:underline">Home</Link>
            <span> / </span>
            <span className="font-bold">Profile</span>
          </div>

          <div className="w-full md:max-w-xl bg-white rounded-lg p-4 shadow-md -mt-6">
            <div className="flex items-center gap-4">
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-amber-100 cursor-pointer" onClick={() => !editing && setViewImage(true)}>
                <img src={profileImage || "/profile.png"} alt="avatar" className="w-full h-full object-cover" />
                {editing && (
                  <label className="absolute inset-0 flex items-center justify-center bg-black/50 cursor-pointer">
                    <span className="text-white text-xs">📷</span>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                )}
              </div>
              <div>
                <div className="text-sm text-gray-500">Hello,</div>
                <div className="text-base font-semibold">{fullName || `${firstName} ${lastName}`}</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-start justify-between">
              <h3 className="text-lg font-semibold">Personal Information</h3>
              {!editing ? (
                <button onClick={() => setEditing(true)} className="text-amber-600 text-sm hover:underline">
                  Edit
                </button>
              ) : (
                <button onClick={handleSave} className="bg-amber-600 text-white px-4 py-2 rounded text-sm hover:bg-amber-700">
                  Save
                </button>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">First Name</div>
                {editing ? (
                  <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-4 py-3 rounded-md bg-white border border-amber-300 focus:outline-none" />
                ) : (
                  <div className="w-full px-4 py-3 rounded-md bg-gray-100 border border-amber-200 text-gray-800">
                    {firstName || <span className="text-gray-400">N/A</span>}
                  </div>
                )}
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Last Name</div>
                {editing ? (
                  <input value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full px-4 py-3 rounded-md bg-white border border-amber-300 focus:outline-none" />
                ) : (
                  <div className="w-full px-4 py-3 rounded-md bg-gray-100 border border-amber-200 text-gray-800">
                    {lastName || <span className="text-gray-400">N/A</span>}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4">
              <div className="text-sm text-gray-600 mb-2">Your Gender</div>
              <div className="flex items-center gap-6 text-sm text-gray-700">
                <label className="inline-flex items-center gap-2">
                  <input type="radio" name="gender" value="Female" checked={gender === "Female"} onChange={(e) => setGender(e.target.value)} disabled={!editing} className="accent-amber-600" />
                  Female
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="radio" name="gender" value="Male" checked={gender === "Male"} onChange={(e) => setGender(e.target.value)} disabled={!editing} className="accent-amber-600" />
                  Male
                </label>
              </div>
            </div>

            <div className="mt-8 border-t pt-6">
              <h4 className="text-sm font-medium">Email Address</h4>
              <div className="mt-3">
                <div className="w-full px-4 py-3 rounded-md bg-gray-100 border border-amber-200 text-gray-800">
                  {email || <span className="text-gray-400">Email</span>}
                </div>
              </div>
            </div>

            <div className="mt-8 border-t pt-6">
              <h4 className="text-sm font-medium">Mobile Number</h4>
              <div className="mt-3 max-w-md">
                {editing ? (
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-3 rounded-md bg-white border border-amber-300 focus:outline-none" />
                ) : (
                  <div className="w-full px-4 py-3 rounded-md bg-gray-100 border border-amber-200 text-gray-800">
                    {phone || <span className="text-gray-400">Phone</span>}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <button onClick={handleDeleteAccount} className="px-4 py-2 text-sm rounded-md border border-red-300 text-red-600 hover:bg-red-50">
                Delete Account
              </button>
              <button onClick={handleLogout} className="px-4 py-2 text-sm rounded-md bg-red-600 text-white hover:bg-red-700">
                Logout
              </button>
            </div>
          </div>
        </div>
        <div className="mt-12">
          <Footer />
        </div>
      </div>

      {viewImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setViewImage(false)}>
          <button className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300">✕</button>
          <img src={profileImage || "/image.png"} alt="Profile" className="max-w-full max-h-full object-contain" />
        </div>
      )}
    </div>
  );
}
