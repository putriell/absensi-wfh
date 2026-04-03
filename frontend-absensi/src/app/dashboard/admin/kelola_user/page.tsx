'use client';
import { useEffect, useState } from 'react';

export default function ManageUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('KARYAWAN'); 

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchUsers = async () => {
    const res = await fetch('http://localhost:4000/api/employees');
    const data = await res.json();
    if (data.data) setUsers(data.data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users
    .filter((u) => 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const handleOpenAdd = () => {
    setModalMode('add');
    setName('');
    setEmail('');
    setRole('KARYAWAN');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: any) => {
    setModalMode('edit');
    setCurrentUserId(user.id);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (modalMode === 'add') {
        const res = await fetch('http://localhost:4000/api/employees', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password: 'dexa123', role })
        });
        
        const result = await res.json();

        if (res.ok) {
          showToast('🎉 User berhasil ditambahkan!', 'success');
          setIsModalOpen(false);
          fetchUsers();
        } else {
          if (result.error?.toLowerCase().includes('duplicate') || res.status === 409) {
            showToast('⚠️ Email sudah ada dan nonaktif, aktifkan kembali dengan bantuan tim IT', 'error');
          } else {
            showToast(result.error || 'Gagal menambah user', 'error');
          }
        }
      } else {
        const res = await fetch(`http://localhost:4000/api/employees/${currentUserId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, role }) 
        });
        
        if (res.ok) {
          showToast('✅ Data user berhasil diperbarui!', 'success');
          setIsModalOpen(false);
          fetchUsers();
        } else {
          showToast('Gagal memperbarui data', 'error');
        }
      }
    } catch (error) {
      showToast('Terjadi kesalahan jaringan', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDeleteModal = (user: any) => {
    setUserToDelete(user);
    setIsDeleteModalOpen(true);
  };

  const executeDelete = async () => {
    if (!userToDelete) return;
    setLoading(true);
    const adminUser = JSON.parse(localStorage.getItem('user') || '{}');
    try {
      const res = await fetch(`http://localhost:4000/api/employees/${userToDelete.id}`, { 
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: adminUser.id || null })
      });
      if (res.ok) {
        showToast('🗑️ User berhasil dinonaktifkan.', 'success');
        fetchUsers();
      } else {
        showToast('Gagal menghapus user', 'error');
      }
    } catch (error) {
      showToast('Kesalahan jaringan', 'error');
    } finally {
      setLoading(false);
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto relative">
      {toast && (
        <div className={`fixed top-6 right-6 ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'} text-white px-6 py-4 rounded-lg shadow-2xl z-[100] flex items-center gap-3 animate-bounce`}>
          <span className="font-semibold">{toast.message}</span>
        </div>
      )}

      <h1 className="text-2xl font-bold mb-6 text-gray-800">Kelola User</h1>

      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
        <div className="p-4 border-b flex flex-col md:flex-row items-center justify-between bg-gray-50 gap-4">
          <div className="flex-1 w-full md:w-auto flex justify-start">
            <button onClick={handleOpenAdd} className="bg-blue-600 text-white px-5 py-2.5 rounded-md text-sm font-bold hover:bg-blue-700 transition shadow-sm w-full md:w-auto">
              + Tambah
            </button>
          </div>
          <div className="flex-1 w-full flex justify-center">
            <input type="text" placeholder="Cari nama atau email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full max-w-sm border border-gray-300 p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-sm text-gray-800"/>
          </div>
          <div className="flex-1 hidden md:block"></div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-white border-b">
              <tr>
                <th className="px-6 py-4 font-bold text-gray-700 whitespace-nowrap">No.</th> 
                <th className="px-6 py-4 font-bold text-gray-700 whitespace-nowrap">Nama</th>
                <th className="px-6 py-4 font-bold text-gray-700 whitespace-nowrap">Email</th>
                <th className="px-6 py-4 font-bold text-gray-700 whitespace-nowrap">Role</th>
                <th className="px-6 py-4 font-bold text-gray-700 text-center whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-gray-500 bg-gray-50 font-medium">
                    {searchQuery ? "Karyawan tidak ditemukan." : "Belum ada data karyawan."}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u, index) => (
                  <tr key={u.id} className="border-b hover:bg-blue-50 transition-colors">
                    <td className="px-6 py-4 text-gray-500 font-medium whitespace-nowrap">{index + 1}</td>
                    <td className="px-6 py-4 font-medium text-gray-900 capitalize whitespace-nowrap">{u.name}</td>
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{u.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${u.role === 'ADMIN' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-700'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <button onClick={() => handleOpenEdit(u)} className="bg-amber-500 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-amber-600 transition shadow-sm mr-2">Edit</button>
                      {u.role !== 'ADMIN' && (
                        <button onClick={() => handleOpenDeleteModal(u)} className="bg-red-500 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-red-600 transition shadow-sm">Hapus</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h2 className="text-gray-900 text-xl font-bold mb-4">{modalMode === 'add' ? 'Tambah User Baru' : 'Edit Data User'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1 font-medium">Nama Lengkap</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="text-gray-600 w-full border p-2 rounded focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1 font-medium">Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="text-gray-600 w-full border p-2 rounded focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1 font-medium">Hak Akses (Role)</label>
                <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full border border-gray-300 p-2 rounded-md outline-none text-gray-800 bg-white">
                  <option value="KARYAWAN">Karyawan</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
			  {modalMode === 'add' && (
                <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded border border-blue-100 mt-2">
                  *Password awal untuk user baru adalah: <b>dexa123</b> <br />
                  (User dapat mengganti password setelah login)
                </div>
              )}
              <div className="flex justify-end gap-3 mt-6 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-200 text-gray-800 font-medium rounded hover:bg-gray-300 transition">Batal</button>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition">{loading ? 'Menyimpan...' : 'Simpan Data'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-sm text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold mb-2 text-gray-800">Hapus Karyawan?</h2>
            <p className="text-gray-600 mb-8 text-sm">
              Apakah Anda yakin ingin menonaktifkan <b>{userToDelete?.name}</b>? Data absensi lama akan tetap tersimpan namun akun tidak bisa digunakan lagi.
            </p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setIsDeleteModalOpen(false)} disabled={loading} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-medium rounded hover:bg-gray-300 transition">Batal</button>
              <button onClick={executeDelete} disabled={loading} className="px-5 py-2.5 bg-red-600 text-white font-medium rounded hover:bg-red-700 transition">{loading ? 'Memproses...' : 'Ya, Hapus'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}