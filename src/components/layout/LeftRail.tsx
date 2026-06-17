
export default function LeftRail() {
  const techItems = [
    {
      label: 'PostgreSQL',
      // Postgres Elephant shape in blue
      icon: (
        <svg className="w-5 h-5 text-[#336791]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5.67-1.5 1.5-1.5 1.5.67 1.5 1.5zm-1.5-3.5c-.55 0-1-.45-1-1V8c0-.55.45-1 1-1s1 .45 1 1v4c0 .55-.45 1-1 1z" />
          {/* Subtle elephant tail/trunk curves inside for high fidelity */}
          <path d="M12 4a8 8 0 00-6.9 12.05c.17-.5.42-.98.74-1.42.48-.65 1.15-1.12 1.94-1.32.77-.2 1.52.05 2.15.68l.07.07c1 .9 2 .9 3 0l.07-.07c.63-.63 1.38-.88 2.15-.68.79.2 1.46.67 1.94 1.32.32.44.57.92.74 1.42A8 8 0 0012 4z" opacity="0.15" />
        </svg>
      )
    },
    {
      label: 'Redis',
      // Redis stacked blocks / cube icon in red
      icon: (
        <svg className="w-5 h-5 text-[#d82c20]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" fill="currentColor" fillOpacity="0.1" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      )
    },
    {
      label: 'MongoDB',
      // MongoDB Leaf shape in green
      icon: (
        <svg className="w-5 h-5 text-[#47a248]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2s3 4.5 3 9.5S13.5 22 12 22s-3-5.5-3-10.5S12 2 12 2z" fill="currentColor" fillOpacity="0.15" />
          <path d="M12 2v20" />
        </svg>
      )
    },
    {
      label: 'Docker & Kubernetes',
      // Kubernetes steering wheel in sky blue
      icon: (
        <svg className="w-5 h-5 text-[#326ce5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5" fill="currentColor" fillOpacity="0.1" />
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="2" y1="8.5" x2="22" y2="15.5" />
          <line x1="2" y1="15.5" x2="22" y2="8.5" />
        </svg>
      )
    },
    {
      label: 'Amazon Web Services',
      // AWS smile brand in orange/yellow
      icon: (
        <svg className="w-5.5 h-4 text-[#ff9900]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.72 13.9c-1.42 0-2.35-.63-2.35-1.74 0-1.2.98-1.63 2.68-1.74l1.24-.08v.67c0 .88-.34 1.34-1.57 1.34v.55zm1.57-4.14l-1.07.08c-1.12.08-1.87.31-1.87 1.07 0 .62.43.98 1.15.98.92 0 1.79-.56 1.79-1.53v-.6z" />
          <path d="M6 18c4 2.5 8 2.5 12 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    },
    {
      label: 'ReactFlow Connections',
      // ReactFlow network branch connector in emerald green
      icon: (
        <svg className="w-5 h-5 text-[#10b981]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3" fill="currentColor" fillOpacity="0.1" />
          <circle cx="6" cy="12" r="3" fill="currentColor" fillOpacity="0.1" />
          <circle cx="18" cy="19" r="3" fill="currentColor" fillOpacity="0.1" />
          <line x1="8.5" y1="10.5" x2="15.5" y2="6.5" />
          <line x1="8.5" y1="13.5" x2="15.5" y2="17.5" />
        </svg>
      )
    }
  ];

  return (
    <aside className="w-16 h-full flex flex-col items-center py-5 border-r border-zinc-900 bg-zinc-950 flex-shrink-0 z-20">
      {/* 1. GitHub Icon Link (At the very top of Left Rail) */}
      <a
        href="https://github.com"
        target="_blank"
        rel="noopener noreferrer"
        className="w-10 h-10 rounded-xl bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-850 hover:border-zinc-800 text-zinc-400 hover:text-zinc-200 flex items-center justify-center transition-all cursor-pointer shadow-md mb-8"
        title="GitHub Repository"
      >
        <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
        </svg>
      </a>

      {/* 2. Stack of Custom Database & Platform Icons (Underneath GitHub) */}
      <div className="flex-1 flex flex-col gap-5.5">
        {techItems.map((item, index) => (
          <button
            key={index}
            className="w-10 h-10 rounded-xl bg-zinc-900/30 hover:bg-zinc-900/80 border border-zinc-900 hover:border-zinc-800 flex items-center justify-center transition-all cursor-pointer shadow-sm"
            title={item.label}
          >
            {item.icon}
          </button>
        ))}
      </div>
    </aside>
  );
}
