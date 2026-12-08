export const INITIAL_USERS = [
  {
    id: 'usr-admin-1',
    name: 'Md Arifuzzaman Abir',
    email: 'admin@cityuniversity.edu',
    role: 'administrator',
    studentId: 'FAC-1002',
    department: 'Central Administration',
    batch: 'Faculty Administration',
    semester: 'Administration',
    avatar: '/city-university-logo.jpg',
    joinedAt: '2021-01-10T09:00:00Z',
    phone: '+880 1711-234567'
  },
  {
    id: 'usr-ctrl-1',
    name: 'Hanif Hossain Samir',
    email: 'controller.tech@cityuniversity.edu',
    role: 'controller',
    studentId: 'CU-25-CSE-1098',
    department: 'Computer Science & Engineering',
    batch: 'CSE 66B',
    semester: '4th Semester',
    clubAffiliation: 'computer_club',
    assignedWing: 'programming',
    avatar: '/images/programming.jpg',
    joinedAt: '2022-03-15T11:30:00Z',
    phone: '+880 1711-001098'
  },
  {
    id: 'usr-ctrl-2',
    name: 'Mir Himel Ahmed',
    email: 'controller.events@cityuniversity.edu',
    role: 'controller',
    studentId: 'CU-25-CSE-1120',
    department: 'Computer Science & Engineering',
    batch: 'CSE 66B',
    semester: '4th Semester',
    clubAffiliation: 'events_and_clubs',
    assignedWing: 'sports',
    avatar: '/images/sports_team.jpg',
    joinedAt: '2022-06-20T14:15:00Z',
    phone: '+880 1811-001120'
  },
  {
    id: 'usr-ctrl-ahmed',
    name: 'Ahmed',
    email: 'ahmed260725@gmail.com',
    role: 'controller',
    studentId: 'CU-25-CSE-1140',
    department: 'Computer Science & Engineering',
    batch: '60th Batch',
    semester: '4th Semester',
    clubAffiliation: 'events_and_clubs',
    assignedWing: 'cultural',
    avatar: '/images/cultural.jpg',
    joinedAt: '2024-02-10T10:00:00Z',
    phone: '+880 1711-001140'
  },
  {
    id: 'usr-student-1',
    name: 'Nafis Fuad',
    email: 'student@cityuniversity.edu',
    role: 'user',
    studentId: 'CU-23-CSE-188',
    department: 'Computer Science & Engineering',
    batch: '58th Batch',
    semester: '4th Semester',
    clubAffiliation: 'computer_club',
    assignedWing: 'programming',
    avatar: '/images/programming.jpg',
    joinedAt: '2023-09-01T10:00:00Z',
    phone: '+880 1644-123456'
  },
  {
    id: 'usr-student-2',
    name: 'Sadia Afrin',
    email: 'sadia.afrin@cityuniversity.edu',
    role: 'user',
    studentId: 'CU-24-CSE-115',
    department: 'Computer Science & Engineering',
    batch: '60th Batch',
    semester: '2nd Semester',
    clubAffiliation: 'computer_club',
    assignedWing: 'cyber_security',
    avatar: '/images/cyber_security.jpg',
    joinedAt: '2024-01-15T09:45:00Z',
    phone: '+880 1755-667788'
  },
  {
    id: 'usr-student-samira',
    name: 'Samira Khanam',
    email: 'samira.student@cityuniversity.edu',
    role: 'user',
    studentId: 'CU-21-BBA-112',
    department: 'Business Administration',
    batch: '55th Batch',
    semester: '6th Semester',
    clubAffiliation: 'events_and_clubs',
    assignedWing: 'cultural',
    avatar: '/images/cultural.jpg',
    joinedAt: '2022-06-20T14:15:00Z',
    phone: '+880 1933-789012'
  }
];

export const INITIAL_CLUBS = [
  {
    id: 'computer_club',
    name: 'City University Computer Clubs',
    shortName: 'Computer Clubs',
    description:
      'City University Computer Clubs fosters engineering excellence across competitive programming, cyber defense, and academic research.',
    motto: 'Innovate, Secure, and Engineer Tomorrow.',
    establishedYear: 2010,
    totalMembers: 1280,
    logoUrl: '/images/programming.jpg',
    email: 'cucc@cityuniversity.edu',
    hotline: '+880 2-9876543 ext. 204',
    presidentName: 'Hanif Hossain Samir (CSE 66B)',
    advisorName: 'Prof. Dr. Md. Shafiul Alam',
    advisorDesignation: 'Head, Dept. of CSE',
    wings: [
      {
        id: 'wing-programming',
        clubId: 'computer_club',
        slug: 'programming',
        name: 'Programming Club',
        kicker: 'CODE & BUILD',
        badge: 'ICPC, Web & Software',
        iconName: 'Code2',
        shortDesc:
          'Practice problem solving, build real projects, and join coding challenges with peers.',
        fullDesc:
          'The Programming Wing trains students for ICPC, NCPC, and full-stack software engineering through weekly algorithm clinics, peer code reviews, and campus hackathons.',
        bannerUrl: '/images/programming.jpg',
        vision:
          'Build world-class algorithmic problem solvers and software builders at City University.',
        weeklySchedule: 'Every Tuesday & Thursday at 3:30 PM',
        roomLocation: 'Software Lab 402, Academic Building 2',
        conveners: [
          {
            id: 'conv-samir-prog',
            name: 'Hanif Hossain Samir',
            designation: 'Student Convener & CUCC Controller',
            department: 'CSE (66B)',
            avatar: '/images/programming.jpg',
            email: 'controller.tech@cityuniversity.edu'
          }
        ],
        keyActivities: [
          'Intra-University Programming Contest (IUPC)',
          'Weekly Algorithm & Data Structures Clinics',
          'Full-Stack React & Node.js Project Bootcamps'
        ],
        pastAchievements: [
          { year: '2025', title: 'Top 15 at National Collegiate Programming Contest (NCPC)', description: 'CUCC Team NullPointer placed 14th among 180 university teams nationwide.' },
          { year: '2024', title: 'Champions at City Tech Hackathon', description: 'Built an automated campus green-energy monitoring IoT suite.' }
        ],
        membershipPerks: [
          'Dedicated Judge & Practice Arena access',
          'Priority selection for ICPC Regional teams',
          'Mentorship from senior software engineers'
        ]
      },
      {
        id: 'wing-cyber',
        clubId: 'computer_club',
        slug: 'cyber_security',
        name: 'Cyber Security Club',
        kicker: 'STAY SHARP',
        badge: 'CTF, Network Defense & Infosec',
        iconName: 'Shield',
        shortDesc:
          'Learn how systems stay safe through guided workshops, security drills, and talks.',
        fullDesc:
          'The Cyber Security Wing runs offensive & defensive blue-team simulations, Capture The Flag (CTF) competitions, and digital forensics workshops.',
        bannerUrl: '/images/cyber_security.jpg',
        vision:
          'Cultivate ethical cybersecurity defenders and network resilience specialists.',
        weeklySchedule: 'Every Wednesday at 4:00 PM',
        roomLocation: 'Networking & Security Lab 305',
        conveners: [
          {
            id: 'conv-cyber-1',
            name: 'Sadia Afrin',
            designation: 'CTF Team Captain',
            department: 'CSE (60th Batch)',
            avatar: '/images/cyber_security.jpg',
            email: 'sadia.afrin@cityuniversity.edu'
          }
        ],
        keyActivities: [
          'City University Cyber Safety Challenge (CTF)',
          'Web Exploitation & Network Hardening Labs',
          'Digital Forensics & OSINT Bootcamps'
        ],
        pastAchievements: [
          { year: '2025', title: 'Runners-up at National Cyber Drill', description: 'Recognized by BGD e-GOV CIRT for exceptional threat triage.' },
          { year: '2024', title: 'CVE Hall of Fame Mentions', description: 'Club members identified security flaws across global SaaS platforms.' }
        ],
        membershipPerks: [
          'Private CTF sandbox lab environment',
          'Hands-on Kali Linux & Wireshark workshops',
          'Participation in National Cyber Drills'
        ]
      },
      {
        id: 'wing-research',
        clubId: 'computer_club',
        slug: 'research',
        name: 'Research Club',
        kicker: 'ASK & DISCOVER',
        badge: 'AI, Papers & Thesis Colloquiums',
        iconName: 'Microscope',
        shortDesc:
          'Explore ideas, review literature, and collaborate on academic and practical research.',
        fullDesc:
          'The Research Wing bridges undergraduate curiosity with IEEE/Springer paper publication, AI/ML modeling, and faculty-mentored thesis projects.',
        bannerUrl: '/images/research.jpg',
        vision:
          'Foster peer-reviewed scientific inquiry, AI breakthroughs, and undergraduate publications.',
        weeklySchedule: 'Every Monday at 3:00 PM',
        roomLocation: 'Central Research Seminar Room 201',
        conveners: [
          {
            id: 'conv-res-1',
            name: 'Mehedi Hasan',
            designation: 'Research Coordinator',
            department: 'CSE (56th Batch)',
            avatar: '/images/research.jpg',
            email: 'mehedi.cse@cityuniversity.edu'
          }
        ],
        keyActivities: [
          'Annual Symposium on AI & Healthcare',
          'LaTeX & Academic Paper Writing Workshops',
          'Undergraduate Poster & Thesis Showcase'
        ],
        pastAchievements: [
          { year: '2025', title: '5 IEEE Conference Papers Published', description: 'Student papers accepted at IEEE TENSYMP and ICCIT conferences.' },
          { year: '2024', title: 'Best Paper Award in Health Informatics', description: 'Presented deep learning classification of lung CT scans.' }
        ],
        membershipPerks: [
          'Faculty thesis co-supervision matching',
          'Conference travel & publication guidance',
          'Access to GPU research cluster datasets'
        ]
      }
    ]
  },
  {
    id: 'events_and_clubs',
    name: 'City University Events & Clubs',
    shortName: 'Events & Clubs',
    description:
      'The vibrant heart of campus life—managing inter-departmental sports tournaments, cultural festivals, and eco-expeditions.',
    motto: 'Passion, Unity, and Discovery. The Vibrant Heart of Campus.',
    establishedYear: 2012,
    totalMembers: 1420,
    logoUrl: '/images/sports.jpg',
    email: 'events.club@cityuniversity.edu',
    hotline: '+880 2-9876543 ext. 305',
    presidentName: 'Mir Himel Ahmed (CSE 66B)',
    advisorName: 'Dr. Shahinur Alam',
    advisorDesignation: 'Director, Physical Education & Cultural Affairs',
    wings: [
      {
        id: 'wing-sports',
        clubId: 'events_and_clubs',
        slug: 'sports',
        name: 'Sports Club',
        kicker: 'PLAY AS A TEAM',
        badge: 'Athletics & Competitive Sports',
        iconName: 'Trophy',
        shortDesc:
          'Stay active, meet teammates, and represent campus in friendly or seasonal competition.',
        fullDesc:
          'The Sports Club promotes fitness, camaraderie, and spirited competition across the university, organizing CPCL cricket, inter-department football, and annual athletic meets.',
        bannerUrl: '/images/sports.jpg',
        vision:
          'Build healthy bodies, disciplined minds, and victorious athletic champions for City University.',
        weeklySchedule: 'Daily practice sessions 4:00 PM – 6:30 PM',
        roomLocation: 'University Gymnasium & Central Sports Ground',
        conveners: [
          {
            id: 'conv-himel-sports',
            name: 'Mir Himel Ahmed',
            designation: 'Student President & Events Controller',
            department: 'CSE (66B)',
            avatar: '/images/sports_team.jpg',
            email: 'controller.events@cityuniversity.edu'
          }
        ],
        keyActivities: [
          'City Premier Cricket League (CPCL) with 16 departmental teams',
          'Inter-Department Football Championship',
          'Winter Indoor Badminton, Table Tennis & Chess Grand Prix'
        ],
        pastAchievements: [
          { year: '2025', title: 'Inter-University Cricket Championship Semifinalists', description: 'City University cricket squad finished top 4 across 32 private universities.' },
          { year: '2024', title: 'CPCL Season 8 Record Attendance', description: 'Over 1,400 students attended the floodlight finale at the central ground.' }
        ],
        membershipPerks: [
          'Priority booking for university gymnasium & pitch',
          'Official tournament jerseys and sports gear kit',
          'Eligibility for Athletic Excellence Scholarships'
        ]
      },
      {
        id: 'wing-cultural',
        clubId: 'events_and_clubs',
        slug: 'cultural',
        name: 'Cultural Club',
        kicker: 'EXPRESS YOURSELF',
        badge: 'Music, Drama, Dance & Art',
        iconName: 'Sparkles',
        shortDesc:
          'Celebrate creativity through music, performance, art, and cultural events.',
        fullDesc:
          'The Cultural Club is the artistic heartbeat of City University—hosting Pohela Boishakh celebrations, Basanta Utsav, acoustic nights, and stage drama festivals.',
        bannerUrl: '/images/cultural.jpg',
        vision:
          'Nurture artistic creativity, celebrate cultural heritage, and cultivate theatrical and musical excellence.',
        weeklySchedule: 'Every Wednesday & Friday at 4:00 PM',
        roomLocation: 'Central Auditorium & Cultural Rehearsal Studio',
        conveners: [
          {
            id: 'conv-samira-cultural',
            name: 'Samira Khanam',
            designation: 'Cultural Coordinator',
            department: 'BBA (55th Batch)',
            avatar: '/images/cultural.jpg',
            email: 'samira.student@cityuniversity.edu'
          }
        ],
        keyActivities: [
          'Campus Cultural Evening & Acoustic Nights',
          'Pohela Boishakh Mangal Shobhajatra',
          'Original Stage Drama & Street Theatre Productions'
        ],
        pastAchievements: [
          { year: '2025', title: 'National Campus Theatre Festival Winners', description: 'Original stage drama received Best Ensemble & Direction honors.' },
          { year: '2024', title: 'Rhythm of City Open-Air Concert', description: 'Featured 12 student bands and 2,000+ campus attendees.' }
        ],
        membershipPerks: [
          'Sound studio access and rehearsal slots',
          'Workshops with renowned vocalists & dramatists',
          'Direct auditions for university stage shows'
        ]
      },
      {
        id: 'wing-tour',
        clubId: 'events_and_clubs',
        slug: 'tour',
        name: 'Tour & Picnic Club',
        kicker: 'GO BEYOND CAMPUS',
        badge: 'Travel, Expeditions & Eco-tourism',
        iconName: 'Compass',
        shortDesc:
          'Discover new places, share experiences, and build friendships outside the classroom.',
        fullDesc:
          'For wanderers, photographers, and nature enthusiasts, the Tour & Picnic Club conducts safe, well-organized excursions across Bangladesh.',
        bannerUrl: '/images/tour.jpg',
        vision:
          'Foster adventurous spirit, environmental stewardship, and lifelong friendships through responsible travel.',
        weeklySchedule: 'Bi-weekly briefing on Thursdays at 4:30 PM',
        roomLocation: 'Student Activity Lounge, Campus Cafeteria Complex',
        conveners: [
          {
            id: 'conv-himel-tour',
            name: 'Mir Himel Ahmed',
            designation: 'Expedition Lead & Events Controller',
            department: 'CSE (66B)',
            avatar: '/images/tour.jpg',
            email: 'controller.events@cityuniversity.edu'
          }
        ],
        keyActivities: [
          'Annual Grand Winter Tour (Sajek Valley & Cox’s Bazar)',
          'Monsoon Eco-Retreat to Sreemangal & Lawachara',
          'Historical Heritage Excursions to Panam Nagar'
        ],
        pastAchievements: [
          { year: '2025', title: 'Sajek Winter Expedition (180+ Students)', description: 'Zero-incident mountain expedition with eco-cleanliness initiative.' },
          { year: '2024', title: 'Sylhet & Sreemangal Eco-Tour', description: 'Documented campus travel photography exhibition.' }
        ],
        membershipPerks: [
          'Member discounts on official university tour packages',
          'Free trekking & camping gear rental from club inventory',
          'Early-bird seat reservation on expedition coaches'
        ]
      }
    ]
  }
];

export const INITIAL_EVENTS = [
  {
    id: 'evt-102',
    title: 'Campus Cultural Evening',
    kicker: 'COMMUNITY · CULTURAL CLUB',
    clubId: 'events_and_clubs',
    wingSlug: 'cultural',
    category: 'Community',
    description:
      'An evening of performances, creative showcases, and student talent. · 04:00 PM · Main University Auditorium',
    fullDetails:
      'An enchanting evening of acoustic sets, classical fusion, theatrical drama, folk dances, and headline performances. Celebrating the rich cultural heritage and student talent of City University under the auditorium lights.',
    bannerUrl: '/images/cultural.jpg',
    date: '2026-11-14',
    time: '04:00 PM - 08:30 PM',
    venue: 'Main University Auditorium',
    registrationDeadline: '2026-11-12',
    capacity: 400,
    registeredCount: 2,
    chiefGuests: ['Dr. Shahinur Alam (Director, Cultural Affairs)'],
    tags: ['Cultural', 'Music', 'Concert', 'Drama'],
    isFeatured: true,
    status: 'upcoming',
    registrations: [
      {
        id: 'reg-cul-01',
        userId: 'usr-anika',
        userName: 'Anika Tabassum',
        studentId: 'CU-23-ENG-044',
        email: 'anika@cityuniversity.edu',
        department: 'English Language & Literature',
        registeredAt: '2026-10-29T16:00:00Z',
        ticketCode: 'CUEC-CUL-4411',
        status: 'approved',
        wingSlug: 'cultural',
        approvedBy: 'Mir Himel Ahmed',
        approvedAt: '2026-10-30T10:00:00Z'
      },
      {
        id: 'reg-cul-02',
        userId: 'usr-farhan',
        userName: 'Farhan Kabir',
        studentId: 'CU-22-BBA-312',
        email: 'farhan@cityuniversity.edu',
        department: 'Business Administration',
        registeredAt: '2026-10-30T09:30:00Z',
        ticketCode: 'CUEC-CUL-4412',
        status: 'pending',
        wingSlug: 'cultural'
      }
    ]
  },
  {
    id: 'evt-105',
    title: 'City Premier Cricket League (CPCL) Grand Finale',
    kicker: 'ATHLETICS · SPORTS CLUB',
    clubId: 'events_and_clubs',
    wingSlug: 'sports',
    category: 'Tournament',
    description:
      'The ultimate showdown between CSE Titans and BBA Royals for the coveted university championship trophy.',
    fullDetails:
      'Cheer on your departmental teams under the floodlights! Featuring live commentary, team parades, and post-match trophy presentation by the honorable Vice-Chancellor.',
    bannerUrl: '/images/sports_field.jpg',
    date: '2026-12-05',
    time: '03:00 PM - 08:30 PM',
    venue: 'University Central Cricket Ground',
    registrationDeadline: '2026-12-03',
    capacity: 1500,
    registeredCount: 1,
    chiefGuests: [
      'Honorable Vice-Chancellor, City University',
      'Habibul Bashar (Guest of Honor)'
    ],
    tags: ['Cricket', 'Sports', 'CPCL', 'Championship'],
    isFeatured: true,
    status: 'upcoming',
    registrations: [
      {
        id: 'reg-spo-01',
        userId: 'usr-shakib',
        userName: 'Shakib Al Hasan',
        studentId: 'CU-23-BBA-140',
        email: 'shakib.bba@cityuniversity.edu',
        department: 'Business Administration',
        registeredAt: '2026-10-29T15:20:00Z',
        ticketCode: 'CUEC-SPO-2201',
        status: 'approved',
        wingSlug: 'sports',
        approvedBy: 'Mir Himel Ahmed',
        approvedAt: '2026-10-30T12:00:00Z'
      }
    ]
  },
  {
    id: 'evt-106',
    title: 'Sajek Valley Winter Expedition: Above the Clouds',
    kicker: 'EXPEDITION · TOUR & PICNIC CLUB',
    clubId: 'events_and_clubs',
    wingSlug: 'tour',
    category: 'Tour & Picnic',
    description:
      '3 Days, 2 Nights adventure across the picturesque green hills, cloud kingdoms, and valleys of Sajek.',
    fullDetails:
      'Package covers luxury AC coach transport from campus, resort accommodations, all meals, Chander Gari safaris to Konglak Para, campfire music night, and emergency medical support.',
    bannerUrl: '/images/tour.jpg',
    date: '2026-12-18',
    time: 'Departure: 09:00 PM (Campus Gate 1)',
    venue: 'Sajek Valley, Rangamati & Khagrachhari',
    registrationDeadline: '2026-12-01',
    capacity: 90,
    registeredCount: 1,
    chiefGuests: ['Campus Student Welfare Travel Directorate'],
    tags: ['Tour', 'Sajek', 'Adventure', 'Nature'],
    isFeatured: true,
    status: 'upcoming',
    registrations: [
      {
        id: 'reg-tour-01',
        userId: 'usr-zarin',
        userName: 'Zarin Tasnim',
        studentId: 'CU-22-LAW-061',
        email: 'zarin.student@cityuniversity.edu',
        department: 'Law & Human Rights',
        registeredAt: '2026-10-30T11:20:00Z',
        ticketCode: 'CUEC-TOU-8801',
        status: 'approved',
        wingSlug: 'tour',
        approvedBy: 'Mir Himel Ahmed',
        approvedAt: '2026-10-30T15:00:00Z'
      }
    ]
  }
];

export const INITIAL_ANNOUNCEMENTS = [
  {
    id: 'ann-201',
    title: 'Registration Open: Build Your First Web App & Campus Cultural Evening',
    content:
      'Online seat reservations and Digital Event Passes are now live on the Events page for Fall 2026 workshops, CTF drills, and cultural showcases.',
    clubId: 'all',
    priority: 'urgent',
    category: 'Official Circular',
    pinned: true,
    date: '2026-10-30',
    author: 'CUEC Event Directorate',
    authorRole: 'Central Directorate',
    attachmentName: 'Fall_2026_Event_Schedule.pdf'
  },
  {
    id: 'ann-202',
    title: 'City Premier Cricket League (CPCL) Grand Finale Fixtures Announced',
    content:
      'All student spectators and team representatives are requested to claim their digital spectator passes via the Events portal before December 3.',
    clubId: 'events_and_clubs',
    priority: 'competition',
    category: 'Tournament Alert',
    pinned: false,
    date: '2026-10-28',
    author: 'Sports Club Committee',
    authorRole: 'Sports Wing Controller'
  },
  {
    id: 'ann-203',
    title: 'Sajek Valley Winter Expedition — Seat Confirmation Deadline Dec 1',
    content:
      'Students interested in joining the 3-day Sajek expedition should submit their registration on the Events page for pass verification.',
    clubId: 'events_and_clubs',
    priority: 'important',
    category: 'Expedition Notice',
    pinned: false,
    date: '2026-10-25',
    author: 'Tour & Picnic Club',
    authorRole: 'Tour Wing Controller'
  }
];

export const INITIAL_GALLERY = [
  {
    id: 'gal-1',
    title: 'Intra-University Programming Contest Finals',
    imageUrl: '/images/programming.jpg',
    clubId: 'computer_club',
    wingSlug: 'programming',
    eventName: 'Build Your First Web App',
    caption: 'Teams collaborating during the 5-hour coding marathon in Lab 402.',
    date: '2026-10-12',
    likes: 84
  },
  {
    id: 'gal-2',
    title: 'Campus Cultural Night Amphitheater Showcase',
    imageUrl: '/images/cultural.jpg',
    clubId: 'events_and_clubs',
    wingSlug: 'cultural',
    eventName: 'Campus Cultural Evening',
    caption: 'Live musical performance and stage lighting at Central Auditorium.',
    date: '2026-10-10',
    likes: 126
  },
  {
    id: 'gal-3',
    title: 'CPCL Cricket Championship Ground Action',
    imageUrl: '/images/sports_field.jpg',
    clubId: 'events_and_clubs',
    wingSlug: 'sports',
    eventName: 'City Premier Cricket League (CPCL)',
    caption: 'Packed student stands cheering on departmental teams.',
    date: '2026-10-08',
    likes: 142
  },
  {
    id: 'gal-4',
    title: 'Cyber Defense CTF Briefing Session',
    imageUrl: '/images/cyber_security.jpg',
    clubId: 'computer_club',
    wingSlug: 'cyber_security',
    eventName: 'Cyber Safety Challenge',
    caption: 'Students solving network forensics and web exploitation challenges.',
    date: '2026-10-05',
    likes: 73
  },
  {
    id: 'gal-5',
    title: 'AI & Healthcare Research Poster Presentation',
    imageUrl: '/images/research.jpg',
    clubId: 'computer_club',
    wingSlug: 'research',
    eventName: 'Symposium on LLMs & AI',
    caption: 'Undergraduate researchers presenting posters to faculty judges.',
    date: '2026-10-02',
    likes: 61
  },
  {
    id: 'gal-6',
    title: 'Sajek Valley Sunrise Expedition Camp',
    imageUrl: '/images/tour.jpg',
    clubId: 'events_and_clubs',
    wingSlug: 'tour',
    eventName: 'Sajek Valley Winter Expedition',
    caption: 'Morning clouds over Konglak Para with the Tour & Picnic wing.',
    date: '2026-09-24',
    likes: 158
  }
];

export const INITIAL_CLUB_MEMBERSHIPS = [
  {
    id: 'mem-501',
    userId: 'usr-tanvir',
    applicantName: 'Tanvir Ahmed',
    applicantEmail: 'tanvir@cityuniversity.edu',
    studentId: 'CU-24-CSE-092',
    department: 'Computer Science & Engineering',
    currentSemester: '4th Semester',
    targetClub: 'computer_club',
    targetWing: 'cyber_security',
    statementOfIntent: 'Interested in ethical hacking, CTF challenges, and campus network defense labs.',
    experience: 'Completed TryHackMe Pre-Security path and joined intra-varsity security seminar.',
    status: 'pending',
    adminNotes: '',
    submittedAt: '2026-10-28T11:20:00Z'
  },
  {
    id: 'mem-502',
    userId: 'usr-farhan',
    applicantName: 'Farhan Kabir',
    applicantEmail: 'farhan@cityuniversity.edu',
    studentId: 'CU-22-BBA-312',
    department: 'Business Administration',
    currentSemester: '6th Semester',
    targetClub: 'events_and_clubs',
    targetWing: 'cultural',
    statementOfIntent: 'Passionate about acoustic guitar, stage management, and cultural festival coordination.',
    experience: 'Performed in Orientation Night 2025.',
    status: 'pending',
    adminNotes: '',
    submittedAt: '2026-10-29T15:40:00Z'
  },
  {
    id: 'mem-503',
    userId: 'usr-student-1',
    applicantName: 'Nafis Fuad',
    applicantEmail: 'student@cityuniversity.edu',
    studentId: 'CU-23-CSE-188',
    department: 'Computer Science & Engineering',
    currentSemester: '4th Semester',
    targetClub: 'computer_club',
    targetWing: 'programming',
    statementOfIntent: 'Competing in ICPC and mentoring junior CSE batches in algorithms.',
    experience: 'Solved 350+ problems on Codeforces.',
    status: 'approved',
    adminNotes: 'Approved active member of Programming Wing.',
    reviewedBy: 'Hanif Hossain Samir',
    reviewedAt: '2026-10-20T10:00:00Z',
    submittedAt: '2026-10-18T09:00:00Z'
  },
  {
    id: 'mem-504',
    userId: 'usr-student-1',
    applicantName: 'Nafis Fuad',
    applicantEmail: 'student@cityuniversity.edu',
    studentId: 'CU-23-CSE-188',
    department: 'Computer Science & Engineering',
    currentSemester: '4th Semester',
    targetClub: 'events_and_clubs',
    targetWing: 'cultural',
    statementOfIntent: 'Interested in photography coverage and acoustic stage support for Campus Cultural Evening.',
    experience: 'Helped coordinate CSE orientation stage audio.',
    status: 'pending',
    adminNotes: '',
    submittedAt: '2026-10-30T11:15:00Z'
  }
];
