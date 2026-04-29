import { useState, useRef } from "react";
import { useAnalyze } from "../Services/useAnalyze";
import * as pdfjsLib from "pdfjs-dist";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileText, Briefcase, Sparkles, FileSearch, CheckCircle2 } from "lucide-react";

// Set up the worker for PDF processing
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

function JobAnalyzer() {
  const [resume, setResume] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef(null);

  const { mutate, isPending } = useAnalyze();

  // --- PDF TEXT EXTRACTION LOGIC ---
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || file.type !== "application/pdf") {
      alert("Please upload a valid PDF file");
      return;
    }

    setFileName(file.name);
    setIsExtracting(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const typedarray = new Uint8Array(event.target.result);
        const pdf = await pdfjsLib.getDocument(typedarray).promise;
        let fullText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item) => item.str).join(" ");
          fullText += pageText + "\n";
        }
        setResume(fullText);
        setIsExtracting(false);
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      console.error("PDF Extraction Error:", err);
      setIsExtracting(false);
      alert("Failed to extract text from PDF.");
    }
  };

  const handleAnalyze = () => {
    if (!resume || !jobDesc) return;

    setResult(""); // Clear previous result
    mutate(
      { resume, jobDesc },
      {
        onSuccess: (data) => {
          setResult(data.result);
        },
        onError: () => {
          setResult("Error connecting to backend ❌");
        },
      }
    );
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const dropEvent = { target: { files: e.dataTransfer.files } };
      handleFileUpload(dropEvent);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-slate-900 to-black flex items-center justify-center p-4 sm:p-8 overflow-hidden font-sans text-slate-200">
      
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ duration: 150, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -left-[10%] w-[70vw] h-[70vw] rounded-full bg-indigo-600/10 blur-[120px]" 
        />
        <motion.div 
          animate={{ rotate: -360 }} 
          transition={{ duration: 200, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -right-[10%] w-[60vw] h-[60vw] rounded-full bg-purple-600/10 blur-[120px]" 
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}F
        className="w-full max-w-5xl relative z-10 py-10"
      >
        <div className="text-center mb-12">
          <motion.div
             initial={{ scale: 0 }}
             animate={{ scale: 1 }}
             transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.2 }}
             className="inline-flex items-center justify-center p-4 bg-indigo-500/20 rounded-2xl mb-6 shadow-[0_0_30px_rgba(99,102,241,0.3)] backdrop-blur-md border border-indigo-500/30"
          >
            <Sparkles className="w-10 h-10 text-indigo-400" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-4xl md:text-6xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 drop-shadow-sm"
          >
            AI Resume Analyzer
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-slate-900 text-lg md:text-xl max-w-2xl mx-auto font-light"
          >
            Match your skills against any job description with state-of-the-art AI.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: Inputs */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="space-y-6 flex flex-col"
          >
            {/* Upload Card */}
            <motion.div 
              whileHover={{ y: -5, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)" }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl transition-all group"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="border-2 border-dashed border-indigo-500/50 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer group-hover:border-indigo-400 transition-colors bg-indigo-500/5">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                  ref={fileInputRef}
                />
                
                <AnimatePresence mode="wait">
                  {isExtracting ? (
                    <motion.div 
                      key="extracting"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex flex-col items-center"
                    >
                      <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
                      <p className="text-indigo-400 font-medium">Extracting text...</p>
                    </motion.div>
                  ) : fileName ? (
                    <motion.div 
                      key="file"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex flex-col items-center"
                    >
                      <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle2 className="w-8 h-8 text-green-400" />
                      </div>
                      <p className="text-slate-900 font-medium truncate max-w-[200px]">{fileName}</p>
                      <p className="text-slate-500 text-sm mt-1">Click or drag to replace</p>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="upload"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex flex-col items-center"
                    >
                      <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <UploadCloud className="w-8 h-8 text-indigo-400" />
                      </div>
                      <p className="text-slate-200 font-medium text-lg">Upload Resume (PDF)</p>
                      <p className="text-slate-500 text-sm mt-2">Drag & drop or click to browse</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Resume Text Area */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl flex-grow flex flex-col"
            >
              <div className="flex items-center gap-3 mb-4 text-indigo-300">
                <FileText className="w-5 h-5" />
                <h3 className="font-semibold text-lg">Resume Text</h3>
              </div>
              <textarea
                className="w-full bg-black/10 border border-white/10 rounded-xl p-4 text-purple-800 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none flex-grow min-h-[160px] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-white/20"
                placeholder="Resume text will appear here. You can also paste manually..."
                value={resume}
                onChange={(e) => setResume(e.target.value)}
              />
            </motion.div>
            
          </motion.div>

          {/* Right Column: Job Description & Action */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex flex-col space-y-6"
          >
            {/* Job Description */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl flex-grow flex flex-col"
            >
              <div className="flex items-center gap-3 mb-4 text-purple-300">
                <Briefcase className="w-5 h-5" />
                <h3 className="font-semibold text-lg">Job Description</h3>
              </div>
              <textarea
                className="w-full bg-black/10 border border-white/10 rounded-xl p-4 text-purple-800 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none flex-grow min-h-[300px] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-white/20"
                placeholder="Paste the job description here..."
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
              />
            </motion.div>

            {/* Action Button */}
            <motion.button
              whileHover={(!resume || !jobDesc || isPending) ? {} : { scale: 1.02, boxShadow: "0 0 20px rgba(99,102,241,0.5)" }}
              whileTap={(!resume || !jobDesc || isPending) ? {} : { scale: 0.98 }}
              onClick={handleAnalyze}
              disabled={!resume || !jobDesc || isPending}
              className={`w-full py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
                !resume || !jobDesc || isPending
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5"
                  : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-[0_0_30px_rgba(99,102,241,0.3)] hover:from-indigo-500 hover:to-purple-500 border border-indigo-400/30"
              }`}
            >
              {isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing Match...
                </>
              ) : (
                <>
                  <FileSearch className="w-6 h-6" />
                  Analyze Compatibility
                </>
              )}
            </motion.button>
          </motion.div>
        </div>

        {/* Results Section */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}
              className="mt-8 bg-gradient-to-br from-indigo-700/20 to-purple-700/30 backdrop-blur-2xl border border-indigo-500/30 p-8 rounded-3xl shadow-[0_0_50px_rgba(99,102,241,0.15)] relative overflow-hidden"
            >
              {/* Decorative elements in result */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
                  <div className="bg-indigo-500/20 p-3 rounded-xl border border-indigo-500/30">
                    <Sparkles className="w-6 h-6 text-indigo-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-900">
                    Analysis Results
                  </h2>
                </div>
                
                <div className="prose prose-invert max-w-none text-slate-900 leading-relaxed whitespace-pre-line text-lg font-light">
                  {result}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
}

export default JobAnalyzer;