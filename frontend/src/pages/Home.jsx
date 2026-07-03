import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosConfig';

// Hero images - only pet images (cat, dog, rabbit, duck, farm animals)
const heroImages = [
  {
    url: 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=1600&q=80',
    label: 'Dogs',
  },
  {
    url: 'https://images.unsplash.com/photo-1494256997604-768d1f608cac?auto=format&fit=crop&w=1600&q=80',
    label: 'Cats',
  },
  {
    url: 'https://th.bing.com/th/id/R.3b7b11a43e3bc0f06174f469bdb693cc?rik=j1QfPG8%2fUfM5Uw&riu=http%3a%2f%2f4.bp.blogspot.com%2f-oMtMrqJ6Dfc%2fU10Efi8AXPI%2fAAAAAAAACz4%2fyHXlPxllWL4%2fs1600%2fwhite_rabbit_hd_wallpapers_fullscreen_background.jpg&ehk=EmWlKhTFsW09lniv8NUDOxcpu28rAyvqvoY9P%2ba5QlQ%3d&risl=&pid=ImgRaw&r=0',
    label: 'Rabbits',
  },
  {
    url: 'https://wallpapers.com/images/hd/farm-animals-pictures-ibnbbj1leo2i13g1.jpg',
    label: 'Farm Animals',
  },
  {
    url: 'https://tse2.mm.bing.net/th/id/OIP.QeE8EwTcmrVDa9_xCJbl_AHaE8?rs=1&pid=ImgDetMain&o=7&rm=3',
    label: 'Ducks',
  },
];

const timelineSteps = [
  {
    title: 'Report Lost',
    description: 'Upload details, sightings, and last known location in minutes.',
    icon: (
      <svg className="w-8 h-8 text-[#1A8D84]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-7-5h.01M5 20h14a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v14a1 1 0 001 1z" />
      </svg>
    ),
  },
  {
    title: 'Report Found',
    description: 'Share photos, behavior, and where the animal is sheltered.',
    icon: (
      <svg className="w-8 h-8 text-[#D96E8A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
  {
    title: 'NGO Verification',
    description: 'Regional NGO partners validate each report and mobilize teams.',
    icon: (
      <svg className="w-8 h-8 text-[#0C5B55]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'Reunite / Adopt',
    description: 'Secure handover and adoption protocol for lasting homes.',
    icon: (
      <svg className="w-8 h-8 text-[#1A8D84]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 7H5a2 2 0 00-2 2v4a2 2 0 002 2h3l3 3V4L8 7zm8-3h3a2 2 0 012 2v4a2 2 0 01-2 2h-3l-3 3V4l3 3z" />
      </svg>
    ),
  },
];

const whatWeDoBullets = [
  'Verified lost & found workflows with evidence vaults.',
  'Inclusive support for pets, birds, and farm/working animals.',
  'NGO-backed handover, medical, and legal compliance.',
];

const adoptionPoints = [
  'Screening',
  'Safety',
  'Medical care',
  'Adoption process',
];

const adoptionProcessSteps = [
  { step: 1, title: 'Browse Available Pets', description: 'View pets ready for adoption' },
  { step: 2, title: 'Submit Adoption Request', description: 'Fill out adoption application' },
  { step: 3, title: 'NGO Verification', description: 'Background check and verification' },
  { step: 4, title: 'Meet & Greet', description: 'Visit and interact with the pet' },
  { step: 5, title: 'Final Approval', description: 'Complete adoption process' },
  { step: 6, title: 'Welcome Home', description: 'Take your new family member home' },
];

const ngoPartners = [
  { name: 'PETA India', website: 'https://www.petaindia.com', description: 'People for the Ethical Treatment of Animals' },
  { name: 'Blue Cross India', website: 'https://www.bluecross.org.in', description: 'Animal welfare organization' },
  { name: 'People For Animals', website: 'https://www.peopleforanimalsindia.org', description: 'Largest animal welfare organization in India' },
];

const testimonials = [
  {
    name: 'Ishita & Bruno',
    location: 'Hyderabad, India',
    comment:
      '“PetRescue matched us with Bruno in less than a week. Verified NGOs kept us informed, and the adoption felt safe, kind, and celebratory.”',
    avatar: 'https://images.unsplash.com/photo-1502720705749-3c92539cdd32?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Markus Rivera',
    location: 'Austin, USA',
    comment:
      '“Reporting a found dog was effortless. The team coordinated with the family, and the reunion was emotional. Trustworthy platform!”',
    avatar: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'NGO Ally Network',
    location: 'Across APAC',
    comment:
      '“We vet every case, upload medicals, and feel supported by the tech. 98% success rate is real because families stay engaged.”',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
  },
];

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [heroIndex, setHeroIndex] = useState(0);
  const [featuredPets, setFeaturedPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Fetch featured pets only if user is logged in
  useEffect(() => {
    if (isAuthenticated) {
      setLoadingPets(true);
      axiosInstance
        .get('/pets?limit=3')
        .then((response) => {
          setFeaturedPets(response.data?.pets || response.data || []);
        })
        .catch((error) => {
          console.error('Error fetching pets:', error);
        })
        .finally(() => {
          setLoadingPets(false);
        });
    }
  }, [isAuthenticated]);

  const handleAdoptClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      navigate('/login');
    }
  };

  return (
    <div className="pt-16 bg-[#F5FBF9] text-[#1F2933]">
      {/* HERO */}
      <section
        className="relative flex min-h-[90vh] items-center justify-center overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(120deg, rgba(8,38,36,0.8), rgba(8,38,36,0.4)), url(${heroImages[heroIndex].url})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#081E1B] via-transparent to-transparent" />
        <div className="relative z-10 max-w-5xl px-4 text-center text-white">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm uppercase tracking-[0.2em] text-[#FDF8EF]">
            <span role="img" aria-label="paw">
              🐾
            </span>
            trusted animal ally
          </p>
          <h1 className="font-semibold text-4xl leading-tight md:text-6xl">
            Help Our Friends Find Their Home
          </h1>
          <p className="mt-6 text-lg text-[#E5F9F4] md:text-xl">
            Rescue. Reunite. Revive — A trusted platform for every animal. We connect citizens with NGOs and medical
            partners to deliver rapid response, medical care, and loving adoptions.
          </p>
          <p className="mt-4 text-base text-[#FDF8EF]/90 md:text-lg">
            24/7 helpline · Multi-city coverage · Verified shelters & medical records
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to="/report?type=lost"
              className="rounded-xl bg-[#1A8D84] px-8 py-3 font-semibold text-[#FFF4E1] shadow-lg shadow-[#1A8D84]/30 transition hover:-translate-y-0.5"
            >
              Report Missing Animal
            </Link>
            <Link
              to="/report?type=found"
              className="rounded-xl border border-[#FFF4E1] px-8 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Report Found Animal
            </Link>
            <Link
              to={isAuthenticated ? "/browse" : "/login"}
              onClick={handleAdoptClick}
              className="rounded-xl border border-[#D96E8A] bg-transparent px-8 py-3 font-semibold text-[#FFF4E1] shadow-[0_0_25px_rgba(217,110,138,0.45)] transition hover:bg-[#D96E8A] hover:text-white"
            >
              Adopt a Pet
            </Link>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="bg-[#FFF4E1] py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-[#1A8D84]">How it works</p>
            <h2 className="mt-4 text-3xl font-semibold text-[#1C2C32]">Seamless Rescue Timeline</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-4">
            {timelineSteps.map((step, idx) => (
              <div key={step.title} className="relative rounded-3xl bg-white p-6 shadow-[0_20px_40px_rgba(12,91,85,0.09)]">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#E0F4F1] shadow-inner">
                  {step.icon}
                </div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#7B8A92]">Step 0{idx + 1}</p>
                <h3 className="mt-2 text-xl font-semibold text-[#0C2B2C]">{step.title}</h3>
                <p className="mt-3 text-sm text-[#4A5562]">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-12 lg:grid-cols-2">
            <div className="rounded-3xl bg-[#F5FBF9] p-8 shadow-[0_15px_45px_rgba(26,141,132,0.12)]">
              <p className="text-sm uppercase tracking-[0.3em] text-[#0C5B55]">Trusted by NGOs</p>
              <h3 className="mt-4 text-3xl font-semibold text-[#112022]">Verified partner cards</h3>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {['PAWS Foundation', 'Urban Trails', 'Safe Wings', 'FarmKind'].map((ngo) => (
                  <div key={ngo} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#0C2B2C] shadow">
                    {ngo}
                  </div>
                ))}
              </div>
              <div className="mt-8 rounded-2xl bg-white px-6 py-5 text-[#0C2B2C] shadow">
                <div className="flex flex-wrap items-center justify-between gap-4 text-center">
                  <div>
                    <p className="text-3xl font-bold text-[#1A8D84]">50+</p>
                    <p className="text-sm text-[#4A5562]">NGO Partners</p>
                  </div>
                  <span className="h-12 w-px bg-[#E5E7EB]" />
                  <div>
                    <p className="text-3xl font-bold text-[#1A8D84]">98%</p>
                    <p className="text-sm text-[#4A5562]">Success Rate</p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-[#7B8A92]">What we do</p>
              <h2 className="mt-4 text-3xl font-semibold text-[#0C2B2C]">Rescue intelligence with human warmth</h2>
              <ul className="mt-8 space-y-4 text-[#324049]">
                {whatWeDoBullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3">
                    <span className="mt-1 h-3 w-3 rounded-full bg-[#1A8D84]" />
                    <p>{bullet}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PETS - Visible to all users */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-[#1A8D84]">Available Now</p>
            <h2 className="mt-4 text-3xl font-semibold text-[#0C2B2C]">Featured Pets</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                id: 1,
                name: 'Max',
                breed: 'Golden Retriever',
                age: '2 years',
                image: 'https://images.unsplash.com/photo-1633722715463-d30f4f325e24?auto=format&fit=crop&w=800&q=80',
              },
              {
                id: 2,
                name: 'Luna',
                breed: 'Siamese',
                age: '1.5 years',
                image: 'https://images.unsplash.com/photo-1511275539165-cc46b1ee89bf?auto=format&fit=crop&w=800&q=80',
              },
              {
                id: 3,
                name: 'Rocky',
                breed: 'Beagle',
                age: '3 years',
                image: 'https://images.unsplash.com/photo-1586671267731-da2cf3ceeb80?auto=format&fit=crop&w=800&q=80',
              },
            ].map((pet) => (
              <div key={pet.id} className="rounded-3xl bg-white border border-[#E6ECEB] overflow-hidden shadow-lg hover:-translate-y-1 transition">
                <img
                  src={pet.image}
                  alt={pet.name}
                  className="w-full h-64 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-xl font-semibold text-[#0C2B2C]">{pet.name}</h3>
                  <p className="text-sm text-[#4A5562] mt-1">
                    {pet.breed} · {pet.age}
                  </p>
                  <button 
                    onClick={handleAdoptClick}
                    className="mt-3 w-full bg-[#1A8D84] text-white py-2 rounded-lg hover:bg-[#0C5B55] transition"
                  >
                    Adopt Me
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ADOPTION PROCESS STEPS */}
      <section className="bg-[#F5FBF9] py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-[#1A8D84]">How it works</p>
            <h2 className="mt-4 text-3xl font-semibold text-[#0C2B2C]">Adoption Process</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-6">
            {adoptionProcessSteps.map((item) => (
              <div key={item.step} className="rounded-2xl bg-white p-4 shadow text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#1A8D84] text-white text-xl font-bold mx-auto">
                  {item.step}
                </div>
                <h3 className="text-sm font-semibold text-[#0C2B2C] mb-1">{item.title}</h3>
                <p className="text-xs text-[#4A5562]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NGO SECTION */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-[#1A8D84]">Our Partners</p>
            <h2 className="mt-4 text-3xl font-semibold text-[#0C2B2C]">NGO Partners</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {ngoPartners.map((ngo) => (
              <div key={ngo.name} className="rounded-3xl bg-[#F5FBF9] p-6 shadow-lg">
                <h3 className="text-xl font-semibold text-[#0C2B2C] mb-2">{ngo.name}</h3>
                <p className="text-sm text-[#4A5562] mb-4">{ngo.description}</p>
                <a
                  href={ngo.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-[#1A8D84] hover:underline"
                >
                  Visit Website →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GOVERNMENT SECTION */}
      <section className="bg-[#FFF4E1] py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-[#0C5B55]">Government Resources</p>
            <h2 className="mt-4 text-3xl font-semibold text-[#0C2B2C]">Animal Welfare Board of India</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 shadow-lg">
              <h3 className="text-xl font-semibold text-[#0C2B2C] mb-4">Helpline Numbers</h3>
              <ul className="space-y-3 text-[#4A5562]">
                <li className="flex items-center gap-3">
                  <span className="text-[#1A8D84] font-semibold">Emergency:</span>
                  <span>1962</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-[#1A8D84] font-semibold">Animal Welfare:</span>
                  <span>+91-11-2338-7309</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-[#1A8D84] font-semibold">Cruelty Reporting:</span>
                  <span>+91-11-2338-7309</span>
                </li>
              </ul>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-lg">
              <h3 className="text-xl font-semibold text-[#0C2B2C] mb-4">Legal Rights</h3>
              <ul className="space-y-3 text-[#4A5562]">
                <li className="flex items-start gap-3">
                  <span className="text-[#1A8D84] mt-1">•</span>
                  <span>Prevention of Cruelty to Animals Act, 1960 protects all animals from abuse</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#1A8D84] mt-1">•</span>
                  <span>Animal cruelty is a punishable offense with fines and imprisonment</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#1A8D84] mt-1">•</span>
                  <span>Report animal cruelty to local authorities or AWBI</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#1A8D84] mt-1">•</span>
                  <span>All animals have the right to food, shelter, and medical care</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 rounded-3xl bg-[#0C2B2C] p-6 text-white">
            <h3 className="text-xl font-semibold mb-2">Animal Welfare Board of India (AWBI)</h3>
            <p className="text-sm text-white/80 mb-4">
              The AWBI is a statutory advisory body established under the Prevention of Cruelty to Animals Act, 1960.
            </p>
            <p className="text-sm text-white/80">
              <strong>Website:</strong> <a href="https://awbi.gov.in" target="_blank" rel="noopener noreferrer" className="underline">awbi.gov.in</a>
            </p>
          </div>
        </div>
      </section>

      {/* ADOPTION AWARENESS */}
      <section className="bg-[#FFF8F1] py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-[#D96E8A]">Adoption Awareness</p>
              <h2 className="mt-4 text-3xl font-semibold text-[#0C2B2C]">A safe, empathetic adoption journey</h2>
              <p className="mt-4 text-[#4A5562]">
                Every family receives transparent onboarding, readiness coaching, and vet-backed advice. Our adoption counselors
                stay in touch for 90 days to ensure the match thrives.
              </p>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {adoptionPoints.map((point) => (
                  <li key={point} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-[#0C2B2C] shadow">
                    <span role="img" aria-label="heart">
                      ❤️
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <Link
                to={isAuthenticated ? "/browse" : "/login"}
                onClick={handleAdoptClick}
                className="mt-10 inline-flex items-center gap-2 rounded-2xl bg-[#1A8D84] px-6 py-3 font-semibold text-white shadow transition hover:-translate-y-0.5"
              >
                {isAuthenticated ? 'Browse Adoption Gallery →' : 'Login to Browse Pets →'}
              </Link>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=900&q=80"
                alt="Adoptable animal"
                className="h-full w-full rounded-[32px] object-cover shadow-[0_25px_60px_rgba(26,141,132,0.25)]"
              />
              <div className="absolute left-6 top-6 rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#D96E8A] shadow">
                Ready for Adoption
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SUCCESS STORIES */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <h2 className="text-3xl font-semibold text-[#0C2B2C]">
              <span role="img" aria-hidden="true">
                💕
              </span>{' '}
              Success Stories
            </h2>
            <p className="mt-3 text-[#55636D]">Grateful families, radiant pets, vetted handovers.</p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {testimonials.map((item) => (
              <div key={item.name} className="rounded-3xl border border-[#E6ECEB] bg-[#FDFEFE] p-6 shadow-sm">
                <div className="flex items-center gap-4">
                  <img src={item.avatar} alt={item.name} className="h-14 w-14 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-[#0C2B2C]">{item.name}</p>
                    <p className="text-sm text-[#7B8A92]">{item.location}</p>
                  </div>
                </div>
                <div className="mt-4 flex gap-1 text-[#F4B400]">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <span key={idx}>★</span>
                  ))}
                </div>
                <p className="mt-4 text-sm text-[#4A5562]">{item.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRE-FOOTER */}
      <section className="bg-[#0C2B2C] py-16">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 text-center text-white">
          <h3 className="text-2xl font-semibold">Seen a lost animal? Help reunite a family today.</h3>
          <Link
            to="/report"
            className="rounded-2xl bg-[#1A8D84] px-10 py-3 text-lg font-semibold text-white shadow-lg shadow-[#1A8D84]/40 transition hover:-translate-y-0.5"
          >
            Report Now
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#081E1B] text-[#F7F9F9]">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="grid gap-10 md:grid-cols-4">
            <div>
              <p className="text-2xl font-semibold">🐾 PetRescue</p>
              <p className="mt-3 text-sm text-[#B9C6C2]">
                Clean, trustworthy, and empathetic tech helping animals find safety. Write to us anytime.
              </p>
              <p className="mt-4 text-sm text-[#E4F2EF]">hello@petrescue.org · +91 90000 90000</p>
            </div>
            <div>
              <p className="font-semibold text-white">Main</p>
              <ul className="mt-4 space-y-2 text-sm text-[#B9C6C2]">
                <li>About Us</li>
                <li>How It Works</li>
                <li>Adoption Policy</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-white">Pets</p>
              <ul className="mt-4 space-y-2 text-sm text-[#B9C6C2]">
                <li>Lost Pets</li>
                <li>Found Pets</li>
                <li>Adopt a Pet</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-white">Support</p>
              <ul className="mt-4 space-y-2 text-sm text-[#B9C6C2]">
                <li>FAQ</li>
                <li>Contact</li>
                <li>Privacy Policy</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-[#B9C6C2]">
            © {new Date().getFullYear()} PetRescue. Smooth user experience. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
