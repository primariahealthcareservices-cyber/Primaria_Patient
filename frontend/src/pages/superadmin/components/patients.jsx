import React, { useState } from 'react';
import { Users, UserPlus, Search, Edit, Trash2 } from 'lucide-react';

const Patients = () => {
  const [patients, setPatients] = useState([
    { id: 1, name: "Rahul Sharma", age: 34, gender: "Male", phone: "9876543210", disease: "Diabetes", status: "Active" },
    { id: 2, name: "Priya Patel", age: 27, gender: "Female", phone: "8765432109", disease: "Hypertension", status: "Active" },
    { id: 3, name: "Amit Kumar", age: 45, gender: "Male", phone: "7654321098", disease: "Asthma", status: "Inactive" },
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [newPatient, setNewPatient] = useState({ name: "", age: "", gender: "", phone: "", disease: "" });

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRegister = () => {
    setPatients([...patients, { ...newPatient, id: patients.length + 1, status: "Active" }]);
    setNewPatient({ name: "", age: "", gender: "", phone: "", disease: "" });
    setShowRegisterForm(false);
    alert("Patient registered successfully!");
  };

  return (
    <div className="p-8 bg-gray-950 min-h-screen text-gray-100">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Users className="text-emerald-500" /> Patients Management
          </h1>
          <p className="text-gray-400">Total Patients: <span className="font-bold text-white">{patients.length}</span></p>
        </div>
        <button 
          onClick={() => setShowRegisterForm(true)}
          className="bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <UserPlus /> Register New Patient
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-3.5 text-gray-500" />
        <input
          type="text"
          placeholder="Search patients..."
          className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-12 py-3 focus:outline-none focus:border-emerald-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Register Form Modal */}
      {showRegisterForm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-8 rounded-2xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">Register New Patient</h2>
            <input type="text" placeholder="Full Name" className="w-full mb-4 p-3 bg-gray-800 rounded-lg" 
              value={newPatient.name} onChange={(e) => setNewPatient({...newPatient, name: e.target.value})} />
            <div className="grid grid-cols-2 gap-4 mb-4">
              <input type="number" placeholder="Age" className="p-3 bg-gray-800 rounded-lg"
                value={newPatient.age} onChange={(e) => setNewPatient({...newPatient, age: e.target.value})} />
              <select className="p-3 bg-gray-800 rounded-lg" 
                value={newPatient.gender} onChange={(e) => setNewPatient({...newPatient, gender: e.target.value})}>
                <option value="">Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <input type="text" placeholder="Phone Number" className="w-full mb-4 p-3 bg-gray-800 rounded-lg"
              value={newPatient.phone} onChange={(e) => setNewPatient({...newPatient, phone: e.target.value})} />
            <input type="text" placeholder="Disease/Condition" className="w-full mb-6 p-3 bg-gray-800 rounded-lg"
              value={newPatient.disease} onChange={(e) => setNewPatient({...newPatient, disease: e.target.value})} />

            <div className="flex gap-4">
              <button onClick={handleRegister} className="flex-1 bg-emerald-600 py-3 rounded-xl">Register</button>
              <button onClick={() => setShowRegisterForm(false)} className="flex-1 bg-gray-700 py-3 rounded-xl">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Patients Table */}
      <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800">
        <table className="w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="p-4 text-left">Patient ID</th>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Age</th>
              <th className="p-4 text-left">Gender</th>
              <th className="p-4 text-left">Phone</th>
              <th className="p-4 text-left">Condition</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPatients.map(patient => (
              <tr key={patient.id} className="border-t border-gray-800 hover:bg-gray-800/50">
                <td className="p-4">P{patient.id.toString().padStart(4, '0')}</td>
                <td className="p-4 font-medium">{patient.name}</td>
                <td className="p-4">{patient.age}</td>
                <td className="p-4">{patient.gender}</td>
                <td className="p-4">{patient.phone}</td>
                <td className="p-4">{patient.disease}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs ${patient.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                    {patient.status}
                  </span>
                </td>
                <td className="p-4 flex justify-center gap-3">
                  <button className="text-blue-400 hover:text-blue-500"><Edit size={18} /></button>
                  <button className="text-red-400 hover:text-red-500"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Patients;