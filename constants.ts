import {
  PhotoIcon,
  PencilSquareIcon,
  BookOpenIcon,
  MusicalNoteIcon,
  SwatchIcon,
} from './components/common/Icons';
import { Tool, ToolId } from './types';

export const TOOLS: Tool[] = [
  {
    id: 'image-generator',
    name: 'Image Generator',
    description: 'Create stunning images from text descriptions.',
    icon: PhotoIcon,
  },
  {
    id: 'image-editor',
    name: 'Image Editor',
    description: 'Edit existing images with text instructions.',
    icon: PencilSquareIcon,
  },
  {
    id: 'story-writer',
    name: 'Story Writer',
    description: 'Generate illustrated stories page by page.',
    icon: BookOpenIcon,
  },
  {
    id: 'music-creator',
    name: 'Music Creator',
    description: 'Compose music descriptions and get inspired.',
    icon: MusicalNoteIcon,
  },
  {
    id: 'logo-designer',
    name: 'Logo Designer',
    description: 'Design professional logos for your brand.',
    icon: SwatchIcon,
  },
];

export const PROMPT_SUGGESTIONS: Record<ToolId | 'sound-effects', string[]> = {
  'image-generator': [
    "A majestic lion wearing a crown in a futuristic city",
    "A serene underwater scene with glowing jellyfish",
    "A cute robot tending to a garden on Mars",
    "An impressionist painting of a cafe in Paris at night"
  ],
  'image-editor': [
    "Make the sky look like a sunset",
    "Add a cute cat sitting on the bench",
    "Change the style to be like a Van Gogh painting",
    "Turn the image into a black and white photo",
  ],
  'story-writer': [], // No suggestions for story writer
  'music-creator': [
    "An epic orchestral score for a fantasy battle",
    "A lo-fi hip hop beat for studying",
    "A cheerful and upbeat pop song about summer",
    "A spooky and atmospheric track for a horror game",
  ],
  'sound-effects': [
      "A powerful cinematic explosion with debris sounds",
      "A magical 'power up' sound with twinkling chimes",
      "The sound of a spaceship's laser cannon firing",
      "Gentle rain falling on a window pane with distant thunder",
  ],
  'logo-designer': [
    "A minimalist logo for a tech startup called 'Innovate'",
    "A vintage-style logo for a coffee shop with a mountain icon",
    "A modern, geometric logo for a fitness brand",
    "An elegant wordmark logo for a luxury fashion label"
  ],
};