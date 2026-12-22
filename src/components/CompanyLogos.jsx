export function CompanyLogo({ id, name }) {
  switch (id) {
    case 'ford':
      return (
        <div className="w-6 h-6 rounded flex items-center justify-center shrink-0 bg-white border border-slate-200/80">
          <svg viewBox="0 0 36 18" className="w-5 h-3">
            <ellipse cx="18" cy="9" rx="16.5" ry="7.5" fill="#003478" />
            <ellipse cx="18" cy="9" rx="15" ry="6" fill="none" stroke="#fff" strokeWidth="0.9" />
            <text
              x="18"
              y="11.5"
              textAnchor="middle"
              fill="#fff"
              fontSize="7"
              fontWeight="700"
              fontStyle="italic"
              fontFamily="Georgia, serif"
            >
              Ford
            </text>
          </svg>
        </div>
      );
    case 'va':
      return (
        <div className="w-6 h-6 rounded flex items-center justify-center shrink-0 bg-[#0A2540] text-white font-bold text-[10px] tracking-tight">
          VA
        </div>
      );
    case 'cisco':
      return (
        <div className="w-6 h-6 rounded flex items-center justify-center shrink-0 bg-white border border-slate-200/80">
          <svg viewBox="0 0 28 20" className="w-5 h-4">
            <g fill="#049FD9">
              <rect x="3" y="8" width="1.8" height="4" rx="0.9" />
              <rect x="6.5" y="5" width="1.8" height="7" rx="0.9" />
              <rect x="10" y="2.5" width="1.8" height="9.5" rx="0.9" />
              <rect x="13.5" y="5" width="1.8" height="7" rx="0.9" />
              <rect x="17" y="2.5" width="1.8" height="9.5" rx="0.9" />
              <rect x="20.5" y="5" width="1.8" height="7" rx="0.9" />
              <rect x="24" y="8" width="1.8" height="4" rx="0.9" />
            </g>
            <text x="14" y="18" textAnchor="middle" fill="#049FD9" fontSize="5" fontWeight="700">
              CISCO
            </text>
          </svg>
        </div>
      );
    case 'dell':
      return (
        <div className="w-6 h-6 rounded flex items-center justify-center shrink-0 bg-white border border-slate-200/80">
          <svg viewBox="0 0 24 24" className="w-5 h-5">
            <circle cx="12" cy="12" r="10.5" fill="none" stroke="#007DB8" strokeWidth="1.4" />
            <text
              x="12"
              y="14"
              textAnchor="middle"
              fill="#007DB8"
              fontSize="6.5"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              DELL
            </text>
          </svg>
        </div>
      );
    case 'usda':
      return (
        <div className="w-6 h-6 rounded flex items-center justify-center shrink-0 bg-white border border-slate-200/80">
          <svg viewBox="0 0 24 24" className="w-5 h-5">
            <rect x="2" y="3" width="20" height="8" rx="1" fill="#003E7E" />
            <rect x="2" y="12" width="20" height="9" rx="1" fill="#006A4E" />
            <text x="12" y="9" textAnchor="middle" fill="#fff" fontSize="5.2" fontWeight="700">
              USDA
            </text>
            <text x="12" y="18" textAnchor="middle" fill="#fff" fontSize="4.5" fontWeight="600">
              FSA
            </text>
          </svg>
        </div>
      );
    case 'tesla':
      return (
        <div className="w-6 h-6 rounded flex items-center justify-center shrink-0 bg-white border border-slate-200/80">
          <svg viewBox="0 0 24 24" className="w-4.5 h-4.5">
            <path
              d="M4 6.5C7.5 4.8 16.5 4.8 20 6.5L19.2 8C16.3 6.8 13.8 6.8 13.2 7.2L12 19.5L10.8 7.2C10.2 6.8 7.7 6.8 4.8 8L4 6.5Z"
              fill="#CC0000"
            />
          </svg>
        </div>
      );
    default: {
      const initials = name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
      return (
        <div className="w-6 h-6 rounded flex items-center justify-center shrink-0 bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-[10px]">
          {initials}
        </div>
      );
    }
  }
}
