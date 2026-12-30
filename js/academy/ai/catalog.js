/* Curated practice roster. Product facts are separate from authored teaching examples.
 * References checked 2026-12-30. No provider SDK or network inference. */
(function(){
"use strict";
const source={
 openai:"https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt",
 codex:"https://learn.chatgpt.com/docs/models",
 claude:"https://platform.claude.com/docs/en/build-with-claude/effort",
 grok:"https://docs.grok.com/developers/model-capabilities/text/reasoning",
 gemini:"https://aistudio.google.com/docs/thinking"
};
const en=(id,platform,name,status,levels,defaultLevel,focus,description,reference)=>({id,platform,name,status,levels:levels.split(" "),defaultLevel,focus,description,reference,checked:"2026-12-30"});
const models=[
 en("luna","ChatGPT","GPT-6 Luna","Current","instant low medium high xhigh max","instant","quick","Focused, repeatable work and concise summaries. Instant is a Chat option; other efforts are from Work/Codex, subject to plan.",source.openai),
 en("terra","ChatGPT","GPT-6.1 Terra","Current • Work/Codex","low medium high xhigh max ultra","medium","visual","Clear writing, visual understanding, and app work. Work/Codex Max and Ultra depend on model and account configuration.",source.codex),
 en("sol","ChatGPT","GPT-6.2 Sol","Current","instant low medium high xhigh max ultra","medium","balanced","Everyday coding, writing, and multistep tasks. Instant is available in combined Chat; Work/Codex Max and Ultra vary by plan and client.",source.codex),
 en("astra","ChatGPT","GPT-6.3 Astra","Current","low medium high xhigh max ultra","medium","complex","Demanding projects across code, sources, and apps. Ultra (Pro in ChatGPT) can delegate parallel work; Persistent is a separate agent mode, not offered as a reasoning slider in this classroom simulator.",source.openai),
 en("haiku","Claude","Claude Haiku 5.5","Current","low medium high xhigh max","medium","quick","High-volume focused tasks such as extraction and routing.",source.claude),
 en("sonnet","Claude","Claude Sonnet 5.6","Current","low medium high xhigh max","medium","balanced","Everyday work, coding and review with adaptable effort.",source.claude),
 en("opus55","Claude","Claude Opus 5.5","Previous generation","low medium high xhigh max","medium","complex","Complex coding and longer knowledge work; earlier generation of Opus.",source.claude),
 en("opus56","Claude","Claude Opus 5.6","Current","low medium high xhigh max","medium","visual","Demanding coding, analysis, and visual or spatial projects.",source.claude),
 en("grok43","Grok","Grok 4.3","Previous generation","none low medium","low","quick","Focused instructions and tools. The current reasoning guide lists none, low and medium. The individual model page has contradictory higher-level text; this simulator uses only the shared confirmed levels.",source.grok),
 en("grok45","Grok","Grok 4.5","Previous generation","low medium high","high","balanced","Multistep reasoning; extra-high requests are treated as high.",source.grok),
 en("grok46","Grok","Grok 4.6","Previous generation","low medium high xhigh","high","complex","Challenging reasoning with configurable effort.",source.grok),
 en("grok47","Grok","Grok 4.7","Current","low medium high xhigh","high","complex","Coding, tool use, and demanding analysis.",source.grok),
 en("hydrogen","Gemini","Gemini 4 Hydrogen","Current","low medium high xhigh","high","quick","Efficient multimodal work and responsive tool use.",source.gemini),
 en("helium","Gemini","Gemini Helium","Current","minimal low medium high xhigh","high","balanced","High-volume work, subagent tasks and everyday projects.",source.gemini),
 en("neon","Gemini","Gemini 4 Neon","Current","low medium high xhigh","high","visual","Fast complex software, multimodal and scientific workflows.",source.gemini),
 en("carbon","Gemini","Gemini 4 Carbon","Current","low medium high","medium","complex","Deep reasoning for challenging software and science work.",source.gemini)
];
const labels={instant:"Instant",none:"None",minimal:"Minimal",low:"Low / Light",medium:"Medium",high:"High",xhigh:"Extra High",max:"Max",ultra:"Ultra • parallel agents"};
const platforms=["ChatGPT","Claude","Grok","Gemini"];
// First-party product application icons; local SVG containers with unmodified original product PNG data for recognition in lessons only.
const brands={
 ChatGPT:{provider:"OpenAI",icon:"chatgpt.svg",source:"https://chatgpt.com/cdn/assets/startup-v2/optimized/assets/favicon-180x180.9e0103ce69.png",note:"ChatGPT is OpenAI’s AI assistant; GPT names identify the models."},
 Claude:{provider:"Anthropic",icon:"claude.svg",source:"https://claude.ai/favicon.ico",note:"Claude is Anthropic’s AI assistant; Haiku, Sonnet, and Opus are model families."},
 Grok:{provider:"xAI",icon:"grok.svg",source:"https://grok.com/images/android-chrome-192x192.png",note:"Grok is xAI’s AI assistant; version names identify different models."},
 Gemini:{provider:"Google",icon:"gemini.svg",source:"https://www.gstatic.com/lamda/images/gemini_sparkle_4g_512_lt_f94943af3be039176192d.png",note:"Gemini is Google’s AI assistant and a name for its model family."}
};
window.AILabCatalog={models,labels,platforms,brands,source,byId:id=>models.find(x=>x.id===id)||models[0],forPlatform:p=>models.filter(x=>x.platform===p)};
})();
