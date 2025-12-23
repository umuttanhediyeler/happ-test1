export type ViewState = 'onboarding' | 'create-profile' | 'create-professional-profile' | 'tanis' | 'gelisim' | 'pano' | 'profile' | 'public-profile' | 'chat';

export interface User {
  id: string;
  name: string;
  university: string;
  major: string;
  bio: string;
  avatar: string;
  professionalAvatar?: string; 
  skills: string[];
  interests: string[];
  gender?: 'male' | 'female' | 'other'; // Added gender
  sideJob?: string;
  location?: string;
  hasProfessionalProfile?: boolean;
  professionalBio?: string;
  professionalTitle?: string;
  linkedin?: string;
  github?: string;
  // Extended fields
  year?: string; // Sınıf (Social)
  experience?: string; // Deneyim (Professional)
}

export interface ProjectListing {
  id: string;
  title: string;
  description: string;
  ownerName: string;
  ownerId: string;
  lookingFor: string[];
  tags: string[];
  postedDate: string;
  isCompleted?: boolean;
}

export interface PanoPost {
  id: string;
  type: 'sports' | 'workshop' | 'housing' | 'study' | 'event' | 'lostfound' | 'secondhand';
  title: string;
  content: string;
  author: string;
  author_id?: string;
  time: string;
  location?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text?: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'file';
  fileUrl?: string;
  fileName?: string;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  isDeleted?: boolean;
}

export interface ChatSession {
  id: string;
  partnerId: string; 
  partnerName: string;
  partnerAvatar?: string; 
  type: 'social' | 'professional';
  lastMessage: string;
  messages: Message[];
  projectId?: string; 
  projectTitle?: string;
}

export interface Match {
  userId: string;
  date: Date;
  status: 'pending' | 'matched'; 
}

// Simple connection interface for Professional Network
export interface Connection {
  id: string;
  userId: string;
  name: string;
  title: string;
  avatar: string;
  date: string;
}

export enum SwipeDirection {
  LEFT = 'left',
  RIGHT = 'right',
  NONE = 'none'
}