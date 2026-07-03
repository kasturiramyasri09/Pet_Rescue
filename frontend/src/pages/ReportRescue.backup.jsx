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

      <div className="mx-auto mt-10 max-w-4xl px-4 pb-16">
        <div className="space-y-6">
          {submitted && (
            <div className="rounded-2xl border border-[#9DE1D6] bg-[#E6F6F2] p-4 text-[#0C5B55]">
              {strings.success}
            </div>
          )}
          {error && (
            <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Section 1: Report Information */}
            <div className="space-y-6 rounded-2xl bg-[#F8FAF9] p-6">
              <h3 className="text-lg font-semibold text-[#1F2E2F] border-b pb-2">Report Information</h3>
              
              <div>
                <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="title">
                  Report Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="E.g., 'Friendly Golden Retriever Found Near Central Park'"
                  className={`mt-2 w-full rounded-2xl border ${errors.title ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                />
                {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
                <p className="mt-1 text-xs text-gray-500">Be specific to help others identify the pet</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="report_date">
                    {variant === 'lost' ? 'Date Lost *' : 'Date Found *'}
                  </label>
                  <input
                    type="date"
                    id="report_date"
                    name="report_date"
                    value={formData.report_date}
                    onChange={handleChange}
                    required
                    className={`mt-2 w-full rounded-2xl border ${errors.report_date ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                  />
                  {errors.report_date && <p className="mt-1 text-sm text-red-600">{errors.report_date}</p>}
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="location">
                    {variant === 'lost' ? 'Last Seen Location *' : 'Found Location *'}
                  </label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    placeholder="E.g., Near Central Park, 5th Avenue"
                    className={`mt-2 w-full rounded-2xl border ${errors.location ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                  />
                  {errors.location && <p className="mt-1 text-sm text-red-600">{errors.location}</p>}
                </div>
              </div>
            </div>

            {/* Section 2: Pet Information */}
            <div className="space-y-6 rounded-2xl bg-[#F8FAF9] p-6">
              <h3 className="text-lg font-semibold text-[#1F2E2F] border-b pb-2">Pet Information</h3>
              
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="pet_type">
                    Animal Type *
                  </label>
                  <select
                    id="pet_type"
                    name="pet_type"
                    value={formData.pet_type}
                    onChange={handleChange}
                    required
                    className={`mt-2 w-full rounded-2xl border ${errors.pet_type ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                  >
                    <option value="">Select type</option>
                    {petTypes.map((type) => (
                      <option key={type} value={type.toLowerCase()}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {errors.pet_type && <p className="mt-1 text-sm text-red-600">{errors.pet_type}</p>}
                </div>
                
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="species">
                    Species *
                  </label>
                  <select
                    id="species"
                    name="species"
                    value={formData.species}
                    onChange={handleChange}
                    required
                    className={`mt-2 w-full rounded-2xl border ${errors.species ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                  >
                    <option value="">Select species</option>
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Bird">Bird</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="pet_name">
                    Pet's Name
                  </label>
                  <input
                    id="pet_name"
                    name="pet_name"
                    type="text"
                    value={formData.pet_name || ''}
                    onChange={handleChange}
                    placeholder="If known, otherwise leave blank"
                    className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="breed">
                    Breed
                  </label>
                <input
                  id="breed"
                  name="breed"
                  type="text"
                  value={formData.breed || ''}
                  onChange={handleChange}
                  placeholder="e.g., Golden Retriever, Persian, etc."
                  className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="color">
                  Color(s)
                </label>
                <input
                  id="color"
                  name="color"
                  type="text"
                  value={formData.color || ''}
                  onChange={handleChange}
                  placeholder="e.g., Brown and white"
                  className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                />
              </div>
              
              <div>
                <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="age">
                  Approximate Age
                </label>
                <input
                  id="age"
                  name="age"
                  type="text"
                  value={formData.age || ''}
                  onChange={handleChange}
                  placeholder="e.g., 2 years, Puppy, Senior"
                  className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="gender">
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
              >
                <option value="Unknown">Unknown</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="description">
                {variant === 'lost' ? 'Distinguishing Features/Description *' : 'Description of Found Pet *'}
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                placeholder={variant === 'lost' 
                  ? 'Describe any unique markings, collar, tags, or identifying features...' 
                  : 'Describe the pet and any notable features or behaviors...'}
                className={`mt-2 w-full rounded-2xl border ${errors.description ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
              />
              {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
            </div>
          </div>

          {/* Section 3: Contact Information */}
          <div className="space-y-6 rounded-2xl bg-[#F8FAF9] p-6">
            <h3 className="text-lg font-semibold text-[#1F2E2F] border-b pb-2">Contact Information</h3>
            
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="contact_name">
                  Your Name *
                </label>
                <input
                  id="contact_name"
                  name="contact_name"
                  type="text"
                  value={formData.contact_name}
                  onChange={handleChange}
                  required
                  placeholder="Your full name"
                  className={`mt-2 w-full rounded-2xl border ${errors.contact_name ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                />
                {errors.contact_name && <p className="mt-1 text-sm text-red-600">{errors.contact_name}</p>}
              </div>
              
              <div>
                <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="contact_phone">
                  Phone Number *
                </label>
                <input
                  id="contact_phone"
                  name="contact_phone"
                  type="tel"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  required
                  placeholder="+1 (___) ___-____"
                  className={`mt-2 w-full rounded-2xl border ${errors.contact_phone ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                />
                {errors.contact_phone && <p className="mt-1 text-sm text-red-600">{errors.contact_phone}</p>}
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="contact_email">
                Email Address
              </label>
              <input
                id="contact_email"
                name="contact_email"
                type="email"
                value={formData.contact_email}
                onChange={handleChange}
                placeholder="your.email@example.com"
                className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
              />
            </div>
          </div>

          {/* Section 4: Additional Details */}
          <div className="space-y-6 rounded-2xl bg-[#F8FAF9] p-6">
            <h3 className="text-lg font-semibold text-[#1F2E2F] border-b pb-2">
              {variant === 'lost' ? 'Additional Information' : 'Found Pet Details'}
            </h3>
            
            <div>
              <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="details">
                {variant === 'lost' 
                  ? 'Any additional information that might help find your pet' 
                  : 'Any additional details about where and how you found this pet'}
              </label>
              <textarea
                id="details"
                name="details"
                value={formData.details}
                onChange={handleChange}
                rows={3}
                placeholder={variant === 'lost' 
                  ? 'E.g., Last seen with a red collar, responds to the name...' 
                  : 'E.g., Found near the park entrance, seemed scared but friendly...'}
                className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1F2E2F] block mb-2" htmlFor="image">
                Upload Photo
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-[#E3E6E5] rounded-2xl">
                <div className="space-y-1 text-center">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label
                      htmlFor="image-upload"
                      className="relative cursor-pointer bg-white rounded-md font-medium text-[#1A8D84] hover:text-[#0C5B55] focus-within:outline-none"
                    >
                      <span>Upload a file</span>
                      <input 
                        id="image-upload" 
                        name="image-upload" 
                        type="file" 
                        className="sr-only" 
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const base64 = await convertFileToBase64(file);
                            setFormData(prev => ({ ...prev, image_url: base64 }));
                          }
                        }}
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, GIF up to 5MB
                  </p>
                </div>
              </div>
              {formData.image_url && (
                <div className="mt-2 flex items-center text-sm text-green-600">
                  <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Image uploaded successfully
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-2xl bg-[#1A8D84] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0C5B55] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A8D84] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting...
                </>
              ) : (
                <>{strings.cta}</>
              )}
            </button>
          </div>
          </form>
        </div>
      </div>
              <textarea
                id="details"
                name="details"
                required
                value={formData.details || ''}
                onChange={handleChange}
                rows={5}
                placeholder={strings.desc}
                className={`mt-2 w-full rounded-2xl border ${errors.details ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] resize-none`}
              />
              {errors.details && <p className="mt-1 text-sm text-red-600">{errors.details}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="report_date">
                    Report Date *
                  </label>
                  <input
                    id="report_date"
                    name="report_date"
                    type="date"
                    required
                    value={formData.report_date || new Date().toISOString().split('T')[0]}
                    onChange={handleChange}
                    max={new Date().toISOString().split('T')[0]}
                    className={`mt-2 w-full rounded-2xl border ${errors.report_date ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                  />
                  {errors.report_date && <p className="mt-1 text-sm text-red-600">{errors.report_date}</p>}
                </div>
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="age">
                    Age (years)
                  </label>
                  <input
                    id="age"
                    name="age"
                    type="number"
                    min="0"
                    max="30"
                    value={formData.age || ''}
                    onChange={handleChange}
                    placeholder="Pet's age"
                    className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                  />
                </div>
              </div>
              <div className="grid gap-4">
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="contact_name">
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
                    className={`mt-2 w-full rounded-2xl border ${errors.contact_name ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                  />
                  {errors.contact_name && <p className="mt-1 text-sm text-red-600">{errors.contact_name}</p>}
                </div>
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="contact_phone">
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
                    className={`mt-2 w-full rounded-2xl border ${errors.contact_phone ? 'border-red-500' : 'border-[#E3E6E5]'} bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]`}
                  />
                  {errors.contact_phone && <p className="mt-1 text-sm text-red-600">{errors.contact_phone}</p>}
                </div>
                <div>
                  <label className="text-sm font-semibold text-[#1F2E2F]" htmlFor="contact_email">
                    Email Address
                  </label>
                  <input
                    id="contact_email"
                    name="contact_email"
                    type="email"
                    value={formData.contact_email || ''}
                    onChange={handleChange}
                    placeholder="your.email@example.com"
                    className="mt-2 w-full rounded-2xl border border-[#E3E6E5] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                  />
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

