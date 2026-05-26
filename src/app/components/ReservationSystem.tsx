import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, Clock, User, Phone, X, Check, Coffee } from "lucide-react";

interface Reservation {
  tableId: number;
  date: string;
  time: string;
  name: string;
  phone: string;
}

const TOTAL_TABLES = 10;
const SEATS_PER_TABLE = 4;

export function ReservationSystem() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Load reservations from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("pimm-reservations");
    if (stored) {
      setReservations(JSON.parse(stored));
    } else {
      // Add sample reservations for demo
      const sampleReservations: Reservation[] = [
        { tableId: 2, date: "2026-05-12", time: "18:00", name: "Sophie Laurent", phone: "+33 1 23 45 67 89" },
        { tableId: 5, date: "2026-05-12", time: "19:30", name: "Marco Rossi", phone: "+39 06 1234 5678" },
        { tableId: 8, date: "2026-05-11", time: "20:00", name: "Emma Wilson", phone: "+44 20 7123 4567" },
      ];
      setReservations(sampleReservations);
      localStorage.setItem("pimm-reservations", JSON.stringify(sampleReservations));
    }
  }, []);

  const isTableReserved = (tableId: number) => {
    if (!selectedDate || !selectedTime) return false;
    return reservations.some(
      (r) => r.tableId === tableId && r.date === selectedDate && r.time === selectedTime
    );
  };

  const handleReservation = () => {
    if (!selectedTable || !selectedDate || !selectedTime || !name || !phone) {
      alert("Please fill in all fields");
      return;
    }

    if (isTableReserved(selectedTable)) {
      alert("This table is already reserved for the selected date and time");
      return;
    }

    const newReservation: Reservation = {
      tableId: selectedTable,
      date: selectedDate,
      time: selectedTime,
      name,
      phone,
    };

    const updatedReservations = [...reservations, newReservation];
    setReservations(updatedReservations);
    localStorage.setItem("pimm-reservations", JSON.stringify(updatedReservations));

    // Show confirmation
    setShowConfirmation(true);

    // Reset form after 2 seconds
    setTimeout(() => {
      setShowConfirmation(false);
      setSelectedTable(null);
      setSelectedDate("");
      setSelectedTime("");
      setName("");
      setPhone("");
    }, 3000);
  };

  const availableTables = selectedDate && selectedTime
    ? Array.from({ length: TOTAL_TABLES }, (_, i) => i + 1).filter(id => !isTableReserved(id)).length
    : TOTAL_TABLES;

  const today = new Date().toISOString().split('T')[0];

  return (
    <section id="reservation" className="min-h-screen py-20 px-4 relative overflow-hidden">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-[#0a0a0a] to-black" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-red-600/5 rounded-full blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="font-serif italic text-6xl md:text-7xl text-red-600 mb-4">Reserve Your Table</h2>
          <p className="text-[#f5f5f0]/60 tracking-wide">Experience refined coffee culture</p>
          <p className="text-red-600 mt-4">
            {availableTables} of {TOTAL_TABLES} tables available
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Table Selection Grid */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="backdrop-blur-xl bg-white/5 p-8 rounded-2xl border border-red-600/20"
          >
            <h3 className="text-red-600 mb-6 tracking-wide">Select Your Table</h3>
            <p className="text-[#f5f5f0]/60 text-sm mb-6">Each table seats {SEATS_PER_TABLE} guests</p>

            <div className="grid grid-cols-5 gap-4">
              {Array.from({ length: TOTAL_TABLES }, (_, i) => i + 1).map((tableId) => {
                const isReserved = isTableReserved(tableId);
                const isSelected = selectedTable === tableId;

                return (
                  <motion.button
                    key={tableId}
                    onClick={() => !isReserved && setSelectedTable(tableId)}
                    disabled={isReserved}
                    className={`
                      relative aspect-square rounded-xl flex items-center justify-center transition-all duration-300
                      ${isReserved
                        ? 'bg-red-500/20 border-2 border-red-500/50 cursor-not-allowed'
                        : isSelected
                          ? 'bg-red-600 border-2 border-red-600 shadow-[0_0_30px_rgba(220,38,38,0.6)]'
                          : 'bg-white/5 border-2 border-red-600/30 hover:border-red-600 hover:bg-red-600/10 hover:shadow-[0_0_20px_rgba(220,38,38,0.3)]'
                      }
                    `}
                    whileHover={!isReserved ? { scale: 1.05 } : {}}
                    whileTap={!isReserved ? { scale: 0.95 } : {}}
                  >
                    <Coffee className={`w-6 h-6 ${isReserved ? 'text-red-400' : isSelected ? 'text-white' : 'text-red-600'}`} />
                    <span className={`absolute bottom-1 right-2 text-xs ${isReserved ? 'text-red-400' : isSelected ? 'text-white' : 'text-[#f5f5f0]/60'}`}>
                      {tableId}
                    </span>
                    {isReserved && (
                      <div className="absolute inset-0 flex items-center justify-center bg-red-500/10 rounded-xl">
                        <X className="w-8 h-8 text-red-500" />
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Reservation Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="backdrop-blur-xl bg-white/5 p-8 rounded-2xl border border-red-600/20"
          >
            <h3 className="text-red-600 mb-6 tracking-wide">Reservation Details</h3>

            <div className="space-y-6">
              {/* Date */}
              <div>
                <label className="flex items-center gap-2 text-[#f5f5f0]/80 mb-2">
                  <Calendar className="w-4 h-4 text-red-600" />
                  Date
                </label>
                <input
                  type="date"
                  min={today}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-red-600/30 rounded-lg text-[#f5f5f0] focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all"
                />
              </div>

              {/* Time */}
              <div>
                <label className="flex items-center gap-2 text-[#f5f5f0]/80 mb-2">
                  <Clock className="w-4 h-4 text-red-600" />
                  Time
                </label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-red-600/30 rounded-lg text-[#f5f5f0] focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all"
                >
                  <option value="">Select a time</option>
                  {["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "19:30", "20:00", "20:30", "21:00"].map(time => (
                    <option key={time} value={time} className="bg-[#0a0a0a]">{time}</option>
                  ))}
                </select>
              </div>

              {/* Name */}
              <div>
                <label className="flex items-center gap-2 text-[#f5f5f0]/80 mb-2">
                  <User className="w-4 h-4 text-red-600" />
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-4 py-3 bg-white/5 border border-red-600/30 rounded-lg text-[#f5f5f0] placeholder:text-[#f5f5f0]/30 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="flex items-center gap-2 text-[#f5f5f0]/80 mb-2">
                  <Phone className="w-4 h-4 text-red-600" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-4 py-3 bg-white/5 border border-red-600/30 rounded-lg text-[#f5f5f0] placeholder:text-[#f5f5f0]/30 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all"
                />
              </div>

              {/* Submit Button */}
              <motion.button
                onClick={handleReservation}
                disabled={!selectedTable || !selectedDate || !selectedTime || !name || !phone}
                className="w-full py-4 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_30px_rgba(220,38,38,0.4)] transition-all duration-300"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Confirm Reservation
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] p-12 rounded-2xl border-2 border-red-600 text-center max-w-md mx-4 shadow-[0_0_60px_rgba(220,38,38,0.5)]"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <Check className="w-10 h-10 text-white" />
              </motion.div>
              <h3 className="text-3xl font-serif italic text-red-600 mb-4">Reservation Confirmed!</h3>
              <p className="text-[#f5f5f0]/80 mb-2">Table {selectedTable}</p>
              <p className="text-[#f5f5f0]/60">{selectedDate} at {selectedTime}</p>
              <p className="text-[#f5f5f0]/60 mt-4">See you soon, {name}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
