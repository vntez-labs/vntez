export const SIDEBAR_KEY = "vntez.console.sidebar.v1"
// Apply before body paint, with a safe default when storage is unavailable.
export const sidebarPreferenceScript = `try{document.documentElement.dataset.sidebarCollapsed=localStorage.getItem('${SIDEBAR_KEY}')==='true'?'true':'false'}catch{}`
