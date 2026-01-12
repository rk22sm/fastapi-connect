import { useEffect } from "react";

export default function LandingPage() {
  useEffect(() => {
    // Set the year dynamically
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }, []);

  // Fake subscribe action for now
  async function handleSubscribe(plan: string) {
    alert(`Subscribed to ${plan}! (React placeholder)`);
  }

  return (
    <div className="min-h-screen bg-background">

      {/* HEADER */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 ">
            <div className="w-8 h-8 rounded-lg bg-[#1dc9c9] flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"
                className="lucide lucide-users w-5 h-5 text-white">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <span className="text-xl font-bold text-left">ConnectPro</span>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover:text-primary">Features</a>
            <a href="#pricing" className="text-sm font-medium hover:text-primary">Pricing</a>
            <a href="#about" className="text-sm font-medium hover:text-primary">About</a>
          </nav>

          <div className="flex items-center gap-3">
            <a href="/login">
              <button className="h-10 px-4 py-2 rounded-md hover:bg-accent hover:text-accent-foreground">
                Login
              </button>
            </a>
            <a href="/signup">
              <button className="bg-[#1dc9c9] text-white h-10 px-4 py-2 rounded-md hover:bg-primary/90">
                Get Started
              </button>
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center space-y-8">

          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs bg-green-400 font-semibold mx-auto">
            <svg xmlns="http://www.w3.org/2000/svg"
              width="24" height="24" fill="none" stroke="currentColor"
              strokeWidth="2" className="lucide lucide-zap w-3 h-3 mr-1">
              <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
            </svg>
            Join 10,000+ entrepreneurs
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Network smarter, not harder
          </h1>

          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Connect with the right people at the right time.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/signup">
              <button className="bg-[#1dc9c9] text-white h-11 rounded-md px-8 hover:bg-primary/90">
                Start Connecting Free
              </button>
            </a>
            <button className="h-11 rounded-md px-8 border hover:bg-accent hover:text-accent-foreground">
              Watch Demo
            </button>
          </div>

        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="container mx-auto px-4 py-20 bg-accent/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to grow</h2>
            <p className="text-lg text-muted-foreground">Simple, powerful tools for meaningful connections</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature cards */}
            {features.map((f, i) => (
              <div key={i} className="rounded-lg border bg-card shadow-sm p-6 pt-6 space-y-4">
                <div className={`w-12 h-12 rounded-lg ${f.bg} flex items-center justify-center`}>
                  {f.icon}
                </div>
                <h3 className="text-xl font-semibold">{f.title}</h3>
                <p className="text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-lg text-gray-500">Choose the plan that fits your networking needs</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {pricing.map((plan, i) => (
              <div key={i} className={`rounded-lg border bg-card shadow-sm ${plan.popular ? "border-primary shadow-lg scale-105" : ""}`}>
                <div className="p-6 pt-6 space-y-6">
                  {/* popular badge */}
                  {plan.popular && (
                    <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs bg-primary text-white mb-2">
                      Most Popular
                    </div>
                  )}

                  <h3 className="text-2xl font-bold">{plan.name}</h3>
                  <p className="text-gray-500">{plan.sub}</p>

                  <div className="text-4xl font-bold">
                    {plan.price}
                    {plan.month && <span className="text-lg text-gray-500">/mo</span>}
                  </div>

                  <ul className="space-y-3">
                    {plan.features.map((f, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-[#1dc9c9]/20 flex items-center justify-center">✓</div>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleSubscribe(plan.name.toLowerCase())}
                    className={`w-full h-10 px-4 py-2 rounded-md mt-4 ${plan.primary
                      ? "bg-[#1dc9c9] text-white hover:bg-primary/90"
                      : "border hover:bg-accent hover:text-accent-foreground"
                      }`}
                  >
                    {plan.button}
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t py-12 text-center text-gray-500">
        <p>© <span id="year"></span> ConnectPro. All rights reserved.</p>
      </footer>

    </div>
  );
}


/* ------------------
   FEATURE ICONS
------------------- */
const features = [
  {
    title: "Smart Matching",
    desc: "Connect with developers or clients based on your role.",
    bg: "bg-blue-500/10",
    icon: (
      <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    )
  },
  {
    title: "Real-time Chat",
    desc: "Instant messaging with notifications.",
    bg: "bg-red-500/10",
    icon: (
      <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    )
  },
  {
    title: "Quality Control",
    desc: "Daily limits ensure meaningful interactions.",
    bg: "bg-green-400/10",
    icon: (
      <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95" />
      </svg>
    )
  },
];

/* ------------------
   PRICING OPTIONS
------------------- */
const pricing = [
  {
    name: "Free",
    sub: "Perfect for getting started",
    price: "$0",
    month: false,
    features: ["2 connections per day", "Basic profile", "Real-time messaging"],
    button: "Get Started",
    primary: false,
  },
  {
    name: "Plus",
    sub: "For active networkers",
    price: "$19",
    month: true,
    features: ["5 connections per day", "Enhanced profile", "Priority support", "Advanced analytics"],
    button: "Upgrade to Plus",
    primary: true,
    popular: true,
  },
  {
    name: "Pro",
    sub: "For power networkers",
    price: "$49",
    month: true,
    features: ["Unlimited connections", "Premium badge", "24/7 support", "Advanced features"],
    button: "Go Pro",
    primary: false,
  },
];
