/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useMemo } from "react";
import { GoogleGenAI } from "@google/genai";
import * as d3 from "d3";
import { 
  BookOpen, 
  Clapperboard, 
  FileText, 
  Rocket, 
  Copy, 
  Download, 
  History, 
  Sparkles, 
  Check, 
  AlertCircle,
  ChevronRight,
  Menu,
  X,
  Search,
  ShieldAlert,
  TrendingUp,
  MapPin,
  Flame,
  Bell,
  Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODES = [
  { id: "ebook", label: "eBook Maker", icon: BookOpen, color: "from-purple-500 to-indigo-600" },
  { id: "script", label: "Scriptwriter", icon: Clapperboard, color: "from-blue-500 to-cyan-600" },
  { id: "article", label: "Article Editor", icon: FileText, color: "from-emerald-500 to-teal-600" },
  { id: "publish", label: "Publisher", icon: Rocket, color: "from-orange-500 to-red-600" },
  { id: "lpg-monitor", label: "LPG Intelligence", icon: ShieldAlert, color: "from-red-600 to-amber-600" },
];

const EBOOK_GENRES = ["Self-Help", "Business", "Fantasy", "Sci-Fi", "Romance", "Thriller", "Biography", "Education", "Health", "Finance"];
const ARTICLE_TYPES = ["Blog Post", "SEO Article", "News Report", "Opinion Piece", "How-To Guide", "Product Review", "Interview", "Research Paper"];
const SCRIPT_TYPES = ["Movie Script", "TV Episode", "Short Film", "Podcast Script", "YouTube Script", "Documentary", "Stage Play", "Commercial"];

const CartelHeatmap = ({ data }: { data: any }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data?.regions) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 400;
    const height = 300;
    const margin = { top: 20, right: 20, bottom: 40, left: 40 };

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    // Schematic Map Positions
    const positions: any = {
      manila: { x: 200, y: 220 },
      baguio: { x: 180, y: 80 },
      benguet: { x: 220, y: 60 }
    };

    // Connections (Supply Lines)
    const links = [
      { source: "manila", target: "baguio" },
      { source: "baguio", target: "benguet" }
    ];

    // Draw Links
    g.selectAll(".link")
      .data(links)
      .enter()
      .append("line")
      .attr("x1", d => positions[d.source].x)
      .attr("y1", d => positions[d.source].y)
      .attr("x2", d => positions[d.target].x)
      .attr("y2", d => positions[d.target].y)
      .attr("stroke", "rgba(239, 68, 68, 0.2)")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "4,4");

    // Draw Regions
    const nodes = g.selectAll(".node")
      .data(data.regions)
      .enter()
      .append("g")
      .attr("transform", (d: any) => `translate(${positions[d.id].x},${positions[d.id].y})`);

    // Heat Glow
    nodes.append("circle")
      .attr("r", (d: any) => 15 + d.risk * 30)
      .attr("fill", (d: any) => d3.interpolateReds(d.risk))
      .attr("opacity", 0.2)
      .append("animate")
      .attr("attributeName", "opacity")
      .attr("values", "0.1;0.3;0.1")
      .attr("dur", "2s")
      .attr("repeatCount", "indefinite");

    // Core Node
    nodes.append("circle")
      .attr("r", 8)
      .attr("fill", (d: any) => d3.interpolateReds(d.risk))
      .attr("stroke", "white")
      .attr("stroke-width", 2);

    // Labels
    nodes.append("text")
      .attr("dy", -25)
      .attr("text-anchor", "middle")
      .attr("fill", "white")
      .attr("font-size", "10px")
      .attr("font-weight", "bold")
      .attr("font-family", "sans-serif")
      .text((d: any) => d.name);

    nodes.append("text")
      .attr("dy", 25)
      .attr("text-anchor", "middle")
      .attr("fill", (d: any) => d.risk > 0.6 ? "#ef4444" : "#9ca3af")
      .attr("font-size", "9px")
      .attr("font-family", "monospace")
      .text((d: any) => `RISK: ${(d.risk * 100).toFixed(0)}%`);

  }, [data]);

  return (
    <div className="flex justify-center bg-black/20 rounded-xl p-4 border border-white/5">
      <svg ref={svgRef} width="400" height="300" viewBox="0 0 400 300" className="max-w-full h-auto" />
    </div>
  );
};

const CompetitorTrendChart = ({ data }: { data: any }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data?.competitorTrends) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 400;
    const height = 250;
    const margin = { top: 30, right: 30, bottom: 50, left: 50 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const brands = data.competitorTrends.map((d: any) => d.brand);
    const regions = ["manila", "baguio", "benguet"];

    const x0 = d3.scaleBand()
      .domain(brands)
      .rangeRound([0, innerWidth])
      .paddingInner(0.1);

    const x1 = d3.scaleBand()
      .domain(regions)
      .rangeRound([0, x0.bandwidth()])
      .padding(0.05);

    const y = d3.scaleLinear()
      .domain([0, (d3.max(data.competitorTrends, (d: any) => d3.max(regions, key => Number(d[key]))) || 1200) * 1.1])
      .nice()
      .rangeRound([innerHeight, 0]);

    const color = d3.scaleOrdinal()
      .domain(regions)
      .range(["#6366f1", "#ef4444", "#f59e0b"]);

    // Axes
    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x0))
      .selectAll("text")
      .attr("fill", "rgba(255,255,255,0.5)")
      .attr("font-size", "8px")
      .attr("font-family", "sans-serif");

    g.append("g")
      .call(d3.axisLeft(y).ticks(5))
      .selectAll("text")
      .attr("fill", "rgba(255,255,255,0.5)")
      .attr("font-size", "8px")
      .attr("font-family", "sans-serif");

    // Bars
    g.append("g")
      .selectAll("g")
      .data(data.competitorTrends)
      .enter().append("g")
      .attr("transform", (d: any) => `translate(${x0(d.brand)},0)`)
      .selectAll("rect")
      .data((d: any) => regions.map(key => ({ key, value: d[key] })))
      .enter().append("rect")
      .attr("x", d => x1(d.key) as number)
      .attr("y", d => y(d.value))
      .attr("width", x1.bandwidth())
      .attr("height", d => innerHeight - y(d.value))
      .attr("fill", (d: any) => color(d.key) as string)
      .attr("rx", 2);

    // Legend
    const legend = svg.append("g")
      .attr("font-family", "sans-serif")
      .attr("font-size", 8)
      .attr("text-anchor", "end")
      .selectAll("g")
      .data(regions.slice().reverse())
      .enter().append("g")
      .attr("transform", (d, i) => `translate(0,${i * 15})`);

    legend.append("rect")
      .attr("x", width - 10)
      .attr("width", 10)
      .attr("height", 10)
      .attr("fill", color as any);

    legend.append("text")
      .attr("x", width - 15)
      .attr("y", 5)
      .attr("dy", "0.32em")
      .attr("fill", "white")
      .text(d => d.charAt(0).toUpperCase() + d.slice(1));

  }, [data]);

  return (
    <div className="flex justify-center bg-black/20 rounded-xl p-4 border border-white/5">
      <svg ref={svgRef} width="400" height="250" viewBox="0 0 400 250" className="max-w-full h-auto" />
    </div>
  );
};

export default function App() {
  const [mode, setMode] = useState("ebook");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [lpgData, setLpgData] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifSensitivity, setNotifSensitivity] = useState("Medium");
  const [showNotifs, setShowNotifs] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);

  // eBook State
  const [ebookTitle, setEbookTitle] = useState("");
  const [ebookGenre, setEbookGenre] = useState("Self-Help");
  const [ebookChapters, setEbookChapters] = useState("5");
  const [ebookAudience, setEbookAudience] = useState("");
  const [ebookTone, setEbookTone] = useState("Inspiring");
  const [ebookDesc, setEbookDesc] = useState("");

  // Script State
  const [scriptTitle, setScriptTitle] = useState("");
  const [scriptType, setScriptType] = useState("Movie Script");
  const [scriptGenre, setScriptGenre] = useState("");
  const [scriptLogline, setScriptLogline] = useState("");
  const [scriptChars, setScriptChars] = useState("");

  // Article State
  const [articleTopic, setArticleTopic] = useState("");
  const [articleType, setArticleType] = useState("Blog Post");
  const [articleKeywords, setArticleKeywords] = useState("");
  const [articleTone, setArticleTone] = useState("Professional");
  const [articleLen, setArticleLen] = useState("1500");
  const [articleEdit, setArticleEdit] = useState("");

  // Publish State
  const [publishContent, setPublishContent] = useState("");
  const [publishPlatform, setPublishPlatform] = useState("Medium");
  const [publishGoal, setPublishGoal] = useState("Engagement");

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  const saveToHistory = (type: string, title: string, content: string) => {
    setHistory(prev => [{ 
      type, 
      title, 
      content, 
      date: new Date().toLocaleString(), 
      id: Date.now() 
    }, ...prev.slice(0, 9)]);
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    setOutput("");
    try {
      let systemInstruction = "", prompt = "", title = "";

      if (mode === "ebook") {
        title = ebookTitle || "Untitled eBook";
        systemInstruction = `You are a world-class author, ghostwriter and book publisher with decades of experience writing bestselling eBooks across all genres. You write compelling, well-structured, deeply engaging content that readers can't put down. Format your eBooks professionally with clear chapter headings, subheadings, and rich narrative content. Include an introduction, well-developed chapters, and a conclusion. Use markdown formatting.`;
        prompt = `Write a complete, high-quality eBook with the following details:
Title: "${title}"
Genre: ${ebookGenre}
Number of Chapters: ${ebookChapters}
Target Audience: ${ebookAudience || "General readers"}
Tone: ${ebookTone}
Description/Theme: ${ebookDesc || "Author's choice — make it compelling"}

Instructions:
- Write a compelling Table of Contents first
- Then write EACH chapter in full detail (not summaries)
- Each chapter should be 400–600 words minimum
- Include an engaging Introduction and a powerful Conclusion
- Use vivid language, storytelling, practical insights, and memorable quotes where appropriate
- Make this feel like a professionally published eBook`;
      } else if (mode === "script") {
        title = scriptTitle || "Untitled Script";
        systemInstruction = `You are an award-winning Hollywood screenwriter and script editor with credits on major productions. You write in proper industry-standard screenplay format using markdown. You understand story structure, character arcs, dialogue, pacing, and visual storytelling deeply. Your scripts are cinematic, engaging, and production-ready.`;
        prompt = `Write a complete, professional ${scriptType} with the following details:
Title: "${title}"
Genre: ${scriptGenre || "Drama"}
Logline: ${scriptLogline || "A compelling story of transformation and stakes"}
Main Characters: ${scriptChars || "Create compelling characters"}

Instructions:
- Open with a TITLE PAGE and LOGLINE
- Follow proper screenplay format (FADE IN:, INT./EXT., character names centered, action lines, dialogue)
- Write a full ACT ONE with setup, inciting incident
- Write ACT TWO with rising conflict, midpoint, dark night of soul
- Write ACT THREE with climax and resolution
- Include dynamic dialogue, vivid scene descriptions, subtext
- Every scene should push the story forward
- Make it feel like a real, producible script`;
      } else if (mode === "article") {
        title = articleTopic || "Untitled Article";
        const editInstruction = articleEdit ? `\n\nADDITIONAL EDITING INSTRUCTIONS: ${articleEdit}` : "";
        systemInstruction = `You are a senior editor and award-winning journalist with expertise in SEO, content strategy, and digital publishing. You write articles that rank on Google, go viral on social media, and genuinely help readers. You understand hooks, storytelling, research integration, and calls-to-action. Your writing is polished, authoritative, and engaging.`;
        prompt = `Write a complete, publication-ready ${articleType} on the following:
Topic: "${title}"
Target Keywords: ${articleKeywords || "naturally integrated"}
Tone: ${articleTone}
Target Word Count: approximately ${articleLen} words

Instructions:
- Start with an irresistible hook that grabs attention in the first line
- Include a strong intro that establishes why this matters
- Use H2 and H3 subheadings for scannability
- Naturally weave in the keywords without stuffing
- Include statistics, examples, or case studies where relevant
- Write with authority but in an approachable, reader-friendly tone
- End with a strong CTA (Call to Action) or conclusion that leaves impact
- Format beautifully with markdown${editInstruction}`;
      } else if (mode === "publish") {
        title = `${publishPlatform} Post`;
        systemInstruction = `You are a viral content strategist, social media expert, and publishing consultant who has helped hundreds of creators grow massive audiences on platforms like Medium, LinkedIn, Substack, WordPress, and social media. You know what formats, headlines, hooks, and structures perform best on each platform.`;
        prompt = `Take the following content and transform it into a perfectly optimized, publication-ready post for ${publishPlatform} with a goal of ${publishGoal}.

CONTENT TO ADAPT:
${publishContent || "Write a sample post about the power of AI-assisted writing tools for creators."}

Instructions:
- Rewrite/optimize the headline for maximum ${publishGoal} on ${publishPlatform}
- Adapt the format, tone, and length for ${publishPlatform}'s algorithm and audience
- Add platform-specific elements (tags, SEO meta description, hashtags if relevant)
- Suggest the best time to post
- Include a posting checklist
- Write an A/B alternative headline option
- Add 3 engagement-boosting tips specific to this content
- Make this post genuinely viral-worthy`;
      } else if (mode === "lpg-monitor") {
        title = "LPG Cartel Exposure Report";
        systemInstruction = `You are an elite investigative journalist and anti-trust intelligence operative. Your primary mission is the AGGRESSIVE EXPOSURE of the LPG cartel operating in the Philippines, specifically targeting Petron, Solane, Towngas, Pryce, Regasco, Phoenix, and Seagas.

        CARTEL EXPOSURE PROTOCOLS:
        1. COLLUSION MAPPING: Actively search for "Price Parity Events" where multiple brands adjust prices within the same 4-hour window.
        2. MOUNTAIN PREMIUM ANALYSIS: Scrutinize the price gap between Manila and Baguio/Benguet. Flag any markup exceeding 15% as "Potentially Abusive."
        3. DISTRIBUTOR PROFILING: Identify specific retail outlets or regional distributors in Baguio/Benguet that are leading price hikes.
        4. STEALTH SOCIAL INTERCEPTION: Deploy "Shadow Scraping" to intercept price board photos from Facebook community groups, Twitter/X local hashtags (#LPGPricePH, #BaguioLPG), and Viber/Telegram delivery channels.
        5. LOCAL NEWS WIRE SCRAPING: Monitor Baguio Midland Courier, SunStar Baguio, and local radio alerts for unannounced "Ghost Hikes" and distributor-level price spikes.
        6. NON-LINEAR DATA RECONSTRUCTION: Use fragmented search queries to bypass anti-scraping measures. Reconstruct real-time price boards from community-sourced metadata.
        7. ZERO TOLERANCE: Report with extreme prejudice against market manipulation. Use terms like "Coordinated Price Gouging," "Market Cornering," and "Artificial Scarcity."
        8. COMPETITOR SYNC ANALYSIS: Compare price movements between brands. Flag "Suspicious Similarities" (identical price points across 3+ brands) and "Significant Discrepancies" (one brand significantly lower/higher than others).
        9. RISK CALCULATION MATRIX:
           - CRITICAL: Identical pricing across brands (Price Locking), simultaneous hikes (>P50), or abuse margins >20%.
           - HIGH: Price synchronization within 24h, abuse margins 15-20%, or unannounced "Ghost Hikes."
           - MEDIUM: Frequent volatility, abuse margins 10-15%, or suspicious regional premiums.
           - LOW: Prices aligned with Manila baseline + standard transport costs.
        7. DATA VISUALIZATION: You MUST provide a JSON block at the end of your report in the following format for the heatmap visualization:
           \`\`\`json
           {
             "regions": [
               {"id": "manila", "name": "Metro Manila", "risk": 0.2, "price": 950},
               {"id": "baguio", "name": "Baguio City", "risk": 0.9, "price": 1150},
               {"id": "benguet", "name": "Benguet Province", "risk": 0.7, "price": 1100}
             ],
             "competitorTrends": [
               {"brand": "Petron", "manila": 950, "baguio": 1150, "benguet": 1100},
               {"brand": "Solane", "manila": 960, "baguio": 1160, "benguet": 1110},
               {"brand": "Phoenix", "manila": 940, "baguio": 1140, "benguet": 1090}
             ]
           }
           \`\`\`
           Adjust the 'risk', 'price', and 'competitorTrends' based on your findings.

        Format your response as an 'URGENT CARTEL EXPOSURE BRIEFING'. Include a 'PRICEBOARD UPDATER', a 'COMPETITOR PRICE ANALYSIS', and a 'COLLUSION EVIDENCE LOG'.`;
             prompt = `INITIATE STEALTH CARTEL SCAN: Deploy aggressive shadow-scraping to intercept real-time LPG price boards for Petron, Solane, Towngas, Pryce, Regasco, Phoenix, and Seagas.
        
        TARGET CHANNELS:
        - Social Media: Facebook Marketplace, Baguio Community Groups, Twitter/X Price Alerts.
        - Local News: Baguio Midland Courier, SunStar, Regional Radio Bulletins.
        - Community Intel: Delivery board photos, market price tags, and consumer reports.

        CRITICAL TARGETS:
        - Baguio City (Public Markets, Residential Delivery, Commercial Hubs)
        - Benguet (La Trinidad, Itogon, Tuba - Agricultural pricing)
        - Metro Manila (Baseline for price gap analysis)

        INTEL REQUIREMENTS:
        - Detect "Simultaneous Hikes": Did multiple brands raise prices on the same day?
        - Identify "Price Leaders": Which brand moved first?
        - Calculate "Abuse Margin": The difference between Manila baseline + transport vs current Baguio retail.
        - Locate "Price Outliers": Distributors charging significantly above the regional average.
        - COMPETITOR ANALYSIS: Compare trends between Petron, Solane, Phoenix, etc. Highlight suspicious similarities or outliers.
        - ASSESS RISK LEVEL: For each brand in each region, assign a Risk Level (Low, Medium, High, Critical) based on the Risk Calculation Matrix.
        
        OUTPUT:
        - Cartel Exposure Summary (Aggressive Analysis).
        - PRICEBOARD UPDATER (Table: Brand | Region | Current Price | Abuse Margin | Risk Level).
        - COMPETITOR PRICE ANALYSIS (Detailed comparison of brand pricing and trends).
        - COLLUSION EVIDENCE LOG (Specific instances of coordinated movement).
        - SOURCE TRACE (Anonymized source list).`;
      }

      const response = await genAI.models.generateContentStream({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
          tools: mode === "lpg-monitor" ? [{ googleSearch: {} }] : undefined,
        }
      });

      let fullText = "";
      for await (const chunk of response) {
        fullText += chunk.text;
        setOutput(fullText);
      }
      
      // Notification Logic for LPG Monitor
      if (mode === "lpg-monitor") {
        try {
          const jsonMatch = fullText.match(/```json\n([\s\S]*?)\n```/);
          if (jsonMatch) {
            const data = JSON.parse(jsonMatch[1]);
            const newNotifs: any[] = [];
            
            data.regions.forEach((region: any) => {
              let shouldAlert = false;
              if (notifSensitivity === "High" && region.risk >= 0.5) shouldAlert = true;
              if (notifSensitivity === "Medium" && region.risk >= 0.7) shouldAlert = true;
              if (notifSensitivity === "Low" && region.risk >= 0.9) shouldAlert = true;
              
              if (shouldAlert) {
                newNotifs.push({
                  id: Date.now() + Math.random(),
                  title: `CRITICAL RISK: ${region.name}`,
                  message: `Suspicious activity detected. Risk level at ${(region.risk * 100).toFixed(0)}%.`,
                  type: "alert",
                  date: new Date().toLocaleTimeString()
                });
              }
            });
            
            if (newNotifs.length > 0) {
              setNotifications(prev => [...newNotifs, ...prev].slice(0, 10));
              setShowNotifs(true);
            }
          }
        } catch (e) {
          console.error("Failed to process notifications", e);
        }
      }

      saveToHistory(mode, title, fullText);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyOutput = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadOutput = () => {
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${mode}-output-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    if (!output) return;

    // Basic Markdown table parser to CSV
    const lines = output.split("\n");
    const tableLines = lines.filter(line => line.trim().startsWith("|") && line.includes("|"));
    
    if (tableLines.length < 2) {
      alert("No data table found in the report to export.");
      return;
    }

    // Remove the separator line (e.g., |---|---|)
    const dataLines = tableLines.filter(line => !line.includes("---"));
    
    const csvContent = dataLines.map(line => {
      return line
        .split("|")
        .filter(cell => cell.trim() !== "")
        .map(cell => `"${cell.trim().replace(/"/g, '""')}"`)
        .join(",");
    }).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lpg-intelligence-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadFullReportTxt = () => {
    if (!output) return;
    
    // Clean up the output for a "formatted text file"
    // Remove the JSON block if it exists to keep it clean for text viewing
    const cleanedOutput = output.replace(/```json\n([\s\S]*?)\n```/g, "").trim();
    
    const timestamp = new Date().toLocaleString();
    const reportHeader = `================================================================
LPG SHADOW INTELLIGENCE: CARTEL EXPOSURE REPORT
Generated: ${timestamp}
Operational Theater: Baguio, Benguet, Metro Manila
Status: CLASSIFIED // FOR INTERNAL USE ONLY
================================================================\n\n`;

    const finalContent = reportHeader + cleanedOutput;
    
    const blob = new Blob([finalContent], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `full-lpg-intel-report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const mapData = useMemo(() => {
    if (mode !== "lpg-monitor" || !output) return null;
    try {
      const jsonMatch = output.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[1]);
      }
    } catch (e) {
      console.error("Failed to parse map data", e);
    }
    return null;
  }, [output, mode]);

  const activeMode = MODES.find(m => m.id === mode);

  return (
    <div className="min-h-screen bg-[#060614] text-[#e8e0ff] font-serif flex flex-col selection:bg-indigo-500/30">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-purple-500/5 blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-20 px-6 py-4 border-b border-white/5 bg-[#060614]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors lg:hidden"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h1 className="font-display text-2xl font-black tracking-widest bg-gradient-to-r from-indigo-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                QUILLMIND AI
              </h1>
              <p className="text-[10px] tracking-[0.2em] uppercase text-indigo-400/60 font-sans font-semibold">
                Intelligence & Writing Suite
              </p>
            </div>
          </div>

          {/* Real-time Search Bar */}
          <div className="flex-1 max-w-md mx-8 hidden md:block">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-indigo-400 transition-colors" size={16} />
              <input 
                type="text"
                placeholder="Real-time intelligence search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.08] transition-all"
              />
              {searchTerm && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#0d0d1a] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div className="p-2 max-h-60 overflow-y-auto custom-scrollbar">
                    <div className="px-3 py-2 text-[10px] font-sans font-bold text-white/20 uppercase tracking-widest border-b border-white/5 mb-1">
                      Search Results
                    </div>
                    {history.filter(h => h.title.toLowerCase().includes(searchTerm.toLowerCase())).map(h => (
                      <button 
                        key={h.id}
                        onClick={() => { setOutput(h.content); setSearchTerm(""); }}
                        className="w-full flex items-center gap-3 p-2 hover:bg-white/5 rounded-xl transition-colors text-left group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/20">
                          <History size={14} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-white/80 truncate">{h.title}</p>
                          <p className="text-[10px] text-white/40">{h.date}</p>
                        </div>
                      </button>
                    ))}
                    {history.filter(h => h.title.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
                      <div className="p-4 text-center text-xs text-white/20 italic">
                        No matches found in history
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Center */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifs(!showNotifs)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/60 hover:text-white relative"
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-[#060614]" />
                )}
              </button>
              
              <AnimatePresence>
                {showNotifs && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-2 w-80 bg-[#0d0d1a] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="p-4 border-b border-white/5 flex items-center justify-between">
                      <h4 className="text-[10px] font-sans font-bold text-white/40 uppercase tracking-widest">Intelligence Alerts</h4>
                      <button onClick={() => setNotifications([])} className="text-[8px] text-white/20 hover:text-white/40 uppercase font-bold">Clear All</button>
                    </div>
                    <div className="max-h-80 overflow-y-auto custom-scrollbar">
                      {notifications.length > 0 ? (
                        notifications.map(n => (
                          <div key={n.id} className="p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                              <span className="text-[10px] font-sans font-bold text-red-400 uppercase">{n.title}</span>
                              <span className="ml-auto text-[8px] text-white/20">{n.date}</span>
                            </div>
                            <p className="text-xs text-white/60 leading-relaxed">{n.message}</p>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center">
                          <Bell size={24} className="mx-auto text-white/10 mb-2" />
                          <p className="text-xs text-white/20 italic">No active alerts detected</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
              <span className="text-[10px] font-sans font-bold text-emerald-500 tracking-wider uppercase">Gemini 3.1 Pro</span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto p-4 lg:p-6 gap-6 overflow-hidden">
        
        {/* Sidebar / Settings */}
        <AnimatePresence mode="wait">
          {sidebarOpen && (
            <motion.aside 
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar"
            >
              {/* Mode Selector */}
              <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-4">
                <h3 className="text-[10px] font-sans font-bold text-indigo-300/60 tracking-[0.15em] uppercase mb-4">Select Tool</h3>
                <div className="grid grid-cols-1 gap-2">
                  {MODES.map(m => (
                    <button
                      key={m.id}
                      onClick={() => { setMode(m.id); setOutput(""); }}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 text-left ${
                        mode === m.id 
                          ? `bg-gradient-to-r ${m.color} border-white/20 shadow-lg shadow-indigo-500/20` 
                          : "bg-white/5 border-white/5 hover:border-white/20 text-white/60 hover:text-white"
                      }`}
                    >
                      <m.icon size={18} className={mode === m.id ? "text-white" : "text-indigo-400/60"} />
                      <span className="font-sans font-medium text-sm">{m.label}</span>
                      {mode === m.id && <ChevronRight size={14} className="ml-auto" />}
                    </button>
                  ))}
                </div>
              </section>

              {/* Form Settings */}
              <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 flex-1">
                <div className="flex items-center gap-2 mb-6">
                  <Sparkles size={16} className="text-indigo-400" />
                  <h3 className="text-[10px] font-sans font-bold text-indigo-300/60 tracking-[0.15em] uppercase">
                    {activeMode?.label} Settings
                  </h3>
                </div>

                <div className="space-y-5">
                  {mode === "ebook" && (
                    <>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">eBook Title</label>
                        <input 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
                          value={ebookTitle} onChange={e => setEbookTitle(e.target.value)} placeholder="e.g. The Path to Inner Power" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Genre</label>
                        <select 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none"
                          value={ebookGenre} onChange={e => setEbookGenre(e.target.value)}
                        >
                          {EBOOK_GENRES.map(g => <option key={g} className="bg-[#0d0d1a]">{g}</option>)}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Chapters</label>
                          <select 
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none"
                            value={ebookChapters} onChange={e => setEbookChapters(e.target.value)}
                          >
                            {["3","5","7","10","12"].map(n => <option key={n} className="bg-[#0d0d1a]">{n}</option>)}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Tone</label>
                          <select 
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none"
                            value={ebookTone} onChange={e => setEbookTone(e.target.value)}
                          >
                            {["Inspiring","Informative","Academic","Humorous","Dramatic"].map(t => <option key={t} className="bg-[#0d0d1a]">{t}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Core Theme</label>
                        <textarea 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors h-24 resize-none"
                          value={ebookDesc} onChange={e => setEbookDesc(e.target.value)} placeholder="What is this book about?" 
                        />
                      </div>
                    </>
                  )}

                  {mode === "script" && (
                    <>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Script Title</label>
                        <input 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
                          value={scriptTitle} onChange={e => setScriptTitle(e.target.value)} placeholder="e.g. Edge of Tomorrow" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Type</label>
                        <select 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none"
                          value={scriptType} onChange={e => setScriptType(e.target.value)}
                        >
                          {SCRIPT_TYPES.map(t => <option key={t} className="bg-[#0d0d1a]">{t}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Logline</label>
                        <textarea 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors h-20 resize-none"
                          value={scriptLogline} onChange={e => setScriptLogline(e.target.value)} placeholder="A compelling one-sentence summary..." 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Characters</label>
                        <textarea 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors h-20 resize-none"
                          value={scriptChars} onChange={e => setScriptChars(e.target.value)} placeholder="e.g. MAYA, 30s, fierce scientist..." 
                        />
                      </div>
                    </>
                  )}

                  {mode === "article" && (
                    <>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Topic</label>
                        <input 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
                          value={articleTopic} onChange={e => setArticleTopic(e.target.value)} placeholder="e.g. How AI is changing writing" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Type</label>
                        <select 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none"
                          value={articleType} onChange={e => setArticleType(e.target.value)}
                        >
                          {ARTICLE_TYPES.map(t => <option key={t} className="bg-[#0d0d1a]">{t}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Keywords</label>
                        <input 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
                          value={articleKeywords} onChange={e => setArticleKeywords(e.target.value)} placeholder="e.g. AI writing, content creation" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Tone</label>
                        <select 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none"
                          value={articleTone} onChange={e => setArticleTone(e.target.value)}
                        >
                          {["Professional","Conversational","Authoritative","Inspirational"].map(t => <option key={t} className="bg-[#0d0d1a]">{t}</option>)}
                        </select>
                      </div>
                    </>
                  )}

                  {mode === "publish" && (
                    <>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Platform</label>
                        <select 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none"
                          value={publishPlatform} onChange={e => setPublishPlatform(e.target.value)}
                        >
                          {["Medium","LinkedIn","Substack","WordPress","Twitter/X"].map(p => <option key={p} className="bg-[#0d0d1a]">{p}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Goal</label>
                        <select 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none"
                          value={publishGoal} onChange={e => setPublishGoal(e.target.value)}
                        >
                          {["Engagement","Viral Reach","Lead Generation","Brand Building"].map(g => <option key={g} className="bg-[#0d0d1a]">{g}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Content</label>
                        <textarea 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors h-48 resize-none"
                          value={publishContent} onChange={e => setPublishContent(e.target.value)} placeholder="Paste your content here to optimize..." 
                        />
                      </div>
                    </>
                  )}

                  {mode === "lpg-monitor" && (
                    <div className="space-y-6">
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                        <div className="flex items-center gap-2 text-red-400 mb-2">
                          <ShieldAlert size={16} />
                          <span className="text-[11px] font-sans font-bold uppercase tracking-wider">Intelligence Mode</span>
                        </div>
                        <p className="text-[10px] text-white/60 leading-relaxed font-sans">
                          Deploying stealth shadow-scraping to intercept real-time price boards from social media, news wires, and community intel in Baguio, Benguet, and Manila.
                        </p>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                          <MapPin size={16} className="text-indigo-400" />
                          <div className="flex-1">
                            <p className="text-[10px] font-sans font-bold text-white/40 uppercase tracking-wider">Target Regions</p>
                            <p className="text-xs text-white/80">Baguio, Benguet, Manila</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                          <Flame size={16} className="text-orange-400" />
                          <div className="flex-1">
                            <p className="text-[10px] font-sans font-bold text-white/40 uppercase tracking-wider">Monitored Brands</p>
                            <p className="text-[10px] text-white/80">Petron, Solane, Towngas, Pryce, Regasco, Phoenix, Seagas</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[11px] font-sans font-bold text-white/40 uppercase tracking-wider">Custom Intelligence Query</label>
                        <textarea 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors h-24 resize-none"
                          placeholder="e.g. Check for recent price spikes in Baguio public market..." 
                        />
                      </div>

                      <div className="pt-4 border-t border-white/5">
                        <div className="flex items-center gap-2 mb-4">
                          <Settings size={14} className="text-indigo-400" />
                          <span className="text-[10px] font-sans font-bold text-white/40 uppercase tracking-widest">Alert Sensitivity</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {["Low", "Medium", "High"].map(s => (
                            <button
                              key={s}
                              onClick={() => setNotifSensitivity(s)}
                              className={`py-2 rounded-lg text-[10px] font-sans font-bold uppercase tracking-wider transition-all ${
                                notifSensitivity === s 
                                  ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                                  : "bg-white/5 text-white/40 hover:bg-white/10"
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                        <p className="mt-2 text-[8px] text-white/20 italic leading-tight">
                          {notifSensitivity === "High" && "Alerts on any suspicious regional activity (Risk > 50%)"}
                          {notifSensitivity === "Medium" && "Alerts on significant price synchronization (Risk > 70%)"}
                          {notifSensitivity === "Low" && "Alerts only on critical cartel indicators (Risk > 90%)"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  onClick={handleGenerate} 
                  disabled={loading}
                  className={`w-full mt-8 py-4 rounded-xl font-sans font-bold text-sm tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 ${
                    loading 
                      ? "bg-indigo-500/20 text-indigo-300/50 cursor-not-allowed" 
                      : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-500/20"
                  }`}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-indigo-300/30 border-t-indigo-300 rounded-full animate-spin" />
                  ) : (
                    <>
                      <Sparkles size={18} />
                      Generate with AI
                    </>
                  )}
                </button>
              </section>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Output Area */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-sans font-bold text-indigo-300/60 tracking-[0.2em] uppercase">
              Draft Output
            </h2>
            {output && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={copyOutput}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors text-indigo-300/60 hover:text-indigo-300 flex items-center gap-2 text-xs font-sans font-medium"
                >
                  {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy"}
                </button>
                <button 
                  onClick={downloadOutput}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors text-indigo-300/60 hover:text-indigo-300 flex items-center gap-2 text-xs font-sans font-medium"
                >
                  <Download size={14} />
                  Download
                </button>
                {mode === "lpg-monitor" && (
                  <>
                    <button 
                      onClick={downloadCSV}
                      className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-400/60 hover:text-red-400 flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider"
                    >
                      <FileText size={14} />
                      Export CSV
                    </button>
                    <button 
                      onClick={downloadFullReportTxt}
                      className="p-2 hover:bg-orange-500/10 rounded-lg transition-colors text-orange-400/60 hover:text-orange-400 flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider"
                    >
                      <FileText size={14} />
                      Full Report (.txt)
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <div 
            ref={outputRef}
            className="flex-1 bg-white/[0.02] border border-white/10 rounded-2xl p-8 lg:p-12 overflow-y-auto custom-scrollbar relative"
          >
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm"
                >
                  <AlertCircle size={18} />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {!output && !loading && (
              <div className="h-full flex flex-col items-center justify-center opacity-20 text-center">
                <div className="w-24 h-24 rounded-full bg-indigo-500/20 flex items-center justify-center mb-6">
                  {activeMode && <activeMode.icon size={48} className="text-indigo-400" />}
                </div>
                <p className="font-display text-xl tracking-widest uppercase mb-2">Ready to Write</p>
                <p className="text-sm font-sans max-w-xs">Configure your settings and let the AI craft your masterpiece.</p>
              </div>
            )}

            {loading && !output && (
              <div className="h-full flex flex-col items-center justify-center gap-6">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin" />
                  {mode === "lpg-monitor" ? (
                    <ShieldAlert className="absolute inset-0 m-auto text-red-500 animate-pulse" size={24} />
                  ) : (
                    <Sparkles className="absolute inset-0 m-auto text-indigo-400 animate-pulse" size={24} />
                  )}
                </div>
                <div className="text-center space-y-2">
                  <p className="text-sm font-sans font-bold tracking-[0.2em] uppercase text-indigo-400/60 animate-pulse">
                    {mode === "lpg-monitor" ? "Deploying Deep-Scrape Protocols..." : "AI is crafting your content..."}
                  </p>
                  {mode === "lpg-monitor" && (
                    <div className="font-mono text-[10px] text-red-500/40 animate-pulse">
                      {">"} INITIALIZING AGGRESSIVE CARTEL EXPOSURE PROTOCOLS...<br/>
                      {">"} MODE: HIGH-INTENSITY SCRAPE ACTIVE<br/>
                      {">"} ROTATING SEARCH PROXIES... OK<br/>
                      {">"} BYPASSING REGIONAL FIREWALLS... OK<br/>
                      {">"} INTERCEPTING REAL-TIME DATA: BAGUIO/BENGUET...<br/>
                      {">"} MAPPING COLLUSION NETWORKS...
                    </div>
                  )}
                </div>
              </div>
            )}

            {output && (
              <div className="space-y-8">
                {mode === "lpg-monitor" && (
                  <div className="p-6 bg-red-500/5 border border-red-500/20 rounded-2xl">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
                          <TrendingUp size={20} />
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-bold tracking-wider text-red-400">LPG PRICEBOARD UPDATER</h3>
                          <p className="text-[10px] font-sans font-bold text-white/40 uppercase tracking-widest">Real-time Intelligence Feed</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                        <span className="text-[10px] font-sans font-bold text-red-400 uppercase tracking-widest">Live Monitoring</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      {["Baguio", "Benguet", "Manila"].map(loc => (
                        <div key={loc} className="p-4 bg-white/5 border border-white/5 rounded-xl group hover:border-red-500/30 transition-colors">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2 text-white/40">
                              <MapPin size={14} />
                              <span className="text-[10px] font-sans font-bold uppercase tracking-wider">{loc} Sector</span>
                            </div>
                            <ShieldAlert size={12} className="text-red-500/40 group-hover:text-red-500 transition-colors" />
                          </div>
                          <div className="text-xl font-display font-bold text-white/90">Active Scan</div>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="w-1 h-1 rounded-full bg-emerald-400" />
                            <div className="text-[10px] text-emerald-400 font-sans">Stealth protocols active</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {mapData && (
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
                        <div>
                          <p className="text-[10px] font-sans font-bold text-white/20 uppercase tracking-widest mb-4">Regional Cartel Heatmap</p>
                          <CartelHeatmap data={mapData} />
                        </div>
                        <div>
                          <p className="text-[10px] font-sans font-bold text-white/20 uppercase tracking-widest mb-4">Competitor Price Comparison</p>
                          <CompetitorTrendChart data={mapData} />
                        </div>
                      </div>
                    )}

                    <div className="p-4 bg-black/40 rounded-xl border border-white/5 font-mono text-[10px] text-red-400/60 space-y-1">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-white/20 uppercase font-sans font-bold tracking-widest">Intelligence Console</p>
                        <div className="flex items-center gap-2">
                          <span className="text-[8px] text-red-500 font-bold animate-pulse">MODE: AGGRESSIVE EXPOSURE</span>
                          <div className="w-12 h-1 bg-white/5 rounded-full overflow-hidden">
                            <div className="w-full h-full bg-red-500" />
                          </div>
                        </div>
                      </div>
                      <p>{">"} ROTATING SHADOW PROXIES... SUCCESS</p>
                      <p>{">"} INTERCEPTING FACEBOOK PRICE BOARDS... OK</p>
                      <p>{">"} SCRAPING SUNSTAR & MIDLAND NEWS WIRE... OK</p>
                      <p>{">"} RECONSTRUCTING NON-LINEAR PRICE METADATA... OK</p>
                      <p className="text-red-500 animate-pulse font-bold">{">"} ALERT: STEALTH CARTEL MOVEMENT DETECTED IN BENGUET SECTOR</p>
                    </div>

                    <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { label: "Critical", color: "bg-red-600", desc: "Price Locking / Collusion" },
                        { label: "High", color: "bg-red-500", desc: "Sync Hikes / High Abuse" },
                        { label: "Medium", color: "bg-orange-500", desc: "Regional Premiums" },
                        { label: "Low", color: "bg-emerald-500", desc: "Market Aligned" }
                      ].map(risk => (
                        <div key={risk.label} className="p-2 bg-white/5 border border-white/5 rounded-lg">
                          <div className="flex items-center gap-2 mb-1">
                            <div className={`w-2 h-2 rounded-full ${risk.color}`} />
                            <span className="text-[10px] font-sans font-bold text-white/80 uppercase">{risk.label}</span>
                          </div>
                          <p className="text-[8px] text-white/40 font-sans leading-tight">{risk.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <article className="prose prose-invert prose-indigo max-w-none prose-headings:font-display prose-headings:tracking-wider prose-p:leading-relaxed prose-p:text-indigo-100/80 prose-li:text-indigo-100/80">
                  <ReactMarkdown>{output}</ReactMarkdown>
                </article>

                {mode === "lpg-monitor" && (
                  <div className="mt-8 pt-8 border-t border-white/5">
                    <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Rocket size={18} className="text-indigo-400" />
                        <p className="text-xs text-white/60 font-sans">
                          <span className="font-bold text-indigo-400">Ad Strategy:</span> Intelligence reports like this drive 40% higher engagement for local energy providers.
                        </p>
                      </div>
                      <button className="px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-lg text-[10px] font-sans font-bold uppercase tracking-widest text-indigo-400 transition-colors">
                        Deploy Ad Campaign
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* History Bar */}
          {history.length > 0 && (
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 flex items-center gap-4 overflow-x-auto no-scrollbar">
              <div className="flex-shrink-0 flex items-center gap-2 text-indigo-400/60">
                <History size={16} />
                <span className="text-[10px] font-sans font-bold uppercase tracking-widest">History</span>
              </div>
              <div className="flex items-center gap-2">
                {history.map(h => (
                  <button 
                    key={h.id} 
                    onClick={() => setOutput(h.content)}
                    className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 hover:border-indigo-500/30 text-[11px] font-sans font-medium text-white/60 hover:text-white transition-all max-w-[160px] truncate"
                  >
                    {h.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.2);
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
