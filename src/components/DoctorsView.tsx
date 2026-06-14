import React, { useState } from 'react';
import { Doctor } from '../types';
import { 
  Search, 
  Clock, 
  MapPin, 
  PhoneCall, 
  Stethoscope, 
  Sparkles, 
  X, 
  CalendarCheck, 
  CheckCircle,
  AlertCircle,
  Edit,
  Trash2
} from 'lucide-react';
import { FadeInUp, HoverScale } from './LayoutAnimationProvider';

interface DoctorsViewProps {
  doctors: Doctor[];
  onAddDoctor: (doc: Omit<Doctor, 'id'>) => void;
  onEditDoctor: (id: string, doc: Partial<Doctor>) => void;
  onDeleteDoctor: (id: string) => void;
}

export const DoctorsView: React.FC<DoctorsViewProps> = ({ doctors, onAddDoctor, onEditDoctor, onDeleteDoctor }) => {
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [specFilter, setSpecFilter] = useState('All');

  // Detailed Modal state
  const [activeDoctor, setActiveDoctor] = useState<Doctor | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientPetType, setClientPetType] = useState('Dogs');
  const [bookingDate, setBookingDate] = useState('');

  // Edit Doctor Modal/Form State
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [editName, setEditName] = useState('');
  const [editGender, setEditGender] = useState<'Male' | 'Female'>('Male');
  const [editSpec, setEditSpec] = useState('Surgery & Fracture Repair');
  const [editFrom, setEditFrom] = useState('09:00 AM');
  const [editTo, setEditTo] = useState('05:00 PM');
  const [editAddress, setEditAddress] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editIsAvailable, setEditIsAvailable] = useState(true);

  // Helper to open edit mode with pre-populated values
  const handleOpenEdit = (doc: Doctor) => {
    setEditingDoctor(doc);
    setEditName(doc.name.replace(/^Dr\.\s+/i, ''));
    setEditGender(doc.gender);
    setEditSpec(doc.specialization);
    setEditFrom(doc.timingFrom);
    setEditTo(doc.timingTo);
    setEditAddress(doc.address);
    setEditPhone(doc.phone);
    setEditImageUrl(doc.imageUrl);
    setEditDesc(doc.description);
    setEditIsAvailable(doc.isAvailable);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoctor) return;
    if (!editName.trim() || !editPhone.trim() || !editAddress.trim()) return;

    onEditDoctor(editingDoctor.id, {
      name: editName.trim().startsWith('Dr. ') ? editName.trim() : 'Dr. ' + editName.trim(),
      gender: editGender,
      specialization: editSpec,
      timingFrom: editFrom || '09:00 AM',
      timingTo: editTo || '05:00 PM',
      address: editAddress.trim(),
      phone: editPhone.trim(),
      imageUrl: editImageUrl.trim(),
      description: editDesc.trim(),
      isAvailable: editIsAvailable
    });

    setEditingDoctor(null);
  };

  // Add Doctor Modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [docName, setDocName] = useState('');
  const [docGender, setDocGender] = useState<'Male' | 'Female'>('Male');
  const [docSpec, setDocSpec] = useState('Surgery & Fracture Repair');
  const [docFrom, setDocFrom] = useState('09:00 AM');
  const [docTo, setDocTo] = useState('05:00 PM');
  const [docAddress, setDocAddress] = useState('');
  const [docPhone, setDocPhone] = useState('');
  const [docImageUrl, setDocImageUrl] = useState('');
  const [docDesc, setDocDesc] = useState('');

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !bookingDate) return;

    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setActiveDoctor(null);
      setClientName('');
      setBookingDate('');
    }, 4000);
  };

  const handleAddDoctorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !docPhone.trim() || !docAddress.trim()) return;

    // Default Avatar selection base
    const defaultFemale = 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400';
    const defaultMale = 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400';
    const finalImageUrl = docImageUrl.trim() || (docGender === 'Female' ? defaultFemale : defaultMale);

    onAddDoctor({
      name: docName.trim().startsWith('Dr. ') ? docName.trim() : 'Dr. ' + docName.trim(),
      imageUrl: finalImageUrl,
      isAvailable: true,
      timingFrom: docFrom || '09:00 AM',
      timingTo: docTo || '05:00 PM',
      address: docAddress.trim(),
      phone: docPhone.trim(),
      specialization: docSpec,
      gender: docGender,
      description: docDesc.trim() || `Experienced clinical veterinarian specializing in state-of-the-art diagnostics and therapeutics for pet companions oriented toward excellent surgical and recovery outturns.`
    });

    // Reset fields
    setIsAddOpen(false);
    setDocName('');
    setDocPhone('');
    setDocAddress('');
    setDocImageUrl('');
    setDocDesc('');
  };

  // Filter listings
  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          doc.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          doc.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Spec filter matches substring or full
    const matchesSpec = specFilter === 'All' || doc.specialization.toLowerCase().includes(specFilter.toLowerCase());
    return matchesSearch && matchesSpec;
  });

  return (
    <div className="space-y-6" id="doctors_view">
      {/* Header section with description */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            🩺 Veterinary Doctors
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Consult with our expert medical team for routine vaccinations, intensive diagnostic testing, or emergency critical surgical interventions.
          </p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 px-4.5 py-2.5 text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/15 duration-200 hover:-translate-y-0.5 cursor-pointer active:scale-95 whitespace-nowrap"
        >
          <Sparkles className="w-4.5 h-4.5 text-indigo-200 animate-pulse" />
          Add Doctor Profile
        </button>
      </div>

      {/* Advanced Filter Controls */}
      <div className="bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search doctors by name, specialization, or clinic address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 focus:bg-white dark:bg-slate-900 dark:focus:bg-slate-850 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 pl-9 pr-4 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/15 focus:outline-hidden"
          />
        </div>

        <div>
          <select 
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:outline-hidden"
          >
            <option value="All">All Specializations</option>
            <option value="Surgery">Surgery & Fracture Repair</option>
            <option value="Emergency">Emergency & Trauma Care</option>
            <option value="Exotic">Exotic Pets & Avian Medicine</option>
            <option value="Preventative">Preventative Care & Nutrition</option>
          </select>
        </div>
      </div>

      <div className="text-xs text-slate-400 px-1">
        Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{filteredDoctors.length}</span> certified medical staff
      </div>

      {/* Doctors profiles cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map((doc) => (
          <HoverScale key={doc.id} className="h-full">
            <div className="bg-white dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full space-y-4">
              <div className="space-y-4">
                {/* Doctor Headshot & Status Banner */}
                <div className="relative aspect-square sm:aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 shadow-xs border border-slate-150 dark:border-slate-800">
                  <img 
                    src={doc.imageUrl} 
                    alt={doc.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Absolute Status badging */}
                  <span className={`absolute top-3 right-3 text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border shadow-md flex items-center gap-1 ${doc.isAvailable ? 'bg-emerald-500/90 text-white border-emerald-400/20' : 'bg-slate-800/90 text-slate-400 border-slate-700'}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    {doc.isAvailable ? 'Online Available' : 'On Leave'}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white capitalize">
                      {doc.name}
                    </h3>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md ${doc.gender === 'Female' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/25' : 'bg-blue-500/10 text-blue-500 border border-blue-500/25'}`}>
                      {doc.gender}
                    </span>
                  </div>

                  <p className="text-xs text-indigo-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5" />
                    {doc.specialization}
                  </p>

                  <div className="space-y-1.5 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 text-xs text-slate-650 dark:text-slate-350">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>🕒 Consultation: <strong className="text-slate-800 dark:text-white">{doc.timingFrom} - {doc.timingTo}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span className="truncate">{doc.address}</span>
                    </div>
                    <div className="flex items-center gap-2 animate-pulse font-mono font-medium">
                      <PhoneCall className="w-4 h-4 text-slate-400" />
                      <span>{doc.phone}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Doctor Actions */}
              <div className="flex gap-2">
                <button 
                  onClick={() => setActiveDoctor(doc)}
                  className="flex-1 py-2.5 text-center bg-indigo-600 hover:bg-indigo-505 dark:bg-indigo-600 dark:hover:bg-indigo-550 text-white font-semibold text-xs rounded-xl hover:shadow-md cursor-pointer select-none"
                >
                  View Bio & Book
                </button>
                <button 
                  onClick={() => handleOpenEdit(doc)}
                  title="Edit details"
                  className="px-3.5 py-2 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500 text-amber-600 hover:text-white rounded-xl duration-150 cursor-pointer flex items-center justify-center shrink-0"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete ${doc.name}'s profile permanently?`)) {
                      onDeleteDoctor(doc.id);
                    }
                  }}
                  title="Remove Profile"
                  className="px-3.5 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl duration-150 cursor-pointer flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </HoverScale>
        ))}

        {filteredDoctors.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white dark:bg-slate-950/20 border border-slate-250 dark:border-slate-802 rounded-2xl">
            <Stethoscope className="w-12 h-12 text-slate-400 mx-auto stroke-1" />
            <p className="mt-2 text-slate-705 dark:text-slate-300 font-semibold">No specialized veterinarians located</p>
            <p className="text-xs text-slate-400 mt-1">Try broadening your specialization filter queries.</p>
          </div>
        )}
      </div>

      {/* Modal: View description & Schedule appointment */}
      {activeDoctor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all duration-300">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => {
                setActiveDoctor(null);
                setBookingSuccess(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-150 p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {bookingSuccess ? (
              <div className="text-center py-10 space-y-3.5">
                <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto animate-bounce" />
                <h3 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white">
                  Appointment Requested!
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Excellent! Booking request for <strong className="text-indigo-500">{clientName}</strong> with <strong className="text-white bg-slate-900 px-1.5 py-0.5 rounded-md font-sans">{activeDoctor.name}</strong> was submitted. One-time verification OTP code was dispatched to doctor logs.
                </p>
                <p className="text-[10px] text-amber-500 font-semibold animate-pulse hover:underline">
                  Redirecting back to veterinary panel...
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800/60 pb-4">
                  <img 
                    src={activeDoctor.imageUrl} 
                    alt={activeDoctor.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display font-black text-xl text-slate-900 dark:text-white">{activeDoctor.name}</h3>
                    <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest">{activeDoctor.specialization}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">Professional Narrative</p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-805">
                    {activeDoctor.description}
                  </p>
                </div>

                {/* Booking form */}
                <form onSubmit={handleBookingSubmit} className="space-y-3.5 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                  <p className="text-xs uppercase font-extrabold text-slate-400 tracking-wider flex items-center gap-1">
                    <CalendarCheck className="w-3.5 h-3.5 text-indigo-500" />
                    Virtual Booking Scheduler
                  </p>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Pet Owner Name *</label>
                    <input 
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g., Abdur Rehman"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden placeholder-slate-400 dark:placeholder-slate-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Pet Classification</label>
                      <select 
                        value={clientPetType}
                        onChange={(e) => setClientPetType(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                      >
                        <option value="Dogs">Dogs</option>
                        <option value="Cats">Cats</option>
                        <option value="Birds">Birds / Parrots</option>
                        <option value="Others">Others</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Appointment Date *</label>
                      <input 
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {!activeDoctor.isAvailable && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-550/25 text-amber-500 text-xs">
                      <AlertCircle className="w-4 h-4 flex-none animate-pulse" />
                      <span>Note: This doctor is currently on leave. Requests may experience queue delays.</span>
                    </div>
                  )}

                  <div className="flex gap-3 justify-end pt-3">
                    <button 
                      type="button"
                      onClick={() => setActiveDoctor(null)}
                      className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl"
                    >
                      Close
                    </button>
                    <button 
                      type="submit"
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
                    >
                      Schedule Consult
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Add Doctor Profile (Owner/Admin) */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all duration-300">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setIsAddOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-150 p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="font-display font-extrabold text-xl text-slate-900 dark:text-white flex items-center gap-2">
                🩺 Register New Veterinary Practitioner
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Enter certified medical practitioner qualifications to configure public-facing pet health schedules.
              </p>
            </div>

            <form onSubmit={handleAddDoctorSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Doctor Full Name *</label>
                  <input 
                    type="text"
                    required
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="e.g., Jamil Ahmed"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-755 dark:text-slate-350">Gender Selection</label>
                  <select 
                    value={docGender}
                    onChange={(e) => setDocGender(e.target.value as 'Male' | 'Female')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Medical Specialization Category *</label>
                <select 
                  value={docSpec}
                  onChange={(e) => setDocSpec(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                >
                  <option value="Surgery & Fracture Repair">Surgery & Fracture Repair</option>
                  <option value="Emergency & Trauma Care">Emergency & Trauma Care</option>
                  <option value="Exotic Pets & Avian Medicine">Exotic Pets & Avian Medicine</option>
                  <option value="Preventative Care & Nutrition">Preventative Care & Nutrition</option>
                  <option value="General Veterinary Practitioner">General Veterinary Practitioner</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-705 dark:text-slate-350">Available From *</label>
                  <input 
                    type="text"
                    required
                    value={docFrom}
                    onChange={(e) => setDocFrom(e.target.value)}
                    placeholder="e.g., 09:00 AM"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-705 dark:text-slate-350">Available Until *</label>
                  <input 
                    type="text"
                    required
                    value={docTo}
                    onChange={(e) => setDocTo(e.target.value)}
                    placeholder="e.g., 05:00 PM"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Contact Phone Number *</label>
                  <input 
                    type="text"
                    required
                    value={docPhone}
                    onChange={(e) => setDocPhone(e.target.value)}
                    placeholder="e.g., 03120002131"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350 flex justify-between items-center">
                    <span>Profile Portrait Image</span>
                    <span className="text-[10px] text-slate-400 font-normal">URL or local file Upload</span>
                  </label>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={docImageUrl}
                      onChange={(e) => setDocImageUrl(e.target.value)}
                      placeholder="Paste image URL or browse a file"
                      className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-hidden"
                    />
                    <input 
                      type="file" 
                      id="doc_add_jpg_browse"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            if (typeof reader.result === 'string') {
                              setDocImageUrl(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                    <label 
                      htmlFor="doc_add_jpg_browse"
                      className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl flex items-center justify-center cursor-pointer select-none active:scale-95 duration-150 shrink-0 select-none cursor-pointer"
                    >
                      Browse...
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Clinical Address Location *</label>
                <input 
                  type="text"
                  required
                  value={docAddress}
                  onChange={(e) => setDocAddress(e.target.value)}
                  placeholder="e.g., Block 2, Clifton Road, Karachi"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Professional Bio & Narrative</label>
                <textarea 
                  value={docDesc}
                  onChange={(e) => setDocDesc(e.target.value)}
                  placeholder="Describe accomplishments, certification credentials, or friendly service protocols..."
                  rows={3}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 resize-none focus:outline-hidden"
                />
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800/60">
                <button 
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-semibold rounded-xl"
                >
                  Submit Doctor Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Doctor Profile (Owner/Admin) */}
      {editingDoctor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all duration-300">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-in fade-in duration-200">
            <button 
              onClick={() => setEditingDoctor(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-150 p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="font-display font-extrabold text-xl text-slate-900 dark:text-white flex items-center gap-2">
                ✏️ Edit Vet Practitioner Profile
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Modify display details, contact numbers, and public consultation hours for this certified medical professional.
              </p>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Doctor Full Name *</label>
                  <input 
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="e.g., Jamil Ahmed"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-755 dark:text-slate-350">Gender Selection</label>
                  <select 
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value as 'Male' | 'Female')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Medical Specialization Category *</label>
                <select 
                  value={editSpec}
                  onChange={(e) => setEditSpec(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                >
                  <option value="Surgery & Fracture Repair">Surgery & Fracture Repair</option>
                  <option value="Emergency & Trauma Care">Emergency & Trauma Care</option>
                  <option value="Exotic Pets & Avian Medicine">Exotic Pets & Avian Medicine</option>
                  <option value="Preventative Care & Nutrition">Preventative Care & Nutrition</option>
                  <option value="General Veterinary Practitioner">General Veterinary Practitioner</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-705 dark:text-slate-350">Available From *</label>
                  <input 
                    type="text"
                    required
                    value={editFrom}
                    onChange={(e) => setEditFrom(e.target.value)}
                    placeholder="e.g., 09:00 AM"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-705 dark:text-slate-350">Available Until *</label>
                  <input 
                    type="text"
                    required
                    value={editTo}
                    onChange={(e) => setEditTo(e.target.value)}
                    placeholder="e.g., 05:00 PM"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Contact Phone Number *</label>
                  <input 
                    type="text"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="e.g., 03120002131"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350 flex justify-between items-center">
                    <span>Profile Portrait Image</span>
                    <span className="text-[10px] text-slate-400 font-normal">URL or upload</span>
                  </label>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={editImageUrl}
                      onChange={(e) => setEditImageUrl(e.target.value)}
                      placeholder="Paste link or browse file"
                      className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-450 focus:outline-hidden"
                    />
                    <input 
                      type="file" 
                      id="doc_edit_jpg_browse"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            if (typeof reader.result === 'string') {
                              setEditImageUrl(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                    <label 
                      htmlFor="doc_edit_jpg_browse"
                      className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl flex items-center justify-center cursor-pointer select-none active:scale-95 duration-150 shrink-0 select-none cursor-pointer"
                    >
                      Browse...
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Clinical Address Location *</label>
                <input 
                  type="text"
                  required
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="e.g., Block 2, Clifton Road, Karachi"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Professional Bio & Narrative</label>
                <textarea 
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Describe accomplishments, certification credentials..."
                  rows={3}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white resize-none focus:outline-hidden"
                />
              </div>

              {/* Attendance Availability Check */}
              <div className="flex items-center gap-2 py-1.5 border-t border-slate-100 dark:border-slate-800/40">
                <input 
                  type="checkbox"
                  id="edit_doc_available"
                  checked={editIsAvailable}
                  onChange={(e) => setEditIsAvailable(e.target.checked)}
                  className="w-4 h-4 text-indigo-650 border-slate-300 dark:border-slate-800 rounded-sm focus:ring-indigo-500"
                />
                <label htmlFor="edit_doc_available" className="text-xs font-semibold text-slate-700 dark:text-slate-350 cursor-pointer select-none">
                  Available for consults today (Mark On Leave if checked off)
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800/60">
                <button 
                  type="button"
                  onClick={() => setEditingDoctor(null)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-xl shadow-md"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
