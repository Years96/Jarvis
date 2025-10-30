# Jarvis Browser

An AI-powered web browser built with Electron and Chromium, featuring integrated Claude AI assistance in a convenient sidebar.

## Features

- **Chromium-Based Browser**: Full-featured web browsing powered by Electron's Chromium engine
- **Claude AI Sidebar**: Integrated Claude.ai interface accessible from a resizable sidebar
- **Page Reading**: Extract and send page content to Claude AI for analysis and assistance
- **Tab Management**: Multiple tabs support with easy navigation
- **Modern UI**: Dark-themed, sleek interface optimized for productivity
- **Privacy-Focused**: Separate browser and AI sessions with persistent storage

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm (comes with Node.js)

### Setup

1. Clone this repository:
```bash
git clone https://github.com/Years96/Jarvis.git
cd Jarvis
```

2. Install dependencies:
```bash
npm install
```

3. Run the browser:
```bash
npm start
```

## Usage

### Basic Navigation
- Enter URLs in the address bar or search directly
- Use navigation buttons (back, forward, refresh, home)
- Create new tabs with the '+' button
- Close tabs with the 'x' button on each tab

### AI Assistance
- Click the robot icon to toggle the Claude AI sidebar
- Use "Send Page to AI" to extract current page content and copy it to clipboard
- Use "Read Page" to extract readable content from the current page
- Paste extracted content into Claude for analysis, summarization, or questions

### Keyboard Shortcuts
- Enter in address bar: Navigate to URL or search
- Toggle sidebar for focused browsing

## Building

Build standalone applications for your platform:

```bash
# Build for current platform
npm run build

# Build for specific platforms
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

Built applications will be in the `dist` directory.

## Development

To run in development mode with DevTools:
```bash
NODE_ENV=development npm start
```

## Project Structure

```
Jarvis/
├── main.js           # Electron main process
├── preload.js        # Preload script for secure IPC
├── index.html        # Main browser UI
├── renderer.js       # Browser logic and tab management
├── styles.css        # Application styling
├── package.json      # Dependencies and build config
└── assets/           # Icons and resources
```

## Technologies

- **Electron**: Desktop application framework
- **Chromium**: Web rendering engine
- **Claude AI**: Anthropic's AI assistant
- **HTML/CSS/JavaScript**: Frontend technologies

## Privacy & Security

- Browser sessions are stored locally with the `persist:browser` partition
- Claude AI uses a separate session partition (`persist:claude`)
- No data is shared between browser and AI sessions unless explicitly sent
- Standard Chromium security features are enabled

## License

MIT

## Credits

Built with Electron and powered by Claude AI from Anthropic.
