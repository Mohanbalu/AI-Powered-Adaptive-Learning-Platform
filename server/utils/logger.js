// Environment-based logging utility
const isDevelopment = process.env.NODE_ENV !== 'production'

export const logger = {
  info: (message, ...args) => {
    if (isDevelopment) {
      console.log(message, ...args)
    }
  },
  
  error: (message, ...args) => {
    // Always log errors
    console.error(message, ...args)
  },
  
  warn: (message, ...args) => {
    if (isDevelopment) {
      console.warn(message, ...args)
    }
  },
  
  debug: (message, ...args) => {
    if (isDevelopment && process.env.DEBUG === 'true') {
      console.log(`[DEBUG]`, message, ...args)
    }
  }
}
