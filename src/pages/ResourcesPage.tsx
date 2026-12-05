import { BookOpen, CheckSquare, FileCheck, ShieldAlert, UserCheck } from 'lucide-react';

export function ResourcesPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 pb-24 sm:px-6 lg:px-8">
      <div className="grid items-stretch gap-8 rounded-2xl border border-[#E6E2EE] bg-white p-6 sm:p-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-semibold text-[#4A1D6B]">Student Resource Center</p>
          <h1 className="headline-balance mt-2 font-display text-2xl font-bold text-[#181424] sm:text-3xl">
            Prepare confident applications and stay safe from scholarship scams.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#524C63]">
            Everything you need to understand how verified portals operate, organize your academic documents,
            and evaluate opportunities responsibly.
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="h-56 overflow-hidden rounded-xl border border-[#E6E2EE] lg:h-full">
            <img
              src="/src/assets/images/campus_collaborative_study_1796487393805.jpg"
              alt="Students collaborating with laptops and notebooks in a campus library"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Avoiding Scholarship Scams (Priority Safety Guide) */}
      <section className="rounded-2xl border border-[#C84B61]/30 bg-[#FDF2F4] p-6 sm:p-8">
        <div className="flex items-center gap-2.5 text-[#B91C1C]">
          <ShieldAlert className="h-5 w-5" />
          <h2 className="font-display text-xl font-bold">Avoiding Scholarship Scams</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { title: 'Never share OTPs', text: 'Genuine scholarship portals never ask you to read out SMS or email OTPs over phone or chat.' },
            { title: 'Never share UPI PINs', text: 'Receiving a scholarship never requires entering a UPI PIN or approving a collect request.' },
            { title: 'Verify the domain', text: 'Check that government sites end in .gov.in or .nic.in (e.g. scholarships.gov.in, aicte-india.org).' },
            { title: 'Beware of fees', text: 'Be cautious of unknown websites demanding "processing fees" for guaranteed scholarship awards.' },
            { title: 'Verify officially', text: 'Confirm announcements directly on your college notice board or the official organization domain.' },
          ].map((tip) => (
            <div key={tip.title} className="rounded-xl border border-[#E6E2EE] bg-white p-4">
              <div className="text-sm font-semibold text-[#181424]">{tip.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-[#524C63]">{tip.text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Scholarship Guide */}
        <section className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
          <div className="flex items-center gap-2 text-[#4A1D6B]">
            <BookOpen className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-[#181424]">Scholarship Guide</h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-[#524C63]">
            <li>
              <strong className="text-[#181424]">Merit-based awards:</strong> Evaluate academic marksheets, CGPA,
              or national test ranks.
            </li>
            <li>
              <strong className="text-[#181424]">Means-cum-merit schemes:</strong> Combine academic thresholds
              with verified annual family income ceilings.
            </li>
            <li>
              <strong className="text-[#181424]">Institutional verification:</strong> Portals like NSP require
              your college nodal officer to verify enrollment before disbursement.
            </li>
          </ul>
        </section>

        {/* General Application Checklist */}
        <section className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
          <div className="flex items-center gap-2 text-[#4A1D6B]">
            <CheckSquare className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-[#181424]">General Application Checklist</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-[#524C63]">
            <li>• Clean PDF scans of 10th, 12th, and latest semester marksheets</li>
            <li>• Bonafide student certificate &amp; current college fee receipt</li>
            <li>• Up-to-date income / domicile / category certificate (if applicable)</li>
            <li>• Active student email address checked regularly</li>
            <li>• One-page technical or academic CV ready in PDF format</li>
          </ul>
        </section>

        {/* How to Build a Strong Student Profile */}
        <section className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
          <div className="flex items-center gap-2 text-[#4A1D6B]">
            <UserCheck className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-[#181424]">
              How to Build a Strong Student Profile
            </h2>
          </div>
          <div className="mt-4 space-y-2.5 text-sm text-[#524C63]">
            <p>
              <strong className="text-[#181424]">Resume &amp; Projects:</strong> Highlight measurable outcomes
              (e.g., models built, datasets analyzed, bugs resolved).
            </p>
            <p>
              <strong className="text-[#181424]">Certifications &amp; Skills:</strong> Pair university coursework
              with verified certifications (like NPTEL/SWAYAM) and documented GitHub repositories.
            </p>
            <p>
              <strong className="text-[#181424]">Achievements:</strong> Include leadership roles in student
              chapters, mentorship, and community workshops.
            </p>
          </div>
        </section>

        {/* Opportunity Preparation */}
        <section className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
          <div className="flex items-center gap-2 text-[#4A1D6B]">
            <FileCheck className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-[#181424]">Opportunity Preparation</h2>
          </div>
          <div className="mt-4 space-y-2.5 text-sm text-[#524C63]">
            <p>
              <strong className="text-[#181424]">Internships:</strong> Practice data structures, core domain
              fundamentals, and clear project walkthroughs.
            </p>
            <p>
              <strong className="text-[#181424]">Fellowships:</strong> Write specific Statements of Purpose
              explaining why a lab or mentor aligns with your goals.
            </p>
            <p>
              <strong className="text-[#181424]">Hackathons:</strong> Focus on crisp problem framing, working
              prototypes, and clear impact demos.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
