// =============================================================
//  data.js: ALL your portfolio content lives here.
//  To update the site: edit this file, save, then push to GitHub.
//
//  TIP: skill names must be spelled the SAME everywhere
//  (skills, projects' "stack", modules' "skills") so that
//  clicking a skill can show everywhere you've used it.
// =============================================================

const PORTFOLIO = {
  name: "Solomon Adepoju",
  shortName: "Solomon",
  roles: ["Full-Stack Developer", "Websites for small businesses", "Booking systems & online shops", "AI-powered web apps"],
  eyebrow: "Freelance full-stack developer · Milton Keynes, UK",
  location: "Milton Keynes, UK · Open to relocation",
  intro:
    "I design and build websites and web apps for small businesses: booking systems, online shops and custom tools " +
    "that work on any phone. I handle everything from the first idea to a live site on your own domain.",
  jobsNote: "Also open to full-time junior developer roles.",

  email: "sadepoju0@outlook.com",
  github: "https://github.com/DamiA0",
  linkedin: "", // e.g. "https://www.linkedin.com/in/your-name"
  cv: "",       // put your CV in the folder as "cv.pdf" and write "cv.pdf" here

  // Profile card in the About section
  photo: "",    // add a square photo e.g. "photo.webp" (your initials show until then)
  availability: "Open to junior full-stack roles",

  // Where client reviews are stored (the Cloudflare Worker in reviews-api/)
  reviewsApi: "https://reviews-api.fsdportfolio.com",

  // Quick facts shown as counters under the intro
  stats: [
    { value: 4, label: "Live sites built and running" },
    { value: 31, label: "Technologies used in real projects" },
    { value: 3, label: "Years of business & tech degree (BSc)" },
  ],

  // Screenshots shown on a laptop and phone at the top of the page (they rotate every few seconds)
  showcase: [
    { project: "dripgalore", laptop: "screenshots/dripgalore/home.jpg", phone: "screenshots/dripgalore/mobile-shop.jpg" },
    { project: "bookthelook", laptop: "screenshots/bookthelook/home.webp", phone: "screenshots/bookthelook/mobile-calendar.webp" },
    { project: "matchthefit", laptop: "screenshots/matchthefit/upload.jpg" },
  ],

  about: [
    "I'm a self-taught full-stack developer based in Milton Keynes. Since graduating, I've been building real, deployed " +
      "projects and learning the whole journey: planning, building the front end and back end, handling data, and putting " +
      "it live on my own domain.",
    "My latest project, Book the Look, is a demo booking system for a hair studio: customer accounts, an owner dashboard, " +
      "email reminders and an AI help assistant, with the database itself guaranteeing that no time slot can be double-booked. " +
      "I built it in phases, testing as I went, and it runs on Cloudflare Workers with automatic checks on every push.",
    "My degree combined technology with business: web application development, SQL, cloud computing with AWS, systems " +
      "analysis, data analytics and project management. That means I can talk to stakeholders, turn requirements into " +
      "a working product, and understand why it matters to the business.",
  ],

  // What employers look for: grouped so a recruiter can scan quickly
  skills: [
    { group: "Languages", icon: "code", items: ["Python", "JavaScript", "TypeScript", "HTML", "CSS", "SQL"] },
    { group: "Front end", icon: "layout", items: ["React", "Vite", "Responsive design", "Accessibility", "Progressive Web Apps"] },
    { group: "Back end & data", icon: "database", items: ["REST/JSON APIs", "Payments (Stripe)", "Hono", "Database design", "SQLite (Cloudflare D1)", "Authentication & security", "Email notifications", "Scheduled jobs (cron)", "Web scraping", "Vector databases"] },
    { group: "Cloud & DevOps", icon: "cloud", items: ["Git & GitHub", "GitHub Actions (CI)", "Automated testing", "Cloudflare Workers", "Cloudflare", "Vercel", "AWS", "Continuous deployment"] },
    { group: "AI", icon: "spark", items: ["LLM integration", "Machine learning models", "Computer vision"] },
    { group: "Professional", icon: "briefcase", items: ["Requirements gathering", "Systems analysis", "Agile / Scrum", "Project management", "GDPR & data protection"] },
  ],

  projects: [
    {
      id: "dripgalore", // used in review links: don't change once reviews exist
      kind: "demo", // "demo", "personal" or "client": shown on the review page
      note: "DripGalore is a demo shop I designed and built myself to show my full-stack skills. It isn't a real business: nothing is for sale, and checkout runs on Stripe in test mode.",
      title: "DripGalore: full-stack streetwear shop",
      year: "2026",
      summary: "A demo streetwear shop with a real back end: product filters, basket, Stripe test checkout, customer accounts with order history, an AI help assistant and an admin area.",
      problem: "I wanted one project that shows the whole job of a full-stack developer, not just a front end: a database, an API that doesn't trust the browser, payments, sign-in and automated tests, all on free tiers.",
      built: [
        "A shop with filters, sorting and pagination kept in the web address, a basket saved in the browser, and free-delivery rules shared by the front and back end.",
        "Stripe Checkout in test mode where the server re-prices every item from the database, so editing the basket in the browser can't change what's charged; a webhook marks orders as paid.",
        "Customer accounts and an owner-only admin area with Clerk: the Worker verifies each sign-in, saves orders to the right account, and only lets verified emails on an allow-list manage products and orders.",
        "A help drawer with instant scripted answers and an AI fallback (Workers AI), protected by Cloudflare Turnstile and daily caps so bots can't use up the free allowance.",
        "An installable PWA that works offline, tested for WCAG 2.1 AA with axe, scoring 96+ on Lighthouse mobile and 100 for accessibility, best practices and SEO.",
        "99 unit tests (Vitest) and 24 browser tests (Playwright) running in GitHub Actions on every push, with automatic deploys to Cloudflare.",
      ],
      learned: "How to design an API that never trusts the browser, how to add sign-in and admin access safely, and how to protect a free AI service from abuse.",
      stack: ["TypeScript", "React", "Vite", "Cloudflare Workers", "SQL", "SQLite (Cloudflare D1)", "Database design", "REST/JSON APIs", "Payments (Stripe)", "Authentication & security", "LLM integration", "Progressive Web Apps", "Responsive design", "Accessibility", "Automated testing", "GitHub Actions (CI)", "Git & GitHub", "Cloudflare", "Continuous deployment"],
      live: "https://dripgalore.fsdportfolio.com",
      code: "https://github.com/DamiA0/dripgalore",
      // Screenshots of how the site works, in order. Shown on the project's review page.
      screenshots: [
        { src: "screenshots/dripgalore/home.jpg", caption: "The home page: new drops and a clear way into the shop." },
        { src: "screenshots/dripgalore/shop.jpg", caption: "The shop: filter, sort and page through products. The choices are kept in the web address, so a filtered view can be shared." },
        { src: "screenshots/dripgalore/product.jpg", caption: "A product page: pick a size and add it to the basket." },
        { src: "screenshots/dripgalore/mobile-shop.jpg", caption: "The same shop on a phone." },
        { src: "screenshots/dripgalore/mobile-product.jpg", caption: "A product page on a phone." },
        { src: "screenshots/dripgalore/help.jpg", caption: "The help drawer answers questions instantly, with AI for anything the scripted answers don't cover." },
        { src: "screenshots/dripgalore/admin.jpg", caption: "The owner-only admin area for managing products and orders." },
      ],
    },
    {
      id: "bookthelook",
      kind: "demo",
      note: "Book the Look is a demo site I designed and built myself to show my full-stack skills. The hair studio is invented, so bookings and messages aren't real appointments.",
      title: "Book the Look: hair studio booking system",
      year: "2026",
      summary: "A full-stack booking site for a hair studio: customers pick a style and a free time, and the owner confirms requests, messages customers and sets their own hours.",
      problem: "Small studios often take bookings by DM and phone, which leads to double-bookings, missed messages and no-shows.",
      built: [
        "A booking flow with services, add-ons and a calendar that only shows start times that fit, with one shared pricing function so the price shown is always the price saved.",
        "No double-booking, enforced by the database: each booking claims its 30-minute blocks in one transaction, so only one of several simultaneous requests can win.",
        "An owner dashboard to confirm or decline requests, message customers, see every email and text sent, and set weekly hours and days off.",
        "Customer accounts with My bookings and self-cancel, confirmation emails, and hourly reminder jobs that never send twice.",
        "A help chat with instant scripted answers, plus an AI assistant that only answers from the studio's real data.",
        "Secure sign-in (salted password hashing, HttpOnly cookies, lockout, CSRF checks), 41 unit tests and CI on every push, all running on free tiers.",
      ],
      learned: "How to design for correctness when many people act at once, and how to build secure accounts and a real admin workflow end to end.",
      stack: ["TypeScript", "React", "Vite", "Hono", "Cloudflare Workers", "SQL", "SQLite (Cloudflare D1)", "Database design", "REST/JSON APIs", "Authentication & security", "Email notifications", "Scheduled jobs (cron)", "LLM integration", "Progressive Web Apps", "Responsive design", "Automated testing", "GitHub Actions (CI)", "Git & GitHub", "Cloudflare"],
      live: "https://bookthelook.fsdportfolio.com",
      code: "https://github.com/DamiA0/bookthelook",
      // Screenshots of how the site works, in order. Shown on the project's review page.
      screenshots: [
        { src: "screenshots/bookthelook/home.webp", caption: "The home page: styles, prices and the way in to booking." },
        { src: "screenshots/bookthelook/gallery.webp", caption: "The gallery: browse looks by style family, then book one." },
        { src: "screenshots/bookthelook/booking.webp", caption: "Booking: pick a service and add-ons. Unavailable days are crossed out and the price updates live." },
        { src: "screenshots/bookthelook/mobile-calendar.webp", caption: "The calendar on a phone, showing only start times the appointment fits into." },
        { src: "screenshots/bookthelook/dashboard-requests.webp", caption: "The owner reviews each request and confirms or declines it with a note." },
        { src: "screenshots/bookthelook/customer-inbox.webp", caption: "The customer gets an email and a text, and sees every message on their booking page." },
        { src: "screenshots/bookthelook/mobile-my-bookings.webp", caption: "My bookings: upcoming and past appointments, with self-cancel." },
        { src: "screenshots/bookthelook/mobile-help.webp", caption: "The help chat answers questions from the studio's real data." },
        { src: "screenshots/bookthelook/dashboard-availability.webp", caption: "The owner sets weekly hours and days off, and the calendar updates straight away." },
        { src: "screenshots/bookthelook/dashboard-messages.webp", caption: "A log of every email and text sent." },
      ],
    },
    {
      id: "matchthefit",
      kind: "personal",
      note: "MatchTheFit is a personal project I designed and built myself. It isn't a business or client work, and the hoodies it finds belong to the shops that sell them.",
      title: "MatchTheFit: AI hoodie visual search",
      year: "2026",
      summary: "Upload a photo of a hoodie you like and MatchTheFit finds similar hoodies for sale, with prices and links to buy.",
      problem: "Finding a hoodie you've seen in a photo is slow: text search can't describe colour, fit and graphics well.",
      built: [
        "An image pipeline that isolates the garment (SegFormer) and describes it: colour, zip or pullover, fit, pattern and logo.",
        "Similarity search: each catalogue image becomes an embedding (FashionSigLIP) stored in a vector database (ChromaDB), with filters such as price and colour.",
        "A product catalogue collected responsibly from Shopify stores' public product feeds and affiliate feeds, respecting robots.txt and site terms.",
        "Deployed live on its own custom domain with Cloudflare DNS.",
      ],
      learned: "How to take AI models from a notebook to a live product, and how to collect data legally and politely.",
      stack: ["Python", "Machine learning models", "Computer vision", "Vector databases", "Web scraping", "REST/JSON APIs", "Cloudflare"],
      live: "https://matchthefit.fsdportfolio.com",
      code: "https://github.com/DamiA0/Hoodie-Finder", // change to the repo link, e.g. "https://github.com/DamiA0/matchthefit"
      // Screenshots of how the site works, in order. Shown on the project's review page.
      screenshots: [
        { src: "screenshots/matchthefit/upload.jpg", caption: "Upload a photo of a hoodie, with an optional price limit and size." },
        { src: "screenshots/matchthefit/analysis.jpg", caption: "The AI isolates the garment and describes it: colour, zip or pullover, fit, pattern and logo." },
        { src: "screenshots/matchthefit/results.jpg", caption: "Similar hoodies for sale, ranked by how closely they match, with prices and links to buy." },
      ],
    },
    {
      id: "portfolio",
      kind: "personal",
      note: "This is my own portfolio site, designed and built by me for my own use.",
      title: "This portfolio: an interactive, installable PWA",
      year: "2026",
      summary: "The site you're on: interactive, accessible, works offline and installs like an app on phones and desktops.",
      problem: "I wanted one place to show my work that's easy to update and shows how I build and deploy.",
      built: [
        "Hand-written HTML, CSS and JavaScript with no framework, all driven by a single data file.",
        "Interactive features: a skill explorer, project filters, a mini terminal, a theme toggle and scroll animations.",
        "Progressive Web App: web app manifest, service worker caching and an install button.",
        "Continuous deployment: every push to GitHub redeploys automatically on Vercel, with HTTPS.",
      ],
      learned: "Service workers, accessibility (keyboard navigation and reduced motion) and keeping content separate from code.",
      stack: ["JavaScript", "HTML", "CSS", "Responsive design", "Accessibility", "Progressive Web Apps", "Git & GitHub", "Vercel", "Continuous deployment"],
      live: "https://fsdportfolio.com",
      code: "https://github.com/DamiA0/FSDPortfolio",
      // Screenshots of how the site works, in order. Shown on the project's review page.
      screenshots: [
        { src: "screenshots/portfolio/home.webp", caption: "The home page: who I am, quick facts and a mini terminal you can type commands into." },
        { src: "screenshots/portfolio/skills.webp", caption: "The skill explorer: click any skill to see every project and module where I've used it." },
        { src: "screenshots/portfolio/projects.webp", caption: "Projects with technology filters and a case study for each one." },
        { src: "screenshots/portfolio/education.webp", caption: "The university modules most relevant to full-stack work, each linked to the projects that use it." },
        { src: "screenshots/portfolio/review-page.webp", caption: "Each project has its own page with client reviews and step-by-step screenshots." },
        { src: "screenshots/portfolio/mobile-home.webp", caption: "On a phone, in the light theme. It installs like an app and works offline." },
        { src: "screenshots/portfolio/mobile-menu.webp", caption: "The phone menu." },
      ],
    },
  ],

  // Only the university modules most relevant to full-stack development.
  // "connection" says how the module links to the work; "usedIn" lists project ids
  // (from the projects above) where you've put it into practice.
  education: {
    degree: "BSc (Hons) Business Technology",
    school: "Manchester Metropolitan University",
    dates: "2021 – 2024",
    intro: "22 modules in total. These are the ones most relevant to full-stack development, and where I've used them.",
    modules: [
      { name: "Advanced Web Application Development", year: "Year 2",
        connection: "Server-side logic, sessions and data-driven pages: the back half of full-stack. DripGalore's checkout API and Book the Look's sign-in and owner dashboard apply this module at real-world scale.",
        skills: ["Web development", "Back-end development", "Database design"],
        usedIn: ["dripgalore", "bookthelook"] },
      { name: "Web Application Development", year: "Year 1",
        connection: "Front-end foundations: semantic HTML, CSS layout and how browsers talk to servers. This portfolio is hand-written HTML, CSS and JavaScript built on exactly these basics.",
        skills: ["HTML", "CSS", "Web development"],
        usedIn: ["dripgalore", "portfolio", "bookthelook"] },
      { name: "Structured Query Language", year: "Year 2",
        connection: "Writing and refining SQL queries. Book the Look runs on SQLite (Cloudflare D1), using transactions and constraints so two people can never book the same time.",
        skills: ["SQL", "Database design"],
        usedIn: ["dripgalore", "bookthelook"] },
      { name: "Data Management", year: "Year 1",
        connection: "Designing databases with tables, keys and relationships. I used this to design Book the Look's schema, where a key on every 30-minute block makes double-booking impossible.",
        skills: ["Database design", "Data modelling"],
        usedIn: ["dripgalore", "bookthelook"] },
      { name: "Programming Fundamentals", year: "Year 1",
        connection: "Logic, functions and debugging: the habits behind everything I write, from the Python in MatchTheFit to the TypeScript in Book the Look.",
        skills: ["Programming fundamentals", "Problem solving", "Debugging"],
        usedIn: ["dripgalore", "matchthefit", "bookthelook"] },
      { name: "Systems Analysis and Design", year: "Year 1",
        connection: "Turning a business need into a system design. Every project starts here: who uses it, what they need to do, and what the system must guarantee.",
        skills: ["Systems analysis", "Requirements gathering", "UML modelling"],
        usedIn: ["dripgalore", "bookthelook", "matchthefit"] },
      { name: "Cloud Computing with AWS", year: "Year 2",
        connection: "Cloud ideas such as serverless functions, managed databases and DNS. I now deploy with Cloudflare Workers, Cloudflare DNS and Vercel, which are built on the same ideas.",
        skills: ["AWS", "Cloud computing"],
        usedIn: ["dripgalore", "bookthelook", "matchthefit", "portfolio"] },
      { name: "Technology Regulations, Ethics, Sustainability and Security", year: "Year 2",
        connection: "Data protection and security by design. It shaped how DripGalore re-checks every price on the server, how Book the Look stores passwords and hides contact details, and how MatchTheFit collects data within each site's terms.",
        skills: ["GDPR & data protection", "Cyber security awareness"],
        usedIn: ["dripgalore", "bookthelook", "matchthefit"] },
      { name: "Managing Technology Projects", year: "Year 2",
        connection: "Agile planning and delivering in small steps. Book the Look was built in eight planned phases, each tested and deployed before the next began.",
        skills: ["Agile / Scrum", "Project management"],
        usedIn: ["bookthelook"] },
      { name: "Business Technology Project", year: "Year 3",
        connection: "My final-year project: researching, planning and delivering a technology solution on my own. It's the same end-to-end process I follow on every project here.",
        skills: ["Independent project delivery", "Research", "Web development"],
        usedIn: ["dripgalore", "bookthelook", "matchthefit", "portfolio"] },
    ],
  },
};
