import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';
import fs from 'fs';

// eslint-disable-next-line @typescript-eslint/no-var-requires
let pdfParse: any;
try {
  pdfParse = require('pdf-parse');
} catch (error) {
  console.error('Failed to load pdf-parse:', error);
  pdfParse = null;
}

interface ParsedResumeData {
  experiences: any[];
  skills: string[];
  projects: any[];
  summary: string;
  certificates: any[];
}

// Helper function to extract email
// const extractEmail = (text: string): string | null => {
//   const emailRegex = /[\w.-]+@[\w.-]+\.\w+/;
//   const match = text.match(emailRegex);
//   return match ? match[0] : null;
// };

// Helper function to extract phone
// const extractPhone = (text: string): string | null => {
//   const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
//   const match = text.match(phoneRegex);
//   return match ? match[0] : null;
// };

// Helper function to extract skills
const extractSkills = (text: string): string[] => {
  const skillsSection = text.match(
    /skills?:?\s*([\s\S]*?)(?=\n\n|experience|education|projects|$)/i
  );
  if (!skillsSection) return [];

  const commonSkills = [
    'JavaScript',
    'TypeScript',
    'Python',
    'Java',
    'C++',
    'C#',
    'Ruby',
    'PHP',
    'Swift',
    'Kotlin',
    'React',
    'Angular',
    'Vue',
    'Node.js',
    'Express',
    'Django',
    'Flask',
    'Spring',
    'ASP.NET',
    'MongoDB',
    'PostgreSQL',
    'MySQL',
    'Redis',
    'AWS',
    'Azure',
    'GCP',
    'Docker',
    'Kubernetes',
    'Git',
    'CI/CD',
    'REST API',
    'GraphQL',
    'HTML',
    'CSS',
    'SASS',
    'Tailwind',
    'Bootstrap',
  ];

  const foundSkills: string[] = [];
  const skillText = skillsSection[1].toLowerCase();

  commonSkills.forEach(skill => {
    if (skillText.includes(skill.toLowerCase())) {
      foundSkills.push(skill);
    }
  });

  return foundSkills;
};

// Helper function to extract experiences
const extractExperiences = (text: string): any[] => {
  const experienceSection = text.match(
    /experience:?\s*([\s\S]*?)(?=\n\neducation|projects|skills|$)/i
  );
  if (!experienceSection) return [];

  const experiences: any[] = [];
  const lines = experienceSection[1].split('\n').filter(line => line.trim());

  let currentExp: any = null;

  lines.forEach(line => {
    // Check for date patterns (e.g., "2020 - 2023", "Jan 2020 - Present")
    const datePattern =
      /(\d{4}|[A-Za-z]{3,}\s+\d{4})\s*[-–]\s*(present|\d{4}|[A-Za-z]{3,}\s+\d{4})/i;
    const dateMatch = line.match(datePattern);

    if (dateMatch) {
      if (currentExp) {
        experiences.push(currentExp);
      }
      currentExp = {
        company: '',
        position: '',
        startDate: new Date(),
        current: dateMatch[2].toLowerCase() === 'present',
        description: '',
      };
    } else if (currentExp && line.trim()) {
      if (!currentExp.position) {
        currentExp.position = line.trim();
      } else if (!currentExp.company) {
        currentExp.company = line.trim();
      } else {
        currentExp.description += line.trim() + ' ';
      }
    }
  });

  if (currentExp) {
    experiences.push(currentExp);
  }

  return experiences;
};

// Helper function to extract projects
const extractProjects = (text: string): any[] => {
  const projectsSection = text.match(
    /projects?:?\s*([\s\S]*?)(?=\n\nexperience|education|skills|$)/i
  );
  if (!projectsSection) return [];

  const projects: any[] = [];
  const lines = projectsSection[1].split('\n').filter(line => line.trim());

  let currentProject: any = null;

  lines.forEach(line => {
    if (line.match(/^[•\-\*]/) || line.match(/^\d+\./)) {
      if (currentProject) {
        projects.push(currentProject);
      }
      currentProject = {
        title: line.replace(/^[•\-\*\d.]\s*/, '').trim(),
        description: '',
        technologies: [],
        startDate: new Date(),
      };
    } else if (currentProject && line.trim()) {
      currentProject.description += line.trim() + ' ';
    }
  });

  if (currentProject) {
    projects.push(currentProject);
  }

  return projects;
};

// Helper function to extract summary
const extractSummary = (text: string): string => {
  const summarySection = text.match(
    /(?:summary|profile|about|objective):?\s*([\s\S]*?)(?=\n\n|experience|education|skills|$)/i
  );
  if (!summarySection) return '';

  return summarySection[1].trim().substring(0, 500);
};

// Helper function to extract certificates
const extractCertificates = (text: string): any[] => {
  const certSection = text.match(
    /(?:certifications?|certificates?):?\s*([\s\S]*?)(?=\n\n|experience|education|skills|$)/i
  );
  if (!certSection) return [];

  const certificates: any[] = [];
  const lines = certSection[1].split('\n').filter(line => line.trim());

  lines.forEach(line => {
    if (line.match(/^[•\-\*]/) || line.match(/^\d+\./)) {
      const certName = line.replace(/^[•\-\*\d.]\s*/, '').trim();
      certificates.push({
        name: certName,
        issuer: 'Unknown',
        issueDate: new Date(),
      });
    }
  });

  return certificates;
};

export const parseResume = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (!user.resume) {
      res.status(400).json({ message: 'No resume uploaded' });
      return;
    }

    // Check if pdf-parse is available
    if (!pdfParse) {
      res.status(500).json({
        message:
          'PDF parsing is currently unavailable. Please contact support.',
      });
      return;
    }

    // Read the PDF file
    const dataBuffer = fs.readFileSync(user.resume);
    const pdfData = await pdfParse(dataBuffer);
    const text = pdfData.text;

    // Extract information
    const parsedData: ParsedResumeData = {
      experiences: extractExperiences(text),
      skills: extractSkills(text),
      projects: extractProjects(text),
      summary: extractSummary(text),
      certificates: extractCertificates(text),
    };

    res.status(200).json({
      message: 'Resume parsed successfully',
      data: parsedData,
      rawText: text.substring(0, 1000), // First 1000 chars for debugging
    });
  } catch (error: any) {
    console.error('Parse resume error:', error);
    res.status(500).json({ message: 'Error parsing resume' });
  }
};

export const applyParsedData = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { experiences, skills, projects, summary, certificates } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Update user profile with parsed data
    if (experiences) user.experiences = experiences;
    if (skills) user.skills = skills;
    if (projects) user.projects = projects;
    if (summary) user.summary = summary;
    if (certificates) user.certificates = certificates;

    await user.save();

    res.status(200).json({
      message: 'Profile updated with parsed data',
      user: {
        experiences: user.experiences,
        skills: user.skills,
        projects: user.projects,
        summary: user.summary,
        certificates: user.certificates,
      },
    });
  } catch (error: any) {
    console.error('Apply parsed data error:', error);
    res.status(500).json({ message: 'Error applying parsed data' });
  }
};
