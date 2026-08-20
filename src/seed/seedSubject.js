'use strict';

// Load .env variables before anything else so MONGO_URI is available.
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

// Force reliable DNS servers for Atlas SRV lookups (same fix as server.js).
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');
const SubjectCatalog = require('../models/SubjectCatalog');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/learninghub';

const catalogData = [
    {
        name: "I-V",
        subjects: [
            "All Subjects",
            "Art & Creativity",
            "Computer",
            "Dance",
            "Drawing",
            "English",
            "Handwriting",
            "Hindi",
            "Mathematics",
            "Music",
            "Physics",
            "Sanskrit",
            "Science",
            "Social Studies",
            "Spanish",
            "Sports",
            "EVS",
            "French",
            "German"
        ]
    },
    {
        name: "VI-VIII",
        subjects: [
            "All Subjects",
            "Art & Creativity",
            "Computer",
            "Biology",
            "Dance",
            "Drawing",
            "English",
            "Hindi",
            "Mathematics",
            "Music",
            "Sanskrit",
            "Science",
            "Social Studies",
            "Sports",
            "French"
        ]
    },
    {
        name: "IX-X",
        subjects: [
            "All Subjects",
            "Computer",
            "Biology",
            "Business Studies",
            "Chemistry",
            "Civics",
            "Drawing",
            "Economics",
            "English",
            "Environmental Studies",
            "General Knowledge",
            "General Science",
            "Hindi",
            "Mathematics",
            "Physics",
            "Psychology",
            "Sanskrit",
            "Science",
            "Social Science",
            "Algebra",
            "EVS",
            "Special Education",
            "zoology",
            "Computer Science",
            "French"
        ]
    },
    {
        name: "XI-XII",
        subjects: [
            "Accounts",
            "Asp.Net",
            "Biology",
            "Biotechnology",
            "Botany",
            "Business Mathematics",
            "Business Studies",
            "C++",
            "Chemistry",
            "Civics",
            "Commerce",
            "Computer Science",
            "Cost Accounting",
            "Drawing",
            "Economics",
            "English",
            "Food & Nutrition",
            "Geography",
            "Geology",
            "Grammar/literature/conversation",
            "Hindi",
            "History",
            "Home Science",
            "Information Practice",
            "Java",
            "Mathematics",
            "Multimedia & Web Designing",
            "Music",
            "Philosophy",
            "Physics",
            "Political Science",
            "Programming",
            "Psychology",
            "Sanskrit",
            "Sociology",
            "Spanish",
            "Statistics",
            "Swimming",
            "Physical Education",
            "Zoology",
            "Legal Studies",
            "Secretarial Practice",
            "Organization of Commerce and Management"
        ]
    },
    {
        name: "B.COM/M.COM",
        subjects: [
            "Accounting For Managerial Decisions",
            "Banking & Insurance Services",
            "Business Economics",
            "Business Environment",
            "Business Laws",
            "Business Mathematics",
            "Computer Applications In Business",
            "Corporate Accounting",
            "Corporate Accounting & Auditing",
            "Cost Accounting",
            "E-commerce",
            "Economics",
            "Final Research Project",
            "Financial Management",
            "Human Resource Management",
            "Income Tax",
            "Industrial Relations And Labour Laws",
            "International Accounting",
            "Macro Economics",
            "Management Accounting",
            "Management Decision Techniques",
            "Management Economics",
            "Marketing Management",
            "Mathematics",
            "Micro Economics",
            "Office Management & Secretarial Practice",
            "Principles Of Management",
            "Statistical Analysis For Business",
            "Statistics",
            "Tally"
        ]
    },
    {
        name: "B.TECH/M-TECH",
        subjects: [
            "Antennas & Propagation",
            "Applied Mechanics",
            "Chemical Engineering",
            "Chemistry",
            "Circuit & System",
            "Civil Engineering",
            "Communication System",
            "Computer Science",
            "Computers/IT",
            "Consumer Electronics",
            "Control Engineering",
            "Electrical Engineering",
            "Electrical Machines",
            "Electronics",
            "Electronics/Telecom",
            "Engineering Drawing",
            "Filter Design",
            "Humanity",
            "Industrial Engineering",
            "Java Language",
            "Machine Drawing",
            "Manufacturing Process",
            "Mathematics",
            "Mechanical Engineering",
            "Microprocessor",
            "Physics",
            "Workshop"
        ]
    },
    {
        name: "BCA-MCA",
        subjects: [
            "Accounting & Financial Mgmt",
            "Artificial Intelligence",
            "Basic Accounting",
            "Communication & Soft Skills",
            "Computer Based Optimization Methods",
            "Computer Graphics",
            "Computer Mathematical Foundation",
            "Computer Networks",
            "Computer System Architecture",
            "Data Base Management System",
            "Data Communication & Networks",
            "Data Structure",
            "Digital Ckt. & Logic Design",
            "Handling Operating Systems",
            "Information Technology",
            "Internet Applications And Java",
            "Management Information System",
            "Math - Computer Oriented Methods",
            "Math - Discrete",
            "Microprocessor",
            "Object Oriented Programming In C++",
            "Operating System",
            "Operation Research",
            "Principles Of Management",
            "Programming In C",
            "RDBMS",
            "Software Engineering",
            "Software Lab",
            "System Analysis And Design",
            "System Software",
            "Visual Basic Programming"
        ]
    },
    {
        name: "BBS",
        subjects: [
            "Advanced Human Resource Management",
            "Advertising & Sales Promotion Management",
            "Applied Macro Economics",
            "Basic Statics",
            "Business Communication",
            "Business Environment",
            "Business Policy & Strategy",
            "Capital Market & Security Analysis",
            "Compensation Management",
            "Computing Tools For Business Management",
            "Consumer Behaviour",
            "Corporate Taxation & Financial Planing",
            "Cost Accounting",
            "Creative Selling",
            "Design & Management Of Information System",
            "Financial Accounting",
            "Financial Management",
            "Industrial Relation",
            "Information Technology In Management",
            "International Finance",
            "International Marketing",
            "Introduction To Database Management System",
            "Introduction To Modern Business",
            "Market Research",
            "Merchant Banking & Financial Service",
            "Micro Economics & Its Application",
            "Principle Of Marketing",
            "Production Management"
        ]
    },
    {
        name: "Engineering Subjects",
        subjects: [
            "Basic Electrical Technology",
            "Basic Thermodynamics",
            "Compiler Design",
            "Engineering Chemistry",
            "Engineering Mechanic",
            "Engineering Physics",
            "Environment And Ecology",
            "Mathematics",
            "Waves"
        ]
    },
    {
        name: "Engineering Entrance / IIT JEE",
        subjects: [
            "Aptitude",
            "Biology",
            "Chemistry",
            "English",
            "Logical Reasoning",
            "Mathematics",
            "Physics"
        ]
    },
    {
        name: "Language",
        subjects: [
            "Arabic",
            "Bengali",
            "Business English",
            "Chinese",
            "Danish",
            "Dutch",
            "English",
            "French",
            "German",
            "Hindi",
            "Italian",
            "Japanese",
            "Kannada Speaking",
            "Korean",
            "Malyalam",
            "Marathi",
            "Persian",
            "Portuguese",
            "Punjabi Language",
            "Russian",
            "Sanskrit",
            "Spanish",
            "Swedish",
            "Tamil Speaking",
            "Telugu Speaking",
            "Thai Speaking",
            "Urdu",
            "Gujarati"
        ]
    },
    {
        name: "Competitive Exam",
        subjects: [
            "GATE",
            "GMAT",
            "GRE",
            "SSB Exam",
            "SSC",
            "UPSC Exam",
            "TOEFL",
            "SAT",
            "Foreign Education Exam",
            "Engineering Entrance Exam",
            "Railway",
            "NTSE Exam",
            "NET",
            "Common Entrance Test - CET",
            "Common Apptitute Test - CAT",
            "Medical Entrance Exam",
            "MBA",
            "Combined Defence Services",
            "MAT",
            "Chartered Accountant",
            "Bank PO",
            "Bank Clerical Exam",
            "Law Entrance Exam",
            "Judicial Entrance Exam",
            "JEE",
            "Indian Forest Service",
            "IIT JEE",
            "AIPMT",
            "AIEEE",
            "NIFT",
            "SSC CGL",
            "State Exam",
            "SBI PO"
        ]
    },
    {
        name: "CA/CS/ICWA",
        subjects: [
            "Chartered Accountant",
            "CS",
            "ICWA"
        ]
    },
    {
        name: "Spoken English",
        subjects: [
            "Business English",
            "English",
            "English Speaking Basics",
            "Regular English",
            "Spoken English",
            "Personality Development"
        ]
    },
    {
        name: "Special Educators",
        subjects: [
            "Autism",
            "Blind Therapist",
            "Disability / Dyslexia",
            "Dyscalculia",
            "Hearing Impaired",
            "Mathematics Disability",
            "Mentally Retarded",
            "Reading Disability",
            "Speech Impaired Therapy",
            "Speech Therapist",
            "Writing Disability"
        ]
    },
    {
        name: "GRE/GMAT/TOEFL/IELTS",
        subjects: [
            "GRE",
            "GMAT",
            "IELTS",
            "TOEFL"
        ]
    },
    {
        name: "Hobby/Creativity",
        subjects: [
            "Belly Dance",
            "Clay Modelling",
            "Cooking",
            "Designing",
            "Drawing",
            "Driving",
            "Fine Arts",
            "Handwriting",
            "Harmonium",
            "Music",
            "Painting",
            "Photography",
            "Playing Guitar",
            "Reading",
            "Sports",
            "Swimming",
            "Tailoring",
            "Writing",
            "Yoga"
        ]
    },
    {
        name: "Laws/Judiciary",
        subjects: [
            "Company Law",
            "Contract Law",
            "Family Law",
            "Administrative Law",
            "Arbitration, Conciliation And Alternate Dispute",
            "Civil Procedure & Limitation - CPC",
            "Constitutional Law Of India",
            "Consumer Protection Laws",
            "CR.P.C.criminal Procedure, Juvenile Justice",
            "Criminology & Penology",
            "Environmental Law",
            "Interpretation Of Statutes",
            "IPC - Law Of Crimes",
            "Jurisprudence",
            "Labour Law",
            "Land Laws - Including Revenue Ceiling Laws",
            "Law",
            "Law Of Evidence",
            "Legal History",
            "Legal Language & Legal Writing",
            "Moot Court Pre-trail Preparations & Participation",
            "PIL - Public Interest Lawyering, Legal Aid",
            "Professional Ethics",
            "Property Law & Easement",
            "Public International Law & Human Rights",
            "Women & Law And Law Relating To Child"
        ]
    },
    {
        name: "M.TECH",
        subjects: [
            "Advanced Database Management Systems",
            "Advanced Software Engineering",
            "Algorithms And Algorithmic Complexity",
            "Bioinformatics",
            "Cluster And Grid Computing",
            "Cryptography And Network Security",
            "Distributed Systems",
            "Embedded Systems",
            "Image Processing",
            "Mobile And Wireless Computing",
            "Multimedia System",
            "Natural Language Processing",
            "Real-time Systems",
            "Soft Computing",
            "VLSI Design"
        ]
    },
    {
        name: "Medical Enterance/NEET",
        subjects: [
            "Biology",
            "Chemistry",
            "Physics"
        ]
    },
    {
        name: "CPT",
        subjects: [
            "CPT"
        ]
    },
    {
        name: "CAT (Common Admission Test)",
        subjects: [
            "Data Enterpretation",
            "Logical Reasoning",
            "Reading Comprehension",
            "Quantitative Aptitude",
            "Vocabulary"
        ]
    },
    {
        name: "Computer Science Engineering",
        subjects: [
            "Applied Chemistry",
            "Applied Mathematics",
            "Applied Physics",
            "Circuit Theory & Networks",
            "Computer Graphics",
            "Computer Organisation",
            "Control System",
            "Data Structure",
            "Discrete Mathematics",
            "Electrical Technology",
            "English",
            "Financial Management",
            "Industrial Management",
            "Language Processor",
            "Microprocessor",
            "Object Technology",
            "Personality Development",
            "Programming",
            "Web Technology",
            "Workshop"
        ]
    },
    {
        name: "KG",
        subjects: [
            "All Subjects"
        ]
    },
    {
        name: "UKG",
        subjects: [
            "All Subjects"
        ]
    },
    {
        name: "Nursery",
        subjects: [
            "All Subjects"
        ]
    }
];

const seedDatabase = async () => {
    try {
        console.log(`Connecting to MongoDB at: ${MONGO_URI.replace(/:([^@]+)@/, ':****@')}`);
        await mongoose.connect(MONGO_URI);
        console.log('Connected successfully!');

        // $setOnInsert ensures that existing documents are skipped and NOT re-added or modified.
        // If a document with the same `name` already exists, the upsert matches it but
        // $setOnInsert is a no-op — so no data is overwritten on re-runs.
        const operations = catalogData.map((doc) => ({
            updateOne: {
                filter: { name: doc.name },
                update: { $setOnInsert: doc },
                upsert: true,
            },
        }));

        console.log(`Seeding ${catalogData.length} class entries into SubjectCatalog...`);
        const result = await SubjectCatalog.bulkWrite(operations, { ordered: false });

        console.log('\n✅ Seeding process completed!');
        console.log(`   Already existed (skipped): ${result.matchedCount}`);
        console.log(`   Newly inserted:            ${result.upsertedCount}`);

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error seeding database:', error.message);
        await mongoose.disconnect().catch(() => {});
        process.exit(1);
    }
};

seedDatabase();