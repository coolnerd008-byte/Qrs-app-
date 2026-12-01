# Project Constraints

- **AI Model Usage**: Strictly use `gemini-3-flash-preview` for ALL operations. Do NOT use `pro` models as they are significantly more expensive.
- **Manual Triggers**: All AI calls (content generation, analysis, reasoning) MUST be user-initiated (manual button click). NEVER use automated triggers in `useEffect` or other lifecycle hooks that consume tokens on page load or state change.
- **Image Fetching**: Automated diagnostic image fetching from external repositories is DISABLED. Users will provide their own images or use local assets.
- **Google Search Tool**: The `googleSearch` tool is disabled within Gemini functions to prevent unexpected latency and costs.
