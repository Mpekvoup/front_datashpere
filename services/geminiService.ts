import { AIAnalysisResult, Priority } from "../types";

// This service is now a template for the Backend API integration.
// TODO: Backend Developer - Replace the mock implementation below with a real fetch/axios call to your API.

export const analyzeTicket = async (text: string): Promise<AIAnalysisResult> => {
  console.log("Sending ticket to backend for analysis:", text);

  // Simulate network latency (1.5 seconds)
  await new Promise(resolve => setTimeout(resolve, 1500));

  // TODO: Replace this MOCK logic with real response from backend
  // The backend should return data matching the AIAnalysisResult interface.
  
  // Simple mock logic to make the frontend template feel "alive" for demonstration
  const isKazakh = /[әіңғүұқөһ]/i.test(text);
  const isRussian = /[а-яА-Я]/.test(text);
  const language = isKazakh ? 'kk' : (isRussian ? 'ru' : 'en');
  
  let priority = Priority.MEDIUM;
  let category = "General Support";
  let department = "Help Desk";
  let isAutoResolvable = false;

  if (text.toLowerCase().includes('password') || text.toLowerCase().includes('пароль')) {
    category = "Access & Security";
    department = "IT Security";
    priority = Priority.HIGH;
    isAutoResolvable = true;
  } else if (text.toLowerCase().includes('printer') || text.toLowerCase().includes('принтер')) {
    category = "Hardware";
    department = "IT Support";
    priority = Priority.LOW;
  } else if (text.toLowerCase().includes('internet') || text.toLowerCase().includes('wifi')) {
    category = "Network";
    department = "Network Ops";
    priority = Priority.CRITICAL;
  }

  return {
    language,
    category,
    department,
    priority,
    summary: `[MOCK SUMMARY] User is reporting an issue related to ${category.toLowerCase()}.`,
    suggestedReply: `[MOCK SUGGESTED REPLY] Hello, thank you for contacting support regarding your ${category} issue. We are looking into it immediately.`,
    isAutoResolvable,
    confidenceScore: Math.floor(Math.random() * (99 - 85) + 85) // Random score between 85-99
  };
};