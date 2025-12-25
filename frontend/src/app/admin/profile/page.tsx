'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface UserProfile {
  id: string;
  nationalCode: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  profileImage?: string;
  signatureImage?: string;
  roles: string[];
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
  studentProfile?: any;
  teacherProfile?: any;
}

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<'personal' | 'account' | 'security' | 'activity' | 'signature'>('personal');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const router = useRouter();

  // Form states
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSignature, setSelectedSignature] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [signaturePreviewUrl, setSignaturePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch('http://localhost:3000/users/profile/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('خطا در دریافت اطلاعات پروفایل');
      }

      const data = await response.json();
      setProfile(data);
      setFormData({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
      });
      setPreviewUrl(data.profileImage ? `http://localhost:3000${data.profileImage}` : null);
      setSignaturePreviewUrl(data.signatureImage ? `http://localhost:3000${data.signatureImage}` : null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/users/profile/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('خطا در بروزرسانی پروفایل');
      }

      const data = await response.json();
      setProfile(data);
      setIsEditing(false);
      setSuccessMessage('پروفایل با موفقیت بروزرسانی شد');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('رمز عبور جدید و تکرار آن مطابقت ندارند');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/users/profile/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(passwordData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'خطا در تغییر رمز عبور');
      }

      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccessMessage('رمز عبور با موفقیت تغییر یافت');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedSignature(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSignaturePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSignature = async () => {
    if (!selectedSignature) return;

    setError(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append('file', selectedSignature);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/users/profile/upload-signature', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('خطا در آپلود امضا');
      }

      const data = await response.json();
      setSuccessMessage(data.message);
      fetchProfile();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleUploadImage = async () => {
    if (!selectedFile) return;

    setError(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/users/profile/upload-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('خطا در آپلود تصویر');
      }

      const data = await response.json();
      setSuccessMessage(data.message);
      fetchProfile();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-500">خطا در بارگذاری پروفایل</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8" dir="rtl">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                {previewUrl ? (
                  <img src={previewUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span>{profile.firstName?.[0] || profile.nationalCode?.[0] || 'U'}</span>
                )}
              </div>
              <label htmlFor="file-upload" className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-2 cursor-pointer hover:bg-blue-700 transition-colors shadow-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </label>
              <input
                id="file-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {profile.firstName} {profile.lastName}
              </h1>
              <p className="text-gray-600 mb-2">کد ملی: {profile.nationalCode}</p>
              <div className="flex gap-2 flex-wrap">
                {profile.roles.map((role) => (
                  <span key={role} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    {role === 'ADMIN' ? 'مدیر' : role === 'TEACHER' ? 'معلم' : role === 'STUDENT' ? 'دانش‌آموز' : role}
                  </span>
                ))}
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${profile.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {profile.isActive ? 'فعال' : 'غیرفعال'}
                </span>
              </div>
            </div>
            {selectedFile && (
              <button
                onClick={handleUploadImage}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium shadow-lg"
              >
                آپلود تصویر
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="bg-green-50 border-r-4 border-green-500 text-green-700 p-4 mb-6 rounded-lg shadow-md">
            {successMessage}
          </div>
        )}
        {error && (
          <div className="bg-red-50 border-r-4 border-red-500 text-red-700 p-4 mb-6 rounded-lg shadow-md">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('personal')}
                className={`flex-1 px-6 py-4 text-center font-medium transition-all ${
                  activeTab === 'personal'
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                اطلاعات شخصی
              </button>
              <button
                onClick={() => setActiveTab('account')}
                className={`flex-1 px-6 py-4 text-center font-medium transition-all ${
                  activeTab === 'account'
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                اطلاعات حساب
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`flex-1 px-6 py-4 text-center font-medium transition-all ${
                  activeTab === 'security'
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                امنیت
              </button>
              <button
                onClick={() => setActiveTab('activity')}
                className={`flex-1 px-6 py-4 text-center font-medium transition-all ${
                  activeTab === 'activity'
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                فعالیت‌ها
              </button>
              <button
                onClick={() => setActiveTab('signature')}
                className={`flex-1 px-6 py-4 text-center font-medium transition-all ${
                  activeTab === 'signature'
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                امضای دیجیتال
              </button>
            </nav>
          </div>

          <div className="p-8">
            {/* Personal Info Tab */}
            {activeTab === 'personal' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">اطلاعات شخصی</h2>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md"
                  >
                    {isEditing ? 'انصراف' : 'ویرایش'}
                  </button>
                </div>

                {isEditing ? (
                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-gray-700 font-medium mb-2">نام</label>
                        <input
                          type="text"
                          value={formData.firstName}
                          onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="نام خود را وارد کنید"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-medium mb-2">نام خانوادگی</label>
                        <input
                          type="text"
                          value={formData.lastName}
                          onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="نام خانوادگی خود را وارد کنید"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-medium mb-2">ایمیل</label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="ایمیل خود را وارد کنید"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-medium mb-2">شماره تماس</label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="شماره تماس خود را وارد کنید"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">آدرس</label>
                      <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="آدرس خود را وارد کنید"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium shadow-lg"
                      >
                        ذخیره تغییرات
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InfoCard label="نام" value={profile.firstName || '-'} />
                    <InfoCard label="نام خانوادگی" value={profile.lastName || '-'} />
                    <InfoCard label="ایمیل" value={profile.email || '-'} />
                    <InfoCard label="شماره تماس" value={profile.phone || '-'} />
                    <InfoCard label="آدرس" value={profile.address || '-'} fullWidth />
                  </div>
                )}
              </div>
            )}

            {/* Account Info Tab */}
            {activeTab === 'account' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">اطلاعات حساب کاربری</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InfoCard label="کد ملی" value={profile.nationalCode} />
                  <InfoCard label="وضعیت حساب" value={profile.isActive ? 'فعال' : 'غیرفعال'} />
                  <InfoCard label="تاریخ ثبت‌نام" value={new Date(profile.createdAt).toLocaleDateString('fa-IR')} />
                  <InfoCard label="آخرین بروزرسانی" value={new Date(profile.updatedAt).toLocaleDateString('fa-IR')} />
                  <InfoCard label="آخرین ورود" value={profile.lastLogin ? new Date(profile.lastLogin).toLocaleDateString('fa-IR') : 'هرگز'} />
                  <InfoCard label="نقش‌های کاربری" value={profile.roles.join(', ')} />
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">تغییر رمز عبور</h2>
                <form onSubmit={handleChangePassword} className="space-y-6 max-w-2xl">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">رمز عبور فعلی</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="رمز عبور فعلی خود را وارد کنید"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">رمز عبور جدید</label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="رمز عبور جدید خود را وارد کنید"
                      required
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">تکرار رمز عبور جدید</label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="رمز عبور جدید را دوباره وارد کنید"
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium shadow-lg"
                    >
                      تغییر رمز عبور
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Activity Tab */}
            {activeTab === 'activity' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">فعالیت‌های اخیر</h2>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center text-gray-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="text-lg">لاگ فعالیت‌ها به زودی اضافه می‌شود</p>
                </div>
              </div>
            )}

            {/* Signature Tab */}
            {activeTab === 'signature' && (
              <div className="space-y-6">
                 <h2 className="text-2xl font-bold text-gray-800 mb-6">امضای دیجیتال</h2>
                 <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-10 bg-gray-50">
                    <div className="mb-6 w-64 h-32 bg-white border border-gray-200 flex items-center justify-center rounded-lg shadow-sm overflow-hidden">
                        {signaturePreviewUrl ? (
                            <img src={signaturePreviewUrl} alt="Signature" className="max-w-full max-h-full object-contain" />
                        ) : (
                            <span className="text-gray-400">تصویر امضا یافت نشد</span>
                        )}
                    </div>
                    
                    <div className="flex gap-4">
                        <label className="cursor-pointer bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                            انتخاب فایل
                            <input type="file" className="hidden" accept="image/*" onChange={handleSignatureChange} />
                        </label>
                        {selectedSignature && (
                            <button onClick={handleUploadSignature} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition">
                                آپلود و ذخیره
                            </button>
                        )}
                    </div>
                    <p className="mt-4 text-sm text-gray-500">فرمت‌های مجاز: JPG, PNG (حداکثر ۲ مگابایت)</p>
                    <p className="text-xs text-gray-400 mt-1">از این امضا به صورت خودکار در نامه‌های رسمی استفاده خواهد شد.</p>
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value, fullWidth = false }: { label: string; value: string; fullWidth?: boolean }) {
  return (
    <div className={`bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg border border-gray-200 ${fullWidth ? 'md:col-span-2' : ''}`}>
      <p className="text-sm text-gray-600 mb-2 font-medium">{label}</p>
      <p className="text-lg text-gray-800 font-semibold">{value}</p>
    </div>
  );
}

