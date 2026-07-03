import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { submitReport } from '../api/petAPI';

const heroImages = {
  lost: 'https://images.unsplash.com/photo-1525253013412-55c1a69a5738?auto=format&fit=crop&w=1600&q=80',
  found: 'https://images.unsplash.com/photo-1467839024528-ac3042ac0ae7?auto=format&fit=crop&w=1600&q=80',
};

const petTypes = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Farm Animal', 'Other'];

const timelineSteps = [
  'Upload evidence & last seen details',
  'Verified NGO matches geo-team',
  'Family / rescuer contacted instantly',
  'Medical & adoption partners alerted',
];

const ReportRescue = () => {
  const { search } = useLocation();
  const navigate = useNavigate();
  const queryType = new URLSearchParams(search).get('type');
  const variant = queryType === 'found' ? 'found' : 'lost';

  const strings = useMemo(
    () => ({
      lost: {
        label: 'Report Lost',
        subheading: 'Share last-seen intel so our NGO partners can mobilize quickly.',
        badge: 'Missing Alert',
        place: 'Where was your friend last seen?',
        desc: 'Describe markings, collar, injuries, or any unique behaviors.',
        cta: 'Submit Lost Report',
        success: 'We received your report. Keep your phone nearby; our coordinator will reach out shortly.',
      },
      found: {
        label: 'Report Found',
        subheading: 'Tell us where and how you rescued the animal so we can reunite them.',
        badge: 'Safe & Found',
        place: 'Where is the animal currently sheltered?',
        desc: 'Share temperament, medical needs, and any identifying details.',
        cta: 'Submit Found Report',
        success: 'Thank you for stepping in. We’re alerting local families and NGOs right away.',
      },
    }),
    []
  )[variant];

  const [formData, setFormData] = useState({
    report_type: queryType === 'found' ? 'Found' : 'Lost',
    title: '',
    pet_name: '',
    species: 'dog',
    pet_type: 'dog',
    breed: '',
    color: '',
    age: '',
    gender: 'Unknown',
    description: '',
    details: '',
    location: '',
    report_date: new Date().toISOString().split('T')[0],
    last_seen_date: new Date().toISOString().split('T')[0],
    contact_name: '',
    contact_phone: '',
    contact_email: '',
    image_url: ''
  });

  const [errors, setErrors] = useState({});

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle checkbox inputs
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
      return;
    }
    
    // Handle all other inputs
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Required fields validation
    if (!formData.title || formData.title.trim() === '') {
      newErrors.title = 'Title is required';
    }
    if (!formData.location || formData.location.trim() === '') {
      newErrors.location = 'Location is required';
    }
    if (!formData.contact_name || formData.contact_name.trim() === '') {
      newErrors.contact_name = 'Contact name is required';
    }
    if (!formData.contact_phone) {
      newErrors.contact_phone = 'Contact phone is required';
    } else if (!/^\+?[0-9\s-]{10,}$/.test(formData.contact_phone)) {
      newErrors.contact_phone = 'Please enter a valid phone number';
    }
    if (!formData.report_date) {
      newErrors.report_date = 'Report date is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Validate form
    if (!validateForm()) {
      console.log('Form validation failed', errors);
      setLoading(false);
      return;
    }
    
    try {
      console.log('Form data before submission:', formData);
      
      // Prepare report data with all required fields
      const reportData = {
        report_type: variant === 'found' ? 'Found' : 'Lost', // Use the variant from URL to ensure correct type
        title: formData.title,
        pet_name: formData.pet_name || 'Unknown',
        species: formData.species || 'dog',
        breed: formData.breed || 'Unknown',
        color: formData.color || 'Unknown',
        age: formData.age ? parseInt(formData.age) : 0,
        gender: formData.gender || 'Unknown',
        description: formData.description || formData.details || 'No additional details provided',
        location: formData.location,
        report_date: formData.report_date || formData.last_seen_date || new Date().toISOString().split('T')[0],
        contact_name: formData.contact_name,
        contact_phone: formData.contact_phone,
        contact_email: formData.contact_email || '',
        image_url: formData.image_url || null
      };
      
      console.log('Current variant:', variant);
      console.log('Report type being sent:', reportData.report_type);
      
      console.log('Submitting report with data:', reportData);

      // Submit the report
      const response = await submitReport(reportData);
      console.log('Server response:', response);

      if (response && (response.success || response.report_id || response.id)) {
        // Reset form
        setFormData({
          report_type: queryType === 'found' ? 'Found' : 'Lost',
          title: '',
          pet_name: '',
          species: 'dog',
          breed: '',
          color: '',
          age: '',
          gender: 'Unknown',
          details: '',
          location: '',
          last_seen_date: new Date().toISOString().split('T')[0],
          contact_name: '',
          contact_phone: '',
          contact_email: '',
          image_url: ''
        });
        
        // Redirect to My Reports page immediately after successful submission
        navigate('/my-reports');
      } else {
        throw new Error(response?.message || 'Failed to submit report. Please try again.');
      }
    } catch (err) {
      console.error('Error submitting report:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      setError(err.response?.data?.message || err.message || 'Error submitting report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-16 min-h-screen bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF]">
      <section
        className="relative mx-auto mt-8 flex max-w-5xl flex-col overflow-hidden rounded-[32px] bg-[#081E1B] text-white shadow-[0_30px_80px_rgba(8,30,27,0.45)]"
        style={{
          backgroundImage: `linear-gradient(120deg, rgba(8,30,27,0.85), rgba(8,30,27,0.4)), url(${heroImages[variant]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="relative z-10 px-8 py-10 md:px-12 md:py-14">
          <div className="flex flex-wrap items-center gap-4 text-sm uppercase tracking-[0.5em] text-white/80">
            <span>{strings.badge}</span>
            <span className="h-px w-16 bg-white/40" />
            <span>NGO verified · 24/7 desk</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <Link
              to="/report?type=lost"
              className={`rounded-full px-4 py-2 font-semibold transition ${
                variant === 'lost' ? 'bg-white text-[#0C2B2C]' : 'bg-white/20 text-white backdrop-blur hover:bg-white/35'
              }`}
            >
              Report Lost
            </Link>
            <Link
              to="/report?type=found"
              className={`rounded-full px-4 py-2 font-semibold transition ${
                variant === 'found' ? 'bg-white text-[#0C2B2C]' : 'bg-white/20 text-white backdrop-blur hover:bg-white/35'
              }`}
            >
              Report Found
            </Link>
          </div>
          <h1 className="mt-8 text-4xl font-semibold leading-tight md:text-5xl">{strings.label}</h1>
          <p className="mt-4 max-w-3xl text-lg text-white/90">{strings.subheading}</p>
          <div className="mt-8 grid gap-4 text-sm text-white/80 md:grid-cols-4">
            {timelineSteps.map((step) => (
              <div key={step} className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
                {step}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 grid max-w-6xl gap-8 px-4 pb-16 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-[32px] bg-white/95 p-6 shadow-[0_20px_45px_rgba(12,43,44,0.12)] backdrop-blur login-fade">
          {submitted && (
            <div className="mb-6 rounded-2xl border border-[#9DE1D6] bg-[#E6F6F2] px-4 py-3 text-[#0C5B55]">
              {strings.success}
            </div>
          )}
          {error && (
            <div className="mb-6 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8" noValidate>
            {/* Title Field */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="title">
                Report Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Enter a descriptive title for your report"
                className={`w-full rounded-2xl border ${errors.title ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
              />
              {errors.title && <p className="text-sm text-red-600">{errors.title}</p>}
            </div>
            
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="petType">
                  Animal type *
                </label>
                <select
                  id="pet_type"
                  name="pet_type"
                  value={formData.pet_type}
                  onChange={handleChange}
                  required
                  className={`w-full rounded-2xl border ${errors.pet_type ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                >
                  <option value="">Select type</option>
                  {petTypes.map((type) => (
                    <option key={type} value={type.toLowerCase()}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors.pet_type && <p className="text-sm text-red-600">{errors.pet_type}</p>}
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="species">
                  Species *
                </label>
                <select
                  id="species"
                  name="species"
                  value={formData.species}
                  onChange={handleChange}
                  required
                  className={`w-full rounded-2xl border ${errors.species ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                >
                  <option value="">Select species</option>
                  <option value="Dog">Dog</option>
                  <option value="Cat">Cat</option>
                  <option value="Bird">Bird</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="petName">
                  Pet name
                </label>
                <input
                  id="pet_name"
                  name="pet_name"
                  type="text"
                  value={formData.pet_name || ''}
                  onChange={handleChange}
                  placeholder="Enter pet's name (if known)"
                  className="w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                />
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="breed">
                  Breed
                </label>
                <input
                  id="breed"
                  name="breed"
                  type="text"
                  value={formData.breed || ''}
                  onChange={handleChange}
                  placeholder="e.g., Golden Retriever, Persian, etc."
                  className="w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="color">
                  Color *
                </label>
                <input
                  id="color"
                  name="color"
                  type="text"
                  required
                  value={formData.color || ''}
                  onChange={handleChange}
                  placeholder="e.g., Black & White, Brown, etc."
                  className={`w-full rounded-2xl border ${errors.color ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                />
                {errors.color && <p className="text-sm text-red-600">{errors.color}</p>}
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="gender">
                  Gender *
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="age">
                  Age (years)
                </label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="0"
                  step="0.5"
                  value={formData.age || ''}
                  onChange={handleChange}
                  placeholder="Pet's age"
                  className="w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                />
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="location">
                  Location *
                </label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  required
                  value={formData.location || ''}
                  onChange={handleChange}
                  placeholder="Where is the animal currently sheltered?"
                  className={`w-full rounded-2xl border ${errors.location ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                />
                {errors.location && <p className="text-sm text-red-600">{errors.location}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="details">
                Details *
              </label>
              <textarea
                id="details"
                name="details"
                required
                value={formData.details || ''}
                onChange={handleChange}
                rows={5}
                placeholder="Share temperament, medical needs, and any identifying details."
                className={`w-full rounded-2xl border ${errors.details ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] resize-none`}
              />
              {errors.details && <p className="text-sm text-red-600">{errors.details}</p>}
            </div>

            {/* Contact Information */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="contact_name">
                  Your Name *
                </label>
                <input
                  id="contact_name"
                  name="contact_name"
                  type="text"
                  value={formData.contact_name || ''}
                  onChange={handleChange}
                  required
                  placeholder="Your full name"
                  className={`w-full rounded-2xl border ${errors.contact_name ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                />
                {errors.contact_name && <p className="text-sm text-red-600">{errors.contact_name}</p>}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="contact_email">
                    Email Address
                  </label>
                  <input
                    id="contact_email"
                    name="contact_email"
                    type="email"
                    value={formData.contact_email || ''}
                    onChange={handleChange}
                    placeholder="your.email@example.com"
                    className="w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="contact_phone">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="contact_phone"
                    name="contact_phone"
                    type="tel"
                    value={formData.contact_phone || ''}
                    onChange={handleChange}
                    required
                    placeholder="Your phone number"
                    className={`w-full rounded-2xl border ${errors.contact_phone ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                  />
                  {errors.contact_phone && <p className="text-sm text-red-600">{errors.contact_phone}</p>}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="image_url">
                Image URL
              </label>
              <input
                type="url"
                id="image_url"
                name="image_url"
                value={formData.image_url || ''}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
              />
              <p className="mt-1 text-xs text-gray-500">Enter a direct URL to the pet's image</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#1A8D84] px-4 py-3 font-semibold text-white shadow-lg shadow-[#1A8D84]/30 transition hover:-translate-y-0.5 hover:bg-[#15766E] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#95DED6] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : strings.cta}
            </button>
          </form>
        </div>

        <aside className="space-y-6">
          <div className="rounded-[28px] border border-[#E6ECEB] bg-white/80 p-6 shadow-[0_10px_30px_rgba(12,43,44,0.08)] backdrop-blur">
            <p className="text-sm uppercase tracking-[0.4em] text-[#7B8A92]">Need help?</p>
            <h3 className="mt-3 text-2xl font-semibold text-[#0C2B2C]">24/7 coordinator desk</h3>
            <p className="mt-3 text-sm text-[#4A5562]">Give us a call if the animal requires immediate medical care.</p>
            <div className="mt-6 space-y-2 text-sm text-[#0C5B55]">
              <p>📞 +91 90000 90000</p>
              <p>📧 rescue@petrescue.org</p>
            </div>
            <div className="mt-6 rounded-2xl bg-[#F5FBF9] p-4 text-sm text-[#4A5562]">
              <p className="font-semibold text-[#0C2B2C]">Tips</p>
              <ul className="mt-2 space-y-2">
                <li>• Keep the animal safe, hydrated, away from traffic.</li>
                <li>• Don’t chase; use calm voice notes or treats.</li>
                <li>• Upload short videos if condition is critical.</li>
              </ul>
            </div>
          </div>

          <div className="rounded-[28px] border border-[#E6ECEB] bg-white/90 p-6 shadow-[0_10px_30px_rgba(12,43,44,0.08)] backdrop-blur login-slide-up">
            <p className="text-sm uppercase tracking-[0.3em] text-[#1A8D84]">Trusted NGOs</p>
            <ul className="mt-4 space-y-3 text-sm font-semibold text-[#0C2B2C]">
              <li className="rounded-2xl bg-[#F5FBF9] px-4 py-2">SafePaws Shelter · Hyderabad</li>
              <li className="rounded-2xl bg-[#F5FBF9] px-4 py-2">FarmKind Network · AP & TS</li>
              <li className="rounded-2xl bg-[#F5FBF9] px-4 py-2">UrbanTails Rescue · Bengaluru</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ReportRescue;

