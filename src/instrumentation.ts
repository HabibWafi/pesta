export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    console.info(`[pesta] Runtime Node.js ${process.version}`);
  }
}
