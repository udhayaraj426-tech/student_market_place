import React, { useState } from 'react';
import GlassCard from '../components/GlassCard';
import { Upload, AlertCircle, Check, Send } from 'lucide-react';

export default function ShareResource({ token, onNavigate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('ACADEMIC');
  const [condition, setCondition] = useState('GOOD');
  const [availabilityPeriod, setAvailabilityPeriod] = useState('1 Semester');
  
  // Custom flags
  const [isDonation, setIsDonation] = useState(false);
  const [isPassDown, setIsPassDown] = useState(false);
  const [lookingFor, setLookingFor] = useState('');
  
  // File upload state
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState(''); // external url fallback
  
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!title || !description || !availabilityPeriod) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('condition', condition);
      formData.append('availabilityPeriod', availabilityPeriod);
      formData.append('isDonation', isDonation);
      formData.append('isPassDown', isPassDown);
      formData.append('lookingFor', lookingFor);

      if (imageFile) {
        formData.append('imageFile', imageFile);
      } else if (imageUrl) {
        formData.append('imageUrl', imageUrl);
      }

      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setSuccess(true);
        setTimeout(() => {
          onNavigate('dashboard');
        }, 2000);
      }
    } catch (err) {
      setError('Connection failure while uploading resource.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      <div>
        <h2 className="text-2xl font-extrabold text-white">Share a Resource</h2>
        <p className="text-xs text-slate-400 mt-1">Pool your books, notes, and devices to support the campus ecosystem.</p>
      </div>

      <GlassCard className="border border-brand-ice border-opacity-30 shadow-glass-glow">
        
        {success && (
          <div className="mb-5 p-4 rounded-xl bg-emerald-500 bg-opacity-15 border border-emerald-500 border-opacity-35 text-xs text-emerald-400 text-center font-bold flex items-center justify-center gap-2">
            <Check size={16} /> Listing created successfully! Redirecting...
          </div>
        )}

        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-500 bg-opacity-15 border border-red-500 border-opacity-30 flex items-start gap-2 text-xs text-red-400">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Title */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Resource Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. fx-991EX Scientific Calculator"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description *</label>
            <textarea
              required
              placeholder="Provide information on version, usage history, and pick-up details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl glass-input text-xs cursor-pointer"
              >
                <option value="ACADEMIC">Academic / Books</option>
                <option value="ELECTRONICS">Electronics</option>
                <option value="PROJECT_COMPONENTS">Project Components</option>
                <option value="HOSTEL_ESSENTIALS">Hostel Essentials</option>
                <option value="SPORTS">Sports Equipment</option>
              </select>
            </div>

            {/* Condition */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Condition *</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl glass-input text-xs cursor-pointer"
              >
                <option value="NEW">New (Unopened)</option>
                <option value="LIKE_NEW">Like New</option>
                <option value="GOOD">Good / Normal Wear</option>
                <option value="FAIR">Fair / Heavily Used</option>
              </select>
            </div>

            {/* Availability */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Availability Period *</label>
              <input
                type="text"
                required
                placeholder="e.g. 1 Semester, 2 Weeks"
                value={availabilityPeriod}
                onChange={(e) => setAvailabilityPeriod(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>
          </div>

          {/* Toggle Flags */}
          <div className="py-2.5 border-y border-brand-blue border-opacity-35 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center gap-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isDonation}
                onChange={(e) => {
                  setIsDonation(e.target.checked);
                  if (e.target.checked) setAvailabilityPeriod('Permanent');
                }}
                className="w-4.5 h-4.5 rounded border-slate-800 bg-slate-900 text-brand-ice cursor-pointer focus:ring-0"
              />
              <div>
                <span className="text-xs font-bold text-white block">List in Donation Corner</span>
                <span className="text-[10px] text-slate-400">Permanently donate this item to a junior</span>
              </div>
            </label>

            <label className="flex items-center gap-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isPassDown}
                onChange={(e) => setIsPassDown(e.target.checked)}
                className="w-4.5 h-4.5 rounded border-slate-800 bg-slate-900 text-brand-ice cursor-pointer focus:ring-0"
              />
              <div>
                <span className="text-xs font-bold text-white block">Semester Pass-Down</span>
                <span className="text-[10px] text-slate-400">Add to the dedicated final-year pass down hub</span>
              </div>
            </label>
          </div>

          {/* Swap lookingFor */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Looking For (Optional Exchange Barter)</label>
            <input
              type="text"
              placeholder="e.g. Python book, Arduino kit"
              value={lookingFor}
              onChange={(e) => setLookingFor(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
            />
            <span className="text-[9px] text-slate-500 mt-1 block">Specify what item you would accept as a swap proposal.</span>
          </div>

          {/* File Image Upload */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Resource Image Upload</label>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* File Input */}
              <div className="flex items-center justify-center border border-dashed border-slate-700 hover:border-brand-ice rounded-xl p-4.5 transition-colors cursor-pointer relative bg-brand-dark bg-opacity-30">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setImageFile(e.target.files[0]);
                      setImageUrl('');
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="text-center">
                  <Upload size={22} className="mx-auto text-slate-400 mb-1.5" />
                  <span className="text-xs font-bold text-slate-300 block">
                    {imageFile ? imageFile.name : 'Select Image File'}
                  </span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">PNG, JPG up to 5MB</span>
                </div>
              </div>

              {/* Text URL Fallback */}
              <div className="flex flex-col justify-center">
                <label className="block text-[9px] font-semibold text-slate-400 mb-1.5">Or paste external image URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/... or base64"
                  value={imageUrl}
                  disabled={imageFile !== null}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-[11px] disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-ice to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 disabled:opacity-50"
          >
            <Send size={14} /> {loading ? 'Uploading listing...' : 'Post Listing'}
          </button>

        </form>

      </GlassCard>
    </div>
  );
}
