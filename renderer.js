// Browser state management
let tabs = [];
let activeTabId = 0;
let tabCounter = 0;
let sidebarCollapsed = false;

// DOM Elements
const sidebar = document.getElementById('sidebar');
const browserContainer = document.getElementById('browserContainer');
const tabsContainer = document.getElementById('tabsContainer');
const webviewContainer = document.getElementById('webviewContainer');
const addressBar = document.getElementById('addressBar');
const statusText = document.getElementById('statusText');
const loadingIndicator = document.getElementById('loadingIndicator');

// Initialize first tab
function initialize() {
    const firstWebview = document.getElementById('browserWebview-0');

    tabs.push({
        id: 0,
        webview: firstWebview,
        title: 'New Tab',
        url: 'https://www.google.com'
    });

    setupWebviewListeners(firstWebview, 0);
    setupEventListeners();

    // Update address bar with current URL
    addressBar.value = tabs[0].url;
}

// Setup webview event listeners
function setupWebviewListeners(webview, tabId) {
    webview.addEventListener('did-start-loading', () => {
        loadingIndicator.style.display = 'block';
        updateNavigationButtons();
    });

    webview.addEventListener('did-stop-loading', () => {
        loadingIndicator.style.display = 'none';
        updateNavigationButtons();
    });

    webview.addEventListener('did-navigate', (e) => {
        const tab = tabs.find(t => t.id === tabId);
        if (tab) {
            tab.url = e.url;
            if (tabId === activeTabId) {
                addressBar.value = e.url;
            }
        }
        updateNavigationButtons();
    });

    webview.addEventListener('did-navigate-in-page', (e) => {
        const tab = tabs.find(t => t.id === tabId);
        if (tab && e.isMainFrame) {
            tab.url = e.url;
            if (tabId === activeTabId) {
                addressBar.value = e.url;
            }
        }
    });

    webview.addEventListener('page-title-updated', (e) => {
        const tab = tabs.find(t => t.id === tabId);
        if (tab) {
            tab.title = e.title;
            updateTabTitle(tabId, e.title);
        }
    });

    webview.addEventListener('new-window', (e) => {
        createNewTab(e.url);
    });

    webview.addEventListener('console-message', (e) => {
        console.log('Guest page logged:', e.message);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Navigation buttons
    document.getElementById('backBtn').addEventListener('click', () => {
        const activeWebview = getActiveWebview();
        if (activeWebview && activeWebview.canGoBack()) {
            activeWebview.goBack();
        }
    });

    document.getElementById('forwardBtn').addEventListener('click', () => {
        const activeWebview = getActiveWebview();
        if (activeWebview && activeWebview.canGoForward()) {
            activeWebview.goForward();
        }
    });

    document.getElementById('refreshBtn').addEventListener('click', () => {
        const activeWebview = getActiveWebview();
        if (activeWebview) {
            activeWebview.reload();
        }
    });

    document.getElementById('homeBtn').addEventListener('click', () => {
        navigateTo('https://www.google.com');
    });

    // Address bar
    document.getElementById('goBtn').addEventListener('click', handleNavigation);
    addressBar.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleNavigation();
        }
    });

    // New tab button
    document.getElementById('newTabBtn').addEventListener('click', () => {
        createNewTab('https://www.google.com');
    });

    // Sidebar toggles
    document.getElementById('toggleSidebar').addEventListener('click', toggleSidebar);
    document.getElementById('toggleSidebarMain').addEventListener('click', toggleSidebar);

    // Page actions
    document.getElementById('sendPageBtn').addEventListener('click', sendPageToClaude);
    document.getElementById('readPageBtn').addEventListener('click', readCurrentPage);

    // Tab container delegation
    tabsContainer.addEventListener('click', (e) => {
        const tab = e.target.closest('.tab');
        const closeBtn = e.target.closest('.tab-close');

        if (closeBtn && tab) {
            const tabId = parseInt(tab.dataset.tabId);
            closeTab(tabId);
        } else if (tab) {
            const tabId = parseInt(tab.dataset.tabId);
            switchToTab(tabId);
        }
    });
}

// Handle navigation
function handleNavigation() {
    let url = addressBar.value.trim();

    if (!url) return;

    // Add protocol if missing
    if (!url.match(/^https?:\/\//i)) {
        // Check if it looks like a domain
        if (url.includes('.') && !url.includes(' ')) {
            url = 'https://' + url;
        } else {
            // Treat as search query
            url = 'https://www.google.com/search?q=' + encodeURIComponent(url);
        }
    }

    navigateTo(url);
}

// Navigate to URL
function navigateTo(url) {
    const activeWebview = getActiveWebview();
    if (activeWebview) {
        activeWebview.src = url;
        addressBar.value = url;
    }
}

// Get active webview
function getActiveWebview() {
    const tab = tabs.find(t => t.id === activeTabId);
    return tab ? tab.webview : null;
}

// Update navigation buttons
function updateNavigationButtons() {
    const activeWebview = getActiveWebview();
    if (activeWebview) {
        document.getElementById('backBtn').disabled = !activeWebview.canGoBack();
        document.getElementById('forwardBtn').disabled = !activeWebview.canGoForward();
    }
}

// Create new tab
function createNewTab(url = 'https://www.google.com') {
    tabCounter++;
    const newTabId = tabCounter;

    // Create webview
    const webview = document.createElement('webview');
    webview.id = `browserWebview-${newTabId}`;
    webview.className = 'browser-webview';
    webview.src = url;
    webview.setAttribute('partition', 'persist:browser');
    webview.setAttribute('allowpopups', '');
    webview.setAttribute('useragent', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    webviewContainer.appendChild(webview);

    // Create tab element
    const tabElement = document.createElement('div');
    tabElement.className = 'tab';
    tabElement.dataset.tabId = newTabId;
    tabElement.innerHTML = `
        <span class="tab-title">New Tab</span>
        <button class="tab-close">×</button>
    `;

    tabsContainer.appendChild(tabElement);

    // Add to tabs array
    tabs.push({
        id: newTabId,
        webview: webview,
        title: 'New Tab',
        url: url
    });

    // Setup listeners
    setupWebviewListeners(webview, newTabId);

    // Switch to new tab
    switchToTab(newTabId);
}

// Switch to tab
function switchToTab(tabId) {
    // Update active tab
    activeTabId = tabId;

    // Update tab elements
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.toggle('active', parseInt(tab.dataset.tabId) === tabId);
    });

    // Update webviews
    document.querySelectorAll('.browser-webview').forEach(webview => {
        webview.classList.remove('active');
    });

    const activeTab = tabs.find(t => t.id === tabId);
    if (activeTab) {
        activeTab.webview.classList.add('active');
        addressBar.value = activeTab.url || '';
    }

    updateNavigationButtons();
}

// Close tab
function closeTab(tabId) {
    if (tabs.length === 1) {
        // Don't close the last tab, just navigate to home
        navigateTo('https://www.google.com');
        return;
    }

    const tabIndex = tabs.findIndex(t => t.id === tabId);
    if (tabIndex === -1) return;

    // Remove webview
    const tab = tabs[tabIndex];
    tab.webview.remove();

    // Remove tab element
    const tabElement = document.querySelector(`[data-tab-id="${tabId}"]`);
    if (tabElement) {
        tabElement.remove();
    }

    // Remove from array
    tabs.splice(tabIndex, 1);

    // Switch to another tab if this was active
    if (tabId === activeTabId) {
        const newActiveTab = tabs[Math.max(0, tabIndex - 1)];
        switchToTab(newActiveTab.id);
    }
}

// Update tab title
function updateTabTitle(tabId, title) {
    const tabElement = document.querySelector(`[data-tab-id="${tabId}"]`);
    if (tabElement) {
        const titleElement = tabElement.querySelector('.tab-title');
        if (titleElement) {
            titleElement.textContent = title || 'New Tab';
        }
    }
}

// Toggle sidebar
function toggleSidebar() {
    sidebarCollapsed = !sidebarCollapsed;
    sidebar.classList.toggle('collapsed', sidebarCollapsed);

    const toggleBtn = document.getElementById('toggleSidebar');
    toggleBtn.textContent = sidebarCollapsed ? '▶' : '◀';
}

// Read current page
async function readCurrentPage() {
    const activeWebview = getActiveWebview();
    if (!activeWebview) {
        statusText.textContent = 'No active page';
        return;
    }

    try {
        statusText.textContent = 'Reading page content...';

        // Execute script in webview to extract page content
        const result = await activeWebview.executeJavaScript(`
            (function() {
                // Extract readable content
                const title = document.title;
                const url = window.location.href;

                // Get main content
                let content = '';

                // Try to find main content area
                const mainContent = document.querySelector('main, article, [role="main"], .content, #content');
                if (mainContent) {
                    content = mainContent.innerText;
                } else {
                    content = document.body.innerText;
                }

                // Get meta description
                const metaDesc = document.querySelector('meta[name="description"]');
                const description = metaDesc ? metaDesc.content : '';

                return {
                    title: title,
                    url: url,
                    description: description,
                    content: content.substring(0, 5000) // Limit content length
                };
            })();
        `);

        console.log('Page content:', result);
        statusText.textContent = `Page read: ${result.title}`;

        // Store result for potential use
        activeWebview.pageContent = result;

        return result;
    } catch (error) {
        console.error('Error reading page:', error);
        statusText.textContent = 'Error reading page';
    }
}

// Send page to Claude
async function sendPageToClaude() {
    const activeWebview = getActiveWebview();
    if (!activeWebview) {
        statusText.textContent = 'No active page';
        return;
    }

    try {
        statusText.textContent = 'Extracting page content...';

        // Read page content
        const pageContent = await readCurrentPage();

        if (!pageContent) {
            statusText.textContent = 'Failed to extract page content';
            return;
        }

        // Format content for Claude
        const formattedContent = `Page Title: ${pageContent.title}\n\nURL: ${pageContent.url}\n\n${pageContent.description ? 'Description: ' + pageContent.description + '\n\n' : ''}Content:\n${pageContent.content}`;

        // Copy to clipboard
        navigator.clipboard.writeText(formattedContent).then(() => {
            statusText.textContent = 'Page content copied! Paste in Claude AI sidebar';

            // Show sidebar if collapsed
            if (sidebarCollapsed) {
                toggleSidebar();
            }

            // Try to focus Claude webview
            const claudeWebview = document.getElementById('claudeWebview');
            if (claudeWebview) {
                claudeWebview.focus();
            }
        }).catch(err => {
            console.error('Failed to copy:', err);
            statusText.textContent = 'Failed to copy page content';
        });

    } catch (error) {
        console.error('Error sending page to Claude:', error);
        statusText.textContent = 'Error extracting page content';
    }
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
} else {
    initialize();
}
