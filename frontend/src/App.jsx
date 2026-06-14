import React, { useState, useRef, useEffect } from 'react';
import { 
  motion, 
  AnimatePresence 
} from 'framer-motion';
import { 
  FileText, 
  UploadCloud, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  ArrowRight, 
  Search, 
  Settings, 
  LogOut, 
  Database, 
  Cpu, 
  ShieldCheck, 
  Briefcase, 
  GraduationCap, 
  Mail, 
  Phone, 
  Link2, 
  Download, 
  Share2, 
  Send, 
  Lightbulb, 
  Clock, 
  User, 
  Menu,
  ChevronRight,
  TrendingUp,
  Sparkles,
  BookOpen,
  Info,
  Layers,
  HelpCircle,
  Users,
  Check,
  Plus,
  RefreshCw,
  Award,
  GitCompare
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

// --- Default Demo Data (Prepopulated for rich SaaS initial views) ---
const INITIAL_DEMO_RESUMES = [
  {
    id: 1,
    atsScore: 72,
    filename: "Alex_Mercer_V1_2025.pdf",
    uploadDate: "June 05, 2025",
    sectionPercentages: {
      contact: 60,
      education: 90,
      projects: 70,
      skills: 70,
      experience: 60,
      certifications: 20
    },
    skills: ["Python", "Flask", "JavaScript", "HTML", "CSS", "Git"]
  },
  {
    id: 2,
    atsScore: 88,
    filename: "Alex_Mercer_V2_Final.pdf",
    uploadDate: "June 14, 2026",
    sectionPercentages: {
      contact: 95,
      education: 90,
      projects: 85,
      skills: 88,
      experience: 80,
      certifications: 40
    },
    skills: ["Python", "Flask", "React", "Node.js", "PostgreSQL", "MongoDB", "Docker", "AWS", "Git", "JavaScript", "TypeScript", "HTML", "CSS"]
  }
];

const DEMO_RESUME = {
  atsScore: 88,
  filename: "Alex_Mercer_V2_Final.pdf",
  uploadDate: "June 14, 2026",
  sectionPercentages: {
    contact: 95,
    education: 90,
    projects: 85,
    skills: 88,
    experience: 80,
    certifications: 40
  },
  skills: {
    "Programming Languages": ["Python", "JavaScript", "TypeScript", "SQL", "HTML", "CSS"],
    "Frameworks & Libraries": ["Flask", "React", "Node.js", "Next.js", "Tailwind CSS"],
    "Databases & Tools": ["PostgreSQL", "MongoDB", "Git", "GitHub", "Docker", "Postman"],
    "Cloud & Infrastructure": ["AWS", "Linux", "Vercel"]
  },
  missingSkills: [
    { name: "Terraform", category: "Infrastructure", difficulty: "Medium", resource: "HashiCorp Terraform Associate (Udemy)" },
    { name: "Kubernetes", category: "Cloud", difficulty: "High", resource: "Certified Kubernetes Administrator (CKA) Course" },
    { name: "GraphQL", category: "API Design", difficulty: "Easy", resource: "Introduction to GraphQL (Apollo Odyssey)" },
    { name: "CI/CD (Jenkins)", category: "DevOps", difficulty: "Medium", resource: "Jenkins Masterclass: CI/CD Workflows" }
  ],
  suggestions: {
    strengths: [
      "High density of industry-standard keywords in the backend stack.",
      "Work Experience lists chronological career progression with clear roles.",
      "Dedicated projects section lists frameworks and architectures used."
    ],
    weaknesses: [
      "Lack of quantified metrics. Needs specific numbers (e.g., 'reduced latency by 15%').",
      "No phone number detected in the contact details header.",
      "Missing DevOps pipelines and Infrastructure-as-Code (IaC) tooling."
    ],
    ats_improvements: [
      "Add a phone number to avoid automated filters requiring full contact info.",
      "Rewrite bullet points using the XYZ formula: Accomplished [X] as measured by [Y], by doing [Z].",
      "Incorporate cloud provisioning tools (Terraform/Ansible) to optimize for cloud roles."
    ],
    career: [
      "Your profile is strongly positioned for Mid-level Backend or Full-Stack roles.",
      "Upskilling in orchestration (Kubernetes) would unlock Senior-level Cloud Architecture positions."
    ]
  },
  jdMatch: {
    score: 74,
    matched_skills: ["Python", "Flask", "PostgreSQL", "Git", "Docker", "AWS", "React"],
    missing_skills: ["Terraform", "Kubernetes", "GraphQL", "CI/CD Jenkins"],
    jdSuggestions: [
      "Explicitly mention your project 'Task Manager' utilized GitHub Actions for CI/CD pipelines.",
      "Highlight GCP or Docker network deployments to illustrate container orchestration readiness.",
      "Under WebStart innovations, describe how you designed GraphQL or REST APIs for data loading."
    ]
  }
};

const BATCH_CANDIDATES = [
  { name: "Alex Mercer", filename: "Alex_Mercer_V2_Final.pdf", score: 88, email: "alex.mercer@gmail.com", skills_count: 18, matched_skills: ["React", "Python", "Flask", "Docker", "AWS", "Git"], shortlisted: true },
  { name: "John Doe", filename: "John_Doe_FullStack.pdf", score: 76, email: "john.doe@gmail.com", skills_count: 10, matched_skills: ["React", "Node.js", "MongoDB", "HTML", "CSS", "Git"], shortlisted: false },
  { name: "Developer CV 2026", filename: "Developer_Resume_2026.pdf", score: 68, email: "dev.2026@outlook.com", skills_count: 8, matched_skills: ["Java", "Spring", "SQL", "Git", "HTML", "CSS"], shortlisted: false },
  { name: "Jane Miller", filename: "Jane_Miller_Resume.pdf", score: 55, email: "jane.miller@corp.com", skills_count: 6, matched_skills: ["Python", "Django", "Postgres", "Git"], shortlisted: false }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'analysis' | 'match' | 'rewriter' | 'prep' | 'pathways' | 'compare' | 'recruiter' | 'settings'
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [showDemo, setShowDemo] = useState(true);
  const [currentResumeData, setCurrentResumeData] = useState(DEMO_RESUME);
  
  // Settings Keys
  const [groqKey, setGroqKey] = useState(import.meta.env.VITE_GROQ_API_KEY || '');
  const [openaiKey, setOpenaiKey] = useState('');

  // Bullet Rewriter states
  const [bulletInput, setBulletInput] = useState('Developed a website.');
  const [bulletRole, setBulletRole] = useState('Software Engineer');
  const [isRewriting, setIsRewriting] = useState(false);
  const [rewrittenBullets, setRewrittenBullets] = useState([]);

  // Interview Prep states
  const [prepRole, setPrepRole] = useState('Full Stack Developer');
  const [isGeneratingQs, setIsGeneratingQs] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState(null);

  // Resume Version Comparison states
  const [resumesList, setResumesList] = useState(INITIAL_DEMO_RESUMES);
  const [selectedV1, setSelectedV1] = useState('1');
  const [selectedV2, setSelectedV2] = useState('2');
  const [comparisonResult, setComparisonResult] = useState(null);

  // Recruiter batch uploads states
  const [recruiterCandidates, setRecruiterCandidates] = useState(BATCH_CANDIDATES);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);

  // Job Matcher states
  const [jdInput, setJdInput] = useState('');
  const [jdMatchData, setJdMatchData] = useState(null);
  const [isMatching, setIsMatching] = useState(false);

  // Skill category tab in Dashboard
  const [skillSearch, setSkillSearch] = useState('');
  const [skillsTab, setSkillsTab] = useState('all');

  // History search, sort, and filter states
  const [historySearch, setHistorySearch] = useState('');
  const [historySort, setHistorySort] = useState('date-desc');
  const [historyFilter, setHistoryFilter] = useState('all');

  const fileInputRef = useRef(null);
  const batchInputRef = useRef(null);

  // Calculate career matching on load
  const careerPaths = [
    { role: "Backend Developer", readiness: 85, matched: ["Python", "Flask", "PostgreSQL", "MongoDB", "Git"], missing: ["Go", "Docker", "Redis"] },
    { role: "Full Stack Developer", readiness: 80, matched: ["Python", "Flask", "React", "Node.js", "JavaScript", "HTML", "CSS", "Git"], missing: ["TypeScript", "Next.js", "Tailwind CSS"] },
    { role: "Python Developer", readiness: 90, matched: ["Python", "Flask", "Git"], missing: ["Django", "FastAPI", "Docker"] },
    { role: "AI / NLP Engineer", readiness: 55, matched: ["Python", "Git"], missing: ["scikit-learn", "TensorFlow", "PyTorch", "spaCy", "NLP"] },
    { role: "DevOps Engineer", readiness: 45, matched: ["Docker", "AWS", "Git", "Linux"], missing: ["Kubernetes", "Terraform", "Jenkins", "Ansible"] }
  ];

  // --- Functions ---
  const handleFileUpload = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      simulateUpload(selectedFile);
    }
  };

  const simulateUpload = (selectedFile) => {
    setFile(selectedFile);
    setIsUploading(true);
    setUploadProgress(20);
    
    const formData = new FormData();
    formData.append("resume", selectedFile);
    if (jdInput.trim()) {
      formData.append("job_description", jdInput);
    }

    setUploadProgress(40);
    fetch("/api/analyze", {
      method: "POST",
      body: formData,
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Server returned status ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setUploadProgress(80);
        if (data.success) {
          const parsedResume = {
            atsScore: data.atsScore,
            filename: data.filename,
            uploadDate: new Date().toLocaleDateString("en-US", { month: 'long', day: 'numeric', year: 'numeric' }),
            sectionPercentages: data.sectionPercentages,
            skills: data.skills,
            missingSkills: data.jdMatch ? data.jdMatch.missing_skills.map(s => ({
              name: s,
              category: "Tailoring",
              difficulty: "Medium",
              resource: ""
            })) : [],
            suggestions: {
              strengths: data.suggestions.strengths || [],
              weaknesses: data.suggestions.weaknesses || [],
              ats_improvements: data.suggestions.ats_improvements || [],
              career: data.suggestions.career || []
            },
            jdMatch: data.jdMatch ? {
              score: data.jdMatch.score,
              matched_skills: data.jdMatch.matched_skills,
              missing_skills: data.jdMatch.missing_skills,
              jdSuggestions: data.suggestions.jd_suggestions || []
            } : null
          };
          
          setCurrentResumeData(parsedResume);
          
          // Add this new resume to version comparison resumesList
          const newId = resumesList.length + 1;
          const listObj = {
            id: newId,
            atsScore: data.atsScore,
            filename: data.filename,
            uploadDate: new Date().toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' }),
            sectionPercentages: data.sectionPercentages,
            skills: Object.values(data.skills).flat()
          };
          setResumesList([listObj, ...resumesList]);
          setSelectedV2(newId.toString());
          
          if (data.jdMatch) {
            setJdMatchData({
              score: data.jdMatch.score,
              matched_skills: data.jdMatch.matched_skills,
              missing_skills: data.jdMatch.missing_skills,
              jdSuggestions: data.suggestions.jd_suggestions || []
            });
          } else {
            setJdMatchData(null);
          }
          
          setUploadProgress(100);
          setTimeout(() => {
            setIsUploading(false);
            setActiveTab('analysis');
          }, 400);
        } else {
          alert("Error parsing resume: " + data.message);
          setIsUploading(false);
        }
      })
      .catch((err) => {
        console.error("API Upload failed, running local simulation.", err);
        // Fallback Simulation so user always gets an analyzed screen
        let progress = 40;
        const interval = setInterval(() => {
          progress += 20;
          setUploadProgress(progress);
          if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setIsUploading(false);
              setActiveTab('analysis');
            }, 300);
          }
        }, 100);
      });
  };

  // Rewrite bullet api call
  const triggerBulletRewrite = (e) => {
    e.preventDefault();
    if (!bulletInput.trim()) return;

    setIsRewriting(true);
    
    const formData = new FormData();
    formData.append("bullet", bulletInput);
    formData.append("role", bulletRole);

    fetch("/api/rewrite-bullet", {
      method: "POST",
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.suggestions) {
          setRewrittenBullets(data.suggestions);
        } else {
          setRewrittenBullets([
            `Developed a responsive e-commerce platform using React and Node.js, reducing page load times by 40%.`,
            `Engineered front-end components and optimized backend queries, improving system throughput by 25%.`,
            `Re-architected core website elements, eliminating legacy redundancies and boosting SEO scores by 15%.`
          ]);
        }
        setIsRewriting(false);
      })
      .catch(err => {
        console.error("Bullet rewrite failed", err);
        setIsRewriting(false);
      });
  };

  // Generate Qs API call
  const triggerGenerateQs = (e) => {
    e.preventDefault();
    setIsGeneratingQs(true);

    const formData = new FormData();
    formData.append("role", prepRole);
    const skillsList = Object.values(currentResumeData.skills || {}).flat();
    formData.append("skills", skillsList.join(","));

    fetch("/api/interview-questions", {
      method: "POST",
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.questions) {
          setGeneratedQuestions(data.questions);
        } else {
          setGeneratedQuestions({
            technical: [
              "What is the Virtual DOM, and how does React optimize updates via rendering reconciliation?",
              "Explain how you would optimize a PostgreSQL join containing query bottlenecks.",
              "Describe how you structure Dockerfiles to minimize build layer sizes and cache effectively."
            ],
            hr: [
              "Describe a situation where a tight production timeline forced a trade-off in design architecture. How did you handle it?",
              "How do you manage feedback loops when collaborating across frontend and backend engineering teams?",
              "Tell me about a time you failed to meet a deadline. What did you learn and how did you communicate it?"
            ],
            project: [
              "In your project, explain the database consistency challenges you faced during checkout routines.",
              "How did you design routing context and state propagation between React, Next.js, and backend services?",
              "If you were to adapt your Flask project for enterprise scales, what caching and task worker queues would you introduce?"
            ]
          });
        }
        setIsGeneratingQs(false);
      })
      .catch(err => {
        console.error("Questions generation failed", err);
        setIsGeneratingQs(false);
      });
  };

  // Version comparer trigger
  const runVersionComparison = () => {
    const v1Obj = resumesList.find(r => r.id === parseInt(selectedV1));
    const v2Obj = resumesList.find(r => r.id === parseInt(selectedV2));
    if (v1Obj && v2Obj) {
      setComparisonResult({
        v1: v1Obj,
        v2: v2Obj,
        delta: v2Obj.atsScore - v1Obj.atsScore,
        added: v2Obj.skills.filter(s => !v1Obj.skills.includes(s)),
        removed: v1Obj.skills.filter(s => !v2Obj.skills.includes(s))
      });
    }
  };

  // Trigger Recruiter Mode Batch Upload
  const handleBatchUpload = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      setIsBatchProcessing(true);
      
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append("resumes[]", files[i]);
      }

      fetch("/api/batch-analyze", {
        method: "POST",
        body: formData
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.candidates) {
            const parsedCands = data.candidates.map(c => ({
              name: c.name,
              filename: c.filename,
              score: c.score,
              email: c.email,
              skills_count: c.skills_count,
              matched_skills: c.matched_skills,
              shortlisted: false
            }));
            setRecruiterCandidates([...parsedCands, ...recruiterCandidates].sort((a,b) => b.score - a.score));
          } else {
            alert("Error in batch analysis: " + data.message);
          }
          setIsBatchProcessing(false);
        })
        .catch(err => {
          console.error("Batch upload failed", err);
          setIsBatchProcessing(false);
        });
    }
  };

  const toggleShortlist = (idx) => {
    const updated = [...recruiterCandidates];
    updated[idx].shortlisted = !updated[idx].shortlisted;
    setRecruiterCandidates(updated);
  };

  // Job Matcher trigger
  const runJdMatch = (e) => {
    e.preventDefault();
    if (!jdInput.trim()) return;

    setIsMatching(true);

    if (file) {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("job_description", jdInput);

      fetch("/api/analyze", {
        method: "POST",
        body: formData
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.jdMatch) {
            setJdMatchData({
              score: data.jdMatch.score,
              matched_skills: data.jdMatch.matched_skills,
              missing_skills: data.jdMatch.missing_skills,
              jdSuggestions: data.suggestions.jd_suggestions || []
            });
            
            setCurrentResumeData(prev => ({
              ...prev,
              suggestions: {
                ...prev.suggestions,
                jd_suggestions: data.suggestions.jd_suggestions || []
              }
            }));
          } else {
            alert("Match analysis failed: " + data.message);
          }
          setIsMatching(false);
        })
        .catch(err => {
          console.error("Match call failed", err);
          setIsMatching(false);
        });
    } else {
      setTimeout(() => {
        setJdMatchData(currentResumeData.jdMatch);
        setIsMatching(false);
      }, 1000);
    }
  };

  const getFilteredSkillsList = () => {
    const cats = currentResumeData.skills || {};
    let list = [];
    Object.keys(cats).forEach(cat => {
      const matchCat = 
        skillsTab === 'all' ||
        (skillsTab === 'programming' && cat.includes('Programming')) ||
        (skillsTab === 'database' && cat.includes('Database')) ||
        (skillsTab === 'cloud' && cat.includes('Cloud')) ||
        (skillsTab === 'soft' && cat.includes('Soft'));

      if (matchCat) {
        cats[cat].forEach(skill => {
          if (skill.toLowerCase().includes(skillSearch.toLowerCase())) {
            list.push(skill);
          }
        });
      }
    });
    return list;
  };

  const getFilteredHistory = () => {
    let list = [...resumesList];
    
    // Search
    if (historySearch.trim()) {
      list = list.filter(r => r.filename.toLowerCase().includes(historySearch.toLowerCase()));
    }
    
    // Filter by Score range
    if (historyFilter === 'high') {
      list = list.filter(r => r.atsScore >= 80);
    } else if (historyFilter === 'medium') {
      list = list.filter(r => r.atsScore >= 60 && r.atsScore < 80);
    } else if (historyFilter === 'low') {
      list = list.filter(r => r.atsScore < 60);
    }
    
    // Sort
    list.sort((a, b) => {
      if (historySort === 'score-desc') return b.atsScore - a.atsScore;
      if (historySort === 'score-asc') return a.atsScore - b.atsScore;
      
      const dateA = new Date(a.uploadDate);
      const dateB = new Date(b.uploadDate);
      if (historySort === 'date-desc') return dateB - dateA;
      return dateA - dateB;
    });
    
    return list;
  };

  const loadHistoryResume = (resumeId) => {
    // Locate standard resume from histories or create one
    const item = resumesList.find(r => r.id === resumeId);
    if (item) {
      // Re-map simple history structure to full currentResumeData expectation
      const mapped = {
        atsScore: item.atsScore,
        filename: item.filename,
        uploadDate: item.uploadDate,
        sectionPercentages: item.sectionPercentages,
        skills: {
          "Skills Detected": item.skills
        },
        missingSkills: DEMO_RESUME.missingSkills,
        suggestions: DEMO_RESUME.suggestions,
        jdMatch: DEMO_RESUME.jdMatch
      };
      setCurrentResumeData(mapped);
      setActiveTab('analysis');
    }
  };

  // Run initial compare
  useEffect(() => {
    runVersionComparison();
  }, [selectedV1, selectedV2]);

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col font-inter selection:bg-slate-100 overflow-x-hidden">
      
      {/* Uploading progress overlay modal */}
      <AnimatePresence>
        {isUploading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-4 text-center p-6"
          >
            <div className="w-12 h-12 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] flex items-center justify-center text-[#111111] animate-pulse">
              <Cpu size={24} className="animate-spin" />
            </div>
            <h3 className="font-bold text-lg text-[#111111]">Analyzing Resume</h3>
            <p className="text-[#666666] text-xs max-w-xs leading-relaxed">Parsing sections, classifying technical credentials, and auditing content compatibility.</p>
            
            <div className="w-64 bg-[#FAFAFA] border border-[#E5E5E5] h-2 rounded-full overflow-hidden mt-2">
              <div 
                className="h-full bg-[#111111] transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-[#666666] tracking-wider">Progress: {uploadProgress}%</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- TOP STICKY NAVIGATION BAR --- */}
      <nav className="sticky top-0 z-40 w-full border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex h-16 items-center justify-between">
            
            {/* Logo / Brand */}
            <div className="flex items-center gap-6">
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }} className="flex items-center gap-2 font-bold text-[#111111] text-base">
                <span className="bg-[#111111] text-white p-1 rounded">
                  <Cpu size={16} />
                </span>
                <span className="font-bold tracking-tight">ATSAudit</span>
              </a>
              
              {/* Main Tabs */}
              <div className="hidden md:flex items-center gap-1.5 ml-4">
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                    activeTab === 'dashboard' ? 'bg-[#F5F5F5] text-[#111111]' : 'text-[#666666] hover:text-[#111111] hover:bg-[#FAFAFA]'
                  }`}
                >
                  Dashboard
                </button>
                <button 
                  onClick={() => setActiveTab('analysis')}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                    activeTab === 'analysis' ? 'bg-[#F5F5F5] text-[#111111]' : 'text-[#666666] hover:text-[#111111] hover:bg-[#FAFAFA]'
                  }`}
                >
                  Resume Analysis
                </button>
                <button 
                  onClick={() => setActiveTab('match')}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                    activeTab === 'match' ? 'bg-[#F5F5F5] text-[#111111]' : 'text-[#666666] hover:text-[#111111] hover:bg-[#FAFAFA]'
                  }`}
                >
                  Job Match
                </button>
                
                {/* AI Tools Dropdown Menu */}
                <div className="relative group">
                  <button className="px-3 py-1.5 rounded text-xs font-medium text-[#666666] hover:text-[#111111] hover:bg-[#FAFAFA] flex items-center gap-1">
                    AI Tools <ChevronRight size={10} className="rotate-90 text-[#666666]" />
                  </button>
                  <div className="absolute left-0 mt-1 hidden group-hover:flex flex-col bg-white border border-[#E5E5E5] rounded shadow-sm py-1 w-44 z-50">
                    <button onClick={() => setActiveTab('rewriter')} className="px-3 py-2 text-left text-xs text-[#666666] hover:bg-[#F5F5F5] hover:text-[#111111] transition-colors">AI Bullet Rewriter</button>
                    <button onClick={() => setActiveTab('prep')} className="px-3 py-2 text-left text-xs text-[#666666] hover:bg-[#F5F5F5] hover:text-[#111111] transition-colors">Interview Prep Q&A</button>
                    <button onClick={() => setActiveTab('pathways')} className="px-3 py-2 text-left text-xs text-[#666666] hover:bg-[#F5F5F5] hover:text-[#111111] transition-colors">Career Pathways</button>
                    <button onClick={() => setActiveTab('compare')} className="px-3 py-2 text-left text-xs text-[#666666] hover:bg-[#F5F5F5] hover:text-[#111111] transition-colors">Version Comparison</button>
                  </div>
                </div>

                <button 
                  onClick={() => setActiveTab('recruiter')}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                    activeTab === 'recruiter' ? 'bg-[#F5F5F5] text-[#111111]' : 'text-[#666666] hover:text-[#111111] hover:bg-[#FAFAFA]'
                  }`}
                >
                  Recruiter Mode
                </button>
              </div>
            </div>

            {/* Right Side Configs */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setActiveTab('settings')}
                className={`p-1.5 rounded transition-all ${
                  activeTab === 'settings' ? 'bg-[#F5F5F5] text-[#111111]' : 'text-[#666666] hover:text-[#111111] hover:bg-[#FAFAFA]'
                }`}
                title="API Settings"
              >
                <Settings size={15} />
              </button>
              <div className="h-4 w-[1px] bg-[#E5E5E5]" />
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#111111] text-white flex items-center justify-center font-bold text-[9px]">
                  AD
                </div>
                <span className="text-xs font-medium text-[#111111] hidden sm:inline">Admin User</span>
              </div>
            </div>

          </div>
        </div>
      </nav>

      {/* --- MAIN PAGE LAYOUT WRAPPER --- */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 flex flex-col gap-6">
        
        <AnimatePresence mode="wait">
          
          {/* 1. DASHBOARD PANEL */}
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 text-left"
            >
              {/* Hero Section */}
              <div className="py-8 border-b border-[#E5E5E5]">
                <h1 className="text-2xl font-bold tracking-tight text-[#111111]">AI Resume Analyzer</h1>
                <p className="mt-1 text-xs text-[#666666] max-w-2xl leading-relaxed">
                  Analyze resumes, improve ATS scores, identify skill gaps, and match candidates to job descriptions using AI.
                </p>
              </div>

              {/* Upload area + stats row */}
              <div className="grid md:grid-cols-3 gap-6 items-start">
                
                {/* Upload box */}
                <div className="md:col-span-1 bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col gap-4">
                  <div>
                    <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">Analyze New Resume</h3>
                    <p className="text-[10px] text-[#666666] mt-0.5">Audits text parsing and lists skill improvements.</p>
                  </div>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border border-dashed border-[#E5E5E5] hover:border-[#111111] bg-[#FAFAFA] hover:bg-[#F5F5F5] rounded-lg p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[140px]"
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      accept=".pdf" 
                      className="hidden" 
                    />
                    <UploadCloud size={20} className="text-[#666666] mb-1.5" />
                    <div className="text-xs font-semibold text-[#111111]">Upload PDF Resume</div>
                    <span className="text-[9px] text-[#666666] mt-0.5">Drag & Drop or browse files</span>
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-[#666666] uppercase tracking-wider">Job Specifications (Optional)</label>
                    <textarea 
                      placeholder="Paste target job descriptions to analyze matching skill alignments..."
                      value={jdInput}
                      onChange={(e) => setJdInput(e.target.value)}
                      className="w-full h-24 bg-white border border-[#E5E5E5] focus:border-[#111111] rounded-lg p-2 text-xs text-[#111111] outline-none resize-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Statistics Cards */}
                <div className="md:col-span-2 grid sm:grid-cols-2 gap-4">
                  
                  <div className="bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col justify-between min-h-[120px]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#666666]">Active Resume</span>
                      <FileText size={14} className="text-[#666666]" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#111111] truncate">{currentResumeData.filename}</div>
                      <span className="text-[10px] text-[#666666] mt-0.5 block">Uploaded: {currentResumeData.uploadDate}</span>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col justify-between min-h-[120px]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#666666]">ATS Score</span>
                      <ShieldCheck size={14} className="text-[#16A34A]" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-[#111111]">{currentResumeData.atsScore}%</div>
                      <span className="text-[10px] text-[#16A34A] font-semibold mt-0.5 block flex items-center gap-1">
                        <TrendingUp size={10} /> Good formatting compatibility
                      </span>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col justify-between min-h-[120px]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#666666]">Job Matching Score</span>
                      <Briefcase size={14} className="text-[#D97706]" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-[#111111]">
                        {jdMatchData ? jdMatchData.score : 0}%
                      </div>
                      <span className="text-[10px] text-[#666666] mt-0.5 block">
                        {jdMatchData ? "Evaluated vs job specs" : "JD not submitted"}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col justify-between min-h-[120px]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#666666]">Technical Skills</span>
                      <Cpu size={14} className="text-[#111111]" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-[#111111]">
                        {currentResumeData.skills ? Object.values(currentResumeData.skills).flat().length : 0}
                      </div>
                      <span className="text-[10px] text-[#666666] mt-0.5 block">Extracted core keywords</span>
                    </div>
                  </div>

                </div>

              </div>

              {/* Recruiter-Style Analysis History list table */}
              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5 mt-4">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
                  <div>
                    <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">Analysis History</h3>
                    <p className="text-[10px] text-[#666666] mt-0.5">Filter, sort, and re-analyze previously loaded resume records.</p>
                  </div>
                  
                  {/* Search, Sort, Filter controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2 text-slate-400" size={13} />
                      <input 
                        type="text"
                        placeholder="Search resume..."
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        className="bg-white border border-[#E5E5E5] text-[#111111] placeholder:text-slate-400 text-[11px] rounded-lg pl-8 pr-3 py-1.5 outline-none focus:border-[#111111]"
                      />
                    </div>
                    
                    <select
                      value={historyFilter}
                      onChange={(e) => setHistoryFilter(e.target.value)}
                      className="bg-white border border-[#E5E5E5] text-[#111111] text-[11px] rounded-lg px-2.5 py-1.5 outline-none focus:border-[#111111]"
                    >
                      <option value="all">All Scores</option>
                      <option value="high">High (&gt;80%)</option>
                      <option value="medium">Medium (60%-80%)</option>
                      <option value="low">Low (&lt;60%)</option>
                    </select>

                    <select
                      value={historySort}
                      onChange={(e) => setHistorySort(e.target.value)}
                      className="bg-white border border-[#E5E5E5] text-[#111111] text-[11px] rounded-lg px-2.5 py-1.5 outline-none focus:border-[#111111]"
                    >
                      <option value="date-desc">Newest Uploads</option>
                      <option value="date-asc">Oldest Uploads</option>
                      <option value="score-desc">Highest Scores</option>
                      <option value="score-asc">Lowest Scores</option>
                    </select>
                  </div>
                </div>

                <div className="border border-[#E5E5E5] rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#FAFAFA] border-b border-[#E5E5E5] text-[10px] font-bold text-[#666666] uppercase tracking-wider">
                        <th className="py-3 px-4">Resume Name</th>
                        <th className="py-3 px-4">ATS Score</th>
                        <th className="py-3 px-4">Job Match</th>
                        <th className="py-3 px-4">Date Parsed</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      {getFilteredHistory().map((r) => (
                        <tr key={r.id} className="hover:bg-[#F5F5F5] transition-all">
                          <td className="py-3 px-4 text-xs font-semibold text-[#111111] flex items-center gap-2">
                            <FileText size={12} className="text-[#666666]" />
                            <span className="truncate max-w-xs">{r.filename}</span>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <span className={`font-bold px-1.5 py-0.5 rounded ${
                              r.atsScore >= 80 ? 'text-[#16A34A] bg-[#16A34A]/10 border border-[#16A34A]/20' : 'text-[#D97706] bg-[#D97706]/10 border border-[#D97706]/20'
                            }`}>{r.atsScore}%</span>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#666666]">
                            {r.id === 2 ? "74%" : "N/A"}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#666666]">{r.uploadDate}</td>
                          <td className="py-3 px-4 text-xs text-right">
                            <button 
                              onClick={() => loadHistoryResume(r.id)}
                              className="px-2.5 py-1 rounded border border-[#E5E5E5] hover:bg-[#111111] hover:text-white transition-all text-[11px] font-medium"
                            >
                              Open Report
                            </button>
                          </td>
                        </tr>
                      ))}
                      {getFilteredHistory().length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-xs text-[#666666]">No history records match the filters.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* 2. RESUME ANALYSIS TAB */}
          {activeTab === 'analysis' && (
            <motion.div 
              key="analysis"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 text-left"
            >
              {/* File Info Header bar */}
              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                    <FileText size={16} className="text-[#666666]" /> {currentResumeData.filename}
                  </h2>
                  <p className="text-[#666666] text-[10px] mt-0.5">Parsed details & actionable improvements.</p>
                </div>
                <button 
                  onClick={() => window.print()} 
                  className="px-3 py-1.5 rounded border border-[#E5E5E5] hover:bg-[#F5F5F5] text-xs font-semibold transition-all flex items-center gap-1.5"
                >
                  <Download size={12} /> Print Report
                </button>
              </div>

              {/* Circular gauge progress + section scores */}
              <div className="grid lg:grid-cols-12 gap-6 items-start">
                
                {/* Left side circular gauge */}
                <div className="lg:col-span-4 bg-white border border-[#E5E5E5] rounded-lg p-5 text-center flex flex-col items-center justify-center min-h-[300px]">
                  <span className="text-xs font-bold text-[#666666] uppercase tracking-wider block mb-4">ATS Compatibility Score</span>
                  
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { value: currentResumeData.atsScore },
                            { value: 100 - currentResumeData.atsScore }
                          ]}
                          innerRadius={50}
                          outerRadius={62}
                          startAngle={90}
                          endAngle={-270}
                          dataKey="value"
                        >
                          <Cell fill="#111111" />
                          <Cell fill="#E5E5E5" />
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-extrabold text-[#111111]">{currentResumeData.atsScore}%</span>
                      <span className="text-[8px] uppercase font-bold text-[#666666] tracking-wider">Score</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#666666] mt-4 max-w-xs leading-relaxed">
                    Evaluated based on content sections, credential matching, and formatting layout constraints.
                  </p>
                </div>

                {/* Right side Section analyzer scores */}
                <div className="lg:col-span-8 bg-white border border-[#E5E5E5] rounded-lg p-5 min-h-[300px] flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <Layers size={14} className="text-[#666666]" /> Resume Section Scores
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {Object.entries(currentResumeData.sectionPercentages || {}).map(([name, score], idx) => (
                        <div key={idx} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="capitalize text-[#666666] font-medium">{name}</span>
                            <span className="font-bold text-[#111111]">{score}%</span>
                          </div>
                          <div className="w-full bg-[#FAFAFA] border border-[#E5E5E5] h-2 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-[#111111]" 
                              style={{ width: `${score}%` }} 
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#E5E5E5] pt-3 mt-4 text-[10px] text-[#666666] flex justify-between">
                    <span>Target criteria: 100% across all sections</span>
                    <span>Last audited: {currentResumeData.uploadDate}</span>
                  </div>
                </div>

              </div>

              {/* Skills Analysis Grid */}
              <div className="grid md:grid-cols-2 gap-6 mt-2">
                
                {/* Left panel: Detected skills list */}
                <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                  <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                    <CheckCircle size={14} className="text-[#16A34A]" /> Extracted Resume Skills
                  </h3>
                  <div className="flex flex-col gap-4">
                    {Object.entries(currentResumeData.skills || {}).map(([cat, list_s], idx) => (
                      <div key={idx} className="flex flex-col gap-1.5">
                        <span className="text-[10px] font-bold text-[#666666] uppercase tracking-wider">{cat}</span>
                        <div className="flex flex-wrap gap-1">
                          {list_s.map((skill, sIdx) => (
                            <span key={sIdx} className="text-[10px] font-medium bg-[#FAFAFA] border border-[#E5E5E5] text-[#111111] px-2 py-0.5 rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right panel: Missing skills panel */}
                <div className="bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <XCircle size={14} className="text-[#DC2626]" /> Gaps & Recommended Upskilling
                    </h3>
                    <div className="flex flex-col gap-3">
                      {(currentResumeData.missingSkills || []).map((gap, idx) => (
                        <div key={idx} className="p-3 border border-[#E5E5E5] bg-[#FAFAFA] rounded-lg flex flex-col gap-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#111111]">{gap.name}</span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                              gap.difficulty === 'High' ? 'text-[#DC2626] bg-[#DC2626]/10' : 'text-[#D97706] bg-[#D97706]/10'
                            }`}>{gap.difficulty} Priority</span>
                          </div>
                          <span className="text-[10px] text-[#666666] leading-relaxed">
                            Recommended Course: <span className="font-semibold text-slate-700">{gap.resource || "Technical Documentation & Labs"}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* AI recommendations split cards */}
              <div className="grid md:grid-cols-3 gap-6 mt-2">
                <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                  <h4 className="text-xs font-bold text-[#16A34A] mb-3 uppercase tracking-wider flex items-center gap-1"><CheckCircle size={12} /> Key Strengths</h4>
                  <ul className="text-xs text-[#666666] flex flex-col gap-2 list-disc pl-4 leading-relaxed">
                    {(currentResumeData.suggestions?.strengths || []).map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                  <h4 className="text-xs font-bold text-[#DC2626] mb-3 uppercase tracking-wider flex items-center gap-1"><XCircle size={12} /> Critical Weaknesses</h4>
                  <ul className="text-xs text-[#666666] flex flex-col gap-2 list-disc pl-4 leading-relaxed">
                    {(currentResumeData.suggestions?.weaknesses || []).map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                  <h4 className="text-xs font-bold text-[#111111] mb-3 uppercase tracking-wider flex items-center gap-1"><Sparkles size={12} /> ATS Improvements</h4>
                  <ul className="text-xs text-[#666666] flex flex-col gap-2 list-disc pl-4 leading-relaxed">
                    {(currentResumeData.suggestions?.ats_improvements || []).map((imp, idx) => (
                      <li key={idx}>{imp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {/* 3. JOB MATCH TAB */}
          {activeTab === 'match' && (
            <motion.div 
              key="match"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 text-left"
            >
              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2"><Briefcase size={16} className="text-[#666666]" /> Job Specification Alignment Matcher</h2>
                <p className="text-[#666666] text-[10px] mt-0.5">Map resume credentials against specific target role requirements.</p>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                
                {/* Left: Input parameters */}
                <div className="lg:col-span-5 bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#111111] uppercase tracking-wider">Paste Job Description</label>
                    <textarea 
                      placeholder="Paste the full job posting specifications here to compute keyword density overlap..."
                      value={jdInput}
                      onChange={(e) => setJdInput(e.target.value)}
                      className="w-full h-60 bg-white border border-[#E5E5E5] focus:border-[#111111] rounded-lg p-2.5 text-xs text-[#111111] outline-none resize-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                  <button 
                    onClick={runJdMatch}
                    disabled={isMatching}
                    className="w-full py-2 rounded-lg bg-[#111111] hover:bg-black text-white text-xs font-bold transition-all disabled:opacity-50"
                  >
                    {isMatching ? "Calculating Overlap..." : "Run Matching Audit"}
                  </button>
                </div>

                {/* Right: Match comparison results */}
                <div className="lg:col-span-7 bg-white border border-[#E5E5E5] rounded-lg p-5 min-h-[350px] flex flex-col justify-between">
                  {jdMatchData ? (
                    <div className="flex flex-col gap-6">
                      
                      {/* Match percentage cards */}
                      <div className="flex items-center gap-6 border-b border-[#E5E5E5] pb-4">
                        <div className="w-16 h-16 rounded-full border-2 border-[#111111] flex items-center justify-center font-bold text-lg text-[#111111]">
                          {jdMatchData.score}%
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-[#111111]">Keyword Overlap Match</h4>
                          <p className="text-[10px] text-[#666666] mt-0.5">Overlap of technical keywords matching the job requirement catalog.</p>
                        </div>
                      </div>

                      {/* Matching vs Missing details */}
                      <div className="grid sm:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                          <h4 className="text-[10px] font-bold text-[#16A34A] uppercase tracking-wide flex items-center gap-1"><CheckCircle size={10} /> Matched ({jdMatchData.matched_skills.length})</h4>
                          <div className="flex flex-wrap gap-1">
                            {jdMatchData.matched_skills.map((s, idx) => (
                              <span key={idx} className="text-[9px] font-semibold bg-[#16A34A]/10 border border-[#16A34A]/20 text-[#16A34A] px-2 py-0.5 rounded">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <h4 className="text-[10px] font-bold text-[#DC2626] uppercase tracking-wide flex items-center gap-1"><XCircle size={10} /> Missing ({jdMatchData.missing_skills.length})</h4>
                          <div className="flex flex-wrap gap-1">
                            {jdMatchData.missing_skills.map((s, idx) => (
                              <span key={idx} className="text-[9px] font-semibold bg-[#DC2626]/10 border border-[#DC2626]/20 text-[#DC2626] px-2 py-0.5 rounded line-through">{s}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* AI suggestions list */}
                      <div className="border-t border-[#E5E5E5] pt-4 mt-2">
                        <h4 className="text-[10px] font-bold text-[#111111] uppercase tracking-wide flex items-center gap-1 mb-2"><Lightbulb size={10} /> AI Tailoring Guidelines</h4>
                        <ul className="text-xs text-[#666666] flex flex-col gap-2 list-disc pl-4 leading-relaxed">
                          {jdMatchData.jdSuggestions.map((sug, idx) => (
                            <li key={idx}>{sug}</li>
                          ))}
                        </ul>
                      </div>

                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center my-auto">
                      <Briefcase size={28} className="text-[#666666] mb-2" />
                      <h4 className="text-xs font-bold text-[#111111] uppercase tracking-wide">No Job Description Audited</h4>
                      <p className="text-[10px] text-[#666666] max-w-xs mt-1 leading-relaxed">
                        Paste the target description on the left panel and trigger the match audit to evaluate alignment.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {/* 4. AI BULLET REWRITER TAB */}
          {activeTab === 'rewriter' && (
            <motion.div 
              key="rewriter"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 text-left"
            >
              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2"><Sparkles size={16} className="text-[#666666]" /> Resume Bullet Rewriter</h2>
                <p className="text-[#666666] text-[10px] mt-0.5">Transform simple project descriptions into impact-oriented, metrics-driven professional points.</p>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                
                {/* Input form */}
                <form onSubmit={triggerBulletRewrite} className="lg:col-span-5 bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#111111] uppercase tracking-wider">Original Bullet Point</label>
                    <textarea 
                      value={bulletInput}
                      onChange={(e) => setBulletInput(e.target.value)}
                      placeholder="e.g. Developed a website."
                      className="w-full h-24 bg-white border border-[#E5E5E5] focus:border-[#111111] rounded-lg p-2.5 text-xs text-[#111111] outline-none resize-none transition-all placeholder:text-slate-400"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#111111] uppercase tracking-wider">Target Job Role</label>
                    <input 
                      type="text"
                      value={bulletRole}
                      onChange={(e) => setBulletRole(e.target.value)}
                      placeholder="e.g. Software Engineer"
                      className="w-full bg-white border border-[#E5E5E5] focus:border-[#111111] rounded-lg p-2.5 text-xs text-[#111111] outline-none transition-all"
                      required
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={isRewriting}
                    className="w-full py-2 rounded-lg bg-[#111111] hover:bg-black text-white text-xs font-bold transition-all disabled:opacity-50"
                  >
                    {isRewriting ? "Rewriting Point..." : "Generate AI Alternatives"}
                  </button>
                </form>

                {/* Rewritten options */}
                <div className="lg:col-span-7 bg-white border border-[#E5E5E5] rounded-lg p-5 min-h-[280px] flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider mb-4">Metrics-Driven Rewrites</h3>
                    {rewrittenBullets.length > 0 ? (
                      <div className="flex flex-col gap-3">
                        {rewrittenBullets.map((bullet, idx) => (
                          <div key={idx} className="p-3 border border-[#E5E5E5] hover:border-[#111111] bg-[#FAFAFA] rounded-lg flex items-start gap-2.5 transition-all">
                            <span className="text-[10px] font-bold bg-[#111111] text-white rounded w-5 h-5 flex items-center justify-center shrink-0">#{idx + 1}</span>
                            <p className="text-xs text-[#111111] leading-relaxed">{bullet}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10 text-center my-auto">
                        <Sparkles size={24} className="text-[#666666] mb-2 animate-pulse" />
                        <h4 className="text-xs font-bold text-[#111111] uppercase tracking-wide">No Rewrites Computed</h4>
                        <p className="text-[10px] text-[#666666] max-w-xs mt-1">
                          Submit the bullet point and target role description on the left to evaluate alternative metrics-driven options.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* 5. INTERVIEW PREP TAB */}
          {activeTab === 'prep' && (
            <motion.div 
              key="prep"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 text-left"
            >
              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2"><HelpCircle size={16} className="text-[#666666]" /> Interview Preparation Q&A</h2>
                <p className="text-[#666666] text-[10px] mt-0.5">Generate customized behavioral, technical, and architectural questions mapped to your resume skills.</p>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                
                {/* Form */}
                <form onSubmit={triggerGenerateQs} className="lg:col-span-4 bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#111111] uppercase tracking-wider">Candidate Skills Catalog</label>
                    <div className="flex flex-wrap gap-1 p-2.5 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] text-[9px] text-[#666666] max-h-32 overflow-y-auto">
                      {Object.values(currentResumeData.skills || {}).flat().map((s, idx) => (
                        <span key={idx} className="bg-white border border-[#E5E5E5] text-[#111111] px-1.5 py-0.2 rounded">{s}</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#111111] uppercase tracking-wider">Target Job Role</label>
                    <select
                      value={prepRole}
                      onChange={(e) => setPrepRole(e.target.value)}
                      className="w-full bg-white border border-[#E5E5E5] focus:border-[#111111] rounded-lg p-2.5 text-xs text-[#111111] outline-none"
                    >
                      <option>Full Stack Developer</option>
                      <option>Backend Developer</option>
                      <option>Frontend Developer</option>
                      <option>Software Engineer</option>
                    </select>
                  </div>

                  <button 
                    type="submit"
                    disabled={isGeneratingQs}
                    className="w-full py-2 rounded-lg bg-[#111111] hover:bg-black text-white text-xs font-bold transition-all disabled:opacity-50"
                  >
                    {isGeneratingQs ? "Generating Mock Questions..." : "Generate Q&A Guide"}
                  </button>
                </form>

                {/* Right side Q&A list */}
                <div className="lg:col-span-8 bg-white border border-[#E5E5E5] rounded-lg p-5 min-h-[300px] flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider mb-4">Tailored Interview Catalog</h3>
                    {generatedQuestions ? (
                      <div className="flex flex-col gap-6">
                        
                        <div className="flex flex-col gap-2">
                          <span className="text-[10px] font-bold text-[#666666] uppercase tracking-wider">Technical & Syntax Questions</span>
                          <ul className="text-xs text-[#111111] flex flex-col gap-2 list-disc pl-4 leading-relaxed">
                            {generatedQuestions.technical.map((q, idx) => (
                              <li key={idx} className="hover:text-black transition-colors">{q}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex flex-col gap-2 border-t border-[#E5E5E5] pt-4">
                          <span className="text-[10px] font-bold text-[#666666] uppercase tracking-wider">Behavioral & HR Questions</span>
                          <ul className="text-xs text-[#111111] flex flex-col gap-2 list-disc pl-4 leading-relaxed">
                            {generatedQuestions.hr.map((q, idx) => (
                              <li key={idx} className="hover:text-black transition-colors">{q}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex flex-col gap-2 border-t border-[#E5E5E5] pt-4">
                          <span className="text-[10px] font-bold text-[#666666] uppercase tracking-wider">Architectural & Project Questions</span>
                          <ul className="text-xs text-[#111111] flex flex-col gap-2 list-disc pl-4 leading-relaxed">
                            {generatedQuestions.project.map((q, idx) => (
                              <li key={idx} className="hover:text-black transition-colors">{q}</li>
                            ))}
                          </ul>
                        </div>

                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-center my-auto">
                        <HelpCircle size={28} className="text-[#666666] mb-2" />
                        <h4 className="text-xs font-bold text-[#111111] uppercase tracking-wide">No Interview Guide Generated</h4>
                        <p className="text-[10px] text-[#666666] max-w-xs mt-1">
                          Configure target role on the left and compile the mock question catalog.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* 6. CAREER PATHWAYS TAB */}
          {activeTab === 'pathways' && (
            <motion.div 
              key="pathways"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 text-left"
            >
              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2"><Briefcase size={16} className="text-[#666666]" /> Career Pathway Recommendations</h2>
                <p className="text-[#666666] text-[10px] mt-0.5">Readiness scores mapped against industry standard job descriptions.</p>
              </div>

              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider mb-4">Target Job Readiness Analysis</h3>
                <div className="flex flex-col gap-4">
                  {careerPaths.map((path, idx) => (
                    <div key={idx} className="p-4 border border-[#E5E5E5] bg-[#FAFAFA] rounded-lg flex flex-col gap-3">
                      
                      {/* Name + progress bar */}
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-[#111111]">{path.role}</span>
                          <span className="text-[9px] text-[#666666] mt-0.5">Evaluated vs technical core</span>
                        </div>
                        <div className="flex items-center gap-3 w-full sm:w-1/2">
                          <div className="w-full bg-white border border-[#E5E5E5] h-2 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-[#111111]" 
                              style={{ width: `${path.readiness}%` }} 
                            />
                          </div>
                          <span className="text-xs font-bold text-[#111111] shrink-0">{path.readiness}%</span>
                        </div>
                      </div>

                      {/* Matched vs Missing details */}
                      <div className="grid sm:grid-cols-2 gap-4 border-t border-[#E5E5E5] pt-3 text-[10px]">
                        <div>
                          <span className="font-bold text-[#16A34A] block mb-1">Matched Keywords ({path.matched.length})</span>
                          <div className="flex flex-wrap gap-1">
                            {path.matched.map((s, i) => (
                              <span key={i} className="bg-[#16A34A]/5 border border-[#16A34A]/20 text-[#16A34A] px-1.5 py-0.2 rounded font-medium">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-bold text-[#666666] block mb-1">Missing Keywords ({path.missing.length})</span>
                          <div className="flex flex-wrap gap-1">
                            {path.missing.map((s, i) => (
                              <span key={i} className="bg-white border border-[#E5E5E5] text-[#666666] px-1.5 py-0.2 rounded font-medium">{s}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* 7. VERSION COMPARISON TAB */}
          {activeTab === 'compare' && (
            <motion.div 
              key="compare"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 text-left"
            >
              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2"><GitCompare size={16} className="text-[#666666]" /> Resume Version Comparer</h2>
                <p className="text-[#666666] text-[10px] mt-0.5">Auditing structural differences and scoring improvements between updates.</p>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                
                {/* Select columns */}
                <div className="lg:col-span-4 bg-white border border-[#E5E5E5] rounded-lg p-5 flex flex-col gap-4">
                  <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">Select Audited Resumes</h3>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-[#666666] uppercase tracking-wider">Baseline Version (V1)</label>
                    <select 
                      value={selectedV1}
                      onChange={(e) => setSelectedV1(e.target.value)}
                      className="bg-white border border-[#E5E5E5] text-xs text-[#111111] p-2.5 rounded-lg w-full outline-none focus:border-[#111111]"
                    >
                      {resumesList.map(r => (
                        <option key={r.id} value={r.id}>{r.filename} ({r.atsScore}%)</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-[#666666] uppercase tracking-wider">Optimized Version (V2)</label>
                    <select 
                      value={selectedV2}
                      onChange={(e) => setSelectedV2(e.target.value)}
                      className="bg-white border border-[#E5E5E5] text-xs text-[#111111] p-2.5 rounded-lg w-full outline-none focus:border-[#111111]"
                    >
                      {resumesList.map(r => (
                        <option key={r.id} value={r.id}>{r.filename} ({r.atsScore}%)</option>
                      ))}
                    </select>
                  </div>
                  
                  <button 
                    onClick={runVersionComparison}
                    className="w-full py-2 bg-[#111111] hover:bg-black text-white text-xs font-bold rounded-lg transition-all"
                  >
                    Refresh Comparison
                  </button>
                </div>

                {/* Audit details */}
                <div className="lg:col-span-8 bg-white border border-[#E5E5E5] rounded-lg p-5 min-h-[300px]">
                  {comparisonResult ? (
                    <div className="flex flex-col gap-6">
                      
                      {/* Delta details */}
                      <div className="flex items-center gap-6 border-b border-[#E5E5E5] pb-4">
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-base border-2 ${
                          comparisonResult.delta >= 0 ? 'text-[#16A34A] border-[#16A34A]' : 'text-[#DC2626] border-[#DC2626]'
                        }`}>
                          {comparisonResult.delta >= 0 ? `+${comparisonResult.delta}` : comparisonResult.delta}%
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-[#111111]">ATS Delta Update</h4>
                          <p className="text-[10px] text-[#666666] mt-0.5">Overall scoring shift between baseline version and the optimized draft.</p>
                        </div>
                      </div>

                      {/* Section percentages comparison list */}
                      <div className="flex flex-col gap-3">
                        <h4 className="text-[10px] font-bold text-[#666666] uppercase tracking-wider">Section Scores Comparison</h4>
                        <div className="flex flex-col gap-2.5">
                          {Object.keys(comparisonResult.v1.sectionPercentages || {}).map((sec, i) => {
                            const diff = (comparisonResult.v2.sectionPercentages?.[sec] || 0) - (comparisonResult.v1.sectionPercentages?.[sec] || 0);
                            return (
                              <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-[#E5E5E5] last:border-0">
                                <span className="capitalize text-[#666666]">{sec}</span>
                                <div className="flex items-center gap-3">
                                  <span className="text-[#666666]">{comparisonResult.v1.sectionPercentages?.[sec]}%</span>
                                  <ArrowRight size={10} className="text-[#666666]" />
                                  <span className="text-[#111111] font-bold">{comparisonResult.v2.sectionPercentages?.[sec]}%</span>
                                  <span className={`text-[10px] font-bold w-12 text-right ${
                                    diff >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
                                  }`}>{diff >= 0 ? `+${diff}` : diff}%</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Added vs Removed skills lists */}
                      <div className="grid sm:grid-cols-2 gap-4 border-t border-[#E5E5E5] pt-4">
                        <div className="flex flex-col gap-2">
                          <span className="text-[10px] font-bold text-[#16A34A] uppercase tracking-wider">Added Skills ({comparisonResult.added.length})</span>
                          <div className="flex flex-wrap gap-1">
                            {comparisonResult.added.map((s, idx) => (
                              <span key={idx} className="bg-[#16A34A]/5 border border-[#16A34A]/25 text-[#16A34A] px-2 py-0.5 rounded text-[10px] font-medium">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <span className="text-[10px] font-bold text-[#DC2626] uppercase tracking-wider">Removed Skills ({comparisonResult.removed.length})</span>
                          <div className="flex flex-wrap gap-1">
                            {comparisonResult.removed.map((s, idx) => (
                              <span key={idx} className="bg-[#DC2626]/5 border border-[#DC2626]/25 text-[#DC2626] px-2 py-0.5 rounded text-[10px] font-medium line-through">{s}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center my-auto">
                      <GitCompare size={28} className="text-[#666666] mb-2" />
                      <h4 className="text-xs font-bold text-[#111111] uppercase tracking-wide">Select Versions to Compare</h4>
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {/* 8. RECRUITER PORTAL TAB */}
          {activeTab === 'recruiter' && (
            <motion.div 
              key="recruiter"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 text-left"
            >
              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2"><Users size={16} className="text-[#666666]" /> Recruiter Shortlist Portal</h2>
                <p className="text-[#666666] text-[10px] mt-0.5">Batch upload applicant PDF files to run simultaneous ATS scores and export qualified candidates.</p>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Column: Batch Uploader */}
                <div className="lg:col-span-4 bg-white border border-[#E5E5E5] rounded-lg p-5">
                  <h3 className="text-xs font-bold text-[#111111] mb-3 uppercase tracking-wider">Batch Upload Files</h3>
                  <div 
                    onClick={() => batchInputRef.current?.click()}
                    className="border border-dashed border-[#E5E5E5] rounded-lg p-6 text-center bg-[#FAFAFA] hover:bg-[#F5F5F5] transition-all cursor-pointer flex flex-col items-center justify-center min-h-[160px]"
                  >
                    <input 
                      type="file" 
                      multiple 
                      ref={batchInputRef} 
                      onChange={handleBatchUpload}
                      accept=".pdf"
                      className="hidden" 
                    />
                    {isBatchProcessing ? (
                      <div className="flex flex-col items-center gap-2">
                        <Cpu className="animate-spin text-[#111111]" size={20} />
                        <span className="text-xs text-[#666666]">Parsing PDF metadata...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <UploadCloud size={24} className="text-[#666666] mb-1" />
                        <div className="text-xs font-semibold text-[#111111]">Select Resumes (PDFs)</div>
                        <span className="text-[9px] text-[#666666] leading-relaxed">Supports up to 50 files</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Ranked Candidate Table */}
                <div className="lg:col-span-8 bg-white border border-[#E5E5E5] rounded-lg p-5">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">Ranked Candidate Dashboard</h3>
                    <button 
                      onClick={() => {
                        const csvContent = "data:text/csv;charset=utf-8,Name,Email,ATS_Score\n" + recruiterCandidates.filter(c => c.shortlisted).map(e => `${e.name},${e.email},${e.score}`).join("\n");
                        const encodedUri = encodeURI(csvContent);
                        const link = document.createElement("a");
                        link.setAttribute("href", encodedUri);
                        link.setAttribute("download", "candidate_shortlist.csv");
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="px-2.5 py-1.5 rounded border border-[#E5E5E5] hover:bg-[#F5F5F5] text-[10px] font-semibold text-[#111111] transition-all flex items-center gap-1.5"
                    >
                      <Download size={11} /> Export Shortlist
                    </button>
                  </div>

                  <div className="border border-[#E5E5E5] rounded-lg overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#FAFAFA] border-b border-[#E5E5E5] text-[10px] font-bold text-[#666666] uppercase tracking-wider">
                          <th className="py-2.5 px-3">#</th>
                          <th className="py-2.5 px-3">Candidate Details</th>
                          <th className="py-2.5 px-3">ATS Score</th>
                          <th className="py-2.5 px-3 text-right">Shortlist</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E5]">
                        {recruiterCandidates.map((c, i) => (
                          <tr key={i} className="hover:bg-[#F5F5F5] transition-all">
                            <td className="py-3 px-3 text-xs font-bold text-slate-400">#{i + 1}</td>
                            <td className="py-3 px-3">
                              <div className="text-xs font-semibold text-[#111111]">{c.name}</div>
                              <div className="text-[10px] text-[#666666]">{c.email}</div>
                              <div className="flex gap-1 mt-1 flex-wrap">
                                {c.matched_skills.map((s, idx) => (
                                  <span key={idx} className="text-[8px] font-bold bg-[#FAFAFA] border border-[#E5E5E5] text-slate-600 px-1 py-0.2 rounded">{s}</span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                c.score >= 80 ? 'text-[#16A34A] bg-[#16A34A]/10 border border-[#16A34A]/20' : 'text-[#D97706] bg-[#D97706]/10 border border-[#D97706]/20'
                              }`}>{c.score}%</span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button 
                                onClick={() => toggleShortlist(i)}
                                className={`p-1 rounded transition-all ${
                                  c.shortlisted 
                                    ? 'bg-[#16A34A]/10 border border-[#16A34A]/30 text-[#16A34A]' 
                                    : 'border border-[#E5E5E5] text-slate-300 hover:text-slate-500'
                                }`}
                              >
                                <Check size={11} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* 9. SETTINGS PANEL */}
          {activeTab === 'settings' && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 text-left"
            >
              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5">
                <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2"><Settings size={16} className="text-[#666666]" /> API Key Configuration</h2>
                <p className="text-[#666666] text-[10px] mt-0.5">Configure developer credentials for parsing and Llama-3 completions.</p>
              </div>

              <div className="bg-white border border-[#E5E5E5] rounded-lg p-5 max-w-xl">
                <div className="flex flex-col gap-4">
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#111111] uppercase tracking-wider">Groq API Key</label>
                    <input 
                      type="password"
                      placeholder="gsk-..."
                      value={groqKey}
                      onChange={(e) => setGroqKey(e.target.value)}
                      className="bg-white border border-[#E5E5E5] rounded-lg p-2.5 text-xs text-[#111111] outline-none focus:border-[#111111] w-full"
                    />
                    <span className="text-[9px] text-[#666666]">Used for ultra-fast Llama-3-8b audit evaluations.</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#111111] uppercase tracking-wider">OpenAI API Key (Fallback)</label>
                    <input 
                      type="password"
                      placeholder="sk-..."
                      value={openaiKey}
                      onChange={(e) => setOpenaiKey(e.target.value)}
                      className="bg-white border border-[#E5E5E5] rounded-lg p-2.5 text-xs text-[#111111] outline-none focus:border-[#111111] w-full"
                    />
                    <span className="text-[9px] text-[#666666]">Backup API handler utilizing GPT models.</span>
                  </div>

                  <button 
                    onClick={() => alert("API configurations stored successfully inside context.")}
                    className="px-4 py-2 bg-[#111111] hover:bg-black text-white text-xs font-bold rounded-lg self-end transition-all"
                  >
                    Save Keys
                  </button>

                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* --- SYSTEM FOOTER --- */}
      <footer className="border-t border-[#E5E5E5] bg-[#FAFAFA] py-5 px-6 text-center text-[10px] text-[#666666] flex justify-between items-center mt-8 shrink-0">
        <span>&copy; 2026 ATSAudit SaaS Platform. All rights reserved.</span>
        <div className="flex gap-4">
          <a href="#" className="hover:text-[#111111] transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-[#111111] transition-colors">Terms of Service</a>
        </div>
      </footer>

    </div>
  );
}
