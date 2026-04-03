'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ name: string; role: string; id: number } | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname(); 

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState(''); 
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
    } else {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role !== 'Admin' && parsedUser.role !== 'ADMIN') {
        router.push('/dashboard/karyawan');
      } else {
        setUser(parsedUser);
      }
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(''); 
    
    if (newPassword !== confirmPassword) {
      return setErrorMessage('Password baru dan konfirmasi tidak cocok!');
    }
    if (newPassword.length < 6) {
      return setErrorMessage('Password baru minimal harus 6 karakter!');
    }

    setPasswordLoading(true);
    try {
      const res = await fetch(`http://localhost:4000/api/employees/${user?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, newPassword }) 
      });

      const responseText = await res.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (err) {
        console.error("🚨 BALASAN SERVER BUKAN JSON:", responseText);
        setErrorMessage('Server Crash! Tekan F12, buka tab Console, dan lihat tulisan merah.');
        setPasswordLoading(false);
        return;
      }

      if (res.ok) {
        alert('Password berhasil diubah!');
        setIsPasswordModalOpen(false);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setErrorMessage('');
        setIsDropdownOpen(false);
      } else {
        setErrorMessage(data?.error || 'Gagal mengubah password');
      }
    } catch (error) {
      setErrorMessage('Terjadi kesalahan jaringan. Cek koneksi Anda.');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (!user) return <div className="p-8">Memuat dashboard...</div>;

  return (
    <div className="flex h-screen bg-gray-100">
      
      <aside className="w-64 bg-white shadow-md flex flex-col z-20">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-blue-600">Admin Panel</h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link 
            href="/dashboard/admin" 
            className={`block px-4 py-2 rounded ${pathname === '/dashboard/admin' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            📋 Riwayat Absen
          </Link>
          <Link 
            href="/dashboard/admin/kelola_user" 
            className={`block px-4 py-2 rounded ${pathname === '/dashboard/admin/kelola_user' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            👥 Kelola User
          </Link>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        
        <header className="h-16 bg-white shadow-sm flex items-center justify-end px-8 z-10">
          <div className="relative">
            
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-3 focus:outline-none hover:bg-gray-50 p-2 rounded-md transition-colors"
            >
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                <p className="text-xs text-gray-500">{user.role}</p>
              </div>
              
              <svg className={`w-4 h-4 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-100 py-1 origin-top-right">
                <button 
                  onClick={() => {
                    setIsPasswordModalOpen(true);
                    setIsDropdownOpen(false);
                    setErrorMessage('');
                  }} 
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  🔒 Ganti Password
                </button>
                <div className="border-t border-gray-100 my-1"></div>
                <button 
                  onClick={handleLogout} 
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 font-medium hover:bg-red-50 transition-colors"
                >
                  🚪 Logout
                </button>
              </div>
            )}
            
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>

      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Ganti Password</h2>
            
            {errorMessage && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm font-medium rounded-md flex items-start gap-2">
                <span>⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              
              <div>
                <label className="block text-sm text-gray-600 mb-1 font-medium">Password Lama</label>
                <input 
                  type="password" 
                  required 
                  value={oldPassword} 
                  onChange={(e) => setOldPassword(e.target.value)} 
                  className={`w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none ${errorMessage.includes('lama') ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : 'border-gray-300 focus:border-blue-500'}`} 
                  placeholder="Ketik password saat ini..."
                />
              </div>

              <hr className="my-2 border-gray-100" />

              <div>
                <label className="block text-sm text-gray-600 mb-1 font-medium">Password Baru</label>
                <input 
                  type="password" 
                  required 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  className={`w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none ${errorMessage.includes('cocok') || errorMessage.includes('karakter') ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : 'border-gray-300 focus:border-blue-500'}`} 
                  placeholder="Minimal 6 karakter..."
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1 font-medium">Konfirmasi Password Baru</label>
                <input 
                  type="password" 
                  required 
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                  className={`w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none ${errorMessage.includes('cocok') ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : 'border-gray-300 focus:border-blue-500'}`} 
                  placeholder="Ketik ulang password baru..."
                />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-2">
                <button 
                  type="button" 
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setErrorMessage('');
                  }} 
                  className="px-4 py-2 bg-gray-200 text-gray-800 font-medium rounded hover:bg-gray-300 transition"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  disabled={passwordLoading} 
                  className="px-4 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition"
                >
                  {passwordLoading ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}