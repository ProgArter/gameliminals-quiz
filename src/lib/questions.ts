export interface Question {
    id: number;
    question: string;
    options: string[];
    correctOption: number; // 0-indexed
    timeLimit: number; // seconds
}

// =============================================
// 21 One Piece MCQ Questions
// Replace or customize these before your event!
// =============================================
export const questions: Question[] = [
  {
    id: 1,
    question: "What is a bug in a game?",
    options: ["Insect inside PC", "A coding error", "A bonus feature", "A cheat code"],
    correctOption: 1, 
    timeLimit: 15,
  },
  {
    id: 2,
    question: "What is the purpose of version control (e.g., Git)?",
    options: ["Increase FPS", "Track and manage code changes", "Design characters", "Create music"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 3,
    question: "What does 3D mean in games?",
    options: ["Three Downloads", "Three-Dimensional", "Three Devices", "Third Design"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 4,
    question: "Which language is mainly used in Unity?",
    options: ["C#", "Hindi", "HTML only", "CSS only"],
    correctOption: 0,
    timeLimit: 15,
  },
  {
    id: 5,
    question: "Which game engine is developed by Epic Games?",
    options: ["Unity", "CryEngine", "Unreal Engine", "Godot"],
    correctOption: 2,
    timeLimit: 15,
  },
  {
    id: 6,
    question: "What is the purpose of textures in game development?",
    options: ["To control AI", "To increase RAM", "To add visual detail and surface appearance to models", "To fix bugs"],
    correctOption: 2,
    timeLimit: 15,
  },
  {
    id: 7,
    question: "What is frame rate directly related to?",
    options: ["Sound quality", "Game smoothness", "Internet speed", "File size"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 8,
    question: "Which of the following is an open-source game engine?",
    options: ["Unity", "Unreal Engine", "Godot", "Frostbite"],
    correctOption: 2,
    timeLimit: 15,
  },
  {
    id: 9,
    question: "Which game is developed by Riot Games and is known for its tactical 5v5 gameplay?",
    options: ["Counter-Strike", "Call of Duty", "Overwatch", "Valorant"],
    correctOption: 3,
    timeLimit: 15,
  },
  {
    id: 10,
    question: "Which game popularized the Battle Royale mode worldwide in 2017?",
    options: ["Apex Legends", "PUBG: Battlegrounds", "Valorant", "Dota 2"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 11,
    question: "What is the most important trait for a new Game Club member?",
    options: ["High skill in FPS games", "Curiosity and passion to learn how games work", "Owning an expensive PC", "Knowing 10 programming languages"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 12,
    question: "What does \"UI\" stand for in Game Development?",
    options: ["Universal Input", "User Interface", "Unique Interaction", "Under Intelligence"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 13,
    question: "FPS in gaming means:",
    options: ["Fast Power Shot", "Frames Per Second", "File Play System", "Final Player Stage"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 14,
    question: "A \"Liminal Space\" in a game is best described as:",
    options: ["A boss arena", "A transitional, eerie, or empty-feeling place", "The main menu screen", "A crowded city area"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 15,
    question: "Which company developed Minecraft?",
    options: ["Epic Games", "Mojang Studios", "Rockstar Games", "Valve"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 16,
    question: "Which platform has the largest share of the gaming market?",
    options: ["PC", "PlayStation/Xbox", "Mobile", "Nintendo Switch"],
    correctOption: 2,
    timeLimit: 15,
  },
  {
    id: 17,
    question: "A game engine is:",
    options: ["A car engine", "Software used to build games", "A gaming chair", "A console"],
    correctOption: 1,
    timeLimit: 15,
  },
  {
    id: 18,
    question: "Which of these is NOT a real Game Engine?",
    options: ["Unity", "Unreal", "Godot", "Photoshop"],
    correctOption: 3,
    timeLimit: 15,
  },
  {
    id: 19,
    question: "Which game became extremely popular during the COVID-19 lockdown for its social deduction gameplay?",
    options: ["PUBG", "Fortnite", "Among Us", "Roblox"],
    correctOption: 2,
    timeLimit: 15,
  },
  {
    id: 20,
    question: "In Pokémon, what real-life hobby of the creator inspired the game?",
    options: ["Bird Catching", "Rock Collecting", "Bug Catching", "Fishing"],
    correctOption: 2,
    timeLimit: 15,
  },
  {
    id: 21,
    question: "Which company created the mobile game Free Fire?",
    options: ["Supercell", "Riot Games", "Garena", "Option 4"],
    correctOption: 2,
    timeLimit: 15,
  }
];
