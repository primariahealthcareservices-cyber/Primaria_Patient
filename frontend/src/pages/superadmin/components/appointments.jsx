import React, { useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Search,
  Edit,
  Trash2
} from 'lucide-react';

const Appointments = () => {
  const [appointments, setAppointments] = useState([
    {
      id: 1,
      patientName: "Rahul Sharma",
      doctorName: "Dr. Ramesh",
      department: "Cardiology",
      date: "2026-07-10",
      time: "10:00 AM",
      status: "Confirmed"
    },
    {
      id: 2,
      patientName: "Priya Patel",
      doctorName: "Dr. Suresh",
      department: "Neurology",
      date: "2026-07-11",
      time: "11:30 AM",
      status: "Pending"
    },
    {
      id: 3,
      patientName: "Amit Kumar",
      doctorName: "Dr. Mahesh",
      department: "General Medicine",
      date: "2026-07-12",
      time: "02:00 PM",
      status: "Completed"
    }
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);

  const [newAppointment, setNewAppointment] = useState({
    patientName: "",
    doctorName: "",
    department: "",
    date: "",
    time: "",
    status: "Pending"
  });

  const filteredAppointments = appointments.filter(
    (appointment) =>
      appointment.patientName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      appointment.doctorName
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  const handleAppointment = () => {
    setAppointments([
      ...appointments,
      {
        ...newAppointment,
        id: appointments.length + 1
      }
    ]);

    setNewAppointment({
      patientName: "",
      doctorName: "",
      department: "",
      date: "",
      time: "",
      status: "Pending"
    });

    setShowAppointmentForm(false);
    alert("Appointment created successfully!");
  };

  return (
    <div className="p-8 bg-gray-950 min-h-screen text-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Calendar className="text-blue-500" />
            Appointments Management
          </h1>
          <p className="text-gray-400">
            Total Appointments :
            <span className="font-bold text-white ml-2">
              {appointments.length}
            </span>
          </p>
        </div>

        <button
          onClick={() => setShowAppointmentForm(true)}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <CalendarPlus />
          Create Appointment
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-3.5 text-gray-500" />

        <input
          type="text"
          placeholder="Search by patient or doctor..."
          className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-12 py-3 focus:outline-none focus:border-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Appointment Modal */}
      {showAppointmentForm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-8 rounded-2xl w-full max-w-lg">
            <h2 className="text-2xl font-bold mb-6">
              Create Appointment
            </h2>

            <input
              type="text"
              placeholder="Patient Name"
              className="w-full mb-4 p-3 bg-gray-800 rounded-lg"
              value={newAppointment.patientName}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  patientName: e.target.value
                })
              }
            />

            <input
              type="text"
              placeholder="Doctor Name"
              className="w-full mb-4 p-3 bg-gray-800 rounded-lg"
              value={newAppointment.doctorName}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  doctorName: e.target.value
                })
              }
            />

            <input
              type="text"
              placeholder="Department"
              className="w-full mb-4 p-3 bg-gray-800 rounded-lg"
              value={newAppointment.department}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  department: e.target.value
                })
              }
            />

            <div className="grid grid-cols-2 gap-4 mb-4">
              <input
                type="date"
                className="p-3 bg-gray-800 rounded-lg"
                value={newAppointment.date}
                onChange={(e) =>
                  setNewAppointment({
                    ...newAppointment,
                    date: e.target.value
                  })
                }
              />

              <input
                type="time"
                className="p-3 bg-gray-800 rounded-lg"
                value={newAppointment.time}
                onChange={(e) =>
                  setNewAppointment({
                    ...newAppointment,
                    time: e.target.value
                  })
                }
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleAppointment}
                className="flex-1 bg-blue-600 py-3 rounded-xl"
              >
                Save Appointment
              </button>

              <button
                onClick={() => setShowAppointmentForm(false)}
                className="flex-1 bg-gray-700 py-3 rounded-xl"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Appointment Table */}
      <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800">
        <table className="w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="p-4 text-left">Appointment ID</th>
              <th className="p-4 text-left">Patient Name</th>
              <th className="p-4 text-left">Doctor</th>
              <th className="p-4 text-left">Department</th>
              <th className="p-4 text-left">Date</th>
              <th className="p-4 text-left">Time</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredAppointments.map((appointment) => (
              <tr
                key={appointment.id}
                className="border-t border-gray-800 hover:bg-gray-800/50"
              >
                <td className="p-4">
                  A{appointment.id.toString().padStart(4, "0")}
                </td>

                <td className="p-4 font-medium">
                  {appointment.patientName}
                </td>

                <td className="p-4">
                  {appointment.doctorName}
                </td>

                <td className="p-4">
                  {appointment.department}
                </td>

                <td className="p-4">
                  {appointment.date}
                </td>

                <td className="p-4">
                  {appointment.time}
                </td>

                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      appointment.status === "Confirmed"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : appointment.status === "Pending"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-blue-500/20 text-blue-400"
                    }`}
                  >
                    {appointment.status}
                  </span>
                </td>

                <td className="p-4 flex justify-center gap-3">
                  <button className="text-blue-400 hover:text-blue-500">
                    <Edit size={18} />
                  </button>

                  <button className="text-red-400 hover:text-red-500">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Appointments;