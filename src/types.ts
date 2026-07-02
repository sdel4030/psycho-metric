export interface UserFieldConfig {
  name: 'fullName' | 'education' | 'phone' | 'email' | 'age' | 'gender';
  label: string;
  enabled: boolean;
  required: boolean;
}

export interface Dimension {
  id: string;
  name: string;
  description: string; // HTML formatted content from Classic Editor
  questionNumbers: number[]; // 1-based indices of questions, e.g. [5, 6, 7, 15]
}

export interface Question {
  id: string;
  number: number; // 1-based question number
  text: string;
}

export interface AnswerOption {
  id: string;
  text: string;
  score: number;
}

export interface Questionnaire {
  id: string;
  title: string;
  slug: string; // Optional English slug for SEO
  shortDescription: string; // HTML formatted content from Classic Editor
  status: 'publish' | 'draft';
  tags: string[];
  postType: string; // Custom Post Type config (e.g. 'questionnaire')
  userFields: UserFieldConfig[];
  dimensions: Dimension[];
  questions: Question[];
  answers: AnswerOption[];
  createdAt: string;
}

export interface ParticipantResult {
  id: string;
  questionnaireId: string;
  questionnaireTitle: string;
  userInfo: {
    fullName?: string;
    education?: string;
    phone?: string;
    email?: string;
    age?: string;
    gender?: string;
  };
  answers: Record<string, number>; // questionId -> score
  dimensionScores: {
    dimensionId: string;
    dimensionName: string;
    score: number;
    maxScore: number;
    percentage: number;
    interpretation: string;
  }[];
  date: string;
}

export interface PluginSettings {
  customPostTypeSlug: string;
  classicEditorByDefault: boolean;
  enableTags: boolean;
  requireAuthToTakeTest: boolean;
  permalinksFlushed: boolean;
}
