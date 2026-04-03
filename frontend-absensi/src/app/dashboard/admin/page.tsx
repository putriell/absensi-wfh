'use client';
import { useEffect, useState } from 'react';

export default function AdminAttendancePage() {
  const [attendances, setAttendances] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all');  

  useEffect(() => {
    fetch('http://localhost:4000/api/attendance')
      .then((res) => res.json())
      .then((data) => {
        if (data.data) {
          setAttendances(data.data);
          setFilteredData(data.data);
        }
      });
  }, []);

  useEffect(() => {
    let result = attendances;

    if (searchQuery) {
      const lowerCaseQuery = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.employee_name?.toLowerCase().includes(lowerCaseQuery) ||
        item.employee_email?.toLowerCase().includes(lowerCaseQuery)
      );
    }

    const now = new Date();
    if (dateFilter === 'today') {
      result = result.filter(item => {
        const itemDate = new Date(item.created_at);
        return itemDate.toDateString() === now.toDateString();
      });
    } else if (dateFilter === 'week') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      result = result.filter(item => new Date(item.created_at) >= sevenDaysAgo);
    } else if (dateFilter === 'month') {
      result = result.filter(item => {
        const itemDate = new Date(item.created_at);
        return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
      });
    }

    result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    setFilteredData(result);
  }, [searchQuery, dateFilter, attendances]);

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Data Attendance Karyawan</h1>
      
      {/* KOTAK FILTER & PENCARIAN */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4 justify-between items-end">
        
        {/* Kolom Pencarian */}
        <div className="w-full md:w-1/2">
          <label className="block text-sm font-medium text-gray-600 mb-1">Cari Karyawan</label>
          <input 
            type="text" 
            placeholder="Ketik nama atau email..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border border-gray-300 p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-800"
          />
        </div>

        {/* Dropdown Filter Tanggal */}
        <div className="w-full md:w-1/3">
          <label className="block text-sm font-medium text-gray-600 mb-1">Filter Waktu</label>
          <select 
            value={dateFilter} 
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full border border-gray-300 p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-800 bg-white"
          >
            <option value="all">Semua Waktu</option>
            <option value="today">Hari Ini</option>
            <option value="week">7 Hari Terakhir</option>
            <option value="month">Bulan Ini</option>
          </select>
        </div>

      </div>

      {/* TABEL DATA */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
        <table className="min-w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-700 w-12">No.</th>
              <th className="px-6 py-4 font-bold text-gray-700">Tanggal</th>
              <th className="px-6 py-4 font-bold text-gray-700">Nama Karyawan</th>
              <th className="px-6 py-4 font-bold text-gray-700">Clock In</th>
              <th className="px-6 py-4 font-bold text-gray-700">Clock Out</th>
              <th className="px-6 py-4 font-bold text-gray-700 text-center">Bukti WFH</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500 font-medium bg-gray-50">
                  Data absensi tidak ditemukan.
                </td>
              </tr>
            ) : (
              filteredData.map((item, index) => (
                <tr key={item.id} className="border-b hover:bg-blue-50 transition-colors">
                  
                  {/* 1. Nomor Urut */}
                  <td className="px-6 py-4 font-medium text-gray-600">
                    {index + 1}
                  </td>

                  {/* 2. Tanggal */}
                  <td className="px-6 py-4 font-medium text-gray-800">
                    {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </td>

                  {/* 3. Nama */}
                  <td className="px-6 py-4 font-semibold text-gray-900 capitalize">
                    {item.employee_name}
                  </td>
                  
                  {/* 4. Jam Clock In */}
                  <td className="px-6 py-4 text-green-700 font-bold">
                    {new Date(item.created_at).toLocaleTimeString('id-ID')} WIB
                  </td>
                  
                  {/* 5. Jam Clock Out */}
                  <td className="px-6 py-4 text-red-600 font-bold">
                    {item.clock_out_at ? (
                      `${new Date(item.clock_out_at).toLocaleTimeString('id-ID')} WIB`
                    ) : (
                      <span className="italic text-gray-400 font-normal text-center"> - </span>
                    )}
                  </td>
                  
                  {/* 6. Bukti WFH */}
                  <td className="px-6 py-4 text-center">
                    <a 
                      href={item.photo_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 font-medium hover:text-blue-800 hover:underline bg-blue-50 px-4 py-2 border border-blue-100 rounded-md transition inline-block"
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
  );
}