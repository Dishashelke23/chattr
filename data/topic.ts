export type Topic = {
  text: string;
  type: "general" | "ielts";
};

export const topics: Topic[] = [
  // General conversational practice
  { text: "Describe a place you'd love to visit and why.", type: "general" },
  { text: "Talk about a skill you'd like to learn.", type: "general" },
  { text: "Describe your favorite way to spend a weekend.", type: "general" },
  { text: "Talk about a movie or show that changed how you think.", type: "general" },
  { text: "Describe a person who has inspired you.", type: "general" },
  { text: "Talk about a memorable trip you've taken.", type: "general" },
  { text: "Describe your dream job.", type: "general" },
  { text: "Talk about a challenge you overcame.", type: "general" },
  { text: "Describe a tradition in your family or culture.", type: "general" },
  { text: "Talk about the role of technology in daily life.", type: "general" },
  { text: "Describe your favorite meal and how it's made.", type: "general" },
  { text: "Talk about a habit you want to build.", type: "general" },
  { text: "Describe a city you think everyone should visit.", type: "general" },
  { text: "Talk about how you handle stress.", type: "general" },
  { text: "Describe a piece of advice that changed your life.", type: "general" },
  { text: "Talk about the advantages and disadvantages of social media.", type: "general" },
  { text: "Describe your morning routine.", type: "general" },
  { text: "Talk about an achievement you're proud of.", type: "general" },
  { text: "Describe a hobby you're passionate about.", type: "general" },
  { text: "Talk about the importance of learning a second language.", type: "general" },

  // IELTS Part 1 style — short, personal, everyday
  { text: "What do you usually do in your free time?", type: "ielts" },
  { text: "Do you prefer living in a big city or a small town? Why?", type: "ielts" },
  { text: "What kind of music do you enjoy, and why?", type: "ielts" },
  { text: "How often do you use public transport?", type: "ielts" },
  { text: "What's your favorite season, and why?", type: "ielts" },

  // IELTS Part 2 style — cue card topics (2-min speaking, matches our flow well)
  { text: "Describe a book you have recently read. You should say: what it was about, why you chose it, and explain what you liked or disliked about it.", type: "ielts" },
  { text: "Describe a time you helped someone. You should say: who you helped, what you did, why they needed help, and explain how you felt about it.", type: "ielts" },
  { text: "Describe a skill you would like to improve. You should say: what the skill is, how you would learn it, how long it would take, and explain why it's important to you.", type: "ielts" },
  { text: "Describe a piece of technology you find useful. You should say: what it is, how you use it, how often you use it, and explain why it's important to you.", type: "ielts" },
  { text: "Describe an important decision you made. You should say: what the decision was, how you made it, what the alternatives were, and explain how it affected your life.", type: "ielts" },
  { text: "Describe a place you visited that impressed you. You should say: where it is, when you went there, what you did there, and explain why it impressed you.", type: "ielts" },
  { text: "Describe a goal you are working towards. You should say: what the goal is, how you plan to achieve it, what obstacles you might face, and explain why it matters to you.", type: "ielts" },

  // IELTS Part 3 style — broader discussion/opinion
  { text: "Do you think technology has made people less social? Why or why not?", type: "ielts" },
  { text: "How important is it for children to learn about their cultural traditions?", type: "ielts" },
  { text: "What are the benefits and drawbacks of working from home?", type: "ielts" },
  { text: "Do you think education should focus more on practical skills or academic knowledge?", type: "ielts" },
  { text: "How has globalization affected local cultures?", type: "ielts" },
];