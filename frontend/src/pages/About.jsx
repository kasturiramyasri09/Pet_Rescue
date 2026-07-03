import React from 'react';

const About = () => {
  return (
    <div className="pt-16 min-h-screen bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-12 text-[#0C2B2C]">
          About Pet Rescue
        </h1>

        {/* Mission & Vision Section */}
        <section className="bg-white rounded-3xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold mb-4 text-[#1A8D84]">Our Mission</h2>
          <p className="text-[#4A5562] text-lg leading-relaxed mb-4">
            At Pet Rescue, we are dedicated to saving the lives of abandoned, abused, and neglected animals. 
            Our mission is to provide a safe haven for pets in need, offering them medical care, rehabilitation, 
            and ultimately finding them loving forever homes.
          </p>
          <p className="text-[#4A5562] text-lg leading-relaxed mb-6">
            We believe that every pet deserves a chance at a happy, healthy life, regardless of their past. 
            Through our comprehensive rescue and adoption programs, we work tirelessly to make a difference 
            in the lives of animals and the families who adopt them.
          </p>
          <h2 className="text-3xl font-bold mb-4 text-[#1A8D84] mt-8">Our Vision</h2>
          <p className="text-[#4A5562] text-lg leading-relaxed">
            To create a world where every animal is treated with compassion, respect, and dignity. We envision 
            a future where animal homelessness is eliminated through education, responsible pet ownership, and 
            strong community partnerships.
          </p>
        </section>

        {/* Why Adoption Matters Section */}
        <section className="bg-white rounded-3xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold mb-4 text-[#1A8D84]">Why Adoption Matters</h2>
          <div className="space-y-4">
            <p className="text-[#4A5562] text-lg leading-relaxed">
              <strong className="text-[#0C2B2C]">Saving Lives:</strong> Every year, millions of pets end up 
              in shelters, and many never find homes. By rescuing and adopting, you're directly saving a life 
              and giving a pet a second chance at happiness.
            </p>
            <p className="text-[#4A5562] text-lg leading-relaxed">
              <strong className="text-[#0C2B2C]">Breaking the Cycle:</strong> Rescue organizations work to 
              address the root causes of pet homelessness through spay/neuter programs, education, and 
              community outreach.
            </p>
            <p className="text-[#4A5562] text-lg leading-relaxed">
              <strong className="text-[#0C2B2C]">Unconditional Love:</strong> Rescued pets often show incredible 
              gratitude and form deep bonds with their new families. They bring joy, companionship, and 
              unconditional love into your home.
            </p>
            <p className="text-[#4A5562] text-lg leading-relaxed">
              <strong className="text-[#0C2B2C]">Community Impact:</strong> When you rescue a pet, you're not 
              just helping one animal—you're supporting a network of care that helps countless others and 
              strengthens your community.
            </p>
          </div>
        </section>

        {/* Vaccination Information Section */}
        <section className="bg-white rounded-3xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold mb-4 text-[#1A8D84]">Vaccination Information</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">Core Vaccinations</h3>
              <p className="text-[#4A5562] leading-relaxed mb-3">
                All pets in our care receive essential vaccinations to protect them from common diseases:
              </p>
              <ul className="list-disc list-inside text-[#4A5562] space-y-2 ml-4">
                <li><strong>Dogs:</strong> DHPP (Distemper, Hepatitis, Parvovirus, Parainfluenza), Rabies</li>
                <li><strong>Cats:</strong> FVRCP (Feline Viral Rhinotracheitis, Calicivirus, Panleukopenia), Rabies</li>
                <li><strong>Other Animals:</strong> Species-specific vaccinations as recommended by veterinarians</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">Vaccination Schedule</h3>
              <p className="text-[#4A5562] leading-relaxed">
                Puppies and kittens receive their first vaccinations at 6-8 weeks, with boosters every 3-4 weeks 
                until 16 weeks of age. Adult pets receive annual or triennial boosters as recommended by our 
                veterinary partners.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">Health Records</h3>
              <p className="text-[#4A5562] leading-relaxed">
                Every adopted pet comes with complete medical records, including vaccination certificates, 
                deworming history, and any treatments received during their stay with us.
              </p>
            </div>
          </div>
        </section>

        {/* Welfare & Rescue Process Section */}
        <section className="bg-white rounded-3xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold mb-4 text-[#1A8D84]">Welfare & Rescue Process</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">Rescue Protocol</h3>
              <p className="text-[#4A5562] leading-relaxed mb-2">
                Our rescue process follows strict protocols to ensure animal safety and welfare:
              </p>
              <ul className="list-disc list-inside text-[#4A5562] space-y-2 ml-4">
                <li>Immediate medical assessment and emergency care if needed</li>
                <li>Quarantine period for health evaluation</li>
                <li>Behavioral assessment and socialization</li>
                <li>Spay/neuter surgery before adoption</li>
                <li>Microchipping for permanent identification</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">Rehabilitation</h3>
              <p className="text-[#4A5562] leading-relaxed">
                Animals requiring rehabilitation receive specialized care from our team and veterinary partners. 
                This includes physical therapy, behavioral training, and emotional support to help them recover 
                and prepare for their forever homes.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">Adoption Process</h3>
              <p className="text-[#4A5562] leading-relaxed mb-2">
                Our adoption process ensures the best match between pets and families:
              </p>
              <ul className="list-disc list-inside text-[#4A5562] space-y-2 ml-4">
                <li>Browse available pets on our website</li>
                <li>Submit an adoption application</li>
                <li>Meet and greet with the pet</li>
                <li>Home visit (if required)</li>
                <li>Finalize adoption and welcome your new family member!</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">Post-Adoption Support</h3>
              <p className="text-[#4A5562] leading-relaxed">
                We're here for you even after adoption! Our team provides ongoing support, resources, and 
                guidance to help ensure a smooth transition and a lifetime of happiness for both you and 
                your new pet.
              </p>
            </div>
          </div>
        </section>

        {/* Government Regulations Section */}
        <section className="bg-white rounded-3xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold mb-4 text-[#1A8D84]">Government Regulations</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">ABC Rules 2023</h3>
              <p className="text-[#4A5562] leading-relaxed mb-2">
                The Animal Birth Control (ABC) Rules 2023 govern the sterilization and vaccination of stray dogs:
              </p>
              <ul className="list-disc list-inside text-[#4A5562] space-y-2 ml-4">
                <li>Mandatory sterilization and vaccination of stray dogs</li>
                <li>Humane methods for population control</li>
                <li>Community participation in ABC programs</li>
                <li>Monitoring and reporting requirements</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">Prevention of Cruelty to Animals Act, 1960</h3>
              <p className="text-[#4A5562] leading-relaxed mb-2">
                This act protects animals from cruelty and abuse:
              </p>
              <ul className="list-disc list-inside text-[#4A5562] space-y-2 ml-4">
                <li>Prohibits unnecessary pain or suffering to animals</li>
                <li>Regulates animal transportation and housing</li>
                <li>Establishes penalties for violations</li>
                <li>Empowers Animal Welfare Board of India (AWBI)</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2 text-[#0C2B2C]">Compliance</h3>
              <p className="text-[#4A5562] leading-relaxed">
                Pet Rescue operates in full compliance with all government regulations and works closely with 
                the Animal Welfare Board of India to ensure the highest standards of animal care and welfare.
              </p>
            </div>
          </div>
        </section>

        {/* Shelter Partners Section */}
        <section className="bg-white rounded-3xl shadow-lg p-8">
          <h2 className="text-3xl font-bold mb-4 text-[#1A8D84]">Shelter Partners</h2>
          <p className="text-[#4A5562] leading-relaxed mb-6">
            We work with a network of trusted shelters and rescue organizations across India:
          </p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {['PETA India', 'Blue Cross India', 'People For Animals', 'PAWS Foundation', 'Urban Trails', 'Safe Wings'].map((shelter) => (
              <div key={shelter} className="rounded-2xl bg-[#F5FBF9] px-4 py-3 text-sm font-semibold text-[#0C2B2C] shadow">
                {shelter}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;

