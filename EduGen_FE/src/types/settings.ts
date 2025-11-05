export interface SettingsResponse {
  id: number;
  sectionKey: string;
  sectionName: string;
  contentJson: string;
  isDeleted: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface SettingsRequest {
  sectionKey: string;
  sectionName: string;
  contentJson: string;
}

// Frontend-specific interfaces for home page content
export interface HeroContent {
  title: string;
  subtitle: string;
  description: string;
  primaryButtonText: string;
  primaryButtonUrl: string;
  secondaryButtonText: string;
  secondaryButtonUrl: string;
  backgroundImage?: string;
}

export interface FeatureContent {
  icon: string;
  title: string;
  description: string;
}

export interface FeaturesSection {
  sectionTitle: string;
  sectionDescription: string;
  features: FeatureContent[];
}

export interface StatContent {
  number: string;
  label: string;
}

export interface TestimonialContent {
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar?: string;
}

export interface HomeSettings {
  hero: HeroContent;
  features: FeatureContent[];
  stats: StatContent[];
  testimonials: TestimonialContent[];
  cta: {
    title: string;
    description: string;
    primaryButtonText: string;
    primaryButtonUrl: string;
    secondaryButtonText: string;
    secondaryButtonUrl: string;
  };
}

export interface FooterLink {
  text: string;
  url: string;
}

export interface FooterSocial {
  icon: string;
  url: string;
}

export interface FooterContent {
  description: string;
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  quickLinks: FooterLink[];
  socials: FooterSocial[];
}

export interface HeaderNavLink {
  text: string;
  url: string;
}

export interface HeaderContent {
  logoText: string;
  logoUrl?: string;
  navLinks: HeaderNavLink[];
}

