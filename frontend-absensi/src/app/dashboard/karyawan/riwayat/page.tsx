'use client';
import { useEffect, useState } from 'react';

const DAFTAR_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export default function RiwayatBulananPage() {
  const [bulan, setBulan] = useState(new Date().getMonth() + 1);
  const [tahun, setTahun] = useState(new Date().getFullYear());
  const [userId, setUserId] = useState<string | null>(null);
  
  const [semuaRiwayat, setSemuaRiwayat] = useState<any[]>([]);
  const [riwayatTerfilter, setRiwayatTerfilter] = useState<any[]>([]);

  const currentYear = new Date().getFullYear();
  const daftarTahun = Array.from({ length: 5 }, (_, index) => currentYear - index);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.id) {
      setUserId(user.id);
      fetchSemuaData(user.id);
    }
  }, []);

  const fetchSemuaData = async (id: string) => {
    const res = await fetch(` http://localhost:4000/api/attendance?userId=${id}`);
    const json = await res.json();
    if (json.data) {
      setSemuaRiwayat(json.data);
      filterData(json.data, bulan, tahun); 
    }
  };

  const filterData = (data: any[], selectedBulan: number, selectedTahun: number) => {
    const hasil = data.filter((item) => {
      const date = new Date(item.created_at);
      return (date.getMonth() + 1) === selectedBulan && date.getFullYear() === selectedTahun;
    });
    setRiwayatTerfilter(hasil);
  };

  const handleCari = () => {
    filterData(semuaRiwayat, bulan, tahun);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Riwayat Absensi Bulanan</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4 items-end justify-between">
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-2/3">
          <div className="flex-1">
            <label className="block text-sm text-gray-600 mb-1 font-medium">Bulan</label>
            <select 
              value={bulan} 
              onChange={(e) => setBulan(Number(e.target.value))} 
              className="w-full border border-gray-300 p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700 bg-white"
            >
              {DAFTAR_BULAN.map((namaBulan, index) => (
                <option key={index} value={index + 1}>{namaBulan}</option>
              ))}
            </select>
          </div>
          
          <div className="flex-1">
            <label className="block text-sm text-gray-600 mb-1 font-medium">Tahun</label>
            <select 
              value={tahun} 
              onChange={(e) => setTahun(Number(e.target.value))} 
              className="w-full border border-gray-300 p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700 bg-white"
            >
              {daftarTahun.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <button 
          onClick={handleCari} 
          className="w-full md:w-auto bg-blue-600 text-white px-8 py-2.5 rounded-md hover:bg-blue-700 font-medium transition shadow-sm flex items-center justify-center gap-2"
        >
          🔍 Cari Data
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 font-bold text-gray-700 w-16">No.</th>
                <th className="px-6 py-4 font-bold text-gray-700">Tanggal</th>
                <th className="px-6 py-4 font-bold text-gray-700">Clock in</th>
                <th className="px-6 py-4 font-bold text-gray-700">Clock out</th>
                <th className="px-6 py-4 font-bold text-gray-700 text-center">Foto Bukti</th>
              </tr>
            </thead>
            <tbody>
              {riwayatTerfilter.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-500 bg-gray-50 font-medium">
                    Tidak ada data absensi di bulan ini.
                  </td>
                </tr>
              ) : (
                riwayatTerfilter.map((item, index) => (
                  <tr key={item.id} className="border-b hover:bg-blue-50 transition-colors">
                  
                    <td className="px-6 py-4 font-medium text-gray-600">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-800">
                      {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-green-700 font-bold">
                      {new Date(item.created_at).toLocaleTimeString('id-ID')} WIB
                    </td>
                
                    <td className="px-6 py-4 text-red-600 font-bold">
                      {item.clock_out_at ? (
                        `${new Date(item.clock_out_at).toLocaleTimeString('id-ID')} WIB`
                      ) : (
                        <span className="italic text-gray-400 font-normal">Belum Clock Out</span>
                      )}
                    </td>

                
                    <td className="px-6 py-4 text-center">
                      <a 
                        href={item.photo_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 font-medium hover:underline bg-blue-50 border border-blue-100 px-4 py-2 rounded-md transition"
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
      </div>
    </div>
  );
}