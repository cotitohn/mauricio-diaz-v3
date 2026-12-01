/// <reference types="astro/client" />

interface BuildFacts {
  generatedAt: string;
  commitShort: string | null;
  version: string;
}

declare module '../../generated/facts.json' {
  const value: BuildFacts;
  export default value;
}

declare module '../generated/facts.json' {
  const value: BuildFacts;
  export default value;
}