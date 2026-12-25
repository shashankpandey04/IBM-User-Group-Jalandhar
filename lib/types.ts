export type UserRole = "member" | "campus_lead" | "track_lead" | "admin";

export type TrackId = "ai" | "cloud" | "quantum" | "oss";

export type EventStatus = "upcoming" | "past";

export type ApplicationFormType = string;

export type FormFieldType =
  | "text"
  | "textarea"
  | "url"
  | "number"
  | "select"
  | "file";

export interface FormFieldSpec {
  name: string;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  accept?: string;
}

export type ApplicationStatus =
  | "submitted"
  | "under_review"
  | "technical"
  | "interview"
  | "shortlisted"
  | "approved"
  | "rejected";

export interface ApplicationTimelineEntry {
  status: ApplicationStatus;
  note: string | null;
  actor_name: string | null;
  created_at: string;
}

export type VendorCategory =
  | "Food"
  | "Catering"
  | "Swag"
  | "Printing"
  | "AV"
  | "Other";

export type PaymentStatus = "pending" | "paid";

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  role: UserRole;
  assigned_track: TrackId | null;
  is_public_profile: boolean;
  display_role: string | null;
  institution?: string | null;
  tenure: string | null;
  bio: string | null;
  skills: string[];
  created_at: string;
}

export interface Speaker {
  id: string;
  name: string;
  headline: string;
  company: string | null;
  bio: string | null;
  track: TrackId;
  photo_url: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
}

export interface EventSpeakerJoin {
  session_title: string | null;
  sort_order: number;
  speakers: Speaker | null;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  track: TrackId;
  status: EventStatus;
  event_date: string;
  end_date: string | null;
  venue: string;
  city: string;
  host_group_id?: string | null;
  cover_image_url: string | null;
  cuebase_event_url: string;
  slides_url: string | null;
  repo_url: string | null;
  is_published: boolean;
  leader_groups?: {
    id: string;
    name: string;
    slug: string;
    thumbnail_url?: string | null;
    maps_url?: string | null;
  } | null;
  event_speakers?: EventSpeakerJoin[];
}

export interface ApplicationFormConfig {
  type: ApplicationFormType;
  title: string;
  description: string;
  is_open: boolean;
  allowed_roles: UserRole[];
  show_on_public: boolean;
  show_on_dashboard: boolean;
  include_track: boolean;
  group_id?: string | null;
  fields: FormFieldSpec[];
  updated_at: string;
}

export interface ApplicationRecord {
  id: string;
  form_type: ApplicationFormType;
  user_id: string;
  track: TrackId | null;
  status: ApplicationStatus;
  payload: Record<string, string>;
  reviewer_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  timeline?: ApplicationTimelineEntry[];
  created_at: string;
  profiles?: {
    id: string;
    full_name: string;
    email: string | null;
    avatar_url: string | null;
    github_url: string | null;
    linkedin_url: string | null;
    role: UserRole;
    assigned_track: TrackId | null;
    institution?: string | null;
    bio?: string | null;
    skills?: string[];
    created_at?: string;
  } | null;
}

export interface VendorExpense {
  id: string;
  event_id: string | null;
  vendor_name: string;
  category: VendorCategory;
  amount_inr: number;
  payment_status: PaymentStatus;
  paid_date: string | null;
  notes: string | null;
  bill_path: string | null;
  created_at: string;
  events?: {
    title: string;
    slug: string;
  } | null;
}

export interface AnnouncementBannerSetting {
  enabled: boolean;
  message: string;
  link_text?: string;
  link_url?: string;
}

export type LeaderCategory =
  | "leadership"
  | "track_lead"
  | "campus_lead"
  | "core_team"
  | "volunteer";

export interface LeaderGroup {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnail_url?: string | null;
  maps_url?: string | null;
  sort_order: number;
}

export interface LeadershipMember {
  id: string;
  profile_id?: string | null;
  full_name: string;
  role_category: LeaderCategory;
  group_id: string | null;
  track: TrackId | null;
  display_role: string;
  institution: string | null;
  tenure: string | null;
  bio: string | null;
  skills: string[];
  avatar_url: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  is_published: boolean;
  sort_order: number;
  leader_groups?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  profiles?: {
    id: string;
    full_name: string;
    institution: string | null;
    bio: string | null;
    skills: string[];
    avatar_url: string | null;
    linkedin_url: string | null;
    github_url: string | null;
  } | null;
}

export type OfferStatus = "pending" | "accepted" | "revoked";

export interface OfferLetter {
  id: string;
  reference_code: string;
  recipient_profile_id: string | null;
  recipient_name: string;
  recipient_email: string;
  role_category: LeaderCategory;
  role_title: string;
  group_id: string | null;
  institution: string | null;
  tenure: string;
  description: string | null;
  issued_by: string;
  issuer_name: string;
  issuer_title: string;
  status: OfferStatus;
  signature_data_url: string | null;
  signed_name: string | null;
  signed_at: string | null;
  created_at: string;
  leader_groups?: {
    id: string;
    name: string;
    slug: string;
  } | null;
}
