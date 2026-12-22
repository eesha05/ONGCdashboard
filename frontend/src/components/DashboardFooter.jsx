import React from 'react';
import { MapPin, Building, Phone, Globe } from 'lucide-react';

export default function DashboardFooter() {
  return (
    <footer className="mt-12 bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
        {/* Location Map */}
        <div>
          <div className="flex items-center gap-2 text-white font-semibold mb-3">
            <MapPin className="w-4 h-4 text-rose-400" />
            <span>Location Map</span>
          </div>
          <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-4">
            <p className="font-semibold text-white">ONGC Tel Bhawan</p>
            <p className="text-slate-400 mt-1">Kaulagarh Road, Dehradun</p>
            <a
              href="https://maps.google.com/?q=ONGC+Tel+Bhawan+Dehradun"
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-3 text-violet-400 hover:text-violet-300 font-medium"
            >
              Open in Maps &rarr;
            </a>
          </div>
        </div>

        {/* Corporate Office */}
        <div>
          <div className="flex items-center gap-2 text-white font-semibold mb-3">
            <Building className="w-4 h-4 text-sky-400" />
            <span>Corporate Office</span>
          </div>
          <p className="font-bold text-white">Oil and Natural Gas Corporation Ltd.</p>
          <p className="text-slate-400 mt-2 leading-relaxed">
            Tel Bhawan Marg
            <br />
            Dehradun 248003, Uttarakhand
            <br />
            Corporate Identity Number: L74899DL1993GOI054155
          </p>
        </div>

        {/* Contact Us */}
        <div>
          <div className="flex items-center gap-2 text-white font-semibold mb-3">
            <Phone className="w-4 h-4 text-emerald-400" />
            <span>Contact Us</span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            Telephone: 011-26750998
            <br />
            Fax: 011-26750991 / 26129091
          </p>
          <div className="mt-3">
            <p className="text-slate-400">For registering any grievances, please visit ONGC Grievance portal:</p>
            <a
              href="https://grievance.ongc.co.in"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-medium mt-1"
            >
              <Globe className="w-3.5 h-3.5" />
              grievance.ongc.co.in
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500">
        &copy; 2026 ONGC Training Intelligence &amp; Management System. All rights reserved.
      </div>
    </footer>
  );
}
