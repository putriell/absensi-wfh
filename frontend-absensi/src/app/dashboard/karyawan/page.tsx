'use client';
import { useEffect, useState } from 'react';

export default function KaryawanDashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<any | null>(null);

  const [isClockOutModalOpen, setIsClockOutModalOpen] = useState(false);
  const [clockOutTargetId, setClockOutTargetId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000); 
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.id) {
      setUserId(user.id);
      fetchHistory(user.id);
    }
  }, []);

const fetchHistory = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:4000/api/attendance?userId=${id}`);
      const json = await res.json();
      
      if (json.data) {
        const sortedData = json.data.sort((a: any, b: any) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        
        const batasBawah = new Date();
        batasBawah.setDate(batasBawah.getDate() - 7); 
        batasBawah.setHours(0, 0, 0, 0); 
        const batasAtas = new Date();
        batasAtas.setHours(23, 59, 59, 999);

        const dataMingguan = sortedData.filter((record: any) => {
          const tanggalAbsen = new Date(record.created_at);
          return tanggalAbsen >= batasBawah && tanggalAbsen <= batasAtas; 
        });
        setHistory(dataMingguan);

        const todayStr = new Date().toLocaleDateString('id-ID'); 
        const recordHariIni = sortedData.find((record: any) => 
          new Date(record.created_at).toLocaleDateString('id-ID') === todayStr
        );
        
        setTodayAttendance(recordHariIni || null);
      }
    } catch (error) {
      console.error("Gagal menarik data riwayat", error);
    }
  };

  const handleClockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !userId) return alert('Pilih foto bukti WFH terlebih dahulu!');
    
    setLoading(true);
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('userId', userId);

    try {
      const res = await fetch('http://localhost:4000/api/attendance', { method: 'POST', body: formData });
      const responseText = await res.text(); 
      let data;
      try { data = JSON.parse(responseText); } catch (e) {
        alert("Terjadi error sistem. Cek Console.");
        setLoading(false); return;
      }

      if (res.ok) {
        showToast('🎉 Berhasil Clock In! Selamat Bekerja.');
        setFile(null);
        fetchHistory(userId); 
      } else {
        alert(`Gagal Clock In: ${data?.error}`);
      }
    } catch (err) {
      alert('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenClockOutModal = (attendanceId: number) => {
    setClockOutTargetId(attendanceId);
    setIsClockOutModalOpen(true);
  };

  const executeClockOut = async () => {
    if (!clockOutTargetId) return;
    
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:4000/api/attendance/${clockOutTargetId}`, { method: 'PUT' });
      if (res.ok) {
        showToast('✅ Berhasil Clock Out! Selamat beristirahat.');
        fetchHistory(userId!); 
        setIsClockOutModalOpen(false); 
      } else {
        alert('Gagal Clock Out');
      }
    } catch (error) {
      alert('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto relative">
      
      {toastMessage && (
        <div className="fixed top-6 right-6 bg-green-600 text-white px-6 py-4 rounded-lg shadow-2xl z-[100] flex items-center gap-3 transition-all animate-bounce">
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}

      <h1 className="text-2xl font-bold mb-6 text-gray-800">Absensi Hari Ini</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mb-8">
        
        {!todayAttendance ? (
          <>
            <h2 className="text-lg font-semibold mb-4 text-gray-700">Lakukan Clock In</h2>
            <form onSubmit={handleClockIn} className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1 w-full">
                <label className="block mb-2 text-sm font-medium text-gray-600">Upload Foto Bukti WFH</label>
                <input 
                  type="file" accept="image/*" capture="environment" required
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500 
                  file:mr-4 file:py-2.5 file:px-4 file:rounded-md file:border 
                  file:border-blue-100 file:text-sm file:font-semibold 
                  file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 
                  border border-gray-200 rounded-md outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
                />
              </div>
              <button type="submit" disabled={loading} className="w-full md:w-auto bg-blue-600 text-white px-8 py-[11px] rounded hover:bg-blue-700 font-medium transition shadow-sm">
                {loading ? 'Memproses...' : '⏱️ Clock In'}
              </button>
            </form>
          </>
        ) : !todayAttendance.clock_out_at ? (
          <div className="flex flex-col items-center justify-center p-8 bg-green-50 border border-green-200 rounded-lg text-center transition-all">
            <span className="text-4xl mb-3">✅</span>
            <h2 className="text-2xl font-bold text-green-800 mb-1">Status: Sedang Bekerja</h2>
            <p className="text-green-700 mb-8 text-sm">
              Anda berhasil Clock In pada jam <b>{new Date(todayAttendance.created_at).toLocaleTimeString('id-ID')}</b> WIB. Selamat bekerja!
            </p>

            <button 
              onClick={() => handleOpenClockOutModal(todayAttendance.id)} 
              className="bg-red-500 text-white px-8 py-3 rounded-md hover:bg-red-600 font-bold shadow-md transition transform hover:scale-105 flex items-center gap-2"
            >
              🔴 Lakukan Clock Out
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-8 bg-blue-50 border border-blue-200 rounded-lg text-center transition-all">
            <span className="text-5xl mb-4">🏠</span>
            <h2 className="text-2xl font-bold text-blue-800 mb-2">Jam Kerja Selesai!</h2>
            <p className="text-blue-600 mb-8">
              Terima kasih atas kerja keras Anda hari ini. Selamat beristirahat dan sampai jumpa besok!
            </p>
            
            <div className="flex gap-6 bg-white px-8 py-4 rounded-lg shadow-sm border border-blue-100">
              <div className="text-center">
                <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Masuk</p>
                <p className="font-bold text-green-600 text-lg">{new Date(todayAttendance.created_at).toLocaleTimeString('id-ID')}</p>
              </div>
              <div className="border-l border-gray-200"></div>
              <div className="text-center">
                <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Pulang</p>
                <p className="font-bold text-red-600 text-lg">{new Date(todayAttendance.clock_out_at).toLocaleTimeString('id-ID')}</p>
              </div>
            </div>
          </div>
        )}

      </div>

      <h2 className="text-xl font-bold mb-4 text-gray-800">Riwayat Absensi (7 hari terakhir)</h2>
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
        <table className="min-w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-700 w-12">No.</th>
              <th className="px-6 py-4 font-bold text-gray-700">Tanggal</th>
              <th className="px-6 py-4 font-bold text-gray-700">Clock In</th>
              <th className="px-6 py-4 font-bold text-gray-700">Clock Out</th>
              <th className="px-6 py-4 font-bold text-gray-700 text-center">Foto Bukti</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr><td colSpan={5} className="text-center p-6 text-gray-500 bg-gray-50">Belum ada riwayat absensi dalam 7 hari terakhir.</td></tr>
            ) : (
              history.map((record, index) => (
                <tr key={record.id} className="border-b hover:bg-blue-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-600">{index + 1}</td>
                  <td className="px-6 py-4 font-medium text-gray-800">
                    {new Date(record.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-green-600 font-medium">{new Date(record.created_at).toLocaleTimeString('id-ID')} WIB</td>
                  <td className="px-6 py-4 text-red-600 font-medium">
                    {record.clock_out_at ? `${new Date(record.clock_out_at).toLocaleTimeString('id-ID')} WIB` : <span className="italic text-gray-400">Belum Clock Out</span>}
                  </td>
                  <td className="px-6 py-4 text-center">
                      <a 
                        href={record.photo_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 font-medium hover:underline bg-blue-50 border border-blue-100 px-4 py-2 rounded-md transition inline-block"
                      >
                        Lihat Foto
                      </a>
                    </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isClockOutModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm text-center">
            
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold mb-2 text-gray-800">Konfirmasi Clock out</h2>
            <p className="text-gray-600 mb-8 text-sm">
              Apakah Anda yakin ingin menyelesaikan pekerjaan hari ini? Aksi ini tidak dapat dibatalkan.
            </p>

            <div className="flex justify-center gap-3">
              <button 
                onClick={() => setIsClockOutModalOpen(false)} 
                disabled={loading}
                className="px-5 py-2.5 bg-gray-200 text-gray-800 font-medium rounded hover:bg-gray-300 transition"
              >
                Batal
              </button>
              <button 
                onClick={executeClockOut} 
                disabled={loading}
                className="px-5 py-2.5 bg-red-600 text-white font-medium rounded hover:bg-red-700 transition flex items-center gap-2"
              >
                {loading ? 'Memproses...' : 'Ya, Clock Out'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}