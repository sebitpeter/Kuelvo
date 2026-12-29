export const APP_CONFIG = {
  name: "Kuelvo",
  version: "0.1.0",
  tagline: "Remember. Think. Execute.",
  description: "Your AI workspace and intelligent task agent.",
  modes: {
    campus: {
      id: "campus",
      label: "Campus & Events",
      description: "Learn, organise and collaborate.",
    },
    developer: {
      id: "developer",
      label: "Dev Mode",
      description: "Debug, develop and build.",
    },
  },
} as const;
