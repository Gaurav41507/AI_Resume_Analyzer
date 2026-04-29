import { useMutation } from "@tanstack/react-query";
import { analyzeResume } from "./analyzeService";

export const useAnalyze = () => {
  return useMutation({
    mutationFn: analyzeResume,
  });
};