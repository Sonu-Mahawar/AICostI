import React from 'react';

export type ToolId = 'image-generator' | 'image-editor' | 'story-writer' | 'music-creator' | 'logo-designer';

export interface Tool {
  id: ToolId;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface StoryPage {
  page: number;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
  isRegenerating?: boolean;
}