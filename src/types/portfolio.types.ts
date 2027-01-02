/** Shape of src/data/public.json — the only content that may enter the client bundle. */
export interface PublicProfile {
  displayName: string;
  headline: string;
  location: string;
  summary: string;
}

export interface PublicEducation {
  /** Omitted when the institution is not published. */
  institution?: string;
  qualification: string;
  /** YYYY or YYYY-MM */
  start?: string;
  end?: string;
  status?: string;
}

export interface PublicExperience {
  organization: string;
  role: string;
  /** YYYY-MM; omitted when the start date is not published */
  start?: string;
  /** YYYY-MM; omit when current */
  end?: string;
  /** True for a role that has ended but whose end date is not published (so it is not shown as current). */
  past?: boolean;
  highlights?: string[];
}

export interface PublicSkills {
  professional: string[];
  learning: string[];
}

export interface PublicProject {
  id: string;
  name: string;
  summary: string;
  role?: string;
  features?: string[];
  stack?: string[];
  status?: string;
  links?: { demo?: string; source?: string };
  /** Square brand mark shown on the project card; decorative, so it carries no alt text. */
  logo?: string;
  screenshots?: { src: string; alt: string }[];
}

export interface PublicAchievement {
  title: string;
  description?: string;
  date?: string;
}

export interface PublicContact {
  email?: string;
  github?: string;
  linkedin?: string;
  /** International format, e.g. +911234567890. Used for the WhatsApp chat link. */
  phone?: string;
  /** Path relative to public/, e.g. assets/documents/resume.pdf */
  resume?: string;
}

export interface PublicData {
  profile: PublicProfile;
  education: PublicEducation[];
  experience: PublicExperience[];
  skills: PublicSkills;
  projects: PublicProject[];
  achievements: PublicAchievement[];
  contact: PublicContact;
}
